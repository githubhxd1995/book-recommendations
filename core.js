// Shared Host operations. This module has no Cordis dependencies and makes no requests on import.
import { accountHash, createCache } from './cache.js';

export const GATEWAY_URL = 'https://i.weread.qq.com/api/agent/gateway';
export const SKILL_VERSION = '1.0.6';
// Keep credential key stable across plugin rename so previously saved API keys remain usable.
export const CREDENTIAL_KEY = 'weread-library/api-key';
export const KEY_REFERENCE = 'WEREAD_API_KEY';
const TIMEOUT_MS = 20000;
export const SHELF_TTL_MS = 5 * 60_000;
export const SHELF_STALE_MAX_AGE_MS = 24 * 60 * 60_000;
export const RECOMMEND_TTL_MS = 10 * 60_000;
export const BOOK_DETAIL_TTL_MS = 60 * 60_000;

class OperationError extends Error {
  constructor(code, message) { super(message); this.code = code; }
}
const fail = (code, message) => { throw new OperationError(code, message); };
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const text = value => typeof value === 'string' ? value : '';
const number = value => Number.isFinite(Number(value)) ? Number(value) : 0;
const own = (value, key) => Object.prototype.hasOwnProperty.call(value, key);

export function normalizeBook(value) {
  const book = object(value) ? value : {};
  const result = {
    bookId: typeof book.bookId === 'string' || typeof book.bookId === 'number' ? String(book.bookId) : '',
    title: text(book.title), author: text(book.author), cover: text(book.cover),
    category: text(book.category), readUpdateTime: number(book.readUpdateTime),
    finishReading: number(book.finishReading) === 1 ? 1 : 0, deepLink: text(book.deepLink), readerLink: text(book.readerLink),
  };
  // Preserve documented discovery fields only; never pass an arbitrary gateway response through.
  for (const key of ['intro', 'reason']) if (typeof book[key] === 'string') result[key] = book[key];
  copyRating(result, book);
  for (const key of ['newRatingCount', 'readingCount', 'searchIdx']) copyNumber(result, book, key, 0, Number.MAX_SAFE_INTEGER, true);
  return result;
}

function validBookId(value) {
  if (typeof value !== 'string' || !value.trim() || value.length > 256 || /[\u0000-\u001f]/.test(value)) {
    fail('INVALID_ARGUMENT', '此操作需要有效的 bookId。');
  }
  return value.trim();
}

// Missing, null, blank, and boolean values are not numeric observations.
function optionalNumber(value, minimum = 0, maximum = Number.MAX_SAFE_INTEGER, integral = false) {
  if (typeof value !== 'number' && (typeof value !== 'string' || !value.trim())) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= minimum && parsed <= maximum && (!integral || Number.isSafeInteger(parsed)) ? parsed : undefined;
}
function copyNumber(target, source, key, minimum = 0, maximum = Number.MAX_SAFE_INTEGER, integral = false) {
  const value = optionalNumber(source[key], minimum, maximum, integral);
  if (value !== undefined) target[key] = value;
}
// Official detail renderer divides the stored score by ten and displays '%':
// https://weread-1258476243.file.myqcloud.com/web/book-detail/27cc1e6.js
// Verified example: https://weread.qq.com/book-detail?type=1&v=088320005ced5c088746c42
// The raw 0..1000 scale applies to every value, including scores below 100.
function copyRating(target, source) {
  const raw = optionalNumber(source.newRating, 0, 1000);
  if (raw !== undefined) {
    target.newRatingRaw = raw;
    target.newRating = raw / 10;
  }
}
function responseBookId(value) {
  if (typeof value === 'string' && value.trim()) return value.trim();
  if (typeof value === 'number' && Number.isSafeInteger(value) && value >= 0) return String(value);
  return undefined;
}
function normalizeDetail(data, requestedId) {
  if (!Object.keys(data).length) fail('NOT_FOUND', '暂未找到这本书的详情。');
  const bookId = responseBookId(data.bookId);
  if (!bookId || bookId !== requestedId || typeof data.title !== 'string' || !data.title.trim()) {
    fail('INVALID_RESPONSE', '微信读书详情数据缺少有效书籍信息。');
  }
  const book = { bookId };
  for (const key of ['title', 'author', 'translator', 'cover', 'intro', 'category', 'publisher', 'publishTime', 'isbn', 'readerLink', 'deepLink']) {
    if (typeof data[key] === 'string') book[key] = data[key];
  }
  copyNumber(book, data, 'wordCount', 0, Number.MAX_SAFE_INTEGER, true);
  copyRating(book, data);
  copyNumber(book, data, 'newRatingCount', 0, Number.MAX_SAFE_INTEGER, true);
  if (object(data.newRatingDetail) && typeof data.newRatingDetail.title === 'string') {
    book.newRatingDetail = { title: data.newRatingDetail.title };
  }
  return book;
}
function normalizeChapter(chapter) {
  if (!object(chapter) || typeof chapter.title !== 'string' || !chapter.title.trim()) {
    fail('INVALID_RESPONSE', '微信读书目录包含无效章节数据。');
  }
  const result = { title: chapter.title };
  // Identity fields remain absent when unknown; callers can use the array index as a view key.
  const uid = responseBookId(chapter.chapterUid);
  if (uid !== undefined) result.chapterUid = typeof chapter.chapterUid === 'number' ? chapter.chapterUid : uid;
  copyNumber(result, chapter, 'chapterIdx', 0, Number.MAX_SAFE_INTEGER, true);
  copyNumber(result, chapter, 'wordCount', 0, Number.MAX_SAFE_INTEGER, true);
  copyNumber(result, chapter, 'level', 1, Number.MAX_SAFE_INTEGER, true);
  copyNumber(result, chapter, 'updateTime');
  copyNumber(result, chapter, 'price');
  copyNumber(result, chapter, 'paid', 0, 1, true);
  copyNumber(result, chapter, 'isMPChapter', 0, 1, true);
  if (Array.isArray(chapter.anchors)) result.anchors = chapter.anchors;
  return result;
}

function integer(value, fallback, minimum, maximum, label) {
  if (value === undefined) return fallback;
  if (!Number.isSafeInteger(value) || value < minimum || value > maximum) {
    fail('INVALID_ARGUMENT', `${label}必须是 ${minimum} 到 ${maximum} 之间的整数。`);
  }
  return value;
}
function optionalSession(value) {
  if (value === undefined || value === '') return undefined;
  if (typeof value !== 'string' || value.length > 1024 || /[\u0000-\u001f]/.test(value)) {
    fail('INVALID_ARGUMENT', '推荐会话标识无效，请重新获取推荐。');
  }
  return value;
}
function optionalContext(value) {
  if (value === undefined || value === '') return undefined;
  if (typeof value !== 'string' || value.length > 2000 || /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(value)) {
    fail('INVALID_ARGUMENT', '推荐上下文参数无效。');
  }
  const trimmed = value.trim();
  return trimmed || undefined;
}
function validKey(value) {
  return typeof value === 'string' && /^wrk-[A-Za-z0-9_-]+$/.test(value) && value.length <= 2048;
}
function optionalBoolean(value, label) {
  if (value === undefined) return false;
  if (typeof value !== 'boolean') fail('INVALID_ARGUMENT', `${label}必须是布尔值。`);
  return value;
}
function raceAbort(promise, signal) {
  if (!signal) return promise;
  if (signal.aborted) {
    promise.catch(() => {});
    fail('CANCELLED', '操作已取消。');
  }
  return new Promise((resolve, reject) => {
    const onAbort = () => {
      promise.catch(() => {});
      reject(new OperationError('CANCELLED', '操作已取消。'));
    };
    signal.addEventListener('abort', onAbort, { once: true });
    promise.then(
      value => { signal.removeEventListener('abort', onAbort); resolve(value); },
      error => { signal.removeEventListener('abort', onAbort); reject(error); },
    );
  });
}

export function createOperations(credentials, fetchImpl = globalThis.fetch, options = {}) {
  const now = options.now || Date.now;
  const cache = options.cache || createCache({ now });
  const diskStorage = options.diskStorage || null;
  async function resolveKey() {
    const record = await credentials.readRecord(CREDENTIAL_KEY);
    if (record?.kind === 'api-key' && typeof record.key === 'string' && record.key.trim()) {
      return { value: record.key.trim(), source: 'record' };
    }
    const hit = await credentials.resolve(KEY_REFERENCE);
    return hit && typeof hit.value === 'string' && hit.value.trim()
      ? { value: hit.value.trim(), source: text(hit.source) || 'environment' } : undefined;
  }
  async function requireKey() {
    const hit = await resolveKey();
    if (!hit) fail('NOT_CONFIGURED', '请先在「读书推荐」的「连接设置」中保存微信读书 API Key，或配置 WEREAD_API_KEY。');
    if (!validKey(hit.value)) fail('INVALID_KEY', '微信读书 API Key 格式无效，请重新保存以 wrk- 开头的密钥。');
    return { ...hit, account: accountHash(hit.value) };
  }
  async function ensureAccount(expectedAccount) {
    const latest = await resolveKey();
    if (!latest || accountHash(latest.value) !== expectedAccount) {
      fail('CANCELLED', '凭据已变更，请重新同步。');
    }
  }
  async function status() {
    const hit = await resolveKey();
    return { configured: Boolean(hit), source: hit?.source ?? null };
  }
  async function gateway(apiName, parameters, hit, signal) {
    const controller = new AbortController();
    let timedOut = false;
    const abort = () => controller.abort();
    if (signal?.aborted) fail('CANCELLED', '操作已取消。');
    signal?.addEventListener('abort', abort, { once: true });
    const timer = setTimeout(() => { timedOut = true; controller.abort(); }, TIMEOUT_MS);
    try {
      const response = await fetchImpl(GATEWAY_URL, {
        method: 'POST', redirect: 'error', signal: controller.signal,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${hit.value}` },
        body: JSON.stringify({ api_name: apiName, skill_version: SKILL_VERSION, ...parameters }),
      });
      if (response.status === 401 || response.status === 403) {
        fail('AUTH_FAILED', '微信读书鉴权失败，请检查 API Key 是否有效或已过期。');
      }
      if (!response.ok) fail('HTTP_ERROR', `微信读书服务请求失败（HTTP ${response.status}），请稍后重试。`);
      let payload;
      try { payload = await response.json(); }
      catch { fail('INVALID_RESPONSE', '微信读书服务返回了无效数据，请稍后重试。'); }
      if (!object(payload)) fail('INVALID_RESPONSE', '微信读书服务返回了无效数据。');
      const hasUpgradeInfo = own(payload, 'upgrade_info') || (object(payload.data) && own(payload.data, 'upgrade_info'));
      const hasErrcode = (payload.errcode !== undefined && Number(payload.errcode) !== 0)
        || (object(payload.data) && payload.data.errcode !== undefined && Number(payload.data.errcode) !== 0);
      // Gateway versions may wrap the documented business fields in data.
      const data = object(payload.data) ? payload.data : payload;
      const hasBusinessData = Object.keys(data).some(key => key !== 'upgrade_info' && key !== 'errcode' && key !== 'errmsg');
      // Per weread-skills 1.0.6, upgrade_info alongside valid business data is a non-blocking notice;
      // only block when the gateway returns an error or omits business data.
      if (hasUpgradeInfo && (hasErrcode || !hasBusinessData)) {
        fail('UPGRADE_REQUIRED', '微信读书接口要求升级技能版本，请更新微信读书技能及插件后重试。');
      }
      if (hasErrcode) {
        fail('GATEWAY_ERROR', '微信读书接口未能完成请求，请确认 API Key 有效后重试。');
      }
      return { data, upgradeNotice: hasUpgradeInfo };
    } catch (error) {
      if (timedOut) fail('TIMEOUT', '微信读书请求超时，请稍后重试。');
      if (signal?.aborted) fail('CANCELLED', '操作已取消。');
      if (error instanceof OperationError) throw error;
      // Do not expose fetch errors, upstream messages, response bodies, or headers.
      fail('NETWORK_ERROR', '无法连接微信读书服务，请检查网络后重试。');
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener('abort', abort);
    }
  }
  async function run(input, signal) {
    if (!object(input) || typeof input.action !== 'string') fail('INVALID_ARGUMENT', '请提供有效的操作 action。');
    if (signal?.aborted) fail('CANCELLED', '操作已取消。');
    if (input.action === 'status') return status();
    if (input.action === 'saveKey') {
      const key = typeof input.apiKey === 'string' ? input.apiKey.trim() : '';
      if (!validKey(key)) fail('INVALID_KEY', '请输入有效的微信读书 API Key，格式应以 wrk- 开头且不含空格。');
      cache.clear();
      await credentials.modifyRecord(CREDENTIAL_KEY, async () => ({ kind: 'api-key', key }));
      cache.clear();
      return { configured: true, source: 'record' };
    }
    if (input.action === 'clearKey') {
      const previous = await resolveKey();
      cache.clear();
      await credentials.deleteRecord(CREDENTIAL_KEY);
      cache.clear();
      if (previous && diskStorage) await diskStorage.remove(accountHash(previous.value));
      return status();
    }
    if (input.action === 'shelf') {
      const force = optionalBoolean(input.force, 'force');
      const allowStale = optionalBoolean(input.allowStale, 'allowStale');
      const hit = await requireKey();
      const cacheKey = `${hit.account}:shelf`;
      const fetchShelf = async () => {
        const { data, upgradeNotice } = await gateway('/shelf/sync', {}, hit);
        if (!Array.isArray(data.books)) fail('INVALID_RESPONSE', '微信读书书架数据格式无效，请稍后重试。');
        await ensureAccount(hit.account);
        const books = data.books.map(normalizeBook);
        const albums = Array.isArray(data.albums) ? data.albums : [];
        const hasMp = object(data.mp) ? Object.keys(data.mp).length > 0 : Array.isArray(data.mp) ? data.mp.length > 0 : Boolean(data.mp);
        const syncedMs = now();
        const result = {
          books,
          totals: {
            shelf: books.length + albums.length + (hasMp ? 1 : 0), books: books.length, albums: albums.length,
            read: books.filter(book => book.readUpdateTime > 0 || book.finishReading === 1).length,
            finished: books.filter(book => book.finishReading === 1).length,
          },
          syncedAt: new Date(syncedMs).toISOString(),
          ...(upgradeNotice ? { upgradeNotice: true } : {}),
        };
        if (diskStorage) await diskStorage.save(hit.account, result, syncedMs);
        return result;
      };
      if (force) return raceAbort(cache.refresh(cacheKey, SHELF_TTL_MS, fetchShelf), signal);
      let cached = cache.peek(cacheKey);
      if (!cached && diskStorage) {
        const loaded = await diskStorage.load(hit.account);
        if (loaded) {
          const age = now() - loaded.savedAt;
          if (age >= 0 && age < SHELF_STALE_MAX_AGE_MS) {
            cache.set(cacheKey, loaded.shelf, SHELF_TTL_MS, loaded.savedAt);
            cached = cache.peek(cacheKey);
          }
        }
      }
      if (cached) {
        if (cached.fresh) return cached.value;
        if (allowStale && (now() - cached.savedAt) < SHELF_STALE_MAX_AGE_MS) {
          cache.refresh(cacheKey, SHELF_TTL_MS, fetchShelf).catch(() => {});
          return { ...cached.value, stale: true };
        }
      }
      return raceAbort(cache.get(cacheKey, SHELF_TTL_MS, fetchShelf), signal);
    }
    if (input.action === 'info' || input.action === 'chapters') {
      const bookId = validBookId(input.bookId);
      const force = optionalBoolean(input.force, 'force');
      const hit = await requireKey();
      if (input.action === 'info') {
        const cacheKey = `${hit.account}:info:${bookId}`;
        const fetchInfo = async () => {
          const { data, upgradeNotice } = await gateway('/book/info', { bookId }, hit);
          await ensureAccount(hit.account);
          return { book: normalizeDetail(data, bookId), ...(upgradeNotice ? { upgradeNotice: true } : {}) };
        };
        const task = force ? cache.refresh(cacheKey, BOOK_DETAIL_TTL_MS, fetchInfo) : cache.get(cacheKey, BOOK_DETAIL_TTL_MS, fetchInfo);
        return raceAbort(task, signal);
      }
      const cacheKey = `${hit.account}:chapters:${bookId}`;
      const fetchChapters = async () => {
        const { data, upgradeNotice } = await gateway('/book/chapterinfo', { bookId }, hit);
        if (!Array.isArray(data.chapters)) fail('INVALID_RESPONSE', '微信读书目录数据缺少有效的章节列表。');
        const returnedId = responseBookId(data.bookId);
        if (returnedId !== undefined && returnedId !== bookId) fail('INVALID_RESPONSE', '微信读书目录返回的书籍与请求不一致。');
        await ensureAccount(hit.account);
        return { bookId, chapters: data.chapters.map(normalizeChapter), ...(upgradeNotice ? { upgradeNotice: true } : {}) };
      };
      const task = force ? cache.refresh(cacheKey, BOOK_DETAIL_TTL_MS, fetchChapters) : cache.get(cacheKey, BOOK_DETAIL_TTL_MS, fetchChapters);
      return raceAbort(task, signal);
    }
    if (input.action !== 'recommend' && input.action !== 'similar') fail('INVALID_ACTION', '不支持的微信读书操作。');
    const count = integer(input.count, 12, 1, 100, '每页数量');
    const maxIdx = integer(input.maxIdx, 0, 0, Number.MAX_SAFE_INTEGER, '分页偏移');
    const context = optionalContext(input.context);
    const force = optionalBoolean(input.force, 'force');
    const bookId = input.action === 'similar' ? validBookId(input.bookId) : undefined;
    const previousSession = input.action === 'similar' ? optionalSession(input.sessionId) : undefined;
    const hit = await requireKey();
    const cacheKey = input.action === 'recommend'
      ? `${hit.account}:recommend:${count}:${maxIdx}:${context ?? ''}`
      : `${hit.account}:similar:${bookId}:${count}:${maxIdx}:${previousSession ?? ''}:${context ?? ''}`;
    const fetchRec = async () => {
      let rows;
      let sessionId;
      let data;
      let upgradeNotice = false;
      if (input.action === 'recommend') {
        ({ data, upgradeNotice } = await gateway('/book/recommend', {
          count, maxIdx,
          ...(context ? { context } : {}),
        }, hit));
        if (!Array.isArray(data.books)) fail('INVALID_RESPONSE', '微信读书推荐数据格式无效。');
        rows = data.books.map(book => ({ book, idx: book?.searchIdx }));
      } else {
        ({ data, upgradeNotice } = await gateway('/book/similar', {
          bookId, count, maxIdx,
          ...(previousSession ? { sessionId: previousSession } : {}),
          ...(context ? { context } : {}),
        }, hit));
        if (!object(data.booksimilar) || !Array.isArray(data.booksimilar.books)) fail('INVALID_RESPONSE', '微信读书相似推荐数据格式无效。');
        sessionId = text(data.booksimilar.sessionId);
        rows = data.booksimilar.books.map(row => ({ book: row?.book?.bookInfo, idx: row?.idx }));
      }
      await ensureAccount(hit.account);
      const books = rows.map(row => normalizeBook(row.book));
      const lastIdx = rows.length ? Number(rows[rows.length - 1].idx) : NaN;
      const nextMaxIdx = Number.isSafeInteger(lastIdx) && lastIdx >= 0 ? lastIdx : maxIdx;
      const explicitMore = input.action === 'similar' ? data.booksimilar.hasMore : data.hasMore;
      const hasMore = nextMaxIdx > maxIdx && (explicitMore === undefined ? rows.length >= count : Boolean(Number(explicitMore)));
      return {
        books, hasMore, nextMaxIdx,
        ...(input.action === 'similar' ? { sessionId } : {}),
        ...(upgradeNotice ? { upgradeNotice: true } : {}),
      };
    };
    const task = force ? cache.refresh(cacheKey, RECOMMEND_TTL_MS, fetchRec) : cache.get(cacheKey, RECOMMEND_TTL_MS, fetchRec);
    return raceAbort(task, signal);
  }
  async function executeOperation(input, options = {}) {
    try { return { ok: true, value: await run(input, options.signal) }; }
    catch (error) {
      return { ok: false, error: {
        code: error instanceof OperationError ? error.code : 'INTERNAL_ERROR',
        message: error instanceof OperationError ? error.message : '微信读书操作暂时无法完成，请稍后重试。',
      } };
    }
  }
  return { executeOperation, cache };
}
