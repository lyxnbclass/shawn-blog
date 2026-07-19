import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  BriefcaseBusiness,
  Braces,
  ClipboardCheck,
  Code2,
  ExternalLink,
  FilePlus2,
  Film,
  GitBranch,
  Layers3,
  Radar,
  Search,
  Sparkles,
  TerminalSquare,
  UploadCloud,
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
import { getAbilityGraph, internships, projects, vibeCodingSteps, videos, type Project } from './config/portfolio';
import { siteConfig } from './config/site';
import {
  featuredPosts,
  formatPostDate,
  getAdjacentPosts,
  getAllTags,
  getPostBySlug,
  getRelatedPosts,
  posts,
} from './lib/posts';
import type { Post } from './types';

const interestIcons = [TerminalSquare, Layers3, Braces, Radar];
const projectCategories = ['全部', '前端', 'AI Coding', '工程化', '可视化'] as const;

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

  if (path === '/write') {
    return { name: 'write' } as const;
  }

  if (path === '/internships') {
    return { name: 'internships' } as const;
  }

  if (path === '/projects') {
    return { name: 'projects' } as const;
  }

  if (path === '/videos') {
    return { name: 'videos' } as const;
  }

  if (path === '/graph') {
    return { name: 'graph' } as const;
  }

  if (path === '/about') {
    return { name: 'about' } as const;
  }

  return { name: 'home' } as const;
}

function EmptyPortfolioState({ title, text }: { title: string; text: string }) {
  return (
    <div className="empty-state portfolio-empty">
      <h2>{title}</h2>
      <p>{text}</p>
    </div>
  );
}

function DetailList({ title, items }: { title: string; items: string[] }) {
  if (!items.length) {
    return null;
  }

  return (
    <div className="detail-list">
      <span>{title}</span>
      <ul>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

function InternshipTimeline({ compact = false }: { compact?: boolean }) {
  if (!internships.length) {
    return (
      <EmptyPortfolioState
        title="实习经历即将补充"
        text="当前先保留标准化展示结构。后续补充公司、岗位、负责内容、核心产出和可量化结果后，会自动进入首页与实习页。"
      />
    );
  }

  return (
    <div className={compact ? 'timeline timeline--compact' : 'timeline'}>
      {internships.map((internship, index) => (
        <motion.article
          className="timeline-item"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.06, duration: 0.3 }}
          key={`${internship.company}-${internship.role}`}
        >
          <div className="timeline-marker" aria-hidden="true" />
          <div className="timeline-card">
            <div className="post-card__meta">
              <span>{internship.period}</span>
              <span>{internship.role}</span>
            </div>
            <h3>{internship.company}</h3>
            <div className="post-card__tags">
              {internship.stack.map((tag) => (
                <TagPill key={tag}>{tag}</TagPill>
              ))}
            </div>
            <DetailList title="工作内容" items={internship.responsibilities} />
            <DetailList title="核心产出" items={internship.outputs} />
            <p className="impact-line">{internship.impact}</p>
          </div>
        </motion.article>
      ))}
    </div>
  );
}

function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="project-card">
      <div className="post-card__meta">
        <span>{project.period}</span>
        <span>{project.category}</span>
      </div>
      <h3>{project.title}</h3>
      <p>{project.background}</p>
      <div className="post-card__tags">
        {project.stack.map((tag) => (
          <TagPill key={tag}>{tag}</TagPill>
        ))}
      </div>
      <div className="project-detail-grid">
        <DetailList title="核心功能" items={project.features} />
        <DetailList title="技术亮点" items={project.highlights} />
        <DetailList title="难点解决" items={project.challenges} />
      </div>
      <div className="project-links">
        {project.links.map((link) => {
          const external = /^https?:\/\//.test(link.href);

          return (
            <a href={link.href} target={external ? '_blank' : undefined} rel={external ? 'noreferrer' : undefined} key={link.label}>
              {link.label}
              {external ? <ExternalLink aria-hidden="true" size={15} /> : <ArrowRight aria-hidden="true" size={15} />}
            </a>
          );
        })}
      </div>
    </article>
  );
}

function ProjectsGrid({ items = projects }: { items?: Project[] }) {
  if (!items.length) {
    return (
      <EmptyPortfolioState
        title="项目作品正在整理"
        text="后续可以把课程项目、实习产出、AI Coding 项目和线上 Demo 统一放到这里。"
      />
    );
  }

  return (
    <div className="project-grid">
      {items.map((project, index) => (
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.05, duration: 0.3 }}
          key={project.title}
        >
          <ProjectCard project={project} />
        </motion.div>
      ))}
    </div>
  );
}

function VideoList({ compact = false }: { compact?: boolean }) {
  const visibleVideos = compact ? videos.slice(0, 3) : videos;

  if (!visibleVideos.length) {
    return (
      <EmptyPortfolioState
        title="视频号内容待补充"
        text="这里会放精选视频内容，用来证明持续输出能力，但不会抢走项目和实习的主视觉位置。"
      />
    );
  }

  return (
    <div className="video-list">
      {visibleVideos.map((video) => (
        <a className="video-card" href={video.href} target="_blank" rel="noreferrer" key={video.title}>
          <div className="post-card__meta">
            <span>{video.platform}</span>
            <span>{video.date}</span>
          </div>
          <h3>{video.title}</h3>
          <p>{video.summary}</p>
          <div className="post-card__tags">
            {video.tags.map((tag) => (
              <TagPill key={tag}>{tag}</TagPill>
            ))}
          </div>
        </a>
      ))}
    </div>
  );
}

function HomePage() {
  const graph = getAbilityGraph();

  return (
    <AnimatedPage>
      <section className="hero-section">
        <div className="hero-kicker">
          <span>CAREER PORTFOLIO / AI CODING LAB</span>
        </div>
        <h1 className="cyber-title" data-text={siteConfig.tagline}>
          {siteConfig.tagline}
        </h1>
        <p>{siteConfig.description}</p>
        <div className="hero-actions">
          <a className="button button--primary" href="/internships">
            查看实习产出
            <ArrowRight aria-hidden="true" size={18} />
          </a>
          <a className="button button--ghost" href="/projects">
            浏览项目作品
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
          <span>Internship Output</span>
          <h2>实习经历与产出</h2>
          <a href="/internships">查看完整经历</a>
        </div>
        <InternshipTimeline compact />
      </section>

      <section className="content-section">
        <div className="section-heading">
          <span>Project Evidence</span>
          <h2>代表项目</h2>
          <a href="/projects">全部项目</a>
        </div>
        <ProjectsGrid items={projects.slice(0, 3)} />
      </section>

      <section className="content-section vibe-section">
        <div className="section-heading">
          <span>AI / Vibe Coding</span>
          <h2>不是只让 AI 写代码</h2>
        </div>
        <div className="vibe-grid">
          {vibeCodingSteps.map((step, index) => (
            <div className="vibe-card" key={step.title}>
              <span>{String(index + 1).padStart(2, '0')}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="content-section matrix-section">
        <div className="section-heading">
          <span>Writing & Video</span>
          <h2>文章与视频号</h2>
          <a href="/posts">全部文章</a>
        </div>
        <div className="content-mix-grid">
          <div>
            <div className="post-grid post-grid--related">
              {featuredPosts.slice(0, 2).map((post, index) => (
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
          </div>
          <VideoList compact />
        </div>
      </section>

      <section className="content-section">
        <div className="section-heading">
          <span>Ability Graph</span>
          <h2>能力图谱</h2>
          <a href="/graph">进入图谱</a>
        </div>
        <KnowledgeGraph compact edges={graph.edges} nodes={graph.nodes} />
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
      <div className="page-actions">
        <a className="button button--primary" href="/write">
          <FilePlus2 aria-hidden="true" size={18} />
          写文章
        </a>
      </div>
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

const postTemplate = `---
title: "文章标题"
date: "2026-07-19"
summary: "这里写文章摘要，会显示在文章列表里。"
tags: ["学习笔记", "React"]
slug: "react-study-note"
---

# 文章标题

## 今天学到什么

写下概念、案例、命令或代码片段。

## 关键理解

-

## 可以复用的结论

把之后还会用到的经验整理出来。`;

const writingSteps = [
  {
    title: '新建 Markdown',
    text: '运行脚本生成文章模板，文件会放到 src/content/posts 目录。',
    command: 'npm run new-post -- --title "React 学习笔记" --type note --tags "React,学习笔记" --slug react-study-note',
    icon: FilePlus2,
  },
  {
    title: '本地编辑',
    text: '用 VS Code 打开生成的 .md 文件，修改标题、摘要、标签和正文。',
    command: 'code src/content/posts/react-study-note.md',
    icon: BookOpen,
  },
  {
    title: '构建检查',
    text: '确认 Markdown frontmatter 正确，文章列表和详情页都能被构建出来。',
    command: 'npm run build',
    icon: ClipboardCheck,
  },
  {
    title: '推送发布',
    text: '提交到 GitHub 后，部署平台重新构建，博客网站就能展示新文章。',
    command: 'git add src/content/posts && git commit -m "add blog post" && git push',
    icon: UploadCloud,
  },
] as const;

function WritePage() {
  return (
    <AnimatedPage className="page-section write-page">
      <div className="page-heading page-heading--with-icon">
        <GitBranch aria-hidden="true" size={28} />
        <span>Markdown Publishing</span>
        <h1>写作与发布中心</h1>
        <p>
          这个博客会在构建时读取 <code>src/content/posts/*.md</code>。你在本地写 Markdown，推送到 GitHub 后，网站会自动把文章展示到文章列表、详情页、搜索和标签筛选里。
        </p>
      </div>

      <section className="writer-panel">
        <div className="section-heading section-heading--compact">
          <span>Workflow</span>
          <h2>从学习笔记到上线文章</h2>
        </div>
        <div className="writer-steps">
          {writingSteps.map((step, index) => {
            const Icon = step.icon;

            return (
              <article className="writer-step" key={step.title}>
                <div className="writer-step__index">{String(index + 1).padStart(2, '0')}</div>
                <Icon aria-hidden="true" size={24} />
                <h3>{step.title}</h3>
                <p>{step.text}</p>
                <pre>{step.command}</pre>
              </article>
            );
          })}
        </div>
      </section>

      <section className="writer-panel writer-panel--split">
        <div>
          <div className="section-heading section-heading--compact">
            <span>Template</span>
            <h2>文章模板</h2>
          </div>
          <p className="writer-note">
            每篇文章都需要 frontmatter。<code>slug</code> 是文章链接，不能和已有文章重复。
          </p>
        </div>
        <pre className="template-block">{postTemplate}</pre>
      </section>
    </AnimatedPage>
  );
}

function InternshipsPage() {
  return (
    <AnimatedPage className="page-section">
      <div className="page-heading page-heading--with-icon">
        <BriefcaseBusiness aria-hidden="true" size={28} />
        <span>Internship</span>
        <h1>实习经历</h1>
        <p>这里按“做了什么、用了什么技术、产出什么结果”的格式沉淀经历，方便面试官快速判断真实参与度。</p>
      </div>
      <InternshipTimeline />
    </AnimatedPage>
  );
}

function ProjectsPage() {
  const initialTag = new URLSearchParams(window.location.search).get('tag') ?? '全部';
  const normalizedInitialTag = projectCategories.includes(initialTag as (typeof projectCategories)[number])
    ? (initialTag as (typeof projectCategories)[number])
    : '全部';
  const [selectedCategory, setSelectedCategory] = useState<(typeof projectCategories)[number]>(normalizedInitialTag);
  const filteredProjects =
    selectedCategory === '全部' ? projects : projects.filter((project) => project.category === selectedCategory);

  useEffect(() => {
    const params = new URLSearchParams();

    if (selectedCategory !== '全部') {
      params.set('tag', selectedCategory);
    }

    const nextUrl = params.toString() ? `/projects?${params.toString()}` : '/projects';
    window.history.replaceState(null, '', nextUrl);
  }, [selectedCategory]);

  return (
    <AnimatedPage className="page-section">
      <div className="page-heading page-heading--with-icon">
        <Code2 aria-hidden="true" size={28} />
        <span>Projects</span>
        <h1>项目作品</h1>
        <p>用筛选卡片展示前端、AI Coding、工程化和可视化项目，让技术栈、关键功能和难点解决一眼可见。</p>
      </div>
      <div className="tag-filter" aria-label="按项目类型筛选">
        {projectCategories.map((category) => (
          <button
            className={selectedCategory === category ? 'active' : ''}
            key={category}
            type="button"
            onClick={() => setSelectedCategory(category)}
          >
            {category}
          </button>
        ))}
      </div>
      <ProjectsGrid items={filteredProjects} />
    </AnimatedPage>
  );
}

function VideosPage() {
  return (
    <AnimatedPage className="page-section">
      <div className="page-heading page-heading--with-icon">
        <Film aria-hidden="true" size={28} />
        <span>Video Channel</span>
        <h1>视频号精选</h1>
        <p>视频内容作为持续输出的补充证明，优先展示技术复盘、项目演示和学习记录。</p>
      </div>
      <VideoList />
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
  const graph = getAbilityGraph();

  return (
    <AnimatedPage className="page-section graph-page">
      <div className="page-heading page-heading--with-icon">
        <Sparkles aria-hidden="true" size={28} />
        <span>Graph</span>
        <h1>能力图谱</h1>
        <p>项目、实习和技术栈连接成一张能力地图，用来展示每个技术点背后的真实实践入口。</p>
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
          我把这个站点作为个人职业作品集：展示实习经历、项目产出、AI/Vibe Coding 实践过程，以及持续写作和视频输出。
          这里的每个模块都尽量对应真实技术证据，而不是只停留在视觉包装。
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
            <a href="/projects">Project Portfolio</a>
            <a href="/internships">Internship Output</a>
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
        {route.name === 'internships' ? <InternshipsPage /> : null}
        {route.name === 'projects' ? <ProjectsPage /> : null}
        {route.name === 'posts' ? <PostsPage /> : null}
        {route.name === 'write' ? <WritePage /> : null}
        {route.name === 'post' ? <PostPage slug={route.slug} /> : null}
        {route.name === 'videos' ? <VideosPage /> : null}
        {route.name === 'graph' ? <GraphPage /> : null}
        {route.name === 'about' ? <AboutPage /> : null}
      </main>
    </div>
  );
}
