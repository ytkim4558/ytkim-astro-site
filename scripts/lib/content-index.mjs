// Frontmatter-only index of the markdown posts, shared by the validators.
// The Korean post route and the tag route are rendered on demand, so their
// static HTML no longer exists in dist; validators accept a missing file only
// for the paths this module knows the worker can answer.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const tagSlug = (value) => String(value).toLowerCase().replace(/\s+/g, '-');

function frontmatter(source) {
  if (!source.startsWith('---')) return '';
  const end = source.indexOf('\n---', 3);
  return end === -1 ? '' : source.slice(3, end);
}

function parseTags(block) {
  const lines = block.split('\n');
  const tags = [];

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    const inline = line.match(/^tags:\s*\[(.*)]\s*$/);
    if (inline) {
      return inline[1]
        .split(',')
        .map((item) => item.trim().replace(/^["']|["']$/g, ''))
        .filter(Boolean);
    }

    if (/^tags:\s*$/.test(line)) {
      for (let next = index + 1; next < lines.length; next += 1) {
        const item = lines[next].match(/^\s+-\s+(.+)$/);
        if (!item) break;
        tags.push(item[1].trim().replace(/^["']|["']$/g, ''));
      }
      return tags;
    }
  }

  return tags;
}

/** @returns {{slug: string, tags: string[], draft: boolean}[]} */
export function readPosts(repoRoot) {
  const dir = join(repoRoot, 'src', 'content', 'posts');
  if (!existsSync(dir)) return [];

  return readdirSync(dir)
    .filter((name) => /\.(md|mdx)$/i.test(name))
    .map((name) => {
      const source = readFileSync(join(dir, name), 'utf8');
      const block = frontmatter(source);
      return {
        slug: name.replace(/\.(md|mdx)$/i, '').toLowerCase(),
        tags: parseTags(block),
        draft: /^draft:\s*true\s*$/m.test(block),
      };
    });
}

/** Every path that only the on-demand worker can render. */
export function dynamicTargets(repoRoot) {
  const targets = new Set();
  for (const post of readPosts(repoRoot)) {
    if (post.draft) continue;
    targets.add(`/${post.slug}/`);
    targets.add(`/posts/${post.slug}/`);
    for (const tag of post.tags) targets.add(`/tag/${tagSlug(tag)}/`);
  }
  return targets;
}

export function hasWorkerBundle(repoRoot) {
  return existsSync(join(repoRoot, 'dist', '_worker.js', 'index.js'));
}
