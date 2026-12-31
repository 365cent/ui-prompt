# UI Design Prompt (Kumo UI Edition)

A Next.js 16 + [Cloudflare Kumo UI](https://kumo-ui.com/) rebuild of **[UI-Prompt](https://github.com/TonnyWong1052/UI-Prompt)** ([uiprompt.site](https://www.uiprompt.site/)), preserving all 73 design styles, 25 UI component templates, bilingual (`en-US` / `zh-CN`) AI prompts, and live interactive demos.

## Credits & Copyright

- **Original Author**: [TonnyWong1052](https://github.com/TonnyWong1052)
- **Original Live Site**: [https://www.uiprompt.site/](https://www.uiprompt.site/)
- **Upstream Repository**: [https://github.com/TonnyWong1052/UI-Prompt](https://github.com/TonnyWong1052/UI-Prompt)

All original design styles, component demos, and AI prompt templates remain the copyright of the original author and the UI-Prompt open-source contributors.

---

## Project Purpose

When generating web interfaces directly with AI coding tools (Claude Code, Cursor, Codex, etc.), outputs often default to a generic "AI look". UI Design Prompt solves this with curated, battle-tested prompt templates and live visual specifications that you can copy and paste into any AI tool to produce cohesive, intentional UIs.

- **Problem**: AI-generated UIs tend to look repetitive and lack a consistent design language.
- **Solution**: Style cards + bilingual prompt templates + one-click copy + instant isolated previews.
- **Goal**: Ship distinctive, maintainable interfaces faster while keeping visual style controllable.

---

## Features

- **73 Design Styles** (`/[lang]/styles`): Core, Visual, Retro, Interaction, and Layout styles (Glassmorphism, Neo-Brutalism, Minimalism, Fluent Design 2.0, Swiss Design, Claymorphism, Neon Noir, and more) with multi-dimension search, category & 4-group tag filtering, Grid/List views, live previews, and a split-pane HTML/CSS/JSX code editor.
- **25 UI Components** (`/[lang]/components`): Reusable component templates across Data Display, Feedback, Advanced, and Input Enhanced categories with multi-variant live demos, syntax-highlighted source code, and bilingual AI prompts.
- **Bilingual i18n (`en-US` / `zh-CN`)**: URL-prefixed localization (`/en/...`, `/zh/...`) preserving active filters, query parameters, and localized prompt templates.
- **Native Kumo UI & Interactions**: Built with `@cloudflare/kumo` (Cloudflare Blue accent), `⌘K` `CommandPalette` quick jump, native `vaul` prompt drawer, `sonner` toast notifications, and FOUC-free Light / Dark / System theming.
- **Performance & SEO**: Server-preloaded catalogs and initial demos, 4-layer demo caching (RSC preload, in-memory cache, persistent Cache Storage API, low-priority hover prefetching + Netlify durable edge CDN headers), zero-CLS Kumo shimmer skeletons, dynamic `/sitemap.xml`, `/robots.txt`, and `@graph` JSON-LD.

---

## Quick Start

### Install Dependencies

```bash
npm install
```

### Start Development Server

```bash
npm run dev
```

### Production Build & Verification

```bash
npm run lint
npm run build
npm run start
```

---

## Deploying to Netlify

The repository includes [netlify.toml](netlify.toml) pre-configured with Node 22, Next.js build settings, security headers, and `Netlify-CDN-Cache-Control` (`durable`) caching for `/data/**`, `/sitemap.xml`, and static assets.

Set `NEXT_PUBLIC_SITE_URL` in your Netlify environment variables (e.g. `https://your-domain.com`) so `/sitemap.xml`, `/robots.txt`, and canonical `metadataBase` links point to your production domain.
