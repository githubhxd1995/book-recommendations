// In-memory LRU + TTL + single-flight cache and account-scoped atomic disk shelf cache.
// Mirrors dsh-weread's cache.ts (LRU/TTL/single-flight) and journalCache.ts (SHA-256 atomic JSON).
import { createHash, randomUUID } from 'node:crypto';
import { chmod, mkdir, readFile, rename, unlink, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';

export const DEFAULT_MAX_ENTRIES = 200;

export function accountHash(apiKey) {
  return createHash('sha256').update(String(apiKey)).digest('hex');
}

export function createCache({ maxEntries = DEFAULT_MAX_ENTRIES, now = Date.now } = {}) {
  const values = new Map();
  const inflight = new Map();
  let epoch = 0;

  function touch(key, entry) {
    values.delete(key);
    values.set(key, entry);
    while (values.size > maxEntries) {
      const oldest = values.keys().next();
      if (oldest.done) break;
      values.delete(oldest.value);
    }
  }

  function start(key, ttlMs, produce) {
    const startEpoch = epoch;
    let task;
    task = Promise.resolve().then(produce).then(value => {
      // Revoked in-flight producers (after invalidate/clear/credential change)
      // must never populate the cache.
      if (epoch === startEpoch && inflight.get(key) === task) {
        const savedAt = now();
        touch(key, { value, savedAt, expiresAt: savedAt + ttlMs });
      }
      return value;
    }).finally(() => {
      if (inflight.get(key) === task) inflight.delete(key);
    });
    inflight.set(key, task);
    return task;
  }

  return {
    peek(key) {
      const entry = values.get(key);
      if (!entry) return undefined;
      return { value: entry.value, savedAt: entry.savedAt, expiresAt: entry.expiresAt, fresh: entry.expiresAt > now() };
    },
    set(key, value, ttlMs, savedAt = now()) {
      touch(key, { value, savedAt, expiresAt: savedAt + ttlMs });
    },
    async get(key, ttlMs, produce) {
      const hit = values.get(key);
      if (hit && hit.expiresAt > now()) {
        touch(key, hit);
        return hit.value;
      }
      const running = inflight.get(key);
      if (running) return running;
      return start(key, ttlMs, produce);
    },
    // Stale-while-refresh: fetches fresh data without discarding any existing cached entry
    // unless the new fetch succeeds; concurrent callers share the same in-flight refresh.
    async refresh(key, ttlMs, produce) {
      const running = inflight.get(key);
      if (running) return running;
      return start(key, ttlMs, produce);
    },
    invalidate(key) {
      values.delete(key);
      inflight.delete(key);
    },
    invalidatePrefix(prefix) {
      for (const key of [...values.keys()]) if (key.startsWith(prefix)) values.delete(key);
      for (const key of [...inflight.keys()]) if (key.startsWith(prefix)) inflight.delete(key);
    },
    clear() {
      epoch += 1;
      values.clear();
      inflight.clear();
    },
  };
}

function defaultCacheDirectory() {
  const dshHome = process.env.DSH_HOME?.trim() || join(homedir(), '.dsh');
  return resolve(dshHome, 'storages', 'book-recommendations', 'cache');
}

function safeCachePath(directory, name) {
  const fullPath = resolve(directory, name);
  if (dirname(fullPath) !== directory || !/^[a-f0-9]{64}(?:\.[a-f0-9-]+\.tmp)?\.json$/.test(name)) {
    throw new Error('Invalid book-recommendations cache path');
  }
  return fullPath;
}

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isValidShelf(shelf) {
  return isObject(shelf)
    && Array.isArray(shelf.books)
    && isObject(shelf.totals)
    && ['shelf', 'books', 'albums', 'read', 'finished'].every(k => Number.isSafeInteger(shelf.totals[k]) && shelf.totals[k] >= 0)
    && typeof shelf.syncedAt === 'string' && shelf.syncedAt.length > 0;
}

export function createDiskShelfStorage(directory = defaultCacheDirectory()) {
  const dir = resolve(directory);
  return {
    async load(account) {
      let target;
      try { target = safeCachePath(dir, `${account}.json`); } catch { return undefined; }
      try {
        const parsed = JSON.parse(await readFile(target, 'utf8'));
        if (!isObject(parsed) || parsed.version !== 1) return undefined;
        if (!Number.isFinite(parsed.savedAt) || parsed.savedAt <= 0) return undefined;
        if (!isValidShelf(parsed.shelf)) return undefined;
        return { savedAt: parsed.savedAt, shelf: parsed.shelf };
      } catch {
        return undefined;
      }
    },
    async save(account, shelf, savedAt = Date.now()) {
      if (!isValidShelf(shelf)) return;
      let target;
      let temp;
      try {
        target = safeCachePath(dir, `${account}.json`);
        temp = safeCachePath(dir, `${account}.${randomUUID()}.tmp.json`);
      } catch { return; }
      try {
        await mkdir(dir, { recursive: true, mode: 0o700 });
        try { await chmod(dir, 0o700); } catch { /* ignore on platforms without POSIX chmod */ }
        const payload = JSON.stringify({ version: 1, savedAt, shelf });
        await writeFile(temp, payload, { encoding: 'utf8', mode: 0o600 });
        try { await chmod(temp, 0o600); } catch { /* ignore */ }
        await rename(temp, target);
        try { await chmod(target, 0o600); } catch { /* ignore */ }
      } catch {
        try { await unlink(temp); } catch { /* ignore */ }
      }
    },
    async remove(account) {
      let target;
      try { target = safeCachePath(dir, `${account}.json`); } catch { return; }
      try { await unlink(target); } catch { /* ignore */ }
    },
  };
}
