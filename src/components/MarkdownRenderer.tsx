import { renderMarkdown } from '../lib/markdown';

type MarkdownRendererProps = {
  content: string;
};

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  return <article className="markdown-body">{renderMarkdown(content)}</article>;
}
