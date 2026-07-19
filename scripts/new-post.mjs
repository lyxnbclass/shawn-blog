import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const args = process.argv.slice(2);

function readArg(name, fallback = '') {
  const inline = args.find((arg) => arg.startsWith(`--${name}=`));

  if (inline) {
    return inline.slice(name.length + 3).trim();
  }

  const index = args.indexOf(`--${name}`);
  return index >= 0 ? (args[index + 1] ?? '').trim() : fallback;
}

function slugify(value) {
  return value
    .trim()
    .toLowerCase()
    .replace(/['"]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 72);
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

const title = readArg('title', '新的学习笔记');
const type = readArg('type', 'note') === 'article' ? 'article' : 'note';
const date = readArg('date', today());
const tags = readArg('tags', type === 'note' ? '学习笔记' : '文章')
  .split(',')
  .map((tag) => tag.trim())
  .filter(Boolean);
const summary = readArg('summary', type === 'note' ? '记录学习过程、关键概念和可复用结论。' : '记录一篇新的技术文章。');
const fallbackSlug = `post-${date.replaceAll('-', '')}-${new Date().getHours()}${new Date().getMinutes()}`;
const slug = readArg('slug', slugify(title) || fallbackSlug);
const postsDir = join(process.cwd(), 'src', 'content', 'posts');
const filePath = join(postsDir, `${slug}.md`);

if (!existsSync(postsDir)) {
  mkdirSync(postsDir, { recursive: true });
}

if (existsSync(filePath)) {
  console.error(`Article already exists: ${filePath}`);
  process.exit(1);
}

const body =
  type === 'note'
    ? `# ${title}

## 今天学到什么

写下概念、案例、命令或代码片段。

## 关键理解

-

## 可以复用的结论

把之后还会用到的经验整理出来。
`
    : `# ${title}

## 背景

这篇文章要解决什么问题？

## 正文

开始写你的文章。

## 总结

沉淀结论和下一步计划。
`;

const frontmatter = `---
title: "${title.replaceAll('"', '\\"')}"
date: "${date}"
summary: "${summary.replaceAll('"', '\\"')}"
tags: [${tags.map((tag) => `"${tag.replaceAll('"', '\\"')}"`).join(', ')}]
slug: "${slug}"
---

`;

writeFileSync(filePath, `${frontmatter}${body}`, 'utf8');

console.log(`Created ${filePath}`);
console.log('');
console.log('Next steps:');
console.log('1. Edit the Markdown file.');
console.log('2. Run npm run build to verify it.');
console.log('3. Commit and push to publish.');
