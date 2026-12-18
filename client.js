window.__ModuleLoader__.load({
  id: '@local/book-recommendations',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const zh = {
      title:'读书推荐', subtitle:'让读过的每一本，成为下一本的起点。', library:'读过的书', discover:'发现好书', settings:'连接设置', sync:'同步书架', loading:'正在加载…', retry:'重试',
      connectTitle:'连接你的阅读世界', connectText:'添加微信读书 API key，即可查看读过的书，发现与你的阅读兴趣相关的下一本。', keyLabel:'微信读书 API key', keyHelp:'密钥仅保存到 DSH 凭据存储，不会在页面回显。也支持启动环境中的 WEREAD_API_KEY。', save:'保存并同步', saveKey:'保存 API key', later:'API key 可以稍后填写。', configured:'已配置', unconfigured:'待连接', checking:'正在检查配置…', unknown:'配置状态暂不可用', close:'收起设置', invalidKey:'请输入以 wrk- 开头的 API key。',
      read:'读过', finished:'已读完', all:'全部电子书', unread:'未见阅读记录', search:'搜索书名或作者', scope:'根据书架中有阅读记录或已标记读完的电子书整理；已移出书架的历史可能不在其中。', shelfTotal:'书架条目', readTotal:'读过的电子书', finishedTotal:'读完的电子书', audioNote:'书架总数包含电子书、有声书与文章收藏入口。', empty:'这里还没有书', emptyRead:'同步后，带有阅读记录的书会出现在这里。也可以切换到「书架全部」。', emptySearch:'没有找到匹配的书，试试其他书名或作者。', open:'打开阅读', details:'查看详情', similar:'找相似的书', lastRead:'最近阅读', notRead:'未见阅读记录', noCover:'暂无封面',
      recTitle:'从你的阅读出发', recText:'微信读书根据你的阅读记录推荐，或从读过的一本书继续探索。', personal:'为你推荐', source:'推荐起点', clearSource:'查看个性化推荐', more:'加载更多', emptyRec:'暂时没有找到合适的推荐，试试从其他书出发。', related:'相似书推荐', score:'评分', hiddenRead:'已排除当前书架中有阅读记录或已读完的书', filterPending:'书架尚未同步成功，暂未排除读过的书。', filteredPage:'本页推荐已被过滤，可加载更多。', results:'当前显示', keyStored:'密钥已保存，尚未验证', connected:'同步成功', syncPending:'书架尚未同步成功，请同步或重试。', synced:'最近同步', saved:'密钥已保存。', failed:'请求失败，请稍后重试。', noDate:'尚未同步', back:'返回书架', recHint:'在「读过的书」中选择「找相似的书」，可获得围绕单本书的推荐。', count:'本'
    };
    const en = {
      title:'Book recommendations', subtitle:'Let every book lead to your next discovery.', library:'Your reading', discover:'Discover', settings:'Connection settings', sync:'Sync library', loading:'Loading…', retry:'Retry',
      connectTitle:'Connect your reading world', connectText:'Add a WeRead API key to browse your reading and discover related books.', keyLabel:'WeRead API key', keyHelp:'Your key is saved in DSH credential storage and is never displayed again. The WEREAD_API_KEY environment variable is also supported.', save:'Save and sync', saveKey:'Save API key', later:'You can add the API key later.', configured:'Configured', unconfigured:'Not connected', checking:'Checking configuration…', unknown:'Configuration status unavailable', close:'Hide settings', invalidKey:'Enter an API key starting with wrk-.',
      read:'Read', finished:'Finished', all:'All ebooks', unread:'No reading activity', search:'Search title or author', scope:'Based on ebooks with reading activity or marked finished on your shelf. Removed books may be absent.', shelfTotal:'Shelf entries', readTotal:'Ebooks read', finishedTotal:'Ebooks finished', audioNote:'Shelf entries include ebooks, audiobooks, and the saved-articles entry.', empty:'No books here yet', emptyRead:'Books with reading activity will appear after syncing. You can also view all shelf books.', emptySearch:'No matching books. Try another title or author.', open:'Open in WeRead', details:'View details', similar:'Find similar books', lastRead:'Last read', notRead:'No reading activity', noCover:'No cover',
      recTitle:'Inspired by your reading', recText:'Get recommendations based on your reading history, or explore from a book you have read.', personal:'For you', source:'Inspired by', clearSource:'Personalized recommendations', more:'Load more', emptyRec:'No recommendations found. Try another book.', related:'Similar books', score:'Rating', hiddenRead:'Books read or finished on your current shelf are excluded', filterPending:'Your shelf has not synced yet. Read books have not been excluded.', filteredPage:'This page was filtered. Load more to continue.', results:'Showing', keyStored:'Key saved; not yet verified', connected:'Synced successfully', syncPending:'Your shelf has not synced successfully. Sync or retry.', synced:'Last synced', saved:'Key saved.', failed:'Request failed. Please try again.', noDate:'Not synced yet', back:'Back to library', recHint:'Choose “Find similar books” on your reading shelf to explore related titles.', count:'books'
    };
    Object.assign(en, {err_NOT_CONFIGURED:'Add your WeRead API key in Connection settings.',err_INVALID_KEY:'Enter a valid WeRead key starting with wrk-.',err_AUTH_FAILED:'Your WeRead key was rejected. Check or replace it in Connection settings.',err_HTTP_ERROR:'The WeRead service is unavailable. Please retry.',err_NETWORK_ERROR:'Could not connect to WeRead. Check your network and retry.',err_TIMEOUT:'The request timed out. Please retry.',err_UPGRADE_REQUIRED:'WeRead requires a newer skill version. Update the skill and plugin before retrying.',err_INVALID_RESPONSE:'WeRead returned an unexpected response.',err_GATEWAY_ERROR:'WeRead could not complete the request. Check your key and retry.',err_UNAUTHORIZED:'Reopen DSH and sign in, then retry.',err_FORBIDDEN:'Access was denied. Reopen the DSH page.',err_INTERNAL_ERROR:'The operation could not be completed. Please retry.'});
    Object.assign(zh, {bookDetails:'查看详情', externalDetails:'微信读书详情', overview:'简介与评分', contents:'目录', introduction:'内容简介', noIntro:'此书暂未提供简介。', communityRating:'微信读书综合评分', ratingCount:'人评分', noRating:'暂无评分', publisher:'出版社', translator:'译者', words:'字', totalWords:'字数', noChapters:'此书暂未提供目录。', chapterSearch:'搜索目录标题', noChapterMatch:'没有匹配的章节，试试其他关键词。', expandAll:'展开全部', collapseAll:'收起全部', chapterCount:'章', freeChapter:'免费', paidChapter:'已购', lockedChapter:'付费章节', untitledChapter:'未命名章节', backResults:'返回列表', chapterHint:'目录用于浏览章节结构；阅读请使用「打开阅读」。', detailLoading:'正在读取书籍信息…', directoryLoading:'正在读取目录…', backgroundSync:'正在后台更新…', refreshRec:'刷新推荐'});
    Object.assign(en, {bookDetails:'View details', externalDetails:'WeRead details', overview:'Overview and rating', contents:'Contents', introduction:'About this book', noIntro:'No introduction is available for this book.', communityRating:'WeRead community rating', ratingCount:'ratings', noRating:'Not rated yet', publisher:'Publisher', translator:'Translator', words:'characters', totalWords:'Length', noChapters:'No table of contents is available for this book.', chapterSearch:'Search chapter titles', noChapterMatch:'No matching chapters. Try another keyword.', expandAll:'Expand all', collapseAll:'Collapse all', chapterCount:'chapters', freeChapter:'Free', paidChapter:'Purchased', lockedChapter:'Paid chapter', untitledChapter:'Untitled chapter', backResults:'Back to results', chapterHint:'Browse the chapter structure here. Use “Open in WeRead” to read.', detailLoading:'Loading book information…', directoryLoading:'Loading table of contents…', backgroundSync:'Updating in background…', refreshRec:'Refresh recommendations'});
    const css = `
.wr-page{height:100%;min-height:0;overflow:auto;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font-size:14px;line-height:1.55}
.wr-wrap{max-width:1120px;margin:0 auto;padding:32px 28px 64px}.wr-page *{box-sizing:border-box}.wr-header,.wr-row,.wr-tabs,.wr-filters,.wr-actions{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.wr-header{justify-content:space-between;margin-bottom:26px}.wr-brand{display:flex;align-items:center;gap:14px}.wr-page h1{font-size:24px;letter-spacing:-.5px;margin:0;font-weight:650}.wr-page h2{font-size:18px;margin:0 0 8px;font-weight:600}.wr-page p{margin:6px 0}.wr-muted{color:var(--dsw-alias-label-secondary)}.wr-small{font-size:12px}.wr-button,.wr-input{font:inherit;color:inherit;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;background:var(--dsw-alias-bg-layer-1)}.wr-button{cursor:pointer;padding:7px 12px;line-height:1.5}.wr-button:hover{background:var(--dsw-alias-bg-layer-2)}.wr-button:disabled{opacity:.5;cursor:wait}.wr-button:focus-visible,.wr-input:focus-visible,.wr-link:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:3px}.wr-button[data-active=true]{border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-brand-primary);background:var(--dsw-alias-bg-layer-2)}.wr-input{padding:9px 12px;width:100%;min-width:0}.wr-search{max-width:300px;margin-left:auto}.wr-tabs{gap:24px;border-bottom:1px solid var(--dsw-alias-border-l1);margin:22px 0}.wr-tab{border:0;border-radius:0;background:transparent;padding:12px 0;border-bottom:2px solid transparent}.wr-tab[data-active=true]{border-color:var(--dsw-alias-brand-primary);background:transparent}.wr-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-bottom:12px}.wr-stat{border:1px solid var(--dsw-alias-border-l1);border-radius:12px;padding:18px;background:var(--dsw-alias-bg-layer-1)}.wr-number{font-size:28px;line-height:1.2;display:block;margin-bottom:6px;font-weight:600}.wr-panel{border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);border-radius:12px;padding:24px;margin:18px 0}.wr-connect{max-width:640px;margin:52px auto}.wr-form{display:grid;gap:12px;margin-top:20px}.wr-status{font-size:12px;color:var(--dsw-alias-label-secondary)}.wr-status[data-connected=true]{color:var(--dsw-alias-state-success-primary)}.wr-error{color:var(--dsw-alias-state-error-primary);padding:12px 16px;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;margin:16px 0;display:flex;gap:12px;align-items:center;justify-content:space-between}.wr-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:16px;margin:20px 0}.wr-card{border:1px solid var(--dsw-alias-border-l1);border-radius:12px;padding:18px;display:flex;gap:16px;align-items:flex-start;background:var(--dsw-alias-bg-layer-1);min-width:0}.wr-cover{width:66px;height:92px;flex-shrink:0;background:var(--dsw-alias-bg-layer-2);border-radius:4px;object-fit:cover;color:var(--dsw-alias-label-secondary);display:flex;align-items:center;justify-content:center;text-align:center;font-size:11px;padding:3px}.wr-bookbody{min-width:0;flex:1}.wr-title{font-size:15px;font-weight:600;margin:0 0 4px;overflow-wrap:anywhere}.wr-author{font-size:12px;overflow-wrap:anywhere}.wr-tag{display:inline-block;font-size:11px;background:var(--dsw-alias-bg-layer-2);border-radius:5px;padding:2px 6px;margin:6px 6px 3px 0;color:var(--dsw-alias-label-secondary)}.wr-card .wr-actions{gap:10px;margin-top:12px}.wr-card .wr-button{font-size:12px;padding:4px 8px}.wr-link{color:var(--dsw-alias-brand-primary);text-decoration:none;font-size:12px}.wr-link:hover{text-decoration:underline}.wr-reason{font-size:12px;margin-top:8px!important;color:var(--dsw-alias-label-secondary);display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}.wr-empty{padding:56px 20px;text-align:center;color:var(--dsw-alias-label-secondary)}.wr-empty h2{color:var(--dsw-alias-label-primary)}.wr-filters{margin:24px 0 8px}.wr-seed{border-left:3px solid var(--dsw-alias-brand-primary);padding-left:16px;margin:20px 0}.wr-footer{display:flex;justify-content:center;margin-top:24px}@media(max-width:600px){.wr-wrap{padding:20px 16px 40px}.wr-header{align-items:flex-start}.wr-search{max-width:none;flex-basis:100%}.wr-stats{gap:8px}.wr-stat{padding:12px}.wr-number{font-size:24px}.wr-grid{grid-template-columns:1fr}.wr-connect{margin:28px auto}.wr-panel{padding:18px}}
`;
    const detailCss = `
.wr-detail-head{display:flex;align-items:flex-start;gap:20px;margin:24px 0}.wr-detail-cover{width:92px;height:130px;flex-shrink:0;object-fit:cover;border-radius:5px;background:var(--dsw-alias-bg-layer-2)}.wr-detail-title{font-size:23px!important;overflow-wrap:anywhere}.wr-detail-intro{white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.9}.wr-rating{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin:12px 0}.wr-rating strong{font-size:30px;font-weight:600;color:var(--dsw-alias-brand-primary)}.wr-meta{display:flex;gap:8px 24px;flex-wrap:wrap;padding:0;font-size:13px}.wr-meta div{display:flex;gap:8px}.wr-meta dt{color:var(--dsw-alias-label-secondary)}.wr-meta dd{margin:0;overflow-wrap:anywhere}.wr-toc,.wr-toc ul{list-style:none;margin:0;padding:0}.wr-toc ul{padding-inline-start:20px;border-inline-start:1px solid var(--dsw-alias-border-l1);margin-inline-start:10px}.wr-chapter-row{padding:10px 4px;border-bottom:1px solid var(--dsw-alias-border-l1);display:flex;gap:8px;align-items:baseline;flex-wrap:wrap}.wr-chapter-title{color:inherit;font:inherit;text-align:start;overflow-wrap:anywhere;flex:1;min-width:0}.wr-chapter-toggle{border:0;background:transparent;cursor:pointer;padding:0}.wr-chapter-toggle:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:3px}.wr-chapter-number{font-size:11px;color:var(--dsw-alias-label-secondary)}.wr-detail-tools{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:16px 0}.wr-detail-tools .wr-input{max-width:320px}.wr-detail-section{min-width:0}.wr-detail-section h2:focus{outline:0}@media(max-width:600px){.wr-detail-head{gap:14px}.wr-detail-cover{width:72px;height:102px}.wr-detail-title{font-size:20px!important}.wr-toc ul{padding-inline-start:12px;margin-inline-start:4px}.wr-detail-tools .wr-input{max-width:none}}
`;
    function Icon({size=26}) {
      return h('svg',{width:size,height:size,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.6,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},h('path',{d:'M12 5c-3-2-6-2-9-1v15c3-1 6-1 9 1 3-2 6-2 9-1V4c-3-1-6-1-9 1Zm0 0v15M6 8h3M6 11h3M15 8h3M15 11h3'}));
    }
    function safeUrl(value, image=false) {
      if (typeof value !== 'string') return undefined;
      try { const u = new URL(value); return (['https:','http:'].includes(u.protocol) || (!image && u.protocol === 'weread:')) ? value : undefined; } catch { return undefined; }
    }
    function date(value) {
      if (!Number.isFinite(Number(value)) || Number(value)<=0) return '';
      const d = new Date(Number(value)*1000);
      return Number.isNaN(d.getTime()) ? '' : new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).format(d);
    }
    function dateTime(value) {
      if (!value) return '';
      const ms = typeof value === 'number' ? (value < 1e12 ? value * 1000 : value) : Date.parse(value);
      if (!Number.isFinite(ms) || ms <= 0) return '';
      const d = new Date(ms);
      return Number.isNaN(d.getTime()) ? '' : new Intl.DateTimeFormat('sv-SE',{year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false}).format(d);
    }
    return {
      inject:['slots','locale','connection'],
      apply(ctx) {
        const DETAIL_CACHE_TTL_MS = 60 * 60_000;
        const DETAIL_CACHE_MAX = 100;
        // In-memory panel snapshot kept across sidebar unmounts; never persisted to localStorage.
        const clientCache = {connected:null,shelf:null,rec:null,seed:null,tab:'library',filter:'read',query:'',details:new Map()};
        function clearClientCache() {
          clientCache.connected=null;clientCache.shelf=null;clientCache.rec=null;clientCache.seed=null;
          clientCache.tab='library';clientCache.filter='read';clientCache.query='';clientCache.details.clear();
        }
        function getCachedDetail(bookId, kind) {
          const entry = clientCache.details.get(bookId);
          if (!entry) return null;
          const ts = kind === 'overview' ? entry.infoAt : entry.chaptersAt;
          const val = kind === 'overview' ? entry.info : entry.chapters;
          if (val !== null && val !== undefined && ts && (Date.now() - ts) < DETAIL_CACHE_TTL_MS) {
            clientCache.details.delete(bookId);clientCache.details.set(bookId, entry);
            return val;
          }
          return null;
        }
        function setCachedDetail(bookId, kind, value) {
          const entry = clientCache.details.get(bookId) || {info:null,chapters:null,infoAt:0,chaptersAt:0};
          if (kind === 'overview') { entry.info = value; entry.infoAt = Date.now(); }
          else { entry.chapters = value; entry.chaptersAt = Date.now(); }
          clientCache.details.delete(bookId);clientCache.details.set(bookId, entry);
          while (clientCache.details.size > DETAIL_CACHE_MAX) {
            const oldest = clientCache.details.keys().next();
            if (oldest.done) break;
            clientCache.details.delete(oldest.value);
          }
        }
        async function request(action, args={}, signal) {
          const controller = new AbortController();
          const abort = () => controller.abort();
          if (signal?.aborted) { const e = new Error('操作已取消。'); e.code='CANCELLED'; throw e; }
          signal?.addEventListener('abort',abort,{once:true});
          let timer;
          try {
            const deadline = new Promise((_,reject) => { timer=setTimeout(()=>{controller.abort();const e=new Error('连接超时，请重试或填写 API key。');e.code='TIMEOUT';reject(e);}, action==='status'?8000:25000); });
            const result = await Promise.race([ctx.connection.rpc.call('/api', 'book-recommendations.run', {action,...args}, controller.signal), deadline]);
            if (!result.ok) { const e = new Error(result.error?.message || '读书推荐请求失败。'); e.code=result.error?.code; throw e; }
            return result.value;
          } finally { clearTimeout(timer);signal?.removeEventListener('abort',abort); }
        }
        ctx.effect(()=>ctx.locale.register('book-recommendations','zh',zh));
        ctx.effect(()=>ctx.locale.register('book-recommendations','en',en));
        const t=ctx.locale.bind('book-recommendations');
        function errorText(e) {
          const english=ctx.locale.getSnapshot().active.startsWith('en');
          return (english?(en['err_'+e.code]?t('err_'+e.code):t('failed')):(e.code?e.message:t('failed')))+(e.code?` (${e.code})`:'');
        }
        function BookCard({book,index,recommendation,busy,onDetails,onSimilar,triggerRef}) {
          const [broken,setBroken]=React.useState(false);
          const cover=safeUrl(book.cover,true),reader=safeUrl(book.readerLink),link=reader||safeUrl(book.deepLink),linkLabel=t(reader?'open':'externalDetails');
          const button=(label,onClick,extra={})=>h('button',{type:'button',className:'wr-button',onClick,...extra},label);
          return h('article',{className:'wr-card'},cover&&!broken?h('img',{className:'wr-cover',src:cover,alt:'',loading:'lazy',referrerPolicy:'no-referrer',onError:()=>setBroken(true)}):h('div',{className:'wr-cover'},t('noCover')),
            h('div',{className:'wr-bookbody'},h('h3',{className:'wr-title'},`${index+1}. ${book.title||'—'}`),h('div',{className:'wr-muted wr-author'},book.author||'—'),
              !recommendation&&h('span',{className:'wr-tag'},Number(book.finishReading)===1?t('finished'):date(book.readUpdateTime)?t('read'):t('notRead')),
              typeof book.category==='string'&&book.category&&h('span',{className:'wr-tag'},book.category),
              recommendation&&typeof book.newRating==='number'&&Number.isFinite(book.newRating)&&book.newRatingCount!==0&&h('span',{className:'wr-tag'},`${t('score')} ${book.newRating}/100`),
              !recommendation&&date(book.readUpdateTime)&&h('div',{className:'wr-muted wr-small'},`${t('lastRead')} ${date(book.readUpdateTime)}`),
              recommendation&&(book.reason||book.intro)&&h('p',{className:'wr-reason'},book.reason||book.intro),
              h('div',{className:'wr-actions'},button(t('bookDetails'),()=>onDetails(book),{ref:triggerRef,'aria-label':`${t('bookDetails')} · ${book.title}`}),
                !recommendation&&button(t('similar'),()=>onSimilar(book),{disabled:!!busy,'aria-label':`${t('similar')} · ${book.title}`}),
                link&&h('a',{className:'wr-link',href:link,target:'_blank',rel:'noopener noreferrer','aria-label':`${linkLabel} · ${book.title}`},linkLabel))));
        }
        function BookDetails({book,onBack}) {
          const [view,setView]=React.useState('overview');
          const [info,setInfo]=React.useState(()=>getCachedDetail(book.bookId,'overview'));
          const [directory,setDirectory]=React.useState(()=>getCachedDetail(book.bookId,'chapters'));
          const [errors,setErrors]=React.useState({}),[attempt,setAttempt]=React.useState(0),[query,setQuery]=React.useState(''),[collapsed,setCollapsed]=React.useState(new Set()),[broken,setBroken]=React.useState(false);
          const heading=React.useRef(null);
          React.useEffect(()=>{heading.current?.focus({preventScroll:true});heading.current?.scrollIntoView({block:'start'});},[]);
          React.useEffect(()=>{
            if(view==='overview'?info!==null:directory!==null)return;
            const controller=new AbortController();
            setErrors(previous=>({...previous,[view]:null}));
            request(view==='overview'?'info':'chapters',{bookId:book.bookId},controller.signal).then(value=>{
              if(controller.signal.aborted)return;
              if(view==='overview'){setCachedDetail(book.bookId,'overview',value.book);setInfo(value.book);}
              else{setCachedDetail(book.bookId,'chapters',value.chapters);setDirectory(value.chapters);}
            }).catch(e=>{if(!controller.signal.aborted)setErrors(previous=>({...previous,[view]:errorText(e)}));});
            return ()=>controller.abort();
          },[view,attempt,book.bookId]);
          const button=(label,onClick,extra={})=>h('button',{type:'button',className:'wr-button',onClick,...extra},label);
          const current=info||book,cover=safeUrl(current.cover,true),reader=safeUrl(current.readerLink),link=reader||safeUrl(current.deepLink);
          const loaded=view==='overview'?info!==null:directory!==null,issue=errors[view];
          const nodes=[];const stack=[];
          for(const [index,chapter] of (directory||[]).entries()) {
            const level=Math.min(16,Math.max(1,Number(chapter.level)||1));
            const node={chapter,index,level,children:[]};while(stack.length&&stack[stack.length-1].level>=level)stack.pop();
            if(stack.length)stack[stack.length-1].children.push(node);else nodes.push(node);stack.push(node);
          }
          const keyword=query.trim().toLocaleLowerCase();
          function filterNodes(items) {return items.flatMap(node=>{
            if(!keyword||(node.chapter.title||'').toLocaleLowerCase().includes(keyword))return [node];
            const children=filterNodes(node.children);return children.length?[{...node,children}]:[];
          });}
          const filtered=filterNodes(nodes);
          function renderNodes(items) {return items.map(node=>{
            const c=node.chapter,hasChildren=node.children.length>0,expanded=!!keyword||!collapsed.has(node.index);
            const title=c.title||t('untitledChapter');
            const status=c.paid===1?t('paidChapter'):c.price===0?t('freeChapter'):typeof c.price==='number'&&c.price>0?t('lockedChapter'):'';
            return h('li',{key:`${node.index}:${c.chapterUid??''}`},h('div',{className:'wr-chapter-row'},
              hasChildren?button(`${expanded?'▾':'▸'} ${title}`,()=>setCollapsed(previous=>{const next=new Set(previous);if(next.has(node.index))next.delete(node.index);else next.add(node.index);return next;}),{className:'wr-chapter-title wr-chapter-toggle','aria-expanded':expanded,disabled:!!keyword}):h('span',{className:'wr-chapter-title'},title),
              typeof c.wordCount==='number'&&h('span',{className:'wr-chapter-number'},`${c.wordCount.toLocaleString()} ${t('words')}`),status&&h('span',{className:'wr-tag'},status)),
              hasChildren&&expanded&&h('ul',null,renderNodes(node.children)));
          });}
          return h('section',{className:'wr-detail-section','aria-label':t('bookDetails')},h('div',{className:'wr-actions'},button(`← ${t('backResults')}`,onBack)),
            h('div',{className:'wr-detail-head'},cover&&!broken?h('img',{className:'wr-detail-cover',src:cover,alt:'',referrerPolicy:'no-referrer',onError:()=>setBroken(true)}):h(Icon,{size:64}),h('div',null,h('h2',{className:'wr-detail-title',tabIndex:-1,ref:heading},current.title||'—'),h('p',{className:'wr-muted'},current.author||'—'),current.category&&h('span',{className:'wr-tag'},current.category),link&&h('div',null,h('a',{className:'wr-link',href:link,target:'_blank',rel:'noopener noreferrer'},t(reader?'open':'externalDetails'))))),
            h('nav',{className:'wr-tabs','aria-label':t('bookDetails')},...['overview','contents'].map(name=>button(t(name),()=>setView(name==='overview'?'overview':'chapters'),{key:name,className:'wr-button wr-tab','data-active':view===(name==='overview'?'overview':'chapters'),'aria-current':view===(name==='overview'?'overview':'chapters')?'page':undefined}))),
            issue?h('div',{className:'wr-error',role:'alert'},h('span',null,issue),button(t('retry'),()=>setAttempt(x=>x+1))):!loaded?h('p',{role:'status',className:'wr-muted'},t(view==='overview'?'detailLoading':'directoryLoading')):view==='overview'?h(React.Fragment,null,
              h('section',{className:'wr-panel'},h('h2',null,t('communityRating')),h('div',{className:'wr-rating'},typeof info.newRating==='number'&&info.newRatingCount!==0?h(React.Fragment,null,h('strong',null,info.newRating),h('span',{className:'wr-muted'},'/ 100')):h('span',{className:'wr-muted'},t('noRating')),typeof info.newRatingCount==='number'&&h('span',{className:'wr-muted wr-small'},`${info.newRatingCount.toLocaleString()} ${t('ratingCount')}`),info.newRatingDetail?.title&&h('span',{className:'wr-tag'},info.newRatingDetail.title)),
                h('dl',{className:'wr-meta'},...[['translator',info.translator],['publisher',info.publisher],['ISBN',info.isbn],['totalWords',typeof info.wordCount==='number'?`${info.wordCount.toLocaleString()} ${t('words')}`:'']].filter(([,value])=>value).map(([label,value])=>h('div',{key:label},h('dt',null,label==='ISBN'?'ISBN':t(label)),h('dd',null,value))))),
              h('section',{className:'wr-panel'},h('h2',null,t('introduction')),h('p',{className:info.intro?'wr-detail-intro':'wr-muted'},info.intro||t('noIntro')))):
              h(React.Fragment,null,h('p',{className:'wr-muted wr-small'},t('chapterHint')),directory.length>0&&h('div',{className:'wr-detail-tools'},h('input',{type:'search',className:'wr-input',value:query,onChange:e=>setQuery(e.target.value),placeholder:t('chapterSearch'),'aria-label':t('chapterSearch')}),button(t('expandAll'),()=>setCollapsed(new Set()),{disabled:!!keyword}),button(t('collapseAll'),()=>setCollapsed(new Set(directory.map((_,i)=>i))),{disabled:!!keyword}),h('span',{className:'wr-muted wr-small'},`${directory.length} ${t('chapterCount')}`)),
                !directory.length?h('p',{className:'wr-empty'},t('noChapters')):!filtered.length?h('p',{className:'wr-empty',role:'status'},t('noChapterMatch')):h('ul',{className:'wr-toc'},renderNodes(filtered))));
        }
        function Page({settingsOnly=false} = {}) {
          React.useSyncExternalStore(fn=>ctx.locale.subscribe(fn),()=>ctx.locale.getSnapshot());
          const hasCachedShelf=!settingsOnly&&Boolean(clientCache.shelf);
          const [connected,setConnected]=React.useState(settingsOnly?null:clientCache.connected),[showSettings,setShowSettings]=React.useState(settingsOnly),[key,setKey]=React.useState('');
          const [tab,setTab]=React.useState(settingsOnly?'library':clientCache.tab),[filter,setFilter]=React.useState(settingsOnly?'read':clientCache.filter),[query,setQuery]=React.useState(settingsOnly?'':clientCache.query);
          const [shelf,setShelf]=React.useState(settingsOnly?null:clientCache.shelf),[rec,setRec]=React.useState(settingsOnly?null:clientCache.rec),[seed,setSeed]=React.useState(settingsOnly?null:clientCache.seed);
          const [busy,setBusy]=React.useState(hasCachedShelf?'':'status'),[backgroundSync,setBackgroundSync]=React.useState(false),[error,setError]=React.useState(null),[selected,setSelected]=React.useState(null);
          const detailTriggers=React.useRef(new Map()),returnBook=React.useRef(null),pageRoot=React.useRef(null),returnScroll=React.useRef(0),shelfRef=React.useRef(shelf);
          shelfRef.current=shelf;
          React.useEffect(()=>{if(!settingsOnly){clientCache.connected=connected;clientCache.shelf=shelf;clientCache.rec=rec;clientCache.seed=seed;clientCache.tab=tab;clientCache.filter=filter;clientCache.query=query;}},[settingsOnly,connected,shelf,rec,seed,tab,filter,query]);
          React.useEffect(()=>{if(!selected&&returnBook.current){if(pageRoot.current)pageRoot.current.scrollTop=returnScroll.current;detailTriggers.current.get(returnBook.current)?.focus({preventScroll:true});}},[selected]);
          function openDetails(book) {returnBook.current=book.bookId;returnScroll.current=pageRoot.current?.scrollTop||0;setSelected(book);}
          const active=React.useRef(null), bgActive=React.useRef(null), retryOperation=React.useRef(null);
          React.useEffect(()=>()=>{active.current?.abort();bgActive.current?.abort();},[]);
          function task(name,work) {
            active.current?.abort(); const controller=new AbortController(); active.current=controller;
            setBusy(name); setError(null);
            retryOperation.current=()=>task(name,work);
            return work(controller.signal).then(()=>{if(active.current===controller)retryOperation.current=null;}).catch(e=>{if(!controller.signal.aborted){if(['NOT_CONFIGURED','INVALID_KEY','AUTH_FAILED'].includes(e.code)||!shelfRef.current)setShowSettings(true);setError(errorText(e));}}).finally(()=>{if(active.current===controller)setBusy('');});
          }
          function revalidateShelfInBackground() {
            bgActive.current?.abort();
            const controller=new AbortController();
            bgActive.current=controller;
            setBackgroundSync(true);
            request('shelf',{},controller.signal).then(fresh=>{
              if(controller.signal.aborted)return;
              clientCache.shelf=fresh;
              setShelf(fresh);
            }).catch(e=>{
              if(controller.signal.aborted)return;
              if(['NOT_CONFIGURED','INVALID_KEY','AUTH_FAILED'].includes(e.code)){
                clearClientCache();setConnected(e.code==='AUTH_FAILED');setShelf(null);setRec(null);setSeed(null);setSelected(null);setShowSettings(true);setError(errorText(e));
              }
            }).finally(()=>{if(bgActive.current===controller)setBackgroundSync(false);});
          }
          async function sync(signal,{force=false,allowStale=false}={}) {
            if(force){bgActive.current?.abort();setBackgroundSync(false);}
            const value=await request('shelf',{...(force?{force:true}:{}),...(allowStale?{allowStale:true}:{})},signal);
            if(signal.aborted)return;
            const clean={...value};delete clean.stale;
            clientCache.shelf=clean;
            setShelf(clean);
            if(value.stale)revalidateShelfInBackground();
          }
          React.useEffect(()=>{
            if(settingsOnly){
              task('status',async signal=>{const s=await request('status',{},signal);if(signal.aborted)return;setConnected(s.configured);});
              return;
            }
            if(hasCachedShelf){
              const controller=new AbortController();
              bgActive.current=controller;
              request('status',{},controller.signal).then(async s=>{
                if(controller.signal.aborted)return;
                clientCache.connected=s.configured;setConnected(s.configured);
                if(!s.configured){clearClientCache();setConnected(false);setShelf(null);setRec(null);setSeed(null);setSelected(null);setShowSettings(true);return;}
                const value=await request('shelf',{allowStale:true},controller.signal);
                if(controller.signal.aborted)return;
                const clean={...value};delete clean.stale;
                clientCache.shelf=clean;setShelf(clean);
                if(value.stale)revalidateShelfInBackground();
              }).catch(e=>{
                if(controller.signal.aborted)return;
                if(['NOT_CONFIGURED','INVALID_KEY','AUTH_FAILED'].includes(e.code)){setShowSettings(true);setError(errorText(e));}
              });
              return;
            }
            task('status',async signal=>{const s=await request('status',{},signal);if(signal.aborted)return;clientCache.connected=s.configured;setConnected(s.configured);if(s.configured)await sync(signal,{allowStale:true});});
          },[]);
          function loadRec(book=null,more=false,force=false) {
            if(busy)return;
            setTab('discover');setSeed(book);if(!more)setRec(null);
            task('recommend',async signal=>{
              const value=await request(book?'similar':'recommend',{count:12,maxIdx:more?(rec?.nextMaxIdx??0):0,...(book?{bookId:book.bookId}:{}),...(more&&rec?.sessionId?{sessionId:rec.sessionId}:{}),...(force?{force:true}:{})},signal);
              if(signal.aborted)return;
              setRec(previous=>{const next={...value,books:more?[...new Map([...(previous?.books||[]),...(value.books||[])].map(b=>[b.bookId,b])).values()]:(value.books||[])};clientCache.rec=next;return next;});
            });
          }
          function save(event) {
            event.preventDefault();if(busy&&busy!=='status')return;
            if(!/^wrk-[A-Za-z0-9_-]+$/.test(key.trim())){retryOperation.current=null;setError(t('invalidKey'));return;}
            const supplied=key.trim();
            task('save',async signal=>{bgActive.current?.abort();setBackgroundSync(false);await request('saveKey',{apiKey:supplied},signal);clearClientCache();clientCache.connected=true;setKey('');setShelf(null);setRec(null);setSeed(null);setSelected(null);setConnected(true);setShowSettings(settingsOnly);setTab('library');if(!settingsOnly)await sync(signal,{force:true});});
          }
          function button(label,click,props={}) {return h('button',{type:'button',className:'wr-button',onClick:click,...props},label);}
          function settings() {return h('section',{className:'wr-panel '+(!connected?'wr-connect':''),style:settingsOnly?{margin:'12px 0'}:undefined},h(Icon,{size:36}),h('h2',null,t('connectTitle')),h('p',{className:'wr-muted'},t('connectText')),h('form',{className:'wr-form',onSubmit:save},h('label',{htmlFor:'wr-key'},t('keyLabel')),h('input',{id:'wr-key',className:'wr-input',type:'password',autoComplete:'new-password',value:key,onChange:e=>setKey(e.target.value),placeholder:'wrk-…',spellCheck:false,disabled:!!busy&&busy!=='status','aria-invalid':!!error,'aria-describedby':error?'wr-key-help wr-error':'wr-key-help'}),h('p',{id:'wr-key-help',className:'wr-muted wr-small'},t('keyHelp')),h('div',{className:'wr-row'},h('button',{type:'submit',className:'wr-button',disabled:(!!busy&&busy!=='status')||!key.trim()},busy==='save'?t('loading'):t(settingsOnly?'saveKey':'save')),connected&&!settingsOnly&&button(t('close'),()=>setShowSettings(false)))),!connected&&h('p',{className:'wr-muted wr-small'},t('later')));}
          const books=shelf?.books||[],readBooks=books.filter(b=>Number(b.finishReading)===1||Number(b.readUpdateTime)>0);
          const finished=books.filter(b=>Number(b.finishReading)===1), unread=books.filter(b=>Number(b.finishReading)!==1&&Number(b.readUpdateTime)<=0);
          const visible=(filter==='all'?books:filter==='finished'?finished:filter==='unread'?unread:readBooks).filter(b=>`${b.title||''} ${b.author||''}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())).sort((a,b)=>Number(b.readUpdateTime||0)-Number(a.readUpdateTime||0));
          const readIds=new Set(readBooks.map(b=>String(b.bookId)));
          const recommendations=(rec?.books||[]).filter(b=>!readIds.has(String(b.bookId)));
          const statusText=connected===null?t(busy==='status'?'checking':'unknown'):t(connected?(shelf?'connected':'keyStored'):'unconfigured');
          return h('div',{className:'wr-page',ref:pageRoot,style:settingsOnly?{height:'auto',overflow:'visible'}:undefined},h('style',null,css+detailCss),h('div',{className:'wr-wrap',style:settingsOnly?{padding:'12px 0',maxWidth:'none'}:undefined},
            !settingsOnly&&h('header',{className:'wr-header'},h('div',{className:'wr-brand'},h(Icon,{size:34}),h('div',null,h('h1',null,t('title')),h('p',{className:'wr-muted wr-small'},t('subtitle')))),h('div',{className:'wr-row'},h('span',{className:'wr-status',role:'status','data-connected':connected===true},statusText),!settingsOnly&&button(t('settings'),()=>setShowSettings(v=>!v),{'aria-expanded':showSettings||connected!==true}),connected&&!settingsOnly&&button(busy==='sync'?t('loading'):t('sync'),()=>task('sync',signal=>sync(signal,{force:true})),{disabled:!!busy}))),
            error&&h('div',{className:'wr-error',role:'alert',id:'wr-error'},h('span',null,error),retryOperation.current&&button(t('retry'),()=>retryOperation.current?.(),{disabled:!!busy})),
            connected===null&&busy&&h('p',{role:'status'},t('checking')),
            settingsOnly&&h('p',{role:'status',className:'wr-muted'},statusText),
            (connected!==true||showSettings||settingsOnly)&&settings(),
            selected&&!settingsOnly&&h(BookDetails,{key:selected.bookId,book:selected,onBack:()=>setSelected(null)}),
            connected&&!settingsOnly&&h('div',{hidden:!!selected},
              h('div',{className:'wr-stats'},[[t('shelfTotal'),shelf?.totals?.shelf],[t('readTotal'),shelf?readBooks.length:null],[t('finishedTotal'),shelf?finished.length:null]].map(([label,value])=>h('div',{className:'wr-stat',key:label},h('strong',{className:'wr-number'},value??'—'),h('span',{className:'wr-muted wr-small'},label)))),
              h('div',{className:'wr-muted wr-small'},t('audioNote')),
              h('nav',{className:'wr-tabs','aria-label':t('title')},button(t('library'),()=>setTab('library'),{className:'wr-button wr-tab','data-active':tab==='library','aria-current':tab==='library'?'page':undefined}),button(t('discover'),()=>{setTab('discover');if(!rec&&!busy)loadRec(seed);},{className:'wr-button wr-tab',disabled:!!busy,'data-active':tab==='discover','aria-current':tab==='discover'?'page':undefined})),
              tab==='library'?h(React.Fragment,null,h('p',{className:'wr-muted wr-small'},t('scope')),h('div',{className:'wr-filters'},...['read','finished','unread','all'].map(f=>button(`${t(f)} · ${f==='all'?books.length:f==='finished'?finished.length:f==='unread'?unread.length:readBooks.length}`,()=>setFilter(f),{key:f,'data-active':filter===f,'aria-pressed':filter===f})),h('input',{className:'wr-input wr-search',type:'search',value:query,onChange:e=>setQuery(e.target.value),placeholder:t('search'),'aria-label':t('search')})),h('p',{className:'wr-muted wr-small',role:'status','aria-live':'polite'},`${t('results')} ${visible.length} ${t('count')}`),['sync','status','save'].includes(busy)&&!shelf&&h('p',{role:'status',className:'wr-muted'},t('loading')),!shelf?h('p',{className:'wr-muted'},busy?t('loading'):t('syncPending')):visible.length?h('div',{className:'wr-grid'},visible.map((b,i)=>h(BookCard,{key:b.bookId,book:b,index:i,busy,onDetails:openDetails,onSimilar:loadRec,triggerRef:node=>{if(node)detailTriggers.current.set(b.bookId,node);else detailTriggers.current.delete(b.bookId);}}))):h('div',{className:'wr-empty'},h('h2',null,t('empty')),h('p',null,t(query?'emptySearch':'emptyRead'))),h('p',{className:'wr-muted wr-small',role:'status','aria-live':'polite'},`${t('synced')} · ${shelf?.syncedAt?dateTime(shelf.syncedAt):t('noDate')}${backgroundSync?` · ${t('backgroundSync')}`:''}`)):
              h(React.Fragment,null,h('h2',null,t('recTitle')),h('p',{className:'wr-muted'},t('recText')),h('p',{className:'wr-muted wr-small'},t('recHint')),seed?h('div',{className:'wr-seed'},h('div',{className:'wr-muted wr-small'},t('source')),h('strong',null,seed.title),h('div',{className:'wr-actions'},button(t('refreshRec'),()=>loadRec(seed,false,true),{disabled:!!busy}),button(t('clearSource'),()=>loadRec(null),{disabled:!!busy}),button(t('back'),()=>setTab('library')))):h('div',{className:'wr-actions'},h('span',{className:'wr-tag'},t('personal')),button(t('refreshRec'),()=>loadRec(null,false,true),{disabled:!!busy})),h('p',{className:'wr-muted wr-small'},t(shelf?'hiddenRead':'filterPending')),h('p',{className:'wr-muted wr-small',role:'status','aria-live':'polite'},`${t('results')} ${recommendations.length} ${t('count')}`),recommendations.length>0&&h('div',{className:'wr-grid'},recommendations.map((b,i)=>h(BookCard,{key:b.bookId,book:b,index:i,recommendation:true,busy,onDetails:openDetails,onSimilar:loadRec,triggerRef:node=>{if(node)detailTriggers.current.set(b.bookId,node);else detailTriggers.current.delete(b.bookId);}}))),busy==='recommend'?h('div',{className:'wr-empty',role:'status'},t('loading')):rec&&!recommendations.length?h('div',{className:'wr-empty'},t(rec.hasMore?'filteredPage':'emptyRec')):null,h('div',{className:'wr-footer'},rec?.hasMore&&button(t('more'),()=>loadRec(seed,true),{disabled:!!busy}))))));
        }
        function Configuration({view}) {
          return view==='summary'?h('span',null,t('settings')):h(Page,{settingsOnly:true});
        }
        ctx.slots.inject('plugins.bundle.config',()=>ctx.slots.register({name:'plugins.bundle.config',key:'@local/book-recommendations'},Configuration));
        ctx.slots.inject('main',()=>ctx.slots.register({name:'main',key:'book-recommendations'},Page));
        ctx.slots.inject('sidebar.panellist',()=>ctx.slots.register({name:'sidebar.panellist',id:'book-recommendations',order:20,label:()=>t('title')},Icon));
      }
    };
  }
});
