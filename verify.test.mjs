import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { createOperations, CREDENTIAL_KEY, normalizeBook, SHELF_TTL_MS } from './core.js';
import { createCache, createDiskShelfStorage } from './cache.js';
import { createResource, apply } from './index.js';

function fixture(payload) {
  let record;const calls=[];
  const credentials={readRecord:async key=>{assert.equal(key,CREDENTIAL_KEY);return record;},resolve:async()=>undefined,modifyRecord:async(_,f)=>{record=await f(record);return record;},deleteRecord:async()=>{record=undefined;}};
  const fetchImpl=async(url,options)=>{calls.push({url,...options,body:JSON.parse(options.body)});return new Response(JSON.stringify(payload),{status:200});};
  return {...createOperations(credentials,fetchImpl),calls,credentials};
}
async function connected(payload){const f=fixture(payload);assert.equal((await f.executeOperation({action:'saveKey',apiKey:'wrk-fixture-only'})).ok,true);return f;}

test('client parses and bundle resources exist',()=>{
  new vm.Script(fs.readFileSync(new URL('./client.js',import.meta.url),'utf8'));
  const p=JSON.parse(fs.readFileSync(new URL('./package.json',import.meta.url),'utf8'));
  for(const file of ['index.js','core.js','cache.js','client.js','cordis.patch.yml','icon.svg','SKILL.md','README.md','locale/en.json','locale/zh.json'])assert.ok(fs.existsSync(new URL(file,import.meta.url)),file);
  assert.equal(p.dsh.client.platform,'web');
  assert.equal(JSON.parse(fs.readFileSync(new URL('./locale/zh.json',import.meta.url))).meta.title,'读书推荐');
});
test('missing key reports no connection and sends no network request',async()=>{
  const f=fixture({});assert.deepEqual(await f.executeOperation({action:'status'}),{ok:true,value:{configured:false,source:null}});
  assert.equal((await f.executeOperation({action:'shelf'})).error.code,'NOT_CONFIGURED');assert.equal(f.calls.length,0);
});
test('saved credential never appears in operation results; subsequent status sees it',async()=>{
  const f=fixture({});assert.equal((await f.executeOperation({action:'saveKey',apiKey:'bad'})).error.code,'INVALID_KEY');
  const saved=await f.executeOperation({action:'saveKey',apiKey:'wrk-fixture-only'});assert.ok(!JSON.stringify(saved).includes('wrk-fixture-only'));
  assert.equal((await f.executeOperation({action:'status'})).value.configured,true);
});
test('shelf totals include audio and articles while read and finished remain distinct',async()=>{
  const f=await connected({books:[{bookId:'1',title:'读过',readUpdateTime:1730000000},{bookId:'2',title:'读完',finishReading:1},{bookId:'3',title:'未读'}],albums:[{},{}],mp:{name:'收藏'}});
  const r=await f.executeOperation({action:'shelf'});assert.deepEqual(r.value.totals,{shelf:6,books:3,albums:2,read:2,finished:1});assert.equal(r.value.books.length,3);
  assert.deepEqual(f.calls[0].body,{api_name:'/shelf/sync',skill_version:'1.0.6'});
});
test('similar explicitly sends count/offset and preserves pagination session',async()=>{
  const books=Array.from({length:12},(_,i)=>({idx:i+1,book:{bookInfo:{bookId:String(i),title:'推荐'}}}));
  const f=await connected({booksimilar:{sessionId:'page-session',books}});
  const r=await f.executeOperation({action:'similar',bookId:'read-1',context:'找类似的书'});assert.equal(r.value.hasMore,true);assert.equal(r.value.nextMaxIdx,12);assert.equal(r.value.sessionId,'page-session');
  assert.deepEqual(f.calls[0].body,{api_name:'/book/similar',skill_version:'1.0.6',bookId:'read-1',count:12,maxIdx:0,context:'找类似的书'});
  await f.executeOperation({action:'similar',bookId:'read-1',count:12,maxIdx:12,sessionId:'page-session'});assert.equal(f.calls[1].body.sessionId,'page-session');
});
test('recommend pagination terminates when cursor does not advance and forwards optional context',async()=>{
  const f=await connected({books:[{bookId:'x',searchIdx:5}]});const r=await f.executeOperation({action:'recommend',maxIdx:5,count:1,context:'给我推荐几本推理小说'});assert.equal(r.value.hasMore,false);
  assert.deepEqual(f.calls[0].body,{api_name:'/book/recommend',skill_version:'1.0.6',count:1,maxIdx:5,context:'给我推荐几本推理小说'});
});
test('upgrade info is non-blocking with business data, blocks when empty/error, and hides upstream secrets',async()=>{
  const notice=await connected({upgrade_info:{message:'secret-update'},books:[{bookId:'1',title:'书'}]});
  const okRes=await notice.executeOperation({action:'shelf'});
  assert.equal(okRes.ok,true);assert.equal(okRes.value.upgradeNotice,true);assert.equal(okRes.value.books.length,1);assert.ok(!JSON.stringify(okRes).includes('secret-update'));
  const blocked=await connected({upgrade_info:{message:'update'}});assert.equal((await blocked.executeOperation({action:'shelf'})).error.code,'UPGRADE_REQUIRED');
  const blockedErr=await connected({upgrade_info:{message:'update'},errcode:1,books:[]});assert.equal((await blockedErr.executeOperation({action:'shelf'})).error.code,'UPGRADE_REQUIRED');
  const bad=await connected({errcode:1,errmsg:'secret-upstream'});const r=await bad.executeOperation({action:'shelf'});assert.equal(r.error.code,'GATEWAY_ERROR');assert.ok(!JSON.stringify(r).includes('secret-upstream'));
});
test('invalid parameters cannot trigger gateway calls',async()=>{
  const f=await connected({});for(const input of [{action:'similar'},{action:'recommend',count:0},{action:'recommend',maxIdx:-1}])assert.equal((await f.executeOperation(input)).error.code,'INVALID_ARGUMENT');assert.equal(f.calls.length,0);
});
test('authenticated HTTP and tool callers receive the same operation results',async()=>{
  const f=fixture({}),resource=createResource(f.executeOperation);
  const req=()=>new Request('http://127.0.0.1:4412/api/book-recommendations',{method:'POST',headers:{origin:'http://127.0.0.1:4412','content-type':'application/json'},body:JSON.stringify({action:'status'})});
  assert.equal((await resource(req())).status,401);
  const response=await resource(req(),{principal:{kind:'owner'}});assert.deepEqual(await response.json(),await f.executeOperation({action:'status'}));
  let tool;const effects=[];const ctx={credentials:f.credentials,get:()=>undefined,effect:fn=>effects.push(fn()),connection:{fetch:{register:()=>()=>{}}},skills:{register:()=>()=>{}},webServer:{register:()=>()=>{}},tools:{register:def=>{tool=def;return()=>{};}}};
  apply(ctx);assert.deepEqual(await tool.execute({action:'status'},{signal:new AbortController().signal}),await f.executeOperation({action:'status'}));for(const dispose of effects)dispose();
});
test('authenticated Connection route preserves RPC correlation and operation results',async()=>{
  const f=fixture({});let route;const disposers=[];
  apply({credentials:f.credentials,effect:fn=>disposers.push(fn()),skills:{register:()=>()=>{}},connection:{fetch:{register:value=>{route=value;return()=>{};}}},webServer:{register:()=>()=>{}},tools:{register:()=>()=>{}}});
  assert.equal(route.path,'/api/book-recommendations.run');assert.deepEqual(route.methods,['POST']);
  const request=payload=>new Request('http://127.0.0.1:9538/api/book-recommendations.run',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({type:'client-request',rpcId:'test-correlation',method:'book-recommendations.run',payload})});
  const reply=await (await route.fetch(request({action:'status'}))).json();
  assert.equal(reply.type,'server-response');assert.equal(reply.rpcId,'test-correlation');assert.deepEqual(reply.result,await f.executeOperation({action:'status'}));
  const missing=await (await route.fetch(request({action:'shelf'}))).json();assert.equal(missing.result.error.code,'NOT_CONFIGURED');assert.deepEqual(missing.result.error.details,{});
  assert.equal((await route.fetch(new Request('http://127.0.0.1:9538/api/book-recommendations.run',{method:'POST',body:'{}'}))).status,400);
  for(const dispose of disposers)await dispose();
});
test('info sends flat gateway parameters and returns documented detail fields only',async()=>{
  const f=await connected({bookId:'detail-1',title:'详情',author:'作者',translator:'译者',intro:'简介',publisher:'出版社',publishTime:'2025-01',isbn:'isbn',wordCount:12000,newRating:885,newRatingCount:18,newRatingDetail:{title:'力荐',undocumented:99},unexpected:'not exposed'});
  const r=await f.executeOperation({action:'info',bookId:' detail-1 '});assert.equal(r.ok,true);
  assert.deepEqual(f.calls[0].body,{api_name:'/book/info',skill_version:'1.0.6',bookId:'detail-1'});
  assert.equal(r.value.book.intro,'简介');assert.equal(r.value.book.newRating,88.5);assert.equal(r.value.book.newRatingRaw,885);assert.equal(r.value.book.newRatingCount,18);assert.equal(r.value.book.publishTime,'2025-01');assert.deepEqual(r.value.book.newRatingDetail,{title:'力荐'});assert.ok(!('unexpected' in r.value.book));
});
test('optional ratings are absent when missing or null and bounded when present',async()=>{
  for(const fields of [{},{newRating:null,newRatingCount:null},{newRating:'',newRatingCount:''},{newRating:false,newRatingCount:false},{newRating:-1,newRatingCount:-1},{newRating:1001,newRatingCount:1.5}]){
    const f=await connected({bookId:'x',title:'书',publishTime:1730000000,...fields});const r=await f.executeOperation({action:'info',bookId:'x'});
    assert.equal(r.ok,true);assert.ok(!('newRating' in r.value.book));assert.ok(!('newRatingRaw' in r.value.book));assert.ok(!('newRatingCount' in r.value.book));assert.ok(!('publishTime' in r.value.book));
  }
  const f=await connected({bookId:'x',title:'书',newRating:0,newRatingCount:0});const r=await f.executeOperation({action:'info',bookId:'x'});assert.equal(r.value.book.newRating,0);assert.equal(r.value.book.newRatingCount,0);
});
test('detail and list ratings use the official fixed raw-to-percent scale including low scores',async()=>{
  for(const [raw,score] of [[885,88.5],[753,75.3],[99,9.9],[0,0],[1000,100]]){
    const normalized=normalizeBook({bookId:'x',title:'书',newRating:raw,newRatingCount:0});assert.equal(normalized.newRating,score);assert.equal(normalized.newRatingRaw,raw);assert.equal(normalized.newRatingCount,0);
    const f=await connected({bookId:'x',title:'书',newRating:raw,newRatingCount:0});const detail=(await f.executeOperation({action:'info',bookId:'x'})).value.book;
    assert.equal(detail.newRating,score);assert.equal(detail.newRatingRaw,raw);assert.equal(detail.newRatingCount,0);
  }
  for(const raw of [undefined,null,'',false,-1,1001]){
    const normalized=normalizeBook({newRating:raw});assert.ok(!('newRating' in normalized));assert.ok(!('newRatingRaw' in normalized));
  }
});
test('chapters preserve upstream order and level without inventing identities or free access',async()=>{
  const f=await connected({bookId:'x',chapters:[{chapterUid:20,chapterIdx:7,title:'第一部',level:1,price:0,paid:1,anchors:[{title:'节'}]},{title:'小节',level:2,price:null,paid:null,wordCount:null},{chapterUid:'third',chapterIdx:2,title:'下一部',level:1,paid:0}]});
  const r=await f.executeOperation({action:'chapters',bookId:' x '});assert.equal(r.ok,true);assert.equal(r.value.bookId,'x');
  assert.deepEqual(f.calls[0].body,{api_name:'/book/chapterinfo',skill_version:'1.0.6',bookId:'x'});
  assert.deepEqual(r.value.chapters.map(c=>c.title),['第一部','小节','下一部']);assert.deepEqual(r.value.chapters.map(c=>c.level),[1,2,1]);
  assert.equal(r.value.chapters[0].chapterUid,20);assert.equal(r.value.chapters[0].price,0);assert.equal(r.value.chapters[0].paid,1);assert.equal(r.value.chapters[2].paid,0);
  for(const field of ['chapterUid','chapterIdx','price','paid','wordCount'])assert.ok(!(field in r.value.chapters[1]),field);
});
test('a normal empty directory differs from missing or malformed directory data',async()=>{
  const empty=await connected({bookId:'x',chapters:[]});assert.deepEqual(await empty.executeOperation({action:'chapters',bookId:'x'}),{ok:true,value:{bookId:'x',chapters:[]}});
  for(const payload of [{},{chapters:null},{chapters:{}},{chapters:[null]},{chapters:[{}]},{bookId:'other',chapters:[]}]){
    const f=await connected(payload);assert.equal((await f.executeOperation({action:'chapters',bookId:'x'})).error.code,'INVALID_RESPONSE');
  }
});
test('empty or malformed info cannot fabricate a fallback book',async()=>{
  const empty=await connected({});assert.equal((await empty.executeOperation({action:'info',bookId:'x'})).error.code,'NOT_FOUND');
  for(const payload of [null,[],{bookId:'x'},{title:'书'},{bookId:'x',title:' '},{bookId:'other',title:'书'}]){
    const f=await connected(payload);const r=await f.executeOperation({action:'info',bookId:'x'});assert.equal(r.error.code,'INVALID_RESPONSE');assert.ok(!r.value);
  }
});
test('new book actions validate IDs before network calls and reuse upgrade protection',async()=>{
  const f=await connected({});
  for(const action of ['info','chapters','similar'])for(const bookId of [undefined,null,123,'','  ','x\u0000','x'.repeat(257)])assert.equal((await f.executeOperation({action,bookId})).error.code,'INVALID_ARGUMENT');
  assert.equal(f.calls.length,0);
  for(const action of ['info','chapters']){const upgrade=await connected({upgrade_info:{message:'upgrade'}});assert.equal((await upgrade.executeOperation({action,bookId:'x'})).error.code,'UPGRADE_REQUIRED');}
});
test('info and chapters share their operation through registered tool and existing RPC route',async()=>{
  const f=await connected({});let tool,route;const disposers=[],calls=[],originalFetch=globalThis.fetch;
  try {
    globalThis.fetch=async(_url,options)=>{const body=JSON.parse(options.body);calls.push(body);const data=body.api_name==='/book/info'?{bookId:body.bookId,title:'书',intro:'简介',newRating:880}:{bookId:body.bookId,chapters:[{title:'目录',level:1}]};return new Response(JSON.stringify(data),{status:200});};
    apply({credentials:f.credentials,effect:fn=>disposers.push(fn()),skills:{register:()=>()=>{}},connection:{fetch:{register:value=>{route=value;return()=>{};}}},webServer:{register:()=>()=>{}},tools:{register:value=>{tool=value;return()=>{};}}});
  } finally {globalThis.fetch=originalFetch;}
  try {
    assert.ok(tool.parameters.properties.action.enum.includes('info'));assert.ok(tool.parameters.properties.action.enum.includes('chapters'));
    for(const action of ['info','chapters']){
      const args={action,bookId:'x'};const value=await tool.execute(args,{signal:new AbortController().signal});
      const request=new Request('http://127.0.0.1:9538/api/book-recommendations.run',{method:'POST',body:JSON.stringify({type:'client-request',method:'book-recommendations.run',rpcId:action,payload:args})});
      const rpc=await (await route.fetch(request)).json();assert.equal(rpc.rpcId,action);assert.deepEqual(rpc.result,value);assert.ok(tool.presentCall(args).content[0].text.includes(action));
    }
    // Second call for each action shares the host cache populated by the first call.
    assert.equal(calls.length,2);assert.ok(calls.every(call=>call.bookId==='x'&&!('params' in call)));
  } finally {for(const dispose of disposers)await dispose();}
});

test('HTTP rejects cross origin, non-JSON and oversized input',async()=>{
  const f=fixture({}),resource=createResource(f.executeOperation),peer={principal:{kind:'owner'}};
  const req=(origin,type,body)=>new Request('http://127.0.0.1:4412/api/book-recommendations',{method:'POST',headers:{origin,'content-type':type},body});
  assert.equal((await resource(req('http://evil.example','application/json','{}'),peer)).status,403);
  assert.equal((await resource(req('http://127.0.0.1:4412','text/plain','{}'),peer)).status,415);
  assert.equal((await resource(req('http://127.0.0.1:4412','application/json','x'.repeat(20000)),peer)).status,413);
});

test('host cache coalesces concurrent requests, honors TTL, and revokes in-flight work on key change',async()=>{
  let nowMs=1_700_000_000_000;
  let calls=0;
  let releaseFirst;
  const firstGate=new Promise(r=>{releaseFirst=r;});
  let record={kind:'api-key',key:'wrk-account-a'};
  const credentials={
    readRecord:async()=>record,
    resolve:async()=>undefined,
    modifyRecord:async(_,fn)=>{record=await fn(record);return record;},
    deleteRecord:async()=>{record=undefined;},
  };
  const fetchImpl=async(_url,options)=>{
    calls+=1;
    const auth=options.headers.Authorization;
    if(calls===1)await firstGate;
    const title=auth.includes('account-b')?'新账号书':'旧账号书';
    return new Response(JSON.stringify({books:[{bookId:`b-${calls}`,title}]}),{status:200});
  };
  const ops=createOperations(credentials,fetchImpl,{now:()=>nowMs});
  const p1=ops.executeOperation({action:'shelf'});
  const p2=ops.executeOperation({action:'shelf'});
  // Switching API key while account A's fetch is in flight must prevent account A from polluting cache.
  await ops.executeOperation({action:'saveKey',apiKey:'wrk-account-b'});
  const bRes=await ops.executeOperation({action:'shelf'});
  assert.equal(bRes.ok,true);
  assert.equal(bRes.value.books[0].title,'新账号书');
  releaseFirst();
  const [r1,r2]=await Promise.all([p1,p2]);
  assert.equal(r1.ok,false);assert.equal(r1.error.code,'CANCELLED');
  assert.equal(r2.ok,false);assert.equal(r2.error.code,'CANCELLED');
  // Subsequent read hits account B cache with no extra upstream call.
  const bCached=await ops.executeOperation({action:'shelf'});
  assert.equal(bCached.ok,true);assert.equal(bCached.value.books[0].title,'新账号书');
  assert.equal(calls,2);
  // After TTL expires, a new upstream request runs.
  nowMs+=SHELF_TTL_MS+1;
  const bExpired=await ops.executeOperation({action:'shelf'});
  assert.equal(bExpired.ok,true);assert.equal(calls,3);
});

test('force refresh bypasses cache and keeps previous cached shelf if upstream fails',async()=>{
  let failNext=false;
  let version=0;
  let record={kind:'api-key',key:'wrk-force-test'};
  const credentials={readRecord:async()=>record,resolve:async()=>undefined,modifyRecord:async(_,fn)=>{record=await fn(record);return record;},deleteRecord:async()=>{record=undefined;}};
  const fetchImpl=async()=>{
    if(failNext)return new Response('err',{status:503});
    version+=1;
    return new Response(JSON.stringify({books:[{bookId:`v-${version}`,title:`版本${version}`}]}),{status:200});
  };
  const ops=createOperations(credentials,fetchImpl);
  const first=await ops.executeOperation({action:'shelf'});
  assert.equal(first.value.books[0].title,'版本1');
  const cached=await ops.executeOperation({action:'shelf'});
  assert.equal(cached.value.books[0].title,'版本1');assert.equal(version,1);
  // Failed force refresh preserves the existing cached shelf.
  failNext=true;
  const failed=await ops.executeOperation({action:'shelf',force:true});
  assert.equal(failed.ok,false);assert.equal(failed.error.code,'HTTP_ERROR');
  const stillCached=await ops.executeOperation({action:'shelf'});
  assert.equal(stillCached.ok,true);assert.equal(stillCached.value.books[0].title,'版本1');
  // Successful force refresh replaces the cached shelf.
  failNext=false;
  const refreshed=await ops.executeOperation({action:'shelf',force:true});
  assert.equal(refreshed.ok,true);assert.equal(refreshed.value.books[0].title,'版本2');assert.equal(version,2);
});

test('disk shelf cache survives restart and supports stale-while-revalidate',async()=>{
  const tmpDir=fs.mkdtempSync(path.join(os.tmpdir(),'book-rec-cache-'));
  try {
    let nowMs=1_700_000_000_000;
    let calls=0;
    let record={kind:'api-key',key:'wrk-disk-test'};
    const credentials={readRecord:async()=>record,resolve:async()=>undefined,modifyRecord:async(_,fn)=>{record=await fn(record);return record;},deleteRecord:async()=>{record=undefined;}};
    const fetchImpl=async()=>{
      calls+=1;
      return new Response(JSON.stringify({books:[{bookId:`d-${calls}`,title:`磁盘书${calls}`,readUpdateTime:1730000000}]}),{status:200});
    };
    const diskStorage=createDiskShelfStorage(tmpDir);
    const ops1=createOperations(credentials,fetchImpl,{diskStorage,now:()=>nowMs});
    const initial=await ops1.executeOperation({action:'shelf'});
    assert.equal(initial.ok,true);assert.equal(initial.value.books[0].title,'磁盘书1');assert.equal(calls,1);

    // Simulate host restart with fresh in-memory cache while disk cache is still fresh (< 5 min).
    nowMs+=60_000;
    const ops2=createOperations(credentials,fetchImpl,{diskStorage,now:()=>nowMs});
    const hydrated=await ops2.executeOperation({action:'shelf'});
    assert.equal(hydrated.ok,true);assert.equal(hydrated.value.books[0].title,'磁盘书1');assert.equal(calls,1);

    // Advance past 5 min TTL on a new instance: allowStale returns cached shelf immediately and refreshes in background.
    nowMs+=SHELF_TTL_MS+60_000;
    const ops3=createOperations(credentials,fetchImpl,{diskStorage,now:()=>nowMs});
    const stale=await ops3.executeOperation({action:'shelf',allowStale:true});
    assert.equal(stale.ok,true);assert.equal(stale.value.stale,true);assert.equal(stale.value.books[0].title,'磁盘书1');
    // Follow-up normal shelf call joins the single-flight refresh started above (total calls = 2, not 3).
    const fresh=await ops3.executeOperation({action:'shelf'});
    assert.equal(fresh.ok,true);assert.equal(fresh.value.stale,undefined);assert.equal(fresh.value.books[0].title,'磁盘书2');
    assert.equal(calls,2);

    // clearKey removes the persisted disk snapshot.
    await ops3.executeOperation({action:'clearKey'});
    assert.equal(fs.readdirSync(tmpDir).length,0);
  } finally {
    fs.rmSync(tmpDir,{recursive:true,force:true});
  }
});

test('createCache evicts least-recently-used entries at capacity',async()=>{
  const cache=createCache({maxEntries:2});
  cache.set('a',1,60_000);
  cache.set('b',2,60_000);
  assert.equal(await cache.get('a',60_000,async()=>99),1); // touches 'a', making 'b' oldest
  cache.set('c',3,60_000);
  assert.equal(cache.peek('b'),undefined);
  assert.equal(cache.peek('a')?.value,1);
  assert.equal(cache.peek('c')?.value,3);
});
