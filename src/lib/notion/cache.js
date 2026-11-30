/**
 * Small edge cache helpers built on the Cache API (`caches.default`), which
 * exists in both Cloudflare Workers and Pages. Every entry is JSON and expires
 * on its own, so a stale Notion token can never pin old content forever.
 *
 * The cache implementation is injectable; scripts/test-notion-map.mjs passes a
 * fake so the tests run in plain Node.
 */

const CACHE_ORIGIN = 'https://notion-cache.internal';

export class MemoryCache {
  constructor() {
    this.entries = new Map();
  }

  async match(key) {
    const entry = this.entries.get(key);
    if (!entry) return undefined;
    if (entry.expiresAt <= Date.now()) {
      this.entries.delete(key);
      return undefined;
    }
    return new Response(JSON.stringify(entry.value), { headers: { 'content-type': 'application/json' } });
  }

  async put(key, value, ttlSeconds) {
    this.entries.set(key, { value, expiresAt: Date.now() + ttlSeconds * 1000 });
  }

  async remember(key, produce) {
    const hit = await this.match(key);
    if (hit) return hit.json();
    const value = await produce();
    if (value !== null && value !== undefined) await this.put(key, value, 60);
    return value;
  }

  clear() {
    this.entries.clear();
  }
}

export function createEdgeCache(cachesImpl = globalThis.caches, ttlSeconds = 60) {
  const cache = cachesImpl?.default;
  const ttl = Math.max(1, Number(ttlSeconds) || 60);

  return {
    ttl,
    enabled: Boolean(cache),

    async get(key) {
      if (!cache) return null;
      try {
        const hit = await cache.match(new Request(`${CACHE_ORIGIN}/${encodeURIComponent(key)}`));
        if (!hit) return null;
        return await hit.json();
      } catch {
        return null;
      }
    },

    async set(key, value) {
      if (!cache) return;
      try {
        await cache.put(
          new Request(`${CACHE_ORIGIN}/${encodeURIComponent(key)}`),
          new Response(JSON.stringify(value), {
            headers: {
              'content-type': 'application/json',
              'cache-control': `public, max-age=${ttl}`,
            },
          }),
        );
      } catch {
        // Cache writes are best effort; never fail a request over them.
      }
    },

    async remember(key, produce) {
      const cached = await this.get(key);
      if (cached !== null && cached !== undefined) return cached;
      const value = await produce();
      if (value !== null && value !== undefined) await this.set(key, value);
      return value;
    },
  };
}

/** A cache that never stores anything, used when Notion is not configured. */
export const noopCache = {
  ttl: 0,
  enabled: false,
  async get() {
    return null;
  },
  async set() {},
  async remember(_key, produce) {
    return produce();
  },
};
