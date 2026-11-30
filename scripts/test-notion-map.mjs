// Unit tests for the Notion publishing path. No token, no network: the Notion
// API is replaced by a fetch mock, the edge cache by an in-memory one.
//
//   node scripts/test-notion-map.mjs
import assert from 'node:assert/strict';

import { blocksToHtml, pageToPost, slugifyTitle, toTagSlug } from '../src/lib/notion/map.js';
import { MemoryCache } from '../src/lib/notion/cache.js';
import { readNotionConfig, loadPublishedPosts, loadPostBySlug, renderPostBody } from '../src/lib/notion/site.js';

const results = [];
async function test(name, fn) {
  try {
    await fn();
    results.push({ name, ok: true });
    console.log(`  ok   ${name}`);
  } catch (error) {
    results.push({ name, ok: false, error });
    console.error(`  FAIL ${name}\n       ${error.message}`);
  }
}

/* ------------------------------------------------------------------ */
/* Fixtures                                                            */
/* ------------------------------------------------------------------ */

const rich = (text, annotations = {}) => ({
  type: 'text',
  plain_text: text,
  annotations: { bold: false, italic: false, strikethrough: false, underline: false, code: false, ...annotations },
  text: { content: text, link: null },
});

function notionPage({ id, title, status, tags = [], date = '2026-11-20', description = '', slug = '', edited = '2026-11-21T01:00:00.000Z' }) {
  return {
    object: 'page',
    id,
    url: `https://www.notion.so/${id.replace(/-/g, '')}`,
    last_edited_time: edited,
    properties: {
      Name: { type: 'title', title: [rich(title)] },
      Status: { type: 'select', select: status ? { name: status } : null },
      Tags: { type: 'multi_select', multi_select: tags.map((name) => ({ name })) },
      Date: { type: 'date', date: date ? { start: date } : null },
      Description: { type: 'rich_text', rich_text: description ? [rich(description)] : [] },
      Slug: { type: 'rich_text', rich_text: slug ? [rich(slug)] : [] },
    },
  };
}

const blocksByPage = {
  'page-html': [
    { id: 'b1', type: 'heading_1', heading_1: { rich_text: [rich('OpenSearch 샤드 재배치')] }, has_children: false },
    { id: 'b2', type: 'paragraph', paragraph: { rich_text: [rich('샤드를 옮길 때는 '), rich('ISR', { code: true }), rich('을 먼저 본다.')] }, has_children: false },
    {
      id: 'b3',
      type: 'bulleted_list_item',
      bulleted_list_item: { rich_text: [rich('첫 항목')] },
      has_children: true,
      children: [{ id: 'b3-1', type: 'bulleted_list_item', bulleted_list_item: { rich_text: [rich('중첩 항목')] }, has_children: false }],
    },
    { id: 'b4', type: 'bulleted_list_item', bulleted_list_item: { rich_text: [rich('둘째 항목')] }, has_children: false },
    { id: 'b5', type: 'numbered_list_item', numbered_list_item: { rich_text: [rich('순서 1')] }, has_children: false },
    { id: 'b6', type: 'numbered_list_item', numbered_list_item: { rich_text: [rich('순서 2')] }, has_children: false },
    {
      id: 'b7',
      type: 'code',
      code: { language: 'bash', rich_text: [rich('curl -s <url> | jq .')] },
      has_children: false,
    },
    { id: 'b8', type: 'quote', quote: { rich_text: [rich('인용 <b>')] }, has_children: false },
    {
      id: 'b9',
      type: 'image',
      image: { type: 'external', external: { url: 'https://example.com/a.png' }, caption: [rich('샤드 배치')] },
      has_children: false,
    },
    {
      id: 'b10',
      type: 'table',
      table: { table_width: 2, has_column_header: true },
      has_children: true,
      children: [
        { id: 'b10-1', type: 'table_row', table_row: { cells: [[rich('항목')], [rich('값')]] } },
        { id: 'b10-2', type: 'table_row', table_row: { cells: [[rich('샤드 수')], [rich('6')]] } },
      ],
    },
    {
      id: 'b11',
      type: 'toggle',
      toggle: { rich_text: [rich('더 보기')] },
      has_children: true,
      children: [{ id: 'b11-1', type: 'paragraph', paragraph: { rich_text: [rich('접힌 내용')] }, has_children: false }],
    },
    { id: 'b12', type: 'to_do', to_do: { rich_text: [rich('확인 완료')], checked: true }, has_children: false },
    { id: 'b13', type: 'divider', divider: {}, has_children: false },
    { id: 'b14', type: 'unsupported', unsupported: {} },
  ],
};

const pageFixtures = [
  notionPage({ id: 'page-draft', title: '아직 초안인 글', status: '초안', tags: ['AI Workflow'] }),
  notionPage({ id: 'page-ready', title: '발행 대기 글', status: '발행 대기', tags: ['AI Workflow', 'Troubleshooting'], slug: 'ready-note', description: '대기 상태에서 바로 발행' }),
  notionPage({ id: 'page-published', title: 'Published Note', status: '발행됨', tags: ['AI Workflow'], date: '2026-11-01' }),
  notionPage({ id: 'page-html', title: 'OpenSearch 샤드 메모', status: '발행됨', tags: ['OpenSearch'], slug: 'opensearch-shards' }),
];

function mockNotion(pages = pageFixtures, blocks = blocksByPage) {
  const calls = [];
  const fetchImpl = async (url, init = {}) => {
    calls.push({ url, init });
    const request = new URL(url);
    if (request.pathname.endsWith('/query')) {
      return new Response(JSON.stringify({ object: 'list', results: pages, has_more: false, next_cursor: null }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      });
    }
    const match = request.pathname.match(/\/blocks\/([^/]+)\/children/);
    if (match) {
      const id = decodeURIComponent(match[1]);
      return new Response(JSON.stringify({ object: 'list', results: blocks[id] ?? [], has_more: false, next_cursor: null }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      });
    }
    return new Response(JSON.stringify({ message: 'unexpected call' }), { status: 500 });
  };
  return { fetchImpl, calls };
}

const testConfig = {
  token: 'secret_test_token',
  databaseId: 'db123',
  version: '2022-06-28',
  ttl: 60,
  statuses: ['발행 대기', '발행됨'],
  properties: { title: 'Name', status: 'Status', tags: 'Tags', date: 'Date', description: 'Description', slug: 'Slug' },
};

/* ------------------------------------------------------------------ */
/* Tests                                                               */
/* ------------------------------------------------------------------ */

console.log('notion publishing tests');

await test('publishes only 발행 대기 / 발행됨, hides 초안', () => {
  const mapped = pageFixtures.map((page) => pageToPost(page, { properties: testConfig.properties, statuses: testConfig.statuses }));
  const published = mapped.filter(Boolean);
  assert.equal(published.length, 3);
  assert.deepEqual(
    published.map((post) => post.title).sort(),
    ['OpenSearch 샤드 메모', 'Published Note', '발행 대기 글'].sort(),
  );
  assert.equal(mapped[0], null, '초안 page must map to null');
});

await test('maps Tags multi-select to site tags, including ai-workflow', () => {
  const post = pageToPost(pageFixtures[1], { properties: testConfig.properties, statuses: testConfig.statuses });
  assert.deepEqual(post.tags, ['AI Workflow', 'Troubleshooting']);
  assert.deepEqual(post.tagSlugs, ['ai-workflow', 'troubleshooting']);
  assert.equal(toTagSlug('AI Workflow'), 'ai-workflow');
});

await test('reads Slug property, falls back to a slugified title', () => {
  const withSlug = pageToPost(pageFixtures[1], { properties: testConfig.properties, statuses: testConfig.statuses });
  assert.equal(withSlug.slug, 'ready-note');

  const withoutSlug = pageToPost(pageFixtures[2], { properties: testConfig.properties, statuses: testConfig.statuses });
  assert.equal(withoutSlug.slug, 'published-note');

  const korean = pageToPost(pageFixtures[3], { properties: testConfig.properties, statuses: testConfig.statuses });
  assert.equal(korean.slug, 'opensearch-shards');

  assert.equal(slugifyTitle('한글 제목만 있음', 'aaaaaaaa-bbbb-cccc-dddd-1234abcd'), '한글-제목만-있음');
  assert.equal(slugifyTitle('!!!', 'aaaaaaaa-bbbb-cccc-dddd-1234abcd'), 'note-1234abcd');
  assert.equal(slugifyTitle('Reserved title', 'x'), 'reserved-title');
  assert.equal(
    pageToPost(notionPage({ id: 'p0', title: 'Posts', status: '발행됨' }), { properties: testConfig.properties, statuses: testConfig.statuses }).slug,
    'note-p0',
  );
});

await test('maps Date and Description properties', () => {
  const post = pageToPost(pageFixtures[1], { properties: testConfig.properties, statuses: testConfig.statuses });
  assert.equal(post.description, '대기 상태에서 바로 발행');
  assert.equal(post.pubDate.toISOString().slice(0, 10), '2026-11-20');
});

await test('renders Notion blocks as HTML', () => {
  const html = blocksToHtml(blocksByPage['page-html']);

  assert.match(html, /<h2>OpenSearch 샤드 재배치<\/h2>/);
  assert.match(html, /<p>샤드를 옮길 때는 <code>ISR<\/code>을 먼저 본다.<\/p>/);
  assert.match(html, /<ul><li>첫 항목<ul><li>중첩 항목<\/li><\/ul><\/li><li>둘째 항목<\/li><\/ul>/);
  assert.match(html, /<ol><li>순서 1<\/li><li>순서 2<\/li><\/ol>/);
  assert.match(html, /<pre class="post-code"><code class="language-bash">curl -s &lt;url&gt; \| jq \.<\/code><\/pre>/);
  assert.match(html, /<blockquote>인용 &lt;b&gt;<\/blockquote>/);
  assert.match(html, /<figure><img src="https:\/\/example.com\/a.png" alt="샤드 배치"/);
  assert.match(html, /<table><thead><tr><th>항목<\/th><th>값<\/th><\/tr><\/thead><tbody><tr><td>샤드 수<\/td><td>6<\/td><\/tr><\/tbody><\/table>/);
  assert.match(html, /<details><summary>더 보기<\/summary><p>접힌 내용<\/p><\/details>/);
  assert.match(html, /<ul><li class="post-todo" data-checked="true"><span aria-hidden="true">☑<\/span> 확인 완료<\/li><\/ul>/);
  assert.match(html, /<hr \/>/);
  assert.ok(!html.includes('unsupported'), 'unsupported blocks are skipped');
  assert.ok(!html.includes('<script'), 'no script tags are emitted');
});

await test('queries the database with the published filter and maps rows', async () => {
  const { fetchImpl, calls } = mockNotion();
  const cache = new MemoryCache();
  const { posts, error } = await loadPublishedPosts(testConfig, { fetchImpl, cache });

  assert.equal(error, null);
  assert.equal(posts.length, 3);
  assert.deepEqual(posts.map((post) => post.slug).sort(), ['opensearch-shards', 'published-note', 'ready-note']);

  const queryCall = calls.find((call) => call.url.endsWith('/query'));
  const body = JSON.parse(queryCall.init.body);
  assert.deepEqual(body.filter, {
    or: [
      { property: 'Status', select: { equals: '발행 대기' } },
      { property: 'Status', select: { equals: '발행됨' } },
    ],
  });
  assert.equal(queryCall.init.headers.Authorization, 'Bearer secret_test_token');
  assert.equal(queryCall.init.headers['Notion-Version'], '2022-06-28');
});

await test('serves the second request from cache (one Notion query)', async () => {
  const { fetchImpl, calls } = mockNotion();
  const cache = new MemoryCache();
  await loadPublishedPosts(testConfig, { fetchImpl, cache });
  const firstCount = calls.length;
  await loadPublishedPosts(testConfig, { fetchImpl, cache });
  assert.equal(calls.length, firstCount, 'cached call must not hit Notion again');
});

await test('renders one note body and caches it per page', async () => {
  const { fetchImpl, calls } = mockNotion();
  const cache = new MemoryCache();
  const { post } = await loadPostBySlug(testConfig, 'opensearch-shards', { fetchImpl, cache });
  assert.ok(post);

  const html = await renderPostBody(testConfig, post, { fetchImpl, cache });
  assert.match(html, /<h2>OpenSearch 샤드 재배치<\/h2>/);

  const callsAfterRender = calls.length;
  await renderPostBody(testConfig, post, { fetchImpl, cache });
  assert.equal(calls.length, callsAfterRender, 'rendered HTML must come from cache');
});

await test('falls back to markdown (empty list) when the Notion API fails', async () => {
  const failingFetch = async () => new Response(JSON.stringify({ message: 'unauthorized' }), { status: 401 });
  const cache = new MemoryCache();
  const { posts, error } = await loadPublishedPosts(testConfig, { fetchImpl: failingFetch, cache });
  assert.deepEqual(posts, []);
  assert.ok(error, 'the failure is reported to the caller');
});

await test('falls back to markdown when the API throws (offline)', async () => {
  const throwingFetch = async () => {
    throw new Error('network down');
  };
  const { posts, error } = await loadPublishedPosts(testConfig, { fetchImpl: throwingFetch, cache: new MemoryCache() });
  assert.deepEqual(posts, []);
  assert.ok(error);
});

await test('is inert without NOTION_TOKEN / NOTION_DATABASE_ID', async () => {
  assert.equal(readNotionConfig({}), null);
  assert.equal(readNotionConfig({ NOTION_TOKEN: 'x' }), null);
  assert.equal(readNotionConfig({ NOTION_DATABASE_ID: 'y' }), null);

  const config = readNotionConfig({ NOTION_TOKEN: 'x', NOTION_DATABASE_ID: 'y' });
  assert.equal(config.statuses[0], '발행 대기');
  assert.equal(config.properties.title, 'Name');
  assert.equal(config.ttl, 60);

  let called = false;
  const { posts } = await loadPublishedPosts(null, {
    fetchImpl: async () => {
      called = true;
      throw new Error('should not be called');
    },
  });
  assert.deepEqual(posts, []);
  assert.equal(called, false);
});

await test('honours a custom status list and property names', async () => {
  const page = notionPage({ id: 'page-custom', title: 'Custom', status: 'Published', tags: ['Ops'] });
  page.properties = {
    Title: page.properties.Name,
    State: page.properties.Status,
    Labels: page.properties.Tags,
    Published: page.properties.Date,
    Summary: page.properties.Description,
    Handle: page.properties.Slug,
  };
  const config = {
    ...testConfig,
    statuses: ['Published'],
    properties: { title: 'Title', status: 'State', tags: 'Labels', date: 'Published', description: 'Summary', slug: 'Handle' },
  };
  const post = pageToPost(page, { properties: config.properties, statuses: config.statuses });
  assert.equal(post.slug, 'custom');

  const { fetchImpl, calls } = mockNotion([page]);
  const { posts } = await loadPublishedPosts(config, { fetchImpl, cache: new MemoryCache() });
  assert.equal(posts.length, 1);
  assert.deepEqual(JSON.parse(calls[0].init.body).filter, { property: 'State', select: { equals: 'Published' } });
});

await test('accepts a status-type Status property', () => {
  const page = notionPage({ id: 'page-status', title: 'Status property note', status: '발행됨', slug: 'status-prop' });
  page.properties.Status = { type: 'status', status: { name: '발행됨' } };
  const post = pageToPost(page, { properties: testConfig.properties, statuses: testConfig.statuses });
  assert.ok(post);
  assert.equal(post.slug, 'status-prop');

  page.properties.Status = { type: 'status', status: { name: '초안' } };
  assert.equal(pageToPost(page, { properties: testConfig.properties, statuses: testConfig.statuses }), null);
});

await test('retries without sorts, then without filter, when Notion rejects a query', async () => {
  const bodies = [];
  let calls = 0;
  const fetchImpl = async (_url, init) => {
    calls += 1;
    bodies.push(JSON.parse(init.body));
    if (calls === 1) return new Response(JSON.stringify({ message: 'Could not find sort property' }), { status: 400 });
    if (calls === 2) return new Response(JSON.stringify({ message: 'Could not find filter property' }), { status: 400 });
    return new Response(JSON.stringify({ object: 'list', results: pageFixtures, has_more: false, next_cursor: null }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    });
  };

  const { posts } = await loadPublishedPosts(testConfig, { fetchImpl, cache: new MemoryCache() });
  assert.equal(calls, 3);
  assert.ok(bodies[0].sorts && bodies[0].filter, 'first attempt uses sorts + filter');
  assert.equal(bodies[1].sorts, undefined, 'second attempt drops sorts');
  assert.ok(bodies[1].filter, 'second attempt keeps the filter');
  assert.equal(bodies[2].filter, undefined, 'third attempt drops the filter too');
  assert.equal(posts.length, 3, 'rows are still filtered locally by status');
});

const failed = results.filter((result) => !result.ok);
console.log(`\n${results.length - failed.length}/${results.length} passed`);
if (failed.length > 0) {
  process.exitCode = 1;
}
