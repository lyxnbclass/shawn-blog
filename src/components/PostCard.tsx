import { ArrowUpRight } from 'lucide-react';
import { formatPostDate } from '../lib/posts';
import type { PostMeta } from '../types';
import { TagPill } from './TagPill';

type PostCardProps = {
  post: PostMeta;
  compact?: boolean;
};

export function PostCard({ post, compact = false }: PostCardProps) {
  return (
    <a className={`post-card ${compact ? 'post-card--compact' : ''}`} href={`/posts/${post.slug}`}>
      <div className="post-card__meta">
        <span>{formatPostDate(post.date)}</span>
        <span>{post.readingTime}</span>
      </div>
      <h3>{post.title}</h3>
      <p>{post.summary}</p>
      <div className="post-card__footer">
        <div className="post-card__tags">
          {post.tags.map((tag) => (
            <TagPill key={tag}>{tag}</TagPill>
          ))}
        </div>
        <ArrowUpRight aria-hidden="true" size={20} />
      </div>
    </a>
  );
}
