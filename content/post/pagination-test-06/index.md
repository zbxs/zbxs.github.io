---
title: "分页测试 06｜Python 性能笔记"
date: 2026-08-19T20:00:00+08:00
draft: true
description: "用于检查代码类文章在首页列表中的显示。"
categories: ["测试内容"]
tags: ["分页测试", "Python"]
---

## 示例

```python
values = [number * number for number in range(10)]
```

优化前先测量，避免凭直觉修改性能瓶颈。

