import type { KnowledgeEdge, KnowledgeNode, Post, PostHeading, PostMeta } from '../types';

const postFiles = import.meta.glob('../content/posts/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const requiredFields = ['title', 'date', 'summary', 'slug'] as const;

function parseFrontmatter(markdown: string) {
  const match = markdown.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);

  if (!match) {
    throw new Error('Post is missing frontmatter.');
  }

  const [, frontmatter, content] = match;
  const data: Record<string, string | string[]> = {};

  for (const line of frontmatter.split('\n')) {
    const separator = line.indexOf(':');

    if (separator === -1) {
      continue;
    }

    const key = line.slice(0, separator).trim();
    const rawValue = line.slice(separator + 1).trim();

    if (rawValue.startsWith('[') && rawValue.endsWith(']')) {
      data[key] = rawValue
        .slice(1, -1)
        .split(',')
        .map((item) => item.trim().replace(/^["']|["']$/g, ''))
        .filter(Boolean);
    } else {
      data[key] = rawValue.replace(/^["']|["']$/g, '');
    }
  }

  for (const field of requiredFields) {
    if (!data[field]) {
      throw new Error(`Post is missing required field: ${field}`);
    }
  }

  return {
    meta: {
      title: data.title as string,
      date: data.date as string,
      summary: data.summary as string,
      tags: Array.isArray(data.tags) ? data.tags : [],
      slug: data.slug as string,
      readingTime: estimateReadingTime(content),
    },
    content: content.trim(),
    headings: extractHeadings(content),
  };
}

export function slugifyHeading(text: string) {
  return text
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function extractHeadings(content: string): PostHeading[] {
  const seen = new Map<string, number>();

  return content
    .split('\n')
    .map((line) => line.match(/^(#{1,3})\s+(.+)$/))
    .filter((match): match is RegExpMatchArray => Boolean(match))
    .map((match) => {
      const text = match[2].trim();
      const baseId = slugifyHeading(text) || 'section';
      const count = seen.get(baseId) ?? 0;
      seen.set(baseId, count + 1);

      return {
        id: count ? `${baseId}-${count + 1}` : baseId,
        text,
        level: match[1].length,
      };
    });
}

function estimateReadingTime(content: string) {
  const words = content.replace(/```[\s\S]*?```/g, '').trim().length;
  const minutes = Math.max(1, Math.ceil(words / 500));
  return `${minutes} min read`;
}

export const posts: Post[] = Object.values(postFiles)
  .map((file) => {
    const { meta, content, headings } = parseFrontmatter(file);
    return {
      ...meta,
      content,
      headings,
    };
  })
  .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

export const featuredPosts = posts.slice(0, 3);

export function getPostBySlug(slug: string) {
  return posts.find((post) => post.slug === slug);
}

export function getAllTags() {
  return Array.from(new Set(posts.flatMap((post) => post.tags))).sort();
}

export function getAdjacentPosts(slug: string) {
  const currentIndex = posts.findIndex((post) => post.slug === slug);

  return {
    previous: currentIndex >= 0 ? posts[currentIndex + 1] : undefined,
    next: currentIndex > 0 ? posts[currentIndex - 1] : undefined,
  };
}

export function getRelatedPosts(slug: string, limit = 3) {
  const currentPost = getPostBySlug(slug);

  if (!currentPost) {
    return [];
  }

  return posts
    .filter((post) => post.slug !== slug)
    .map((post) => ({
      post,
      score: post.tags.filter((tag) => currentPost.tags.includes(tag)).length,
    }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || new Date(b.post.date).getTime() - new Date(a.post.date).getTime())
    .slice(0, limit)
    .map((item) => item.post);
}

export function getKnowledgeGraph() {
  const tagNodes: KnowledgeNode[] = getAllTags().map((tag) => ({
    id: `tag:${tag}`,
    label: tag,
    type: 'tag',
    href: `/posts?tag=${encodeURIComponent(tag)}`,
  }));
  const postNodes: KnowledgeNode[] = posts.map((post) => ({
    id: `post:${post.slug}`,
    label: post.title,
    type: 'post',
    href: `/posts/${post.slug}`,
  }));
  const edges: KnowledgeEdge[] = posts.flatMap((post) =>
    post.tags.map((tag) => ({
      source: `post:${post.slug}`,
      target: `tag:${tag}`,
    })),
  );

  return {
    nodes: [...postNodes, ...tagNodes],
    edges,
  };
}

export function formatPostDate(date: string) {
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(new Date(date));
}

export type { PostMeta };
