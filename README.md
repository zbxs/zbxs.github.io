# 持续学习笔记

一个面向 GitHub Pages 的个人学习博客，基于 [Hugo](https://gohugo.io/) 与 [Stack](https://github.com/CaiJimmy/hugo-theme-stack) v4.0.3。设计重点是：写作简单、阅读清楚、积累可见。

## 已经具备的功能

- 简洁的 Stack 三栏布局，支持手机、平板和桌面端
- 首页直接展示最新文章，减少与写作无关的装饰内容
- 首页右侧支持关键词、年份、种类、标签联合检索，结果按发布时间从新到旧排列
- 按时间归档，并保留种类与标签浏览入口；列表页不重复显示首页搜索
- Markdown、代码高亮、表格、任务列表、LaTeX、Mermaid 与原生 HTML
- 自动目录、预计阅读时间、范围化上一篇/下一篇、RSS、Sitemap 和暗色模式
- 根据已发布文章自动生成的年度“学习贡献”热力图
- 无需注册即可使用的站点访问量/访客数统计（不蒜子）
- Giscus 评论与 GitHub 点赞反应的完整预留配置
- 推送到 `main` 后由 GitHub Actions 自动部署

## 个性化设置

1. 编辑 `content/page/about/index.md`：填写详细个人信息与联系方式。
2. 如 GitHub 用户名变化，搜索并替换 `zbxs`，尤其检查：
   - `config/_default/config.toml` 的 `baseurl`
   - `config/_default/menu.toml` 的 GitHub 链接
   - `config/_default/params.toml` 的 Giscus 仓库名
   - `giscus.json` 与 `static/robots.txt`

## 写一篇新文章

### 推荐：使用创建脚本

在 Windows PowerShell 中运行：

```powershell
.\scripts\new-post.ps1
```

输入标题、英文短链接、分类和标签后，脚本会创建：

```text
content/post/英文短链接/index.md
```

写完后把文章顶部的 `draft: true` 改为 `draft: false` 即可发布。图片直接放在 `index.md` 旁边，用普通 Markdown 引用：

```markdown
![图片说明](result.png)
```

也可以使用 Hugo 自带模板：

```powershell
hugo new content post/my-note/index.md
```

### 文章头部字段

日常只需要关心这些字段：

```yaml
---
title: "注意力机制学习笔记"
date: 2026-08-26T21:30:00+08:00
lastmod: 2026-08-26T21:30:00+08:00
draft: false
slug: "attention-notes" # 可选；默认使用文章文件夹名
description: "用自己的语言解释注意力机制。"
categories:
  - 机器学习
tags:
  - Transformer
  - 深度学习
image: "cover.png"
math: true
---
```

建议分类保持少而稳定（如“课程笔记”“论文阅读”“项目复盘”），标签可以更具体。归档按日期自动生成，分类和标签页面也无需手动维护。

## Markdown、HTML 与其他内容

- Markdown 是默认且最省心的格式。
- 配置已允许在 Markdown 中直接写少量 HTML。
- 也可以在 `content/post/文章名/index.html` 中使用带 YAML front matter 的 HTML 正文。
- 数学公式：文章设置 `math: true`，然后使用 `$...$` 或 `$$...$$`。
- Mermaid：使用 ```` ```mermaid ```` 代码块。

请只嵌入自己信任的 HTML；`unsafe = true` 也意味着恶意脚本不会被 Hugo 主动拦截。

## 本地预览

电脑已安装 Hugo Extended 时运行：

```powershell
.\scripts\preview.ps1
```

访问 `http://localhost:1313/`。预览会显示草稿，正式构建不会发布 `draft: true` 的文章。

## 发布到 GitHub Pages

1. 在 GitHub 仓库打开 **Settings → Pages**。
2. 将 **Build and deployment → Source** 设置为 **GitHub Actions**。
3. 提交并推送到 `main`：

```powershell
git add .
git commit -m "Create learning blog"
git push origin main
```

工作流完成后，站点地址应为：`https://zbxs.github.io/`。之后每次推送新文章都会自动更新。

### 将仓库改为个人主页仓库

GitHub 用户主页仓库必须命名为 `<用户名>.github.io`。当前用户名是 `zbxs`，因此请在仓库 **Settings → General → Repository name** 中把 `learning-blog` 改为：

```text
zbxs.github.io
```

仓库重命名后，在本地更新远端地址：

```powershell
git remote set-url origin https://github.com/zbxs/zbxs.github.io.git
```

本项目的站点根路径和 Giscus 仓库名已经按新名称调整。

## 一次性启用 Giscus 评论和点赞

纯静态页面本身没有数据库，无法独立保存点赞或评论。本博客选择 Giscus，把评论和表情反应保存在 GitHub Discussions，访问者需要 GitHub 账号才能互动。

1. 在仓库 **Settings → General → Features** 启用 **Discussions**。
2. 为仓库安装 [Giscus GitHub App](https://github.com/apps/giscus)。
3. 打开 [giscus.app/zh-CN](https://giscus.app/zh-CN)，输入 `zbxs/zbxs.github.io`，选择 `pathname` 映射和 `Announcements` 分类。
4. 将页面生成的 `data-repo-id`、`data-category-id` 分别填入 `config/_default/params.toml` 的 `repoID`、`categoryID`。
5. 把 `[comments]` 下的 `enabled = false` 改成 `true`。

启用后，每篇文章底部会显示评论框与 GitHub 表情反应，相当于可靠的“点赞”能力。

## 关于访问量与热力图

- 访问量使用第三方“不蒜子”新版服务，因为 GitHub Pages 不运行后端。它开箱即用，但准确性、可用性和隐私策略受第三方影响；服务不可用时页脚保留 `--`，不会阻塞网页。若不需要，删除 `layouts/_partials/footer/custom.html`，并清空 `params.toml` 中的 `footer.customText`。
- “学习贡献”热力图按自然年统计博客发布日期，默认显示今年，并可在标题右侧切换有文章的往年。它统计的是博客文章，不是 GitHub commit 数，因此无需令牌或额外服务，也更贴合“持续输出”的目标。
- 如果以后需要更完整的匿名分析，可替换为 GoatCounter、Umami 或 Cloudflare Web Analytics；这通常需要注册相应服务。

## 设计与取舍

- **排序/筛选**：主页与检索结果都按发布日期倒序。首页右侧可将关键词、年份、种类、标签联合使用；清除条件后恢复分页文章列表。归档页继续按年份展示全部文章。
- **连续阅读**：从归档年份、种类或标签进入文章时，文章底部只在当前范围内计算上一篇与下一篇；从首页或直接链接进入时，则按全部文章的时间顺序计算。
- **动态交互**：静态站不能自己持久化访问量、点赞和评论，所以这些功能必须依赖第三方服务或 GitHub Discussions。
- **主题维护**：Stack v4.0.3 已直接固定在 `themes/hugo-theme-stack`，构建不依赖运行时下载，稳定性更高；升级主题前建议先在单独分支测试。
- **写作负担**：文章内容与前端布局分离；日常无需修改模板或 CSS。

站点还预留了文章封面、Open Graph 分享图、RSS、相关文章、代码/公式/图表能力，足够支持从短笔记逐步发展为专题文章。
