import { Check, Copy } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { slugifyHeading } from './posts';

type Block =
  | { type: 'heading'; level: number; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'quote'; text: string }
  | { type: 'code'; language: string; code: string };

function parseBlocks(markdown: string): Block[] {
  const lines = markdown.split('\n');
  const blocks: Block[] = [];
  let paragraph: string[] = [];

  const flushParagraph = () => {
    if (paragraph.length) {
      blocks.push({ type: 'paragraph', text: paragraph.join(' ') });
      paragraph = [];
    }
  };

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];

    if (line.startsWith('```')) {
      flushParagraph();
      const language = line.slice(3).trim();
      const codeLines: string[] = [];
      index += 1;

      while (index < lines.length && !lines[index].startsWith('```')) {
        codeLines.push(lines[index]);
        index += 1;
      }

      blocks.push({ type: 'code', language, code: codeLines.join('\n') });
      continue;
    }

    if (!line.trim()) {
      flushParagraph();
      continue;
    }

    const heading = line.match(/^(#{1,3})\s+(.+)$/);

    if (heading) {
      flushParagraph();
      blocks.push({
        type: 'heading',
        level: heading[1].length,
        text: heading[2],
      });
      continue;
    }

    if (line.startsWith('> ')) {
      flushParagraph();
      blocks.push({ type: 'quote', text: line.slice(2) });
      continue;
    }

    paragraph.push(line.trim());
  }

  flushParagraph();
  return blocks;
}

function renderInline(text: string): ReactNode[] {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);

  return parts.map((part, index) => {
    if (part.startsWith('`') && part.endsWith('`')) {
      return <code key={index}>{part.slice(1, -1)}</code>;
    }

    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }

    return part;
  });
}

function CodeBlock({ code, language }: { code: string; language: string }) {
  const [copied, setCopied] = useState(false);

  const copyCode = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  return (
    <pre>
      {language ? <span>{language}</span> : null}
      <button type="button" className="copy-code" onClick={copyCode} aria-label="复制代码">
        {copied ? <Check aria-hidden="true" size={15} /> : <Copy aria-hidden="true" size={15} />}
        {copied ? 'Copied' : 'Copy'}
      </button>
      <code>{code}</code>
    </pre>
  );
}

export function renderMarkdown(markdown: string) {
  const headingCounts = new Map<string, number>();

  return parseBlocks(markdown).map((block, index) => {
    if (block.type === 'heading') {
      const Tag = `h${Math.min(block.level + 1, 4)}` as 'h2' | 'h3' | 'h4';
      const baseId = slugifyHeading(block.text) || 'section';
      const count = headingCounts.get(baseId) ?? 0;
      const id = count ? `${baseId}-${count + 1}` : baseId;
      headingCounts.set(baseId, count + 1);

      return (
        <Tag id={id} key={index}>
          <a href={`#${id}`}>{renderInline(block.text)}</a>
        </Tag>
      );
    }

    if (block.type === 'quote') {
      return <blockquote key={index}>{renderInline(block.text)}</blockquote>;
    }

    if (block.type === 'code') {
      return <CodeBlock code={block.code} language={block.language} key={index} />;
    }

    return <p key={index}>{renderInline(block.text)}</p>;
  });
}
