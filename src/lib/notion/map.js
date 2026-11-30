/**
 * Pure mapping between Notion API objects and this site's post model.
 *
 * Nothing in this file talks to Notion or Astro, so it can be unit tested with
 * fixtures (scripts/test-notion-map.mjs) and reused by every route.
 */

/** Status values that mean "published" on the site. */
export const DEFAULT_PUBLISHED_STATUSES = ['발행 대기', '발행됨'];

/** Property names used in the Notion database unless overridden by env. */
export const DEFAULT_PROPERTIES = {
  title: 'Name',
  status: 'Status',
  tags: 'Tags',
  date: 'Date',
  description: 'Description',
  slug: 'Slug',
};

const RESERVED_TOP_LEVEL = new Set([
  'about',
  'api',
  'assets',
  'en',
  'ja',
  'portfolio',
  'posts',
  'profile',
  'search',
  'tag',
  'tags',
  '404',
]);

const HTML_ESCAPES = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => HTML_ESCAPES[char]);
}

/** Tag names are shown as written in Notion; URLs use this slug form. */
export function toTagSlug(value) {
  return String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-');
}

/**
 * URL slug for a note. Latin titles become plain ASCII-ish slugs; Korean or
 * Japanese titles keep their letters, because browsers and Astro routes handle
 * percent-encoded UTF-8 paths fine and a readable URL beats "note-1a2b3c4d".
 */
export function toSlug(value) {
  return String(value ?? '')
    .normalize('NFC')
    .toLowerCase()
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '-')
    .replace(/[^\p{L}\p{N}-]/gu, '')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Slug from the title, falling back to a stable id when the title has no letters. */
export function slugifyTitle(title, pageId = '') {
  const fromTitle = toSlug(title);
  if (fromTitle.length >= 2 && !RESERVED_TOP_LEVEL.has(fromTitle)) return fromTitle.slice(0, 80);

  const compactId = String(pageId ?? '').replace(/[^a-zA-Z0-9]/g, '').slice(-8).toLowerCase();
  return compactId ? `note-${compactId}` : 'note';
}

export function normalizeSlug(value, { pageId, fallbackTitle } = {}) {
  const slug = toSlug(value);
  if (slug.length >= 2 && !RESERVED_TOP_LEVEL.has(slug)) return slug;
  return slugifyTitle(fallbackTitle, pageId);
}

export function isPublishedStatus(status, statuses = DEFAULT_PUBLISHED_STATUSES) {
  const value = String(status ?? '').trim().toLowerCase();
  if (!value) return false;
  return statuses.some((candidate) => String(candidate).trim().toLowerCase() === value);
}

/* ------------------------------------------------------------------ */
/* Rich text                                                           */
/* ------------------------------------------------------------------ */

export function richTextToPlain(richText) {
  if (!Array.isArray(richText)) return '';
  return richText.map((item) => item?.plain_text ?? '').join('');
}

function richTextToHtml(richText) {
  if (!Array.isArray(richText)) return '';
  return richText.map(renderRichText).join('');
}

function renderRichText(item) {
  const text = escapeHtml(item?.plain_text ?? '');
  if (!text) return '';

  const annotations = item?.annotations ?? {};
  let html = text;
  if (annotations.code) html = `<code>${html}</code>`;
  if (annotations.bold) html = `<strong>${html}</strong>`;
  if (annotations.italic) html = `<em>${html}</em>`;
  if (annotations.strikethrough) html = `<s>${html}</s>`;
  if (annotations.underline) html = `<u>${html}</u>`;

  const href = item?.type === 'text' ? item?.text?.link?.url : item?.href;
  if (href) {
    html = `<a href="${escapeHtml(href)}" rel="noopener noreferrer">${html}</a>`;
  }
  return html;
}

/* ------------------------------------------------------------------ */
/* Pages                                                               */
/* ------------------------------------------------------------------ */

function property(page, name) {
  return page?.properties?.[name];
}

function propertyPlainText(page, name) {
  const value = property(page, name);
  if (!value) return '';
  if (value.type === 'title') return richTextToPlain(value.title).trim();
  if (value.type === 'rich_text') return richTextToPlain(value.rich_text).trim();
  if (value.type === 'select') return String(value.select?.name ?? '').trim();
  // Notion's newer "Status" property type names the same idea differently.
  if (value.type === 'status') return String(value.status?.name ?? '').trim();
  if (value.type === 'formula' && value.formula?.type === 'string') return value.formula.string ?? '';
  return '';
}

function propertyTags(page, name) {
  const value = property(page, name);
  if (!value) return [];
  if (value.type === 'multi_select') {
    return (value.multi_select ?? []).map((item) => String(item?.name ?? '').trim()).filter(Boolean);
  }
  if (value.type === 'select' && value.select?.name) return [String(value.select.name).trim()];
  return [];
}

function propertyDate(page, name) {
  const value = property(page, name);
  if (!value || value.type !== 'date') return null;
  const start = value.date?.start;
  if (!start) return null;
  const parsed = new Date(start);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

/**
 * Turns a Notion page into the shape the site renders, or null when the page is
 * not published (Status is anything but 발행 대기 / 발행됨).
 */
export function pageToPost(page, options = {}) {
  const properties = { ...DEFAULT_PROPERTIES, ...(options.properties ?? {}) };
  const statuses = options.statuses ?? DEFAULT_PUBLISHED_STATUSES;

  const status = propertyPlainText(page, properties.status);
  if (!isPublishedStatus(status, statuses)) return null;

  const title = propertyPlainText(page, properties.title);
  if (!title) return null;

  const slug = normalizeSlug(propertyPlainText(page, properties.slug), {
    pageId: page.id,
    fallbackTitle: title,
  });
  if (!slug) return null;

  const tags = propertyTags(page, properties.tags);
  const pubDate = propertyDate(page, properties.date) ?? new Date(page.last_edited_time ?? Date.now());

  return {
    source: 'notion',
    id: page.id,
    slug,
    title,
    description: propertyPlainText(page, properties.description),
    pubDate,
    tags,
    tagSlugs: tags.map(toTagSlug),
    status,
    notionUrl: page.url ?? '',
    lastEdited: page.last_edited_time ?? '',
  };
}

/* ------------------------------------------------------------------ */
/* Blocks                                                              */
/* ------------------------------------------------------------------ */

const LIST_TYPES = new Set(['bulleted_list_item', 'numbered_list_item', 'to_do']);
const MAX_DEPTH = 8;

function blockChildren(block) {
  return Array.isArray(block?.children) ? block.children : [];
}

function renderListItem(block, depth) {
  const type = block.type;
  const body = block[type] ?? {};
  const inner = richTextToHtml(body.rich_text);
  const children = renderBlocks(blockChildren(block), depth + 1);

  if (type === 'to_do') {
    const checked = body.checked ? ' data-checked="true"' : '';
    const marker = body.checked ? '☑' : '☐';
    return `<li class="post-todo"${checked}><span aria-hidden="true">${marker}</span> ${inner}${children}</li>`;
  }

  return `<li>${inner}${children}</li>`;
}

function renderTable(block) {
  const rows = blockChildren(block).filter((child) => child.type === 'table_row');
  if (rows.length === 0) return '';
  const hasHeader = Boolean(block.table?.has_column_header);
  const head = hasHeader ? rows[0] : null;
  const bodyRows = hasHeader ? rows.slice(1) : rows;

  const rowHtml = (row, cellTag) =>
    `<tr>${(row.table_row?.cells ?? [])
      .map((richText) => `<${cellTag}>${richTextToHtml(richText)}</${cellTag}>`)
      .join('')}</tr>`;

  return [
    '<table>',
    head ? `<thead>${rowHtml(head, 'th')}</thead>` : '',
    `<tbody>${bodyRows.map((row) => rowHtml(row, 'td')).join('')}</tbody>`,
    '</table>',
  ].join('');
}

function imageBlockHtml(block) {
  const image = block.image ?? {};
  const caption = richTextToPlain(image.caption);
  let src = '';
  if (image.type === 'external') src = image.external?.url ?? '';
  else if (image.type === 'file') src = image.file?.url ?? '';
  if (!src) return '';
  return `<figure><img src="${escapeHtml(src)}" alt="${escapeHtml(caption)}" loading="lazy" decoding="async" />${
    caption ? `<figcaption>${escapeHtml(caption)}</figcaption>` : ''
  }</figure>`;
}

function linkBlockHtml(block, type) {
  const body = block[type] ?? {};
  const url = body.url ?? body.external?.url ?? '';
  if (!url) return '';
  const caption = richTextToPlain(body.caption) || url;
  return `<p class="post-link"><a href="${escapeHtml(url)}" rel="noopener noreferrer">${escapeHtml(caption)}</a></p>`;
}

function renderBlock(block, depth) {
  if (!block || depth > MAX_DEPTH) return '';
  const type = block.type;
  const body = block[type] ?? {};
  const inner = () => renderBlocks(blockChildren(block), depth + 1);

  switch (type) {
    case 'paragraph': {
      const html = richTextToHtml(body.rich_text);
      const children = inner();
      if (!html && !children) return '';
      return `<p>${html}</p>${children}`;
    }
    case 'heading_1':
      return `<h2>${richTextToHtml(body.rich_text)}</h2>`;
    case 'heading_2':
      return `<h2>${richTextToHtml(body.rich_text)}</h2>`;
    case 'heading_3':
      return `<h3>${richTextToHtml(body.rich_text)}</h3>`;
    case 'quote':
      return `<blockquote>${richTextToHtml(body.rich_text)}${inner()}</blockquote>`;
    case 'callout': {
      const icon = body.icon?.type === 'emoji' ? body.icon.emoji : '';
      return `<div class="post-callout">${icon ? `<span class="post-callout-icon">${escapeHtml(icon)}</span>` : ''}<p>${richTextToHtml(body.rich_text)}</p>${inner()}</div>`;
    }
    case 'toggle': {
      const summary = richTextToHtml(body.rich_text);
      return `<details><summary>${summary || '자세히 보기'}</summary>${inner()}</details>`;
    }
    case 'code': {
      const language = String(body.language ?? '').replace(/[^a-z0-9+#-]/gi, '');
      const code = escapeHtml(richTextToPlain(body.rich_text));
      return `<pre class="post-code"><code${language ? ` class="language-${language}"` : ''}>${code}</code></pre>`;
    }
    case 'divider':
      return '<hr />';
    case 'image':
      return imageBlockHtml(block);
    case 'video':
    case 'embed':
    case 'bookmark':
    case 'link_preview':
    case 'file':
    case 'pdf':
      return linkBlockHtml(block, type);
    case 'table':
      return renderTable(block);
    case 'table_row':
      return '';
    case 'column_list':
      return `<div class="post-columns">${inner()}</div>`;
    case 'column':
      return `<div class="post-column">${inner()}</div>`;
    case 'child_page': {
      const title = escapeHtml(block.child_page?.title ?? '');
      return title ? `<p class="post-child-page">${title}</p>` : '';
    }
    case 'synced_block':
    case 'template':
      return inner();
    case 'unsupported':
      return '';
    default: {
      // Unknown/new block types: render any rich text we can see and keep children.
      const html = richTextToHtml(body.rich_text);
      const children = inner();
      if (!html && !children) return '';
      return html ? `<p>${html}</p>${children}` : children;
    }
  }
}

export function renderBlocks(blocks, depth = 0) {
  if (!Array.isArray(blocks) || blocks.length === 0) return '';
  const out = [];
  let index = 0;

  while (index < blocks.length) {
    const block = blocks[index];
    const type = block?.type;

    if (LIST_TYPES.has(type)) {
      const tag = type === 'numbered_list_item' ? 'ol' : 'ul';
      const items = [];
      while (index < blocks.length && blocks[index]?.type === type) {
        items.push(renderListItem(blocks[index], depth));
        index += 1;
      }
      out.push(`<${tag}>${items.join('')}</${tag}>`);
      continue;
    }

    out.push(renderBlock(block, depth));
    index += 1;
  }

  return out.filter(Boolean).join('\n');
}

export function blocksToHtml(blocks) {
  return renderBlocks(blocks);
}

