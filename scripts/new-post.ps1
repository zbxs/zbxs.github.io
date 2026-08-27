[CmdletBinding()]
param(
    [string]$Title,
    [string]$Slug,
    [string[]]$Tags,
    [string]$Category = "学习笔记"
)

$ErrorActionPreference = "Stop"

if (-not $Title) {
    $Title = Read-Host "文章标题"
}

if (-not $Slug) {
    $Slug = Read-Host "英文短链接（例如 attention-notes）"
}

if (-not $Tags -or $Tags.Count -eq 0) {
    $tagInput = Read-Host "标签（用英文逗号分隔）"
    $Tags = @($tagInput -split "," | ForEach-Object { $_.Trim() } | Where-Object { $_ })
}

if ([string]::IsNullOrWhiteSpace($Title)) {
    throw "文章标题不能为空。"
}

if ($Slug -notmatch '^[a-z0-9]+(?:-[a-z0-9]+)*$') {
    throw "英文短链接只能包含小写字母、数字和连字符，例如 attention-notes。"
}

$repoRoot = Split-Path -Parent $PSScriptRoot
$articleDir = Join-Path $repoRoot "content\post\$Slug"
$articlePath = Join-Path $articleDir "index.md"

if (Test-Path -LiteralPath $articlePath) {
    throw "文章已存在：$articlePath"
}

New-Item -ItemType Directory -Path $articleDir -Force | Out-Null
$now = Get-Date -Format "yyyy-MM-ddTHH:mm:ssK"
$tagLines = if ($Tags.Count -gt 0) {
    ($Tags | ForEach-Object { "  - $_" }) -join [Environment]::NewLine
} else {
    "  - 待分类"
}

$content = @"
---
title: "$Title"
date: $now
lastmod: $now
draft: true
description: "一句话说明这篇文章解决什么问题。"
categories:
  - $Category
tags:
$tagLines
image: ""
math: false
---

> 用一两句话写下这篇笔记最重要的结论。

## 为什么记录

写下问题背景，以及你希望未来的自己从本文得到什么。

## 核心内容

从这里开始写正文。图片直接放在本文件旁边，然后用 `![说明](图片名.png)` 引用。

## 我的理解

用自己的话重述，而不是只摘抄材料。

## 下一步

- [ ] 一个可以继续推进的小任务
"@

Set-Content -LiteralPath $articlePath -Value $content -Encoding utf8
Write-Host "已创建：$articlePath" -ForegroundColor Green
Write-Host "写完后把 draft 改为 false，再提交并推送。"

