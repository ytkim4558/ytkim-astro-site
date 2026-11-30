// End-to-end validation of the on-demand routes against the real Pages runtime
// (wrangler pages dev on dist). This is what makes the removal of prebuilt post
// HTML safe: every post and tag URL is rendered by the deployed worker shape and
// checked for status, content, layout overflow, and the 404 path.
//
//   npm run validate:ssr   (run after npm run build)
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { join } from 'node:path';
import { chromium } from '@playwright/test';
import { readPosts } from './lib/content-index.mjs';

const repoRoot = new URL('../', import.meta.url).pathname.replace(/^\/([A-Za-z]:\/)/, '$1');
const distDir = join(repoRoot, 'dist');
const failures = [];

const posts = readPosts(repoRoot).filter((post) => !post.draft);
const tagSlugs = [...new Set(posts.flatMap((post) => post.tags.map((tag) => tag.toLowerCase().replace(/\s+/g, '-'))))].sort();

const routes = [
  ...posts.map((post) => ({ path: `/${post.slug}/`, marker: null })),
  ...posts.map((post) => ({ path: `/posts/${post.slug}/`, marker: null })),
  ...tagSlugs.map((tag) => ({ path: `/tag/${tag}/`, marker: null })),
];

const sample = new Set([
  posts[0]?.slug,
  posts[Math.floor(posts.length / 2)]?.slug,
  posts[posts.length - 1]?.slug,
].filter(Boolean));

function freePort() {
  return new Promise((resolve, reject) => {
    const server = createServer();
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });
}

async function waitForServer(baseUrl, timeoutMs = 90000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(`${baseUrl}/`, { redirect: 'manual' });
      if (response.status < 500) return;
    } catch {
      // not up yet
    }
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  throw new Error('wrangler pages dev did not become ready in time');
}

function startWorker(port) {
  const child = spawn(
    join(repoRoot, 'node_modules/.bin/wrangler'),
    ['pages', 'dev', 'dist', '--ip', '127.0.0.1', '--port', String(port), '--log-level', 'error'],
    {
      cwd: repoRoot,
      env: { ...process.env, CI: '1', WRANGLER_SEND_METRICS: 'false', NO_COLOR: '1' },
      stdio: ['ignore', 'pipe', 'pipe'],
    },
  );

  const output = [];
  child.stdout.on('data', (chunk) => output.push(chunk.toString()));
  child.stderr.on('data', (chunk) => output.push(chunk.toString()));
  child.on('exit', (code) => {
    if (code !== 0 && code !== null) failures.push(`wrangler pages dev exited with code ${code}: ${output.join('').slice(-400)}`);
  });

  return child;
}

const port = await freePort();
const baseUrl = `http://127.0.0.1:${port}`;
const worker = startWorker(port);

let browser;
try {
  await waitForServer(baseUrl);

  for (const route of routes) {
    const response = await fetch(`${baseUrl}${route.path}`);
    const html = await response.text();
    if (response.status !== 200) failures.push(`${route.path}: expected 200, got ${response.status}`);
    if (!/<h1[^>]*>/.test(html)) failures.push(`${route.path}: no <h1> in rendered HTML`);
    if (html.includes('Astro Error') || html.includes('Cannot read properties of undefined')) {
      failures.push(`${route.path}: renderer error in output`);
    }
    if (route.path.startsWith('/tag/') && !html.includes('post-list-item')) {
      failures.push(`${route.path}: tag page has no post list items`);
    }
  }

  const notFound = await fetch(`${baseUrl}/this-post-does-not-exist/`);
  if (notFound.status !== 404) failures.push(`/this-post-does-not-exist/: expected 404, got ${notFound.status}`);
  const notFoundHtml = await notFound.text();
  if (!notFoundHtml.includes('페이지를 찾을 수 없습니다')) failures.push('404 page does not render the Korean not-found copy');

  const notes = await fetch(`${baseUrl}/api/notes`);
  if (notes.status !== 200) failures.push(`/api/notes: expected 200, got ${notes.status}`);
  else {
    const payload = await notes.json();
    if (!Array.isArray(payload.items)) failures.push('/api/notes: items is not an array');
  }

  // Layout checks on a sample of rendered pages, desktop and mobile.
  browser = await chromium.launch();
  const viewports = [
    ['desktop', { width: 1366, height: 900 }],
    ['mobile', { width: 390, height: 844, isMobile: true }],
  ];

  for (const [viewportName, viewport] of viewports) {
    const context = await browser.newContext({ viewport });
    const page = await context.newPage();

    const sampleRoutes = [
      ...[...sample].map((slug) => `/${slug}/`),
      tagSlugs[0] ? `/tag/${tagSlugs[0]}/` : '/',
    ];

    for (const route of sampleRoutes) {
      const label = `${viewportName} ${route}`;
      const response = await page.goto(`${baseUrl}${route}`, { waitUntil: 'domcontentloaded' });
      if (response && response.status() !== 200) failures.push(`${label}: status ${response.status()}`);

      const bodyText = await page.locator('body').innerText().then((text) => text.trim().length);
      if (bodyText < 120) failures.push(`${label}: page text is unexpectedly short (${bodyText} chars)`);

      const overflow = await page.locator('html').evaluate((node) => ({
        clientWidth: node.clientWidth,
        scrollWidth: node.scrollWidth,
        viewportWidth: window.innerWidth,
      }));
      if (overflow.scrollWidth > overflow.clientWidth + 2 && overflow.scrollWidth > overflow.viewportWidth + 2) {
        failures.push(`${label}: horizontal overflow (${overflow.scrollWidth}px > ${overflow.clientWidth}px)`);
      }
    }

    await context.close();
  }
} finally {
  if (browser) await browser.close();
  worker.kill('SIGTERM');
}

if (failures.length > 0) {
  throw new Error(`SSR validation failed:\n${failures.join('\n')}`);
}

console.log(
  `SSR validation passed for ${routes.length} on-demand routes (${posts.length} posts, ${tagSlugs.length} tags) on the Pages runtime.`,
);
