// Local Notion stand-in for development and demos: serves the two API calls the
// site makes, so the Notion publishing flow can be checked without a real token.
//
//   node scripts/notion-fixture-server.mjs --port 8899
//   NOTION_API_BASE_URL=http://127.0.0.1:8899/v1 NOTION_TOKEN=fixture NOTION_DATABASE_ID=fixture \
//     npx wrangler pages dev dist
import { createServer } from 'node:http';

const port = Number(process.argv.find((arg) => arg.startsWith('--port='))?.split('=')[1] ?? process.env.PORT ?? 8899);

const rich = (text) => ({
  type: 'text',
  plain_text: text,
  annotations: { bold: false, italic: false, strikethrough: false, underline: false, code: false },
  text: { content: text, link: null },
});

const page = (id, { title, status, tags, date, description, slug }) => ({
  object: 'page',
  id,
  url: `https://www.notion.so/${id.replace(/-/g, '')}`,
  last_edited_time: `${date}T09:00:00.000Z`,
  properties: {
    Name: { type: 'title', title: [rich(title)] },
    Status: { type: 'select', select: { name: status } },
    Tags: { type: 'multi_select', multi_select: tags.map((name) => ({ name })) },
    Date: { type: 'date', date: { start: date } },
    Description: { type: 'rich_text', rich_text: description ? [rich(description)] : [] },
    Slug: { type: 'rich_text', rich_text: slug ? [rich(slug)] : [] },
  },
});

const pages = [
  page('44444444-4444-4444-4444-444444444444', {
    title: '노션에서 바로 발행한 글',
    status: '발행 대기',
    tags: ['AI Workflow'],
    date: '2026-11-30',
    description: '노션 Status만 발행 대기로 바꾸면 사이트에 나타나는지 확인하는 글입니다.',
    slug: 'notion-live-test',
  }),
  page('22222222-2222-2222-2222-222222222222', {
    title: 'OpenSearch 샤드 재배치 노트',
    status: '발행됨',
    tags: ['Troubleshooting', 'OpenSearch'],
    date: '2026-11-28',
    description: '블록 렌더링 확인용 글.',
    slug: 'opensearch-shard-note',
  }),
  page('33333333-3333-3333-3333-333333333333', {
    title: '아직 쓰는 중인 초안',
    status: '초안',
    tags: ['AI Workflow'],
    date: '2026-11-29',
    description: '사이트에 나오면 안 됩니다.',
    slug: 'draft-only',
  }),
];

const blocks = {
  '44444444-4444-4444-4444-444444444444': [
    { id: 'a1', type: 'paragraph', paragraph: { rich_text: [rich('노션 데이터베이스에서 Status를 '), rich('발행 대기', { bold: true }), rich('로 바꾸면 다시 빌드하지 않아도 이 글이 보입니다.')] }, has_children: false },
    { id: 'a2', type: 'heading_2', heading_2: { rich_text: [rich('확인 항목')] }, has_children: false },
    { id: 'a3', type: 'bulleted_list_item', bulleted_list_item: { rich_text: [rich('Slug 속성으로 URL을 고정')] }, has_children: false },
    { id: 'a4', type: 'bulleted_list_item', bulleted_list_item: { rich_text: [rich('캐시는 60초')] }, has_children: false },
    { id: 'a5', type: 'code', code: { language: 'bash', rich_text: [rich('curl -s https://ytkim4558.pages.dev/notion-발행-테스트/')] }, has_children: false },
    { id: 'a6', type: 'quote', quote: { rich_text: [rich('git push 없이 발행되는지 확인')] }, has_children: false },
    {
      id: 'a7',
      type: 'table',
      table: { table_width: 2, has_column_header: true },
      has_children: true,
      children: [
        { id: 'a7-1', type: 'table_row', table_row: { cells: [[rich('상태')], [rich('결과')]] } },
        { id: 'a7-2', type: 'table_row', table_row: { cells: [[rich('발행 대기')], [rich('사이트 노출')]] } },
      ],
    },
    {
      id: 'a8',
      type: 'image',
      image: { type: 'external', external: { url: 'https://ytkim4558.pages.dev/assets/notion-fixture.png' }, caption: [rich('렌더링 확인용 이미지')] },
      has_children: false,
    },
    {
      id: 'a9',
      type: 'toggle',
      toggle: { rich_text: [rich('접힌 블록')] },
      has_children: true,
      children: [{ id: 'a9-1', type: 'paragraph', paragraph: { rich_text: [rich('토글 안쪽 문단')] }, has_children: false }],
    },
  ],
  a7: [
    { id: 'a7-1', type: 'table_row', table_row: { cells: [[rich('상태')], [rich('결과')]] } },
    { id: 'a7-2', type: 'table_row', table_row: { cells: [[rich('발행 대기')], [rich('사이트 노출')]] } },
  ],
  a9: [{ id: 'a9-1', type: 'paragraph', paragraph: { rich_text: [rich('토글 안쪽 문단')] }, has_children: false }],
  '22222222-2222-2222-2222-222222222222': [
    { id: 'b1', type: 'paragraph', paragraph: { rich_text: [rich('빌드 없이 노션 본문이 렌더링되는지 확인하는 두 번째 글입니다.')] }, has_children: false },
  ],
};

function send(res, status, payload) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload));
}

const server = createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');

  if (req.method === 'POST' && /\/v1\/databases\/[^/]+\/query$/.test(url.pathname)) {
    req.resume();
    req.on('end', () => send(res, 200, { object: 'list', results: pages, has_more: false, next_cursor: null }));
    return;
  }

  const children = url.pathname.match(/\/v1\/blocks\/([^/]+)\/children$/);
  if (req.method === 'GET' && children) {
    const id = decodeURIComponent(children[1]);
    send(res, 200, { object: 'list', results: blocks[id] ?? [], has_more: false, next_cursor: null });
    return;
  }

  send(res, 404, { object: 'error', status: 404, message: `no fixture route for ${req.method} ${url.pathname}` });
});

server.listen(port, '127.0.0.1', () => {
  console.log(`Notion fixture API listening on http://127.0.0.1:${port}/v1`);
});
