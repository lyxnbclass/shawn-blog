# Blog Writing Workflow

This blog reads Markdown files from `src/content/posts/*.md` at build time.

## Create A Post

```bash
npm run new-post -- --title "React 学习笔记" --type note --tags "React,学习笔记" --slug react-study-note
```

Use `--type note` for learning notes and `--type article` for longer articles.

## Required Frontmatter

Every post must start with:

```md
---
title: "文章标题"
date: "2026-07-19"
summary: "文章摘要"
tags: ["React", "学习笔记"]
slug: "react-study-note"
---
```

The `slug` becomes the article URL: `/posts/react-study-note`.

## Publish

```bash
npm run build
git add src/content/posts
git commit -m "add blog post"
git push
```

After GitHub receives the push, the deployment platform rebuilds the site and the new Markdown post appears in the archive.
