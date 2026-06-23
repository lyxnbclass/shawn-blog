export type PostMeta = {
  title: string;
  date: string;
  summary: string;
  tags: string[];
  slug: string;
  readingTime: string;
};

export type PostHeading = {
  id: string;
  text: string;
  level: number;
};

export type Post = PostMeta & {
  content: string;
  headings: PostHeading[];
};

export type KnowledgeNode = {
  id: string;
  label: string;
  type: 'post' | 'tag';
  href: string;
};

export type KnowledgeEdge = {
  source: string;
  target: string;
};
