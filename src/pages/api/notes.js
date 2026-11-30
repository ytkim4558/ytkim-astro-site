/**
 * JSON list of notes that came from Notion, for the client-side enhancement of
 * the prebuilt home and tag pages. Returns an empty list when Notion is not
 * configured, so static pages behave exactly as before.
 */
export const prerender = false;

import { env } from 'cloudflare:workers';
import { readNotionConfig, loadPublishedPosts } from '../../lib/notion/site.js';

function json(status, payload, headers = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...headers },
  });
}

export async function GET() {
  const config = readNotionConfig(env);
  if (!config) {
    return json(200, { configured: false, items: [] }, { 'Cache-Control': 'no-store' });
  }

  const { posts, error } = await loadPublishedPosts(config);
  const items = posts.map((post) => ({
    slug: post.slug,
    url: `/${post.slug}/`,
    title: post.title,
    description: post.description ?? '',
    pubDate: post.pubDate.toISOString(),
    tags: post.tags,
    tagSlugs: post.tagSlugs ?? [],
  }));

  return json(
    200,
    { configured: true, degraded: Boolean(error), items },
    { 'Cache-Control': 'public, max-age=60', 'Access-Control-Allow-Origin': 'https://ytkim4558.pages.dev' },
  );
}

export function ALL() {
  return json(405, { error: 'method not allowed' });
}
