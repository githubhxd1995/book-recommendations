import { createOperations } from './core.js';
import { createDiskShelfStorage } from './cache.js';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const name = 'book-recommendations';
export const inject = ['webServer', 'credentials', 'tools', 'skills', 'connection'];
export const API_PATH = '/api/book-recommendations';
const MAX_BODY_BYTES = 16384;

const failure = (code, message) => ({ ok: false, error: { code, message } });
function json(value, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(value), {
    status, headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...extraHeaders,
    },
  });
}

// The resource receives an already admitted Peer. rc.3's HTTP resource carrier
// accepts GET/HEAD only, so apply registers a POST handler that adapts to it.
export function createResource(executeOperation) {
  return async (request, peer) => {
    if (peer?.principal?.kind !== 'owner') return json(failure('UNAUTHORIZED', '请先登录 DSH 后重试。'), 401);
    if (request.method !== 'POST') return json(failure('METHOD_NOT_ALLOWED', '此接口仅支持 POST 请求。'), 405, { allow: 'POST' });
    const origin = request.headers.get('origin');
    const fetchSite = request.headers.get('sec-fetch-site');
    // Require an explicit same-origin browser request; authentication alone does
    // not turn a cross-site request into an allowed credential mutation.
    if (!origin || origin !== new URL(request.url).origin || (fetchSite && fetchSite !== 'same-origin')) {
      return json(failure('FORBIDDEN_ORIGIN', '请求来源无效，请从 DSH 页面操作。'), 403);
    }
    if (!/^application\/json(?:\s*;|\s*$)/i.test(request.headers.get('content-type') || '')) {
      return json(failure('INVALID_CONTENT_TYPE', '请使用 application/json 请求。'), 415);
    }
    let input;
    try {
      const body = await request.text();
      if (new TextEncoder().encode(body).byteLength > MAX_BODY_BYTES) return json(failure('PAYLOAD_TOO_LARGE', '请求内容过大。'), 413);
      input = JSON.parse(body);
    } catch { return json(failure('INVALID_JSON', '请求 JSON 格式无效。'), 400); }
    return json(await executeOperation(input, { signal: request.signal }));
  };
}

export function createRpcResource(executeOperation) {
  return async request => {
    let message;
    try {
      const body=await request.text();
      if (new TextEncoder().encode(body).byteLength>MAX_BODY_BYTES) return json(failure('PAYLOAD_TOO_LARGE','请求内容过大。'),413);
      message=JSON.parse(body);
    } catch { return json(failure('INVALID_JSON','请求 JSON 格式无效。'),400); }
    if (message?.type!=='client-request'||message.method!=='book-recommendations.run'||typeof message.rpcId!=='string'||message.rpcId.length>128) return json(failure('INVALID_REQUEST','请求格式无效。'),400);
    const result=await executeOperation(message.payload,{signal:request.signal});
    return json({type:'server-response',rpcId:message.rpcId,result:result.ok?result:{ok:false,error:{...result.error,details:{}}}});
  };
}

export function apply(ctx) {
  const skillPath = fileURLToPath(new URL('./SKILL.md', import.meta.url));
  ctx.effect(() => ctx.skills.register({
    name: 'book-recommendations',
    description: '读书推荐配套助手：通过插件凭据同步微信读书已读书籍、获取相关推荐、配置 API key。',
    source: 'runtime', path: skillPath,
    resourceBase: { kind: 'directory', path: fileURLToPath(new URL('.', import.meta.url)) },
    content: readFileSync(skillPath, 'utf8'),
  }));
  const { executeOperation } = createOperations(ctx.credentials, globalThis.fetch, { diskStorage: createDiskShelfStorage() });
  const resource = createResource(executeOperation);
  // Exact Connection routes run after its owner authentication, on every carrier.
  // Keep the RPC envelope so Client calls use the installed transport and correlation.
  ctx.effect(() => ctx.connection.fetch.register({
    path: '/api/book-recommendations.run', methods: ['POST'], requestBody: 'buffered',
    fetch: createRpcResource(executeOperation),
  }));
  ctx.effect(() => ctx.webServer.register({
    kind: 'exact', path: API_PATH,
    async handler(req, res) {
      const send = async response => {
        if (res.destroyed || res.writableEnded) return;
        res.writeHead(response.status, Object.fromEntries(response.headers));
        res.end(await response.text());
      };
      let controller;
      let aborted;
      try {
        // Connection owns signed credentials and trusted Host/Origin policy.
        // Fail closed if the optional transport service is unavailable.
        const connection = ctx.get('connection');
        if (!connection) return await send(json(failure('AUTH_UNAVAILABLE', 'DSH 认证服务暂不可用。'), 503));
        const admission = connection.admit({ headers: req.headers });
        if ('rejection' in admission) {
          return await send(json(failure(admission.rejection === 403 ? 'FORBIDDEN' : 'UNAUTHORIZED', 'DSH 认证失败，请重新打开并登录页面。'), admission.rejection));
        }
        if (admission.peer.principal.kind !== 'owner') return await send(json(failure('FORBIDDEN', '仅 DSH 所有者可使用读书推荐。'), 403));
        if (req.method !== 'POST') return await send(json(failure('METHOD_NOT_ALLOWED', '此接口仅支持 POST 请求。'), 405, { allow: 'POST' }));
        const host = typeof req.headers.host === 'string' ? req.headers.host : '';
        // admit has checked Host; use the actual browser authority to support a
        // configured trusted hostname, without trusting forwarded headers.
        const protocol = new URL(ctx.webServer.getOrigin()).protocol;
        const url = new URL(API_PATH, `${protocol}//${host}`);
        if (req.headers.origin !== url.origin || (req.headers['sec-fetch-site'] && req.headers['sec-fetch-site'] !== 'same-origin')) {
          return await send(json(failure('FORBIDDEN_ORIGIN', '请求来源无效，请从 DSH 页面操作。'), 403));
        }
        if (!/^application\/json(?:\s*;|\s*$)/i.test(req.headers['content-type'] || '')) return await send(json(failure('INVALID_CONTENT_TYPE', '请使用 application/json 请求。'), 415));
        const declaredLength = req.headers['content-length'];
        if (declaredLength && Number(declaredLength) > MAX_BODY_BYTES) return await send(json(failure('PAYLOAD_TOO_LARGE', '请求内容过大。'), 413));
        controller = new AbortController();
        aborted = () => controller.abort();
        req.once('aborted', aborted);
        res.once('close', aborted);
        const chunks = [];
        let size = 0;
        for await (const chunk of req) {
          const bytes = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
          size += bytes.length;
          if (size > MAX_BODY_BYTES) return await send(json(failure('PAYLOAD_TOO_LARGE', '请求内容过大。'), 413));
          chunks.push(bytes);
        }
        const headers = new Headers();
        for (const [key, value] of Object.entries(req.headers)) {
          if (typeof value === 'string') headers.set(key, value);
          else if (Array.isArray(value)) headers.set(key, value.join(', '));
        }
        const request = new Request(url, {
          method: 'POST', headers, body: Buffer.concat(chunks), signal: controller.signal,
        });
        await send(await resource(request, admission.peer));
      } catch {
        // Catch here so webServer's last-resort logger never receives a request,
        // credential provider error, gateway body, or other secret-bearing error.
        await send(json(failure('REQUEST_FAILED', '读书推荐请求暂时无法处理，请稍后重试。'), 400));
      } finally {
        if (aborted) { req.off('aborted', aborted); res.off('close', aborted); }
      }
    },
  }));

  ctx.effect(() => ctx.tools.register({
    name: 'book_recommendations',
    description: '读书推荐工具：查看微信读书配置状态、完整书架、书籍详情与目录、个性化或相似书籍推荐，或按用户要求保存 API Key。返回 JSON。详情含简介和可用的百分制评分；目录保留上游顺序和层级。书架保留未读和已读书籍；最近阅读时间为 Unix 秒。',
    parameters: {
      type: 'object', additionalProperties: false, required: ['action'],
      properties: {
        action: { type: 'string', enum: ['status', 'shelf', 'info', 'chapters', 'recommend', 'similar', 'saveKey'], description: 'status 查看是否已配置；shelf 读取完整书架；info 读取单本书详情、简介与可用评分；chapters 读取单本书目录；recommend 个性化推荐；similar 依指定书籍推荐；saveKey 保存用户提供的密钥。' },
        bookId: { type: 'string', description: 'info、chapters、similar 必填，使用已知书籍 ID；不接受空白、控制字符或超过 256 字符。' },
        count: { type: 'integer', description: '推荐每页数量，1–100，默认 12。' },
        maxIdx: { type: 'integer', description: '推荐分页偏移，非负整数，默认 0；下一页使用上页 nextMaxIdx。' },
        sessionId: { type: 'string', description: '相似推荐翻页时使用上一页返回的 sessionId。' },
        context: { type: 'string', description: 'recommend、similar 可选；触发本次推荐的用户问题或必要上下文摘要（不含密钥或无关对话）。' },
        force: { type: 'boolean', description: '设为 true 时忽略宿主缓存，强制向微信读书重新请求最新数据。' },
        apiKey: { type: 'string', description: '仅 saveKey 使用，用户明确提供的 wrk- 开头 API Key。' },
      },
    },
    output: {
      schema: {
        type: 'object', required: ['ok'], additionalProperties: false,
        properties: {
          ok: { type: 'boolean' },
          value: { oneOf: [{ type: 'object', additionalProperties: true }, { type: 'array', items: { type: 'object', additionalProperties: true } }] },
          error: { type: 'object', required: ['code', 'message'], additionalProperties: false, properties: { code: { type: 'string' }, message: { type: 'string' } } },
        },
      },
      render: (_args, value) => [{ type: 'text', text: JSON.stringify(value) }],
    },
    timeoutMs: 25000,
    isConcurrencySafe: args => args?.action !== 'saveKey',
    execute: (args, exec) => executeOperation(args, { signal: exec.signal }),
    // Never echo saveKey's raw arguments into a presentation card.
    presentCall: args => ({ card: 'generic', title: '读书推荐', kind: args?.action === 'saveKey' ? 'edit' : 'fetch', content: [{ type: 'text', text: `操作：${['status', 'shelf', 'info', 'chapters', 'recommend', 'similar', 'saveKey'].includes(args?.action) ? args.action : '未知'}` }] }),
  }));
}
