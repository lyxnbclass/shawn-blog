import type { PostHeading } from '../types';

type ArticleTocProps = {
  headings: PostHeading[];
};

export function ArticleToc({ headings }: ArticleTocProps) {
  if (!headings.length) {
    return null;
  }

  return (
    <aside className="article-toc" aria-label="文章目录">
      <span>CONTENTS</span>
      <nav>
        {headings.map((heading) => (
          <a className={`toc-level-${heading.level}`} href={`#${heading.id}`} key={heading.id}>
            {heading.text}
          </a>
        ))}
      </nav>
    </aside>
  );
}
