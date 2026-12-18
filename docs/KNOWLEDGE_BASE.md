# DeveloperWebsite Engineering & Maintenance Knowledge Base

> Last updated: December 13, 2026  
> Primary Stack: React 19, Vite 8, Tailwind CSS v4, Custom Node SSG (`prerender.js`), Supabase, Cloudflare Pages

---

## 1. Source-of-Truth Architecture (Git Static vs Supabase Live)

| Entity | Authoritative Source | Where Rendered | Notes |
| --- | --- | --- | --- |
| **11 Android Apps & Privacy Policies** | [src/data/apps.js](../src/data/apps.js) & [src/data/appMedia.js](../src/data/appMedia.js) | `/`, `/apps`, `/apps/:id`, `/privacy` | Keep exact `id` slugs (`bible-ot-quiz`, `ipynb-viewer`, etc.) so Play Store Privacy links (`/privacy?app=<id>`) never break. |
| **Portfolio Metrics & Links** | [src/config/site.js](../src/config/site.js) (`PORTFOLIO_METRICS`, `SITE_URL`, `SUPPORT_EMAIL`) | `/`, `/apps`, `/contact`, `/privacy`, `Footer`, SEO tags | Verify portfolio download/active numbers against Play Console DB (`developer_hub.db`) before editing. |
| **Release Changelogs** | [src/data/studioChangelogs.js](../src/data/studioChangelogs.js) + Supabase `changelogs` (`> 2026-07-13`) | `/`, `/apps/:id`, `/changelogs`, `/admin/dashboard` | Legacy `2026-07-13` Supabase seed rows are auto-excluded on public pages inside `getChangelogs()` in [db.js](../src/data/db.js). |
| **Editorial Guides & Blogs** | [src/data/appGuides.js](../src/data/appGuides.js) + Supabase `blog_posts` (`published = true`) | `/`, `/blog`, `/blog/:slug`, `/admin/dashboard` | All articles use human-readable URL slugs via `getBlogSlug()` (`slugifyBlogTitle`). Never expose raw UUID URLs in UI or sitemap. |
| **Web Tools (`9` utilities)** | [src/data/toolsCatalog.js](../src/data/toolsCatalog.js) + `src/pages/tools/*` | `/tools`, `/tools/*` | 100% client-side in browser RAM (`.ipynb`, EMI, PDF, JSON/CSV, Focus Grid, Tamil GK, Bible OT, Tanglish Bible, Zip/Wend). |
| **Resources Library** | [src/data/studioResources.js](../src/data/studioResources.js) + Supabase `studio_resources` | `/resources`, `/admin/dashboard` | Hybrid loader in `db.js` merges curated starter items with live admin-added resources. |
| **Live Ops (Bugs, Features, Contact)** | Supabase (`bug_reports`, `feature_requests`, `contact_messages`) | `/bugs`, `/features`, `/roadmap`, `/contact`, `/apps/:id`, `/admin/dashboard` | `/feedback` and `/engineering` in `App.jsx` are legacy aliases/redirects omitted from `sitemap.xml`. |

### Important Admin Dashboard Guardrail
- In [AdminDashboard.jsx](../src/pages/AdminDashboard.jsx), `loadDashboardData()` calls `getChangelogs('', false)` (`includeStudio = false`) so edit/delete actions only target real UUID rows stored in Supabase.
- `STUDIO_CHANGELOGS` is merged read-only via `analyticsChangelogs` for `AdminAnalyticsOverview` telemetry and the baseline release list below live Supabase releases. Never trigger `.delete()` or `.update()` against `cl-*` string IDs.

---

## 2. Routine Release Workflow (When You Ship an Android App Update)

When updating an Android/Flutter app on Google Play:

1. **Update App Metadata & Version:**
   - Edit `version`, `versionCode`, `lastUpdated`, `installsLabel`, `activeLabel`, `shortDesc`/`longDesc`, `features`, and (if changed) `privacyPolicy` in [src/data/apps.js](../src/data/apps.js).
   - Keep `badge` in [src/data/appMedia.js](../src/data/appMedia.js) concise (`<= 22` characters, e.g., `Pro 3.0 · Zero Ads`, `v1.4.1 · Peer Ledger`) so card pills stay single-line on all breakpoints.
   - If portfolio-wide totals change significantly, update `PORTFOLIO_METRICS` in [src/config/site.js](../src/config/site.js) and the hero subtitle in [src/pages/Home.jsx](../src/pages/Home.jsx).
2. **Add Release Notes:**
   - Prepend the new release entry to `STUDIO_CHANGELOGS` in [src/data/studioChangelogs.js](../src/data/studioChangelogs.js) (or publish live via `/admin` -> Release Logs). Include `buildCode`, `release_date` (`YYYY-MM-DD`), `added`, `improved`, `fixed`, and optional `removed`.
3. **Screenshots & Icons:**
   - Export new screenshots as `.webp` under `public/images/apps/screens/` and keep every image under `250 KB` (`scripts/audit-dist.mjs` enforces this limit).
4. **Play Store Testimonials:**
   - Update quotes in [src/pages/Home.jsx](../src/pages/Home.jsx) strictly from real synced reviews (e.g., `PersonalDeveloper/data/developer_hub.db`). Never swap apps on a user's quote or invent reviewer names.
5. **Verify Before Push:**
   ```powershell
   npm run verify
   npm run audit:chrome   # Optional deep Chrome hydration & 390px mobile test
   ```

---

## 3. Critical SSR, Prerendering & SEO Invariants

Breaking any rule below can silently break static SEO or trigger React hydration error `#418`:

1. **`index.html` & `prerender.js` `<head>` Parsing:**
   - `prerender.js` injects per-route `<title>`, `<meta name="description">`, canonical URLs, OG/Twitter tags, and JSON-LD into `index.html`.
   - Keep `<title>` on one single line and `<meta name="description" ... />` cleanly formatted. Never re-introduce multi-line `[\s\S]*?` `<meta>` replacements across `<head>`, which strip `<meta charset>`, `<meta name="viewport">`, favicon, and fonts.
2. **React 19 Resource Preload Hoisting & `window.__SSR_DATA__`:**
   - React 19 `renderToString()` emits leading `<link rel="preload" as="image" .../>` hints before `<div class="app-wrapper">`. `prerender.js` hoists those `<link>` tags into `<head>` so `#root` starts cleanly at `<div class="app-wrapper...`.
   - Routes depending on build-time Supabase blog data (`/`, `/blog`, `/blog/:id`) serialize `window.__SSR_DATA__` cleanly into `<head>` (with matching excerpt slices `<= 600` chars) read by [SsrDataContext.jsx](../src/context/SsrDataContext.jsx) so initial client hydration matches SSR HTML byte-for-byte.
3. **Heading Hierarchy & Single `<h1>`:**
   - Every public page must render **exactly one `<h1>`** and must not skip heading levels (`<h1>` -> `<h2>` -> `<h3>`).
   - Markdown articles in [blogMarkdown.jsx](../src/utils/blogMarkdown.jsx) automatically render `### ` lines as `<h2>` if the article contains no explicit `## ` heading.
4. **Zero Orphan Sitemap Routes & Trailing-Slash Canonicals (Cloudflare Pages):**
   - Every route written into `dist/sitemap.xml` must have at least 1 in-app `<Link>` inside prerendered HTML. Shared sub-pages (`/changelogs`, `/roadmap`, `/features`, `/bugs`, `/resources`, `/privacy`, `/contact`) live cleanly in [Footer.jsx](../src/components/Footer.jsx), while dual-app tools (`Zip` + `Wend`) use `secondaryAppId` / `secondaryAppName` in [ToolShell.jsx](../src/components/ToolShell.jsx).
   - Because Cloudflare Pages serves directory `index.html` routes with trailing slashes (`308` redirect from non-slash), `prerender.js` (`toCanonicalUrl()`), `usePageMeta.js`, and `scripts/audit-dist.mjs` enforce trailing-slash URLs (`https://solomonj.com/<route>/`) across `sitemap.xml`, `<link rel="canonical">`, `og:url`, and JSON-LD.
5. **Preserve Protected Compliance Assets:**
   - `public/app-ads.txt` (Google AdMob `pub-1715775523919691` + Unity Ads `148993340`)
   - `public/google3f727a4ee007d4cb.html` (Search Console ownership verification)
   - `public/_headers` (Cloudflare Pages cache & security headers)

---

## 4. Domain & Deployment Checklist

- **Current Canonical Domain:** `SITE_URL = 'https://solomonj.com'` in [src/config/site.js](../src/config/site.js#L3) (matching [public/robots.txt](../public/robots.txt) and `dist/sitemap.xml`).
- **Legacy Pages Host Redirect (COMPLETED Dec 15, 2026 ✅):** AdMob verified `https://solomonj.com/app-ads.txt`, all 11 Play Store apps point to `https://solomonj.com` & `support@solomonj.com`, and a Cloudflare Account-level **Bulk Redirect (`301`)** permanently redirects `solomondev.pages.dev/*` → `https://solomonj.com/$1` (preserving paths & query strings), while `www.solomonj.com` redirects (`301`) to `https://solomonj.com`.
- **Pre-Deploy Verification:** Always run `npm run verify` (and `npm run audit:chrome` when changing layout/SSR routes) before pushing to `main`, then verify `https://solomonj.com/sitemap.xml` inside Google Search Console.
- **Optional Supabase Schema Upgrades:**
  - Server-side persistent blog views/comments can be turned on later via SQL in `AdminAnalyticsOverview.jsx` + toggling `SUPABASE_BLOG_COMMENTS_ENABLED` / `SUPABASE_BLOG_VIEWS_RPC_ENABLED` inside [src/config/site.js](../src/config/site.js).

---

## 5. Pending Website Polish & Audit Backlog (Logged Dec 14, 2026)

Production build (`npm run verify` + `npm run audit:chrome` across 15 routes on 390px & 1440px) is green with 0 errors. Defer these non-blocking hygiene items to the next website maintenance pass:

1. **Clean up legacy `solomondev.pages.dev` URLs & duplicate hero/body images in 2 Supabase blog posts:**
   - Posts `jetpack-compose-performance-5-mistakes-killing-your-frame-rate` and `gemini-nano-on-android-building-truly-private-on-device-ai` still store `https://solomondev.pages.dev/blog/android_studio.png` and `https://solomondev.pages.dev/blog/gemini_ai_nano.png` in Supabase `blog_posts.content` (rewritten to local `.webp` at render time, so not broken, but serialized into `window.__SSR_DATA__` and rendered twice—once as hero cover and once inline). Remove the duplicate inline image markdown in Supabase.
   - Update fallback seed copy `"SolomonDev portfolio"` -> `"Solomon J portfolio"` in [src/data/db.js](../src/data/db.js#L67).
2. **ESLint & React 19 Hook Cleanup (`npm run lint` — 64 findings):**
   - Remove unused `import React from 'react'` statements across JSX files.
   - Fix React 19 hook rules: `react-hooks/refs` in `PuzzleArcadeTool.jsx` and `DailyFocusGridTool.jsx`, `react-hooks/immutability` (`fetchComments` declaration order) in `BlogPost.jsx`, and `react-hooks/set-state-in-effect` in `IpynbChartFrame.jsx`, `AppDetail.jsx`, `BugReports.jsx`, `FeatureRequests.jsx`, `DailyFocusGridTool.jsx`, and `TanglishBibleTool.jsx`.
3. **Bundle Size & SSR Hygiene:**
   - Code-split route/tool chunks to bring the main `dist/assets/index-*.js` (`574.67 kB` / `140.64 kB` gzip) under Vite's `500 kB` threshold for faster mobile Core Web Vitals.
   - Eliminate the `Multiple GoTrueClient instances detected` warning during `prerender.js` SSR builds.
4. **Post-AdMob Verification Domain Retirement — COMPLETED ✅ (`Dec 15, 2026`):**
   - AdMob verified `https://solomonj.com/app-ads.txt`, all 11 Play Store apps updated to `https://solomonj.com` + `support@solomonj.com`, and Cloudflare Account-level Bulk Redirect (`301`) permanently redirects `solomondev.pages.dev/*` → `https://solomonj.com/$1`.
5. **Admin Live Daily Installs & AdMob Telemetry via Supabase — COMPLETED ✅ (`Dec 19, 2026`):**
   - Hybrid zero-Google-keys-in-cloud pipeline in `PersonalDeveloper/scripts/sync_to_supabase.py`: GitHub Actions (`.github/workflows/daily-ds5-sync.yml`) scrapes public Play `ds:5` exact downloads daily using only `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY`; local PC Windows Task Scheduler (`scripts/setup_local_sync_task.ps1`) pushes Play Console GCS active/installs + live AdMob Network + Unity Mediation revenue into private RLS-protected `public.app_daily_metrics` & `public.telemetry_sync_runs` tables.
   - Rendered exclusively behind Admin auth in `src/components/admin/AdminLiveMetrics.jsx` (Single Day / 7d / 14d / 30d switcher, interactive click-to-inspect Revenue & Installs bar charts, sortable 11-app table, and Sync Audit drawer).
