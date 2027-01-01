<div align="center">

# Han · 个人主页

**学生 · 开发者 · 设计师**

把想法变成看得见的作品。

[![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-radix--nova-000000?style=flat-square&logo=shadcnui&logoColor=white)](https://ui.shadcn.com)
[![License](https://img.shields.io/badge/License-MIT-yellow?style=flat-square)](LICENSE)

[在线预览](https://haans.cn) · [项目](https://haans.cn/projects) · [友情链接](https://haans.cn/friends)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/preview-dark.webp">
  <img alt="Han 个人主页首页" src="docs/preview-light.webp" width="1440">
</picture>

</div>

## 简介

这是一个个人主页兼作品集，用 Next.js App Router 写成：首页一屏交代「我是谁、在做什么」，两个内容页分别放项目与友链。界面偏克制——排版靠字体与留白，动效只在进入时出现一次，深浅色与中英文各有一套完整文案。

站点默认中文、跟随系统主题；语言与主题选择都会记在 `localStorage`，下次访问保持原样。

## 功能特性

**首页**（`/`）

- **Hero**：标题逐字浮现，右侧终端卡片逐行「输入」`whoami` / `cat bio.txt` 等命令
- **关于**：一段自我介绍 + 坐标 / 年龄 / 人格 / 年级四格、技能与开发工具徽章
- **专注领域**：开发运维、创意设计、影像创作三块；设计作品可点开大图并左右翻页
- **贡献**：GitHub 热力图，左侧可切换近 3 年；滚动进入视口才加载，按容器宽度自动缩放完整年份
- **联系**：社交卡片（GitHub / Bonjour / 邮箱 / 爱发电）

**内容页**

- `/projects`：精选项目、用户评价、分类筛选，截图可放大浏览
- `/friends`：友链卡片，末尾一条是邮件申请入口（名单见 `src/lib/friends.ts`）

**全局**

- **命令面板**：`Ctrl K` / `⌘ K` 唤起，可跳转区块与页面、切主题、切语言
- **主题与语言**：next-themes 的 `class` 策略 + 自建字典 i18n，无需刷新切换
- **阅读辅助**：顶部滚动进度条、回到顶部按钮、光标聚光、区块滚动显现
- **SEO 与可访问性**：Open Graph / Twitter 元数据、`/sitemap.xml`、`/robots.txt`；语义标签、`aria-label`、可见键盘焦点，并尊重系统的 `prefers-reduced-motion`

## 技术栈

| 领域 | 选型 |
| ---- | ---- |
| 框架 | Next.js 16（App Router）· React 19 |
| 语言 | TypeScript 5 |
| 样式 | Tailwind CSS 4 · shadcn/ui（`radix-nova` 风格）· Radix UI |
| 动效 | Motion · tw-animate-css · CSS 合成器动画 |
| 组件 | kubai-icons-react · useanimations · simple-icons · react-github-calendar |
| 字体 | Mona Sans（next/font）· IBM Plex Sans SC · 标题宋体子集（本地 `public/fonts`）· JetBrains Mono |
| 工具链 | pnpm 11 · ESLint 9（`eslint-config-next`） |

## 快速开始

需要 **Node.js ≥ 20.9.0**（Next.js 16 的要求）与 **pnpm**（仓库锁定 `pnpm@11.22.0`）。

```bash
pnpm install
pnpm dev        # 开发模式，http://localhost:3000
```

生产构建与本地预览：

```bash
pnpm build
pnpm start
```

代码检查：

```bash
pnpm lint
```

## 环境变量

写在项目根目录的 `.env.local`（已被 `.gitignore` 忽略）。全部可选，不配置也能跑起来。

| 变量 | 用途 |
| ---- | ---- |
| `NEXT_PUBLIC_SITE_URL` | 站点绝对地址，用于 Open Graph 与 sitemap。缺省回落到 `https://haans.cn`（见 `src/lib/site.ts`） |

## 目录结构

```
homepage/
├── src/
│   ├── app/                     # App Router 路由与元数据
│   │   ├── page.tsx             # 首页：Hero → About → Focus → Contributions → Contact
│   │   ├── layout.tsx           # 根布局：字体、主题、语言、导航、命令面板
│   │   ├── globals.css          # Tailwind 4 入口、字体与设计令牌
│   │   ├── projects/            # 项目页
│   │   ├── friends/             # 友链页
│   │   ├── sitemap.ts           # /sitemap.xml，revalidate 3600s
│   │   └── robots.ts            # /robots.txt
│   ├── components/              # 页面区块与通用组件
│   │   ├── liquid-glass/        # Liquid Glass 组件
│   │   └── ui/                  # shadcn/ui 与动效基础组件
│   └── lib/                     # 数据与工具
│       ├── i18n.ts              # 中英文案字典（唯一文案来源）
│       ├── projects.ts          # 项目与专注领域数据
│       ├── socials.ts           # 联系方式
│       ├── friends.ts           # 友链名单
│       └── site.ts              # 站点地址与备案信息
├── public/                      # 图标、字体、作品截图
└── docs/                        # README 预览图
```

## 内容维护

改内容基本只需要动下面这几个文件，不用碰组件：

| 想改什么 | 改哪里 |
| -------- | ------ |
| 首屏文案、关于、各区块标题与说明 | `src/lib/i18n.ts`（`zh` / `en` 两套，结构一致） |
| 社交链接、邮箱、公众号入口 | `src/lib/socials.ts` |
| 友链名单 | `src/lib/friends.ts` |
| 项目、截图、专注领域作品 | `src/lib/projects.ts` |
| 站点域名 | `NEXT_PUBLIC_SITE_URL` 或 `src/lib/site.ts` |
| 头像与站点图标 | `public/icon.png`、`src/app/icon.svg` |
| 作品图与封面 | `public/*.webp` |

两套语言共用同一份结构，只加中文不补英文会导致英文站点出现空字段，记得成对修改。

## 部署

- **GitHub Actions + 自托管服务器**：推送到 `main` 后由 `.github/workflows/ci.yml` 自动构建并通过 SSH 部署到自有服务器（运行环境需 Node ≥ 20.9，也可手动 `pnpm build && pnpm start`）。

## 说明

- **字体**：正文 MiSans 由 CDN 提供，标题宋体是用到的那几个字形做了子集、放在 `public/fonts`，等宽字体走 `next/font` 自托管。
- **动效**：入场过渡以 CSS 合成器属性为主，Motion 只用于需要感知滚动或视口的地方；开启「减少动态效果」后基本动画都会关掉。
- **统计**：页面接入了 51.LA 的访问统计脚本，加载策略为 `afterInteractive`，不阻塞首屏。

## 许可证

代码使用 [MIT](LICENSE) 许可证。
