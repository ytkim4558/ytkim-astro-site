// Turns the Cloudflare adapter's Workers build output (dist/client + dist/server)
// into a Cloudflare Pages advanced-mode deployment directory, so the existing
// `wrangler pages deploy dist` workflow keeps working:
//
//   dist/index.html, dist/_astro/*, ...   static assets (from dist/client)
//   dist/_worker.js/index.js + chunks     Astro's on-demand renderer (from dist/server)
//   dist/_routes.json                     every request goes to the worker, which
//                                         serves static assets through env.ASSETS
//
// `_routes.json` uses `/*` because the Korean post route is a single-segment
// catch-all (`/[slug]/`), which cannot be expressed as a Pages include rule.
import { existsSync, mkdirSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('../', import.meta.url).pathname.replace(/^\/([A-Za-z]:\/)/, '$1');
const dist = join(root, 'dist');
const clientDir = join(dist, 'client');
const serverDir = join(dist, 'server');
const workerDir = join(dist, '_worker.js');

if (!existsSync(clientDir) || !existsSync(serverDir)) {
  throw new Error(
    'Expected dist/client and dist/server from the Cloudflare adapter. Run `astro build` with the adapter before this script.',
  );
}

// 1. Hoist static assets to the deploy root.
for (const entry of readdirSync(clientDir)) {
  const from = join(clientDir, entry);
  const to = join(dist, entry);
  rmSync(to, { recursive: true, force: true });
  renameSync(from, to);
}
rmSync(clientDir, { recursive: true, force: true });

// 2. Move the server bundle under _worker.js/ so it is uploaded as worker code,
//    never as a public static file. Pages treats a _worker.js directory's
//    index.js as the entry, and relative imports keep working.
mkdirSync(workerDir, { recursive: true });
for (const entry of readdirSync(serverDir)) {
  if (entry === 'wrangler.json' || entry.endsWith('.map')) continue;
  const from = join(serverDir, entry);
  const to = join(workerDir, entry === 'entry.mjs' ? 'entry.js' : entry);
  rmSync(to, { recursive: true, force: true });
  renameSync(from, to);
}
rmSync(serverDir, { recursive: true, force: true });

// 3. Wrap the adapter entry: hashed /_astro assets get the same immutable
//    cache header the adapter writes into _headers, which Pages no longer
//    applies once every request is routed through the worker.
writeFileSync(
  join(workerDir, 'index.js'),
  `import handler from './entry.js';

const IMMUTABLE_PREFIX = '/_astro/';

export default {
  async fetch(request, env, ctx) {
    const response = await handler.fetch(request, env, ctx);
    if (new URL(request.url).pathname.startsWith(IMMUTABLE_PREFIX)) {
      const headers = new Headers(response.headers);
      headers.set('cache-control', 'public, max-age=31536000, immutable');
      return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
    }
    return response;
  },
};
`,
);

// The adapter leaves a Wrangler "deploy configuration" redirect pointing at
// dist/server/wrangler.json (a Workers deploy layout). It would make
// `wrangler pages deploy` refuse the deploy, so drop it.
rmSync(join(root, '.wrangler/deploy/config.json'), { force: true });

// 4. Route every request through the worker. Static requests are answered from
//    env.ASSETS by the Astro handler, so behaviour matches Workers static assets.
writeFileSync(join(dist, '_routes.json'), `${JSON.stringify({ version: 1, include: ['/*'], exclude: [] }, null, 2)}\n`);

console.log('Prepared Cloudflare Pages deployment directory (dist/_worker.js + dist/_routes.json).');
