/**
 * Site-level Notion publishing: reads the environment, lists published notes,
 * renders one note's body, and degrades to "no Notion content" on any failure
 * so the markdown blog keeps serving.
 */
import { DEFAULT_PROPERTIES, DEFAULT_PUBLISHED_STATUSES, blocksToHtml, pageToPost } from './map.js';
import { NOTION_VERSION, loadBlockTree, queryDatabase } from './api.js';
import { createEdgeCache, noopCache } from './cache.js';

function envString(env, name) {
  const value = env?.[name];
  return typeof value === 'string' ? value.trim() : value == null ? '' : String(value).trim();
}

function parseList(value) {
  const raw = typeof value === 'string' ? value.trim() : '';
  if (!raw) return null;
  const list = raw
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
  return list.length > 0 ? list : null;
}

/**
 * Returns the Notion settings the site needs, or null when the deployment has
 * not configured a database (in which case every route behaves as before).
 */
export function readNotionConfig(env = {}) {
  const token = envString(env, 'NOTION_TOKEN');
  const databaseId = envString(env, 'NOTION_DATABASE_ID');
  if (!token || !databaseId) return null;

  const ttl = Number(envString(env, 'NOTION_CACHE_TTL_SECONDS'));
  return {
    token,
    databaseId,
    version: envString(env, 'NOTION_API_VERSION') || NOTION_VERSION,
    ttl: Number.isFinite(ttl) && ttl > 0 ? ttl : 60,
    // Local testing only: point the client at a fixture server instead of Notion.
    apiBase: envString(env, 'NOTION_API_BASE_URL') || undefined,
    statuses: parseList(env.NOTION_PUBLISHED_STATUSES) ?? DEFAULT_PUBLISHED_STATUSES,
    properties: {
      title: envString(env, 'NOTION_PROPERTY_TITLE') || DEFAULT_PROPERTIES.title,
      status: envString(env, 'NOTION_PROPERTY_STATUS') || DEFAULT_PROPERTIES.status,
      tags: envString(env, 'NOTION_PROPERTY_TAGS') || DEFAULT_PROPERTIES.tags,
      date: envString(env, 'NOTION_PROPERTY_DATE') || DEFAULT_PROPERTIES.date,
      description: envString(env, 'NOTION_PROPERTY_DESCRIPTION') || DEFAULT_PROPERTIES.description,
      slug: envString(env, 'NOTION_PROPERTY_SLUG') || DEFAULT_PROPERTIES.slug,
    },
  };
}

export function notionCache(config, deps = {}) {
  if (deps.cache) return deps.cache;
  if (!config) return noopCache;
  return createEdgeCache(deps.caches ?? globalThis.caches, config.ttl);
}

function serializePost(post) {
  return { ...post, pubDate: post.pubDate instanceof Date ? post.pubDate.toISOString() : post.pubDate };
}

function revivePost(post) {
  const date = new Date(post.pubDate);
  return { ...post, pubDate: Number.isNaN(date.getTime()) ? new Date(0) : date };
}

/**
 * All notes whose Status counts as published, newest first.
 * Never throws: on a Notion outage the caller gets an empty list plus the error.
 */
export async function loadPublishedPosts(config, deps = {}) {
  if (!config) return { posts: [], error: null };

  const cache = notionCache(config, deps);
  const key = `notion:posts:${config.databaseId}:${config.statuses.join('|')}`;

  try {
    const cached = await cache.remember(key, async () => {
      const pages = await queryDatabase(
        {
          token: config.token,
          version: config.version,
          databaseId: config.databaseId,
          statusProperty: config.properties.status,
          statuses: config.statuses,
          dateProperty: config.dateProperty ?? config.properties.date,
          apiBase: config.apiBase,
        },
        { fetchImpl: deps.fetchImpl },
      );

      const posts = pages
        .map((page) => pageToPost(page, { properties: config.properties, statuses: config.statuses }))
        .filter(Boolean);

      const seen = new Set();
      return posts
        .filter((post) => {
          if (seen.has(post.slug)) return false;
          seen.add(post.slug);
          return true;
        })
        .map(serializePost);
    });

    const posts = (cached ?? []).map(revivePost).sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime());
    return { posts, error: null };
  } catch (error) {
    console.warn('[notion] falling back to markdown: failed to list published notes', error);
    return { posts: [], error };
  }
}

export async function loadPostBySlug(config, slug, deps = {}) {
  if (!config) return { post: null, error: null };
  const { posts, error } = await loadPublishedPosts(config, deps);
  if (error) return { post: null, error };
  return { post: posts.find((item) => item.slug === slug) ?? null, error: null };
}

/** Renders one note's Notion body as HTML, cached per page. */
export async function renderPostBody(config, post, deps = {}) {
  if (!config || !post) return '';
  const cache = notionCache(config, deps);
  const key = `notion:html:${post.id}`;

  const html = await cache.remember(key, async () => {
    const blocks = await loadBlockTree(post.id, {
      token: config.token,
      version: config.version,
      fetchImpl: deps.fetchImpl,
      apiBase: config.apiBase,
      maxDepth: deps.maxDepth ?? 3,
    });
    return blocksToHtml(blocks);
  });

  return typeof html === 'string' ? html : '';
}
