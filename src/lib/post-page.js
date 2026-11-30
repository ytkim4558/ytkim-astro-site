/**
 * Resolves a post route: markdown first, then a Notion note with that slug.
 * Used by /[slug] and /posts/[slug] so both routes stay identical.
 */
import { getCollection, render } from 'astro:content';
import { loadPostBySlug, readNotionConfig, renderPostBody } from './notion/site.js';

export async function resolvePostPage(rawSlug, env) {
  const slug = String(rawSlug ?? '').trim().toLowerCase();

  const posts = await getCollection('posts', ({ data }) => !data.draft);
  const markdownPost = posts.find((entry) => entry.id.replace(/\.(md|mdx)$/i, '').toLowerCase() === slug);

  if (markdownPost) {
    const { Content } = await render(markdownPost);
    return {
      notFound: false,
      source: 'markdown',
      Content,
      html: '',
      title: markdownPost.data.title,
      description: markdownPost.data.description,
      pubDate: markdownPost.data.pubDate,
      tags: markdownPost.data.tags ?? [],
      notionUrl: '',
    };
  }

  const config = readNotionConfig(env);
  const { post } = await loadPostBySlug(config, slug);
  if (!post) {
    return { notFound: true, source: 'none', Content: null, html: '', title: '', description: '', pubDate: new Date(), tags: [] };
  }

  const html = await renderPostBody(config, post);
  return {
    notFound: false,
    source: 'notion',
    Content: null,
    html,
    title: post.title,
    description: post.description,
    pubDate: post.pubDate,
    tags: post.tags,
    notionUrl: post.notionUrl,
  };
}
