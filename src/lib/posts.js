/**
 * Post listings that mix the markdown collection with Notion-published notes.
 * Markdown always wins on a slug collision, so an existing post can never be
 * shadowed by a Notion page by accident.
 */
import { toTagSlug } from './notion/map.js';

export function markdownSlug(entry) {
  return entry.id.replace(/\.(md|mdx)$/i, '').toLowerCase();
}

export function markdownToList(entry) {
  const slug = markdownSlug(entry);
  const tags = entry.data.tags ?? [];
  return {
    source: 'markdown',
    slug,
    title: entry.data.title,
    description: entry.data.description ?? '',
    pubDate: entry.data.pubDate,
    tags,
    tagSlugs: tags.map(toTagSlug),
    url: `/${slug}/`,
    notionUrl: '',
  };
}

export function notionToList(post) {
  const tagSlugs = post.tagSlugs ?? post.tags.map(toTagSlug);
  return {
    source: 'notion',
    slug: post.slug,
    title: post.title,
    description: post.description ?? '',
    pubDate: post.pubDate,
    tags: post.tags,
    tagSlugs,
    url: `/${post.slug}/`,
    notionUrl: post.notionUrl ?? '',
  };
}

export function mergeListings(markdownItems, notionItems) {
  const byUrl = new Map();
  for (const item of markdownItems) byUrl.set(item.url, item);
  for (const item of notionItems) {
    if (!byUrl.has(item.url)) byUrl.set(item.url, item);
  }
  return [...byUrl.values()].sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime());
}

export function collectTags(items) {
  const tagMap = new Map();
  for (const item of items) {
    for (const tag of item.tags) {
      const slug = toTagSlug(tag);
      const current = tagMap.get(slug);
      tagMap.set(slug, {
        slug,
        label: current?.label ?? tag,
        count: (current?.count ?? 0) + 1,
      });
    }
  }
  return [...tagMap.values()].sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
}

export function filterByTag(items, tagSlug) {
  return items.filter((item) => item.tagSlugs.includes(tagSlug));
}

export function formatPostDate(date) {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}.${month}.${day}`;
}
