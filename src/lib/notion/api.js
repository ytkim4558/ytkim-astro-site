/**
 * Thin Notion API client. Only the calls this site needs: database query,
 * block children, and property updates never happen (read-only token).
 *
 * Every function takes its `fetch` implementation so tests can mock it.
 */

export const NOTION_API_BASE = 'https://api.notion.com/v1';
export const NOTION_VERSION = '2022-06-28';
const MAX_PAGES = 10; // 10 * 100 = 1000 rows; plenty for a personal notebook

export class NotionApiError extends Error {
  constructor(message, { status, code } = {}) {
    super(message);
    this.name = 'NotionApiError';
    this.status = status;
    this.code = code;
  }
}

function headers(token, version) {
  return {
    Authorization: `Bearer ${token}`,
    'Notion-Version': version,
    'Content-Type': 'application/json',
  };
}

async function readError(response) {
  try {
    const payload = await response.json();
    return payload?.message ?? payload?.code ?? '';
  } catch {
    return '';
  }
}

async function notionFetch(path, { token, version = NOTION_VERSION, fetchImpl = globalThis.fetch, method = 'GET', body, apiBase = NOTION_API_BASE } = {}) {
  if (!token) throw new NotionApiError('NOTION_TOKEN is not configured');
  if (typeof fetchImpl !== 'function') throw new NotionApiError('fetch is not available');

  const response = await fetchImpl(`${apiBase}${path}`, {
    method,
    headers: headers(token, version),
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    const detail = await readError(response);
    throw new NotionApiError(`Notion API ${response.status}${detail ? `: ${detail}` : ''}`, {
      status: response.status,
      code: detail,
    });
  }

  return response.json();
}

/**
 * Builds the status filter for the database query. Both 발행 대기 and 발행됨
 * count as published; anything else stays invisible on the site.
 */
export function publishedFilter({ statusProperty = 'Status', statuses = [] } = {}) {
  const conditions = statuses.map((status) => ({
    property: statusProperty,
    select: { equals: status },
  }));
  if (conditions.length === 1) return conditions[0];
  return { or: conditions };
}

export async function queryDatabase(config, options = {}) {
  const {
    databaseId,
    statusProperty = 'Status',
    statuses = [],
    pageSize = 100,
    maxPages = MAX_PAGES,
    fetchImpl,
    token,
    version,
    filter,
  } = { ...config, ...options };

  const pages = [];
  let cursor;

  // Notion rejects a query with a 400 when a property in `sorts` or `filter`
  // is missing or has a different type (e.g. Status is a status property, not
  // a select). Both are conveniences: rows are always filtered locally by
  // pageToPost, so step down to a plainer query instead of failing.
  const attempts = [
    {
      sorts: config.dateProperty === null ? null : [{ property: config.dateProperty ?? 'Date', direction: 'descending' }],
      filter: filter ?? publishedFilter({ statusProperty, statuses }),
    },
    { sorts: null, filter: filter ?? publishedFilter({ statusProperty, statuses }) },
    { sorts: null, filter: null },
  ];

  let attempt = 0;

  for (let page = 0; page < maxPages; page += 1) {
    const request = () =>
      notionFetch(`/databases/${encodeURIComponent(databaseId)}/query`, {
        token,
        version,
        fetchImpl,
        apiBase: config.apiBase,
        method: 'POST',
        body: {
          ...(attempts[attempt].filter ? { filter: attempts[attempt].filter } : {}),
          ...(attempts[attempt].sorts ? { sorts: attempts[attempt].sorts } : {}),
          page_size: pageSize,
          ...(cursor ? { start_cursor: cursor } : {}),
        },
      });

    let payload;
    for (;;) {
      try {
        payload = await request();
        break;
      } catch (error) {
        if (error?.status !== 400 || attempt >= attempts.length - 1) throw error;
        attempt += 1;
      }
    }

    pages.push(...(payload.results ?? []));
    if (!payload.has_more || !payload.next_cursor) break;
    cursor = payload.next_cursor;
  }

  return pages;
}

export async function listBlocks(blockId, config = {}) {
  const { token, version, fetchImpl, pageSize = 100, maxPages = MAX_PAGES } = config;
  const blocks = [];
  let cursor;

  for (let page = 0; page < maxPages; page += 1) {
    const query = new URLSearchParams({ page_size: String(pageSize) });
    if (cursor) query.set('start_cursor', cursor);
    const payload = await notionFetch(`/blocks/${encodeURIComponent(blockId)}/children?${query}`, {
      token,
      version,
      fetchImpl,
      apiBase: config.apiBase,
    });
    blocks.push(...(payload.results ?? []));
    if (!payload.has_more || !payload.next_cursor) break;
    cursor = payload.next_cursor;
  }

  return blocks;
}

/**
 * Loads a page's blocks and fills in `children` for nested blocks (lists, toggles,
 * tables, columns) up to `maxDepth`. Each block with children costs one request;
 * typical notes stay well inside Cloudflare's subrequest budget.
 */
export async function loadBlockTree(pageId, config = {}) {
  const maxDepth = config.maxDepth ?? 3;

  async function walk(blockId, depth) {
    const blocks = await listBlocks(blockId, config);
    if (depth >= maxDepth) return blocks;

    const pending = blocks.filter((block) => block.has_children);
    if (pending.length === 0) return blocks;

    await Promise.all(
      pending.map(async (block) => {
        block.children = await walk(block.id, depth + 1);
      }),
    );
    return blocks;
  }

  return walk(pageId, 0);
}
