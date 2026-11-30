# ytkim-astro-site

Astro site source for `https://ytkim4558.pages.dev/`.

The former GitHub Pages user site at `https://ytkim4558.github.io/` has been disabled. Cloudflare Pages is now the canonical public site.

- Astro static output + `@astrojs/cloudflare` adapter for the few on-demand routes
- MDX-ready content structure
- React island only where interactivity is needed (profile Q&A)
- DeKu-inspired readable post layout: stable nav, large hero, narrow article width
- Notion as a live publishing source (optional, env-gated): see `docs/notion-publishing.md`
- Optional Workers AI profile Q&A (`/api/profile-chat`)

## Commands

```bash
npm install
npm run dev        # astro dev
npm run build      # astro build + Pages deploy layout (dist/_worker.js)
npm run validate   # locales + links + content + ui + ssr (needs a build first)
npm run test:notion
npm run cf:preview # build + wrangler pages dev dist
npm run cf:deploy
```

## Rendering map

Prerendered at build time (unchanged): `/`, `/about/`, `/portfolio/`, `/profile/`, `/search/`, `/tags/`, `/404`,
`/en/*`, `/ja/*`, and every `/en|ja/<post>/` page.

Rendered per request (`export const prerender = false`):

| Route | Why |
| --- | --- |
| `/[slug]/`, `/posts/[slug]/` | markdown post, else a Notion note published in the last minute |
| `/tag/[tag]/` | markdown + Notion notes for the tag |
| `/api/notes` | JSON list used by the home/tags client enhancement |
| `/api/profile-chat` | Workers AI (or Gemini) profile Q&A |

`npm run build` rearranges the adapter output (`dist/client` + `dist/server`) into a Cloudflare Pages
advanced-mode directory: static assets at `dist/`, one bundled `dist/_worker.js`, and `dist/_routes.json`,
so `wrangler pages deploy dist` keeps deploying the same Pages project. The worker is bundled to a single
file so Pages never uploads the server modules as public assets.

## Cloudflare Pages

- Build command: `npm run build`
- Build output directory: `dist`
- Worker: `dist/_worker.js` (generated, advanced mode; every request is routed through it and static
  assets are served from the `ASSETS` binding)

Environment variables / secrets (Pages → Settings → Variables and Secrets):

- `NOTION_TOKEN` (secret) and `NOTION_DATABASE_ID`: turn on Notion publishing. Without them the site is
  markdown-only and behaves exactly as before.
- `NOTION_CACHE_TTL_SECONDS`, `NOTION_PUBLISHED_STATUSES`, `NOTION_PROPERTY_*`: optional overrides.
- `PROFILE_CHAT_MODEL`: optional Workers AI model name (default `@cf/google/gemma-4-26b-a4b-it`).
- `GEMINI_PROFILE_API_KEY` (secret): optional fallback when the `AI` binding is absent. Use a dedicated
  Google AI Studio key for this site; do not reuse a general `GEMINI_API_KEY`. Its model can be changed
  with `GEMINI_PROFILE_MODEL`.

Bindings:

- `AI` (Workers AI): optional, enables real model answers on `/profile/`.

Do not put API keys in `PUBLIC_*` variables or commit `.dev.vars`.

The `nodejs_compat` compatibility flag is not required by the current routes, but adding it in
Settings → Functions → Compatibility flags removes the `node:stream` bundling warning and keeps React
SSR available if an island is ever rendered on demand.
