import type { KnowledgeEdge, KnowledgeNode } from '../types';

export type Internship = {
  company: string;
  role: string;
  period: string;
  stack: string[];
  responsibilities: string[];
  outputs: string[];
  impact: string;
};

export type Project = {
  title: string;
  category: '前端' | 'AI Coding' | '工程化' | '可视化';
  period: string;
  background: string;
  stack: string[];
  features: string[];
  highlights: string[];
  challenges: string[];
  links: {
    label: string;
    href: string;
  }[];
};

export type VideoItem = {
  title: string;
  platform: string;
  date: string;
  tags: string[];
  href: string;
  summary: string;
};

export const internships: Internship[] = [];

export const projects: Project[] = [
  {
    title: '个人博客作品站',
    category: 'AI Coding',
    period: '2026.06',
    background: '将个人博客升级为面向面试展示的职业作品站，集中呈现实习、项目、文章和 AI 辅助开发实践。',
    stack: ['React', 'TypeScript', 'Vite', 'Motion', 'Canvas', 'Markdown'],
    features: ['Markdown 文章系统', '标签筛选与 URL 同步', '知识图谱', 'Canvas 赛博背景', '响应式导航'],
    highlights: ['本地 Markdown 自动导入', 'Frontmatter 元数据解析', '文章目录与阅读进度', 'AI/Vibe Coding 展示结构'],
    challenges: ['在炫酷视觉和阅读体验之间保持平衡', '让项目站既能展示审美，也能证明工程实践'],
    links: [
      { label: '在线预览', href: '/' },
      { label: '文章索引', href: '/posts' },
    ],
  },
];

export const videos: VideoItem[] = [];

export const vibeCodingSteps = [
  {
    title: '需求拆解',
    text: '先把“更炫酷”和“简历加分”拆成信息架构、内容模型、交互展示和验证指标。',
  },
  {
    title: 'Prompt 迭代',
    text: '围绕首页优先级、实习字段、项目字段和内容维护方式反复收敛方案。',
  },
  {
    title: '工程实现',
    text: '用 React/TypeScript 落地配置化内容、路由页面、筛选交互和响应式展示。',
  },
  {
    title: '验证复盘',
    text: '通过构建、路由访问、移动端布局和简历视角检查，确保作品能被面试官快速理解。',
  },
];

export function getAbilityGraph() {
  const skillSet = new Set<string>();
  const workNodes: KnowledgeNode[] = [];
  const edges: KnowledgeEdge[] = [];

  internships.forEach((internship) => {
    const id = `work:${internship.company}`;
    workNodes.push({
      id,
      label: internship.company,
      type: 'post',
      href: '/internships',
    });
    internship.stack.forEach((skill) => {
      skillSet.add(skill);
      edges.push({ source: id, target: `skill:${skill}` });
    });
  });

  projects.forEach((project) => {
    const id = `project:${project.title}`;
    workNodes.push({
      id,
      label: project.title,
      type: 'post',
      href: '/projects',
    });
    project.stack.forEach((skill) => {
      skillSet.add(skill);
      edges.push({ source: id, target: `skill:${skill}` });
    });
  });

  const skillNodes: KnowledgeNode[] = Array.from(skillSet)
    .sort()
    .map((skill) => ({
      id: `skill:${skill}`,
      label: skill,
      type: 'tag',
      href: '/projects',
    }));

  return {
    nodes: [...workNodes, ...skillNodes],
    edges,
  };
}
