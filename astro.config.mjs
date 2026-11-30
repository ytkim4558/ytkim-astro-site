import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import cloudflare from '@astrojs/cloudflare';

// Static by default; only the routes that need request-time Notion data set
// `export const prerender = false` (/[slug], /posts/[slug], /tag/[tag], /api/*).
//
// `imageService: 'passthrough'` keeps on-demand rendering independent of the
// Cloudflare Images binding: this site ships plain <img> assets, and a missing
// binding must never break a post page.
export default defineConfig({
  site: 'https://ytkim4558.pages.dev',
  integrations: [mdx(), react()],
  output: 'static',
  adapter: cloudflare({ imageService: 'passthrough' }),
});
