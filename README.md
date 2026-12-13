# Solomon J — Android App Studio & Browser Tools

Official portfolio, Google Play showcase, interactive zero-upload web utilities, and Live Ops console for **Solomon J** (`233K+` Play Store downloads · `44K+` active Android devices · `11` published Android apps).

Built with **React 19**, **Vite 8**, **Tailwind CSS v4**, custom **Node SSR Prerendering** (`38` static routes), **Supabase**, and **Cloudflare Pages**.

---

## Quick Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts Vite dev server cleanly with HMR on localhost |
| `npm run build` | Builds client + SSR bundles and prerenders `dist/` + `sitemap.xml` (`prerender.js`) |
| `npm run audit` | Runs full static SEO, asset, schema, heading hierarchy, and orphan-link check (`scripts/audit-dist.mjs`) |
| `npm run audit:chrome` | Runs `audit` plus headless Chrome runtime, mobile `390px` overflow, and React `#418` hydration check across 15 routes |
| `npm run verify` | Runs `npm run build` followed by `npm run audit` — run before every release push |
| `npm run lint` | Runs ESLint across all source files |

---

## Key Repository Structure

```text
├── public/
│   ├── app-ads.txt          # AdMob & Unity Ads verification (DO NOT break live host paths)
│   ├── _headers             # Cloudflare Pages cache & security HTTP headers
│   ├── _redirects           # SPA fallback routing for dynamic paths
│   ├── favicon.svg          # Custom SJ obsidian studio mark with emerald indicator
│   ├── robots.txt           # Crawl rules + sitemap pointer
│   ├── bible/               # Tanglish Bible 66-book JSON dataset
│   ├── blog/                # WebP editorial blog cover assets
│   └── images/              # Compressed WebP app icons, device screens & 243 KB og-solomonj.png
├── scripts/
│   └── audit-dist.mjs       # Reusable post-build 20-point SEO & optional Chrome hydration audit
├── docs/
│   └── KNOWLEDGE_BASE.md    # Architecture, data sources, release workflow & SSR invariants
├── src/
│   ├── config/site.js       # SITE_URL, metrics, dates, slug helpers & optional Supabase toggles
│   ├── context/             # SsrDataContext (bridges prerender state to client hydration)
│   ├── data/                # Git static source-of-truth (apps, appMedia, changelogs, guides, resources, db.js)
│   ├── components/          # UI shell (Navbar, Footer, AppCard, ReleaseTimeline, ToolShell, admin widgets)
│   ├── pages/               # Public pages, /tools/* interactive browser apps & /admin/* Live Ops
│   └── utils/               # Markdown renderer, PDF/Jupyter/Puzzle local browser engines
├── index.html               # HTML template (keep single-line <title> and <meta name="description">)
├── prerender.js             # Custom SSG pipeline + 18-point SEO Gate
├── vite.config.js           # Client bundle + manualChunks code splitting
└── vite.config.ssr.js       # SSR entry-server build config
```

---

## Future Editing & Operations Handbook

See [docs/KNOWLEDGE_BASE.md](./docs/KNOWLEDGE_BASE.md) for full details on:
- Updating app versions, build codes, screenshots, Play Store reviews, and changelogs
- Switching primary custom domain (`solomondev.pages.dev` -> `solomonj.com`) safely
- Hybrid Git + Supabase data flow and avoiding legacy placeholder seed regressions
- Prerender SSR hydration invariants & pre-deploy checklist
