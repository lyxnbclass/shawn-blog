import {
  ArrowLeft,
  ArrowRight,
  Braces,
  Layers3,
  Radar,
  Search,
  TerminalSquare,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import { AnimatedPage } from './components/AnimatedPage';
import { ArticleToc } from './components/ArticleToc';
import { CyberBackground } from './components/CyberBackground';
import { KnowledgeGraph } from './components/KnowledgeGraph';
import { MarkdownRenderer } from './components/MarkdownRenderer';
import { PostCard } from './components/PostCard';
import { ReadingProgress } from './components/ReadingProgress';
import { SiteHeader } from './components/SiteHeader';
import { TagPill } from './components/TagPill';
import { siteConfig } from './config/site';
import {
  featuredPosts,
  formatPostDate,
  getAdjacentPosts,
  getAllTags,
  getKnowledgeGraph,
  getPostBySlug,
  getRelatedPosts,
  posts,
} from './lib/posts';
import type { Post } from './types';

const interestIcons = [TerminalSquare, Layers3, Braces, Radar];

function useRoute() {
  const path = window.location.pathname.replace(/\/$/, '') || '/';

  if (path.startsWith('/posts/')) {
    return {
      name: 'post',
      slug: decodeURIComponent(path.replace('/posts/', '')),
    } as const;
  }

  if (path === '/posts') {
    return { name: 'posts' } as const;
  }

  if (path === '/graph') {
    return { name: 'graph' } as const;
  }

  if (path === '/about') {
    return { name: 'about' } as const;
  }

  return { name: 'home' } as const;
}

function HomePage() {
  const graph = getKnowledgeGraph();

  return (
    <AnimatedPage>
      <section className="hero-section">
        <div className="hero-kicker">
          <span>PERSONAL LOG / SYSTEM ONLINE</span>
        </div>
        <h1 className="cyber-title" data-text={siteConfig.tagline}>
          {siteConfig.tagline}
        </h1>
        <p>{siteConfig.description}</p>
        <div className="hero-actions">
          <a className="button button--primary" href="/posts">
            阅读文章
            <ArrowRight aria-hidden="true" size={18} />
          </a>
          <a className="button button--ghost" href="/graph">
            打开图谱
          </a>
        </div>
        <div className="signal-panel" aria-label="站点状态">
          <span>BUILD {siteConfig.build}</span>
          <span>MODE: {siteConfig.mode}</span>
          <span>STATUS: {siteConfig.status}</span>
        </div>
      </section>

      <section className="content-section">
        <div className="section-heading">
          <span>Knowledge Network</span>
          <h2>知识网络</h2>
          <a href="/graph">进入图谱</a>
        </div>
        <KnowledgeGraph compact edges={graph.edges} nodes={graph.nodes} />
      </section>

      <section className="content-section">
        <div className="section-heading">
          <span>Featured Posts</span>
          <h2>最新记录</h2>
          <a href="/posts">全部文章</a>
        </div>
        <div className="post-grid">
          {featuredPosts.map((post, index) => (
            <motion.div
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.08, duration: 0.36 }}
              key={post.slug}
            >
              <PostCard post={post} />
            </motion.div>
          ))}
        </div>
      </section>

      <section className="content-section matrix-section">
        <div className="section-heading">
          <span>Signals</span>
          <h2>关注坐标</h2>
        </div>
        <div className="signal-grid">
          {siteConfig.interests.map((item, index) => {
            const Icon = interestIcons[index] ?? Radar;

            return (
              <div className="signal-card" key={item.title}>
                <Icon aria-hidden="true" size={24} />
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            );
          })}
        </div>
      </section>
    </AnimatedPage>
  );
}

function matchesPost(post: Post, query: string, selectedTag: string) {
  const normalizedQuery = query.trim().toLowerCase();
  const matchesTag = selectedTag === 'all' || post.tags.includes(selectedTag);

  if (!matchesTag) {
    return false;
  }

  if (!normalizedQuery) {
    return true;
  }

  return [post.title, post.summary, post.content, ...post.tags]
    .join(' ')
    .toLowerCase()
    .includes(normalizedQuery);
}

function getInitialSearchState() {
  const params = new URLSearchParams(window.location.search);
  return {
    query: params.get('q') ?? '',
    selectedTag: params.get('tag') ?? 'all',
  };
}

function PostsPage() {
  const initialState = getInitialSearchState();
  const [query, setQuery] = useState(initialState.query);
  const [selectedTag, setSelectedTag] = useState(initialState.selectedTag);
  const tags = getAllTags();
  const safeSelectedTag = selectedTag === 'all' || tags.includes(selectedTag) ? selectedTag : 'all';
  const filteredPosts = useMemo(
    () => posts.filter((post) => matchesPost(post, query, safeSelectedTag)),
    [query, safeSelectedTag],
  );

  useEffect(() => {
    const params = new URLSearchParams();

    if (query.trim()) {
      params.set('q', query.trim());
    }

    if (safeSelectedTag !== 'all') {
      params.set('tag', safeSelectedTag);
    }

    const nextUrl = params.toString() ? `/posts?${params.toString()}` : '/posts';
    window.history.replaceState(null, '', nextUrl);
  }, [query, safeSelectedTag]);

  return (
    <AnimatedPage className="page-section">
      <div className="page-heading">
        <span>Archive</span>
        <h1>文章索引</h1>
        <p>按时间排序的写作记录。搜索和标签会同步到地址栏，方便分享当前筛选结果。</p>
      </div>

      <div className="archive-tools" aria-label="文章筛选工具">
        <label className="search-box">
          <Search aria-hidden="true" size={18} />
          <span className="sr-only">搜索文章</span>
          <input
            type="search"
            value={query}
            placeholder="搜索标题、摘要、正文或标签"
            onChange={(event) => setQuery(event.target.value)}
          />
          {query ? (
            <button type="button" aria-label="清空搜索" onClick={() => setQuery('')}>
              <X aria-hidden="true" size={16} />
            </button>
          ) : null}
        </label>
        <div className="filter-status">
          {filteredPosts.length} / {posts.length} 篇
        </div>
      </div>

      <div className="tag-filter" aria-label="按标签筛选文章">
        <button
          className={safeSelectedTag === 'all' ? 'active' : ''}
          type="button"
          onClick={() => setSelectedTag('all')}
        >
          All
        </button>
        {tags.map((tag) => (
          <button
            className={safeSelectedTag === tag ? 'active' : ''}
            key={tag}
            type="button"
            onClick={() => setSelectedTag(tag)}
          >
            {tag}
          </button>
        ))}
      </div>

      {filteredPosts.length ? (
        <div className="post-list">
          {filteredPosts.map((post, index) => (
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.04, duration: 0.28 }}
              key={post.slug}
            >
              <PostCard post={post} compact />
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <h2>没有匹配的文章</h2>
          <p>换一个关键词或清除标签筛选，再试一次。</p>
          <button
            className="button button--ghost"
            type="button"
            onClick={() => {
              setQuery('');
              setSelectedTag('all');
            }}
          >
            重置筛选
          </button>
        </div>
      )}
    </AnimatedPage>
  );
}

function PostPage({ slug }: { slug: string }) {
  const post = getPostBySlug(slug);
  const adjacentPosts = getAdjacentPosts(slug);
  const relatedPosts = getRelatedPosts(slug);

  if (!post) {
    return (
      <AnimatedPage className="page-section not-found">
        <h1>文章不存在</h1>
        <p>这个链接没有匹配到本地 Markdown 文章。</p>
        <a className="button button--primary" href="/posts">
          <ArrowLeft aria-hidden="true" size={18} />
          返回文章列表
        </a>
      </AnimatedPage>
    );
  }

  return (
    <AnimatedPage className="article-page">
      <ReadingProgress />
      <div className="article-layout">
        <section className="article-shell">
          <a className="back-link" href="/posts">
            <ArrowLeft aria-hidden="true" size={18} />
            返回文章
          </a>
          <header className="article-header">
            <div className="post-card__meta">
              <span>{formatPostDate(post.date)}</span>
              <span>{post.readingTime}</span>
            </div>
            <h1>{post.title}</h1>
            <p>{post.summary}</p>
            <div className="post-card__tags">
              {post.tags.map((tag) => (
                <TagPill key={tag}>{tag}</TagPill>
              ))}
            </div>
          </header>
          <MarkdownRenderer content={post.content} />
          {relatedPosts.length ? (
            <section className="related-posts">
              <div className="section-heading section-heading--compact">
                <span>Related</span>
                <h2>相关文章</h2>
              </div>
              <div className="post-grid post-grid--related">
                {relatedPosts.map((relatedPost) => (
                  <PostCard key={relatedPost.slug} post={relatedPost} compact />
                ))}
              </div>
            </section>
          ) : null}
          <nav className="article-nav" aria-label="相邻文章">
            {adjacentPosts.previous ? (
              <a href={`/posts/${adjacentPosts.previous.slug}`}>
                <span>上一篇</span>
                <strong>{adjacentPosts.previous.title}</strong>
              </a>
            ) : (
              <span />
            )}
            {adjacentPosts.next ? (
              <a href={`/posts/${adjacentPosts.next.slug}`}>
                <span>下一篇</span>
                <strong>{adjacentPosts.next.title}</strong>
              </a>
            ) : (
              <span />
            )}
          </nav>
        </section>
        <ArticleToc headings={post.headings} />
      </div>
    </AnimatedPage>
  );
}

function GraphPage() {
  const graph = getKnowledgeGraph();

  return (
    <AnimatedPage className="page-section graph-page">
      <div className="page-heading">
        <span>Graph</span>
        <h1>知识图谱</h1>
        <p>文章和标签自动连接成一张内容地图。点击文章进入详情，点击标签查看对应筛选结果。</p>
      </div>
      <KnowledgeGraph edges={graph.edges} nodes={graph.nodes} />
    </AnimatedPage>
  );
}

function AboutPage() {
  return (
    <AnimatedPage className="page-section about-layout">
      <div className="page-heading">
        <span>About</span>
        <h1>你好，我是 {siteConfig.owner}。</h1>
        <p>
          这里先放一份可替换的个人介绍：我关注前端工程、交互设计、创意编码和长期主义写作。这个博客会作为公开笔记，也作为个人审美和技术栈的试验场。
        </p>
      </div>
      <div className="about-grid">
        <div className="about-panel">
          <h2>技术栈</h2>
          <div className="tag-cloud">
            {siteConfig.skills.map((tag) => (
              <TagPill key={tag}>{tag}</TagPill>
            ))}
          </div>
        </div>
        <div className="about-panel">
          <h2>链接</h2>
          <div className="link-stack">
            <a href={siteConfig.github} target="_blank" rel="noreferrer">
              GitHub
            </a>
            <a href={`mailto:${siteConfig.email}`}>Email</a>
            <a href="/posts">Blog Archive</a>
          </div>
        </div>
      </div>
    </AnimatedPage>
  );
}

export function App() {
  const route = useRoute();

  return (
    <div className="app-shell">
      <CyberBackground />
      <SiteHeader />
      <main>
        {route.name === 'home' ? <HomePage /> : null}
        {route.name === 'posts' ? <PostsPage /> : null}
        {route.name === 'post' ? <PostPage slug={route.slug} /> : null}
        {route.name === 'graph' ? <GraphPage /> : null}
        {route.name === 'about' ? <AboutPage /> : null}
      </main>
    </div>
  );
}
