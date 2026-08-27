---
title: "发布一篇新文章，只需要这几步"
date: 2026-08-25T20:00:00+08:00
lastmod: 2026-08-26T20:00:00+08:00
draft: false
description: "使用内置模板创建、预览并发布 Markdown 学习笔记。"
categories:
  - 博客维护
tags:
  - Hugo
  - 写作流程
  - GitHub Pages
---

仓库已经准备了文章模板和创建脚本。写新文章时，不需要接触 HTML 或页面布局。

## 创建文章

在仓库根目录运行：

```powershell
.\scripts\new-post.ps1
```

按提示输入标题、英文短链接、分类和标签，脚本会创建一个独立文章文件夹，并自动填好日期等元数据。

## 写正文

打开新文章目录里的 `index.md`。三个最常改的字段是：

```yaml
title: "文章标题"
draft: true
categories:
  - 学习笔记
tags:
  - 机器学习
```

正文直接使用 Markdown。图片放到同一个文章文件夹，然后写 `![说明](image.png)` 即可。

## 预览与发布

运行 `./scripts/preview.ps1` 本地预览。确认无误后把 `draft` 改为 `false`，提交并推送到 `main` 分支，GitHub Actions 会自动发布。

