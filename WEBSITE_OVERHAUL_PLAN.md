# Solomon J (`solomonj.com`) — Complete Website Overhaul, Tech Stack & SEO Growth Plan

> **Status:** COMPLETE & LIVE (`https://solomonj.com` — Dec 14, 2026)  
> **Repository:** `C:\Users\solom\AG Projects\DeveloperWebsite` (`SolomonJesurathinam/SolomonDev`)  
> **Hosting:** Cloudflare Pages (Free Tier — Zero Server Cost)  
> **Domains:** `https://solomonj.com` (Primary Custom Domain, Search Console verified with `38` discovered sitemap pages) + `https://solomondev.pages.dev` *(kept temporarily alive until AdMob verifies `solomonj.com/app-ads.txt`, then remove/retire `solomondev.pages.dev`)*

---

## 1. Strategic Vision: Portfolio + Android Studio + Organic Download Engine

This overhaul turns the website from a static developer card into a **3-in-1 product growth engine**:

1. **Personal Engineering Brand (`/` & `/engineering`)** — Positions Solomon J as a serious independent Android, Flutter & QA/automation engineer shipping real software used by **44,000+ active devices** (`233,000+` lifetime installs, `11` live Google Play apps, `4.5★` average).
2. **Visual Android App Studio (`/apps` & `/apps/:id`)** — Replaces generic icons and walls of text with **real squircle app icons**, **real Android phone mockups**, and clear Play Store download funnels (inspired by the best parts of **Fossify**, **Readdle**, **Sindre Sorhus**, and the editorial restraint of **AkshayCP** — *inspired, never copy-pasted*).
3. **Organic Search Acquisition Engine (`/tools/*` + `/blog/*`)** — Free, 100% client-side browser utilities that rank on Google for high-intent searches (*"open ipynb online"*, *"emi calculator with amortization"*, *"merge pdf offline private"*, *"json csv viewer"*) and funnel web visitors directly into your Android apps via Play Store UTM links.

---

## 2. Visual & UX Design Direction

### Aesthetic Principles
- **Zero Gimmicks / Zero Juggling Animations:** No distracting particle canvases, no fake preloaders, no scroll-jacking.
- **High-Craft Editorial Studio Contrast (Readdle + Fossify + Sindre Sorhus blend):**
  - **Primary Surface:** Crisp gallery light (`#FFFFFF` & `#FAFAFA`) with hairline borders (`#E4E4E7`) and sharp ink typography (`#09090B` / `#52525B`) so reading, tools, and privacy docs feel clean and trustworthy.
  - **Product Showcase Stages:** Rich obsidian dark surfaces (`#0B0D12`) dedicated to real Android phone mockups, interactive tool headers, and architecture diagrams so app screenshots pop dramatically.
  - **Real Color Comes From Your Apps:** Instead of random neon gradients, color comes from your **11 real Play Store app icons** and real app screenshots.
- **Typography:**
  - Headings: `Space Grotesk` (bold, tight tracking)
  - Body / UI: `Inter` (high legibility)
  - Technical metadata / package IDs / code / metrics: `JetBrains Mono`
- **Tasteful Micro-Interactions Only:**
  - Smooth GPU-composited card elevation (`translateY(-2px)` + subtle shadow)
  - Gentle 3D tilt/spread on the Hero fanned Android phones on desktop hover
  - Instant category filter pills & crisp tab transitions
  - Respects `prefers-reduced-motion` everywhere

---

## 3. Modern Tech Stack Overhaul

### Current Bottlenecks We Are Fixing
| Current Issue | Overhaul Solution | Impact |
| :--- | :--- | :--- |
| Monolithic `1,285 KB` single JS bundle (Vite chunk warning) | **Route-level `React.lazy` + Vite `manualChunks`** (`vendor-react`, `vendor-supabase`, `tool-pdf`, `tool-notebook`, `admin`) | Initial JS drops to **< 160 KB gzipped**; 95–100 Lighthouse Performance |
| `2,381`-line legacy mixed dark/light `src/index.css` | **Tailwind CSS v4 (`@tailwindcss/vite`)** + clean modular design tokens | Faster UI builds, tiny purged CSS (~15–20 KB), zero contrast collisions |
| Generic Lucide icons on app cards & external Unsplash `og:image` | **Automated WebP Asset Pipeline** extracting all 11 real app icons (`128×128` WebP), real phone frames (`420px` WebP), and custom branded `1200×630` OG cards | 10× higher visual trust + instant LCP + authentic social previews |
| Basic SSG prerenderer with minimal schema | **SSG Engine v2 (`prerender.js`)** with per-route meta, canonicals, JSON-LD (`Person`, `MobileApplication`, `WebApplication`, `FAQPage`, `BlogPosting`, `BreadcrumbList`), `sitemap.xml`, `robots.txt`, and **build-time SEO/broken-link/H1 validator** | Full Google indexability on every single URL |

### Target Dependencies (Lean & Zero-Bloat)
- **Framework:** React `19.2`, React Router `7.17`, Vite `8`
- **Styling:** `tailwindcss` v4 + `@tailwindcss/vite`, `lucide-react`
- **Data / CMS:** `@supabase/supabase-js` (lazy-loaded where possible for Blog, Changelogs, Feature Voting, Bug Reports, Contact, Admin)
- **Lazy-Loaded Browser Tool Engines (ONLY downloaded when a user opens `/tools/*`):**
  - `pdf-lib` → Private client-side PDF merge, split & image-to-PDF (`/tools/pdf-tools`)
  - `marked` + `katex` + `dompurify` (or lightweight syntax highlighter) → Client-side `.ipynb` & Markdown renderer (`/tools/ipynb-viewer` & `/tools/code-inspector`)
  - Pure SVG/Canvas lightweight charting → Interactive EMI Amortization breakdown (`/tools/emi-calculator`) with zero heavy chart library bloat!

---

## 4. Complete Site Architecture (6 Core Pillars + Compliance Hub)

### Top Navigation Bar (Clean, 5 Links + Primary CTA)
`[SJ] Solomon J` | `Apps` · `Tools` · `Engineering` · `Blog` · `Contact` | `[Explore Apps →]`

### Route Map & Page Blueprints

#### 1. `/` — Home (Personal Studio Hub)
- **Split Hero (Above the Fold):**
  - *Left Column:* Crisp intro (*"Solomon J — Independent Android Engineer & Product Studio"*), 2-line value prop (*"Building fast, offline-first Android utilities, developer tools, and regional learning apps used on 44,000+ active devices."*), two clear CTAs (`Explore 11 Apps` + `Try Free Web Tools`), and a tight inline trust bar (`233K+ Downloads · 44K+ Active Devices · 11 Live Apps · 4.5★ Rating`).
  - *Right Column:* **3 Fanned Real Android Phone Frames** displaying live screenshots of **Ipynb Viewer 3.0 (Dark Mode)**, **EMI Buddy**, and **Tamil Quiz / Universal Reader** on a subtle editorial stage.
- **Section 1 — Flagship Applications (Top 4 Bento):**
  - Hero spotlight card for **Ipynb Viewer 3.0 & Pro** (real feature visual + Free/Pro links + link to `/tools/ipynb-viewer`).
  - 3 high-craft cards for **EMI Buddy**, **Universal Reader**, and **Tamil Quiz** with **real squircle icons** + mini screenshot previews + direct Play Store buttons.
- **Section 2 — Free Browser Tools Preview (Cross-Promotion Funnel):**
  - 4 interactive launch cards (`Online .ipynb Viewer`, `Smart EMI Calculator`, `Private PDF Merger`, `JSON/CSV/MD Inspector`) — each labeled `100% Client-Side • No Upload`.
- **Section 3 — Engineering & Craft Highlights:**
  - 3 concise proof cards (Offline-First Architecture, Zero-Tracker Free/Pro Gradle Flavors, Automated QA & Release Vitals) linking to `/engineering`.
- **Section 4 — Latest Writing & Shipped Changelogs:**
  - Live Supabase blog posts + recent app releases.
- **Section 5 — Real Play Store User Reviews** + **Clean 4-Column Footer** (`Product`, `Tools`, `Engineering & Writing`, `Legal & Compliance`).

---

#### 2. `/apps` & `/apps/:id` — Full Play Store Catalog
- **`/apps`:**
  - Instant search + filter tabs: `All (11)` · `Productivity` · `Finance` · `Education` · `Games`.
  - Clean 2- or 3-column studio grid anchored by **real squircle app icons**, pricing badge (`Free` / `Paid • Ad-Free`), concise 1–2 line pitch, key highlight pills, `Details` + `Google Play ↗` buttons.
  - Visual distinction between **Developer & Utility Suite** and **Learning & Puzzle Games**.
- **`/apps/:id`:**
  - Real app icon + screenshot gallery strip + Play Store badge (with UTM tracking).
  - Companion Web Tool callout banner (e.g., on `/apps/ipynb-viewer` → *"Need to open a notebook on desktop right now? Try our free Online .ipynb Viewer →"*).
  - Tabs: `Overview & Features` · `Changelogs` · `Feature Requests & Voting` · `Privacy Policy`.
  - Automated `MobileApplication` + `BreadcrumbList` JSON-LD schema.

---

#### 3. `/tools` & `/tools/:slug` — Free Browser Utilities (App Download Growth Engine)
> **Core Strategy:** Every tool solves a real daily pain point **100% inside the browser** (zero server upload, zero API cost), ranks for high-intent Google keywords, and cross-promotes its matching Android app with a subtle **"Take this offline on Android"** CTA card carrying Play Store UTM parameters (`utm_source=solomonj_com&utm_medium=web_tool&utm_campaign=<tool>`).

| Route | Tool Name | Target Search Intent | Key Browser Features (100% Local) | Cross-Promotes App |
| :--- | :--- | :--- | :--- | :--- |
| **`/tools`** | **Free Developer & Utility Tools Hub** | *"free offline developer browser tools"* | Clean catalog grid of all browser utilities with privacy badge (`Runs locally in your browser — files never leave your device`) | Full Android Suite |
| **`/tools/ipynb-viewer`** | **Online `.ipynb` Jupyter Notebook Viewer & Cleaner** | *"open ipynb online"*, *"ipynb viewer online"*, *"ipynb to py"*, *"strip jupyter outputs"* | Drag-and-drop `.ipynb` or paste GitHub raw URL; renders Markdown, Code blocks, KaTeX LaTeX math, PNG/SVG outputs; **1-click Export `.py`**, **Export `.md`**, **Strip Outputs (Clean `.ipynb`)** | **Ipynb Viewer** & **Ipynb Viewer Pro** |
| **`/tools/emi-calculator`** | **Smart EMI Calculator, Amortization & Loan Comparator** | *"emi calculator with amortization schedule"*, *"compare two loans emi"*, *"loan prepayment calculator"* | Instant EMI + total interest visual ring; full year/month amortization table; **Loan A vs Loan B** side-by-side comparison; extra prepayment savings calculator; **Export CSV** | **EMI Buddy (EMI Tracker)** |
| **`/tools/pdf-tools`** | **Private Browser PDF Merger, Splitter & Image-to-PDF** | *"merge pdf offline no upload"*, *"split pdf private"*, *"images to pdf in browser"* | Powered by `pdf-lib` locally in browser RAM: Merge multiple PDFs with drag reorder, extract page ranges, convert JPG/PNG images to PDF — zero cloud upload! | **PDFolio (PDF Reader Lite)** |
| **`/tools/code-inspector`** | **Local JSON, CSV & Markdown Formatter & Viewer** | *"json formatter offline"*, *"csv table viewer online"*, *"markdown previewer"* | Tabbed 3-in-1 tool: JSON prettify/minify/validate/tree view, CSV/TSV sortable table preview, live GitHub-flavored Markdown preview + copy/download | **Universal Reader** |

*(Phase 2 Future Tools Expansion: `/tools/tamil-gk-practice` → Tamil Quiz, `/tools/tanglish-bible-search` → Tanglish Bible)*

Every `/tools/:slug` page also includes:
- Concise **"How it works & Privacy guarantee"** explainer + **4–6 FAQ accordion items** (with `FAQPage` JSON-LD schema for Google Rich Results!).
- Internal links to the other 3 browser tools + relevant blog post + companion Android app detail page.

---

#### 4. `/engineering` — QA Automation, Architecture & Open Source
Designed to showcase technical authority to recruiters, founders, indie developers, and technical users:
- **Engineering Philosophy:** Offline-first reliability, strict memory/APK discipline, privacy by default, measurable release quality.
- **Featured Architecture Case Studies (Real Projects, Real Numbers):**
  1. **Multi-Engine Offline Notebook Studio (`Ipynb Viewer 3.0`):** 4 rendering pipelines (Native RecyclerView, Web Core, Web Lite, Ephemeral Cloud), offline 2D/3D Plotly & KaTeX, Android SAF Google Drive folder integration, and **Gradle Free/Pro Flavor Isolation** (`16.32 MB → 6.55 MB` Pro APK with zero AdMob/Unity/Billing SDKs or `AD_ID` permission).
  2. **QA Automation, Release Engineering & Telemetry:** 33-point R8 Release QA gating, automated Play Console + AdMob + Unity Ads Bidding analytics hub (SQLite + Python pipelines), UMP GDPR compliance verification, and `99.6%+` crash-free sessions across 44K+ devices.
  3. **Cross-Platform Mobile & Web Craft:** Android Native (Kotlin/Java), Flutter (`Tamil Quiz`, `Bible Quiz`, `Tanglish Bible`, `EMI Buddy`), React/Vite SSG + Cloudflare edge delivery.
- **Open-Source & GitHub Showcase:** Curated GitHub repositories, tools, and direct link to `github.com/SolomonJesurathinam`.
- **Technical Stack Bento:** Grouped cleanly by `Mobile & Native`, `QA & Automation`, `Web & Edge`, and `Data & Monetization`.

---

#### 5. `/blog` & `/blog/:id` — Technical Notes, Dev Logs & Changelogs
- Clean editorial listing with category filters (`All`, `Android`, `Architecture`, `QA & Automation`, `Dev Logs`) + quick tab/link to **Release Changelogs** (`/changelogs`).
- Upgraded `/blog/:id` reading layout: optimal `68ch` reading width, reading progress bar, crisp typography & code block styling, author card, related Android app / tool callout, and full `BlogPosting` + `BreadcrumbList` JSON-LD schema.
- Keeps full live Supabase integration + SSG prerendering for every published post!

---

#### 6. `/contact` — Support, Bug/Feature Routing & Business Inquiries
- **4 Smart Routing Cards (Instant Triage):**
  1. **App Support & Privacy Requests** → `solomon.jesurathinam@gmail.com` + direct link to `/privacy`
  2. **Report a Bug** → routes cleanly to `/bugs`
  3. **Suggest or Vote on a Feature** → routes cleanly to `/features` & `/roadmap`
  4. **Consulting, Freelance & Partnerships** → clean Supabase-backed inquiry form right below.

---

#### 7. Preserved Legacy & Compliance Routes (100% Zero Breakage)
- **`/privacy` & `/privacy/?app=<id>`** — Play Store compliance hub for all 11 apps (styled cleanly in the new design system; zero URL changes).
- **`/app-ads.txt`** — Untouched 167-line AdMob + Unity Ads file served identically on both `solomondev.pages.dev/app-ads.txt` and `solomonj.com/app-ads.txt`.
- **`/changelogs`**, **`/roadmap`**, **`/features`** (`/feedback`), **`/bugs`**, **`/resources`**, **`/admin-login`**, **`/admin/dashboard`** — All preserved, styled cohesively, with `/admin*` explicitly marked `noindex, nofollow`.

---

## 5. Complete 18-Point Technical SEO & Growth Checklist

Every single item from your SEO checklist is engineered directly into the build pipeline — not left as an afterthought:

| # | SEO Requirement | Exact Technical Implementation |
| :---: | :--- | :--- |
| 1 | ❌ **No accidental `noindex` tags** | Default indexable on all public routes; `noindex, nofollow` applied ONLY to `/admin-login` & `/admin/dashboard`. Build validator fails if any public HTML contains `noindex`. |
| 2 | ✅ **Unique Meta Titles** | Every static, app, tool, and blog route gets a keyword-targeted `<title>` (50–60 chars) baked directly into its prerendered HTML + synced client-side via a `usePageMeta` hook. |
| 3 | ✅ **Unique Meta Descriptions** | Compelling 140–155 char `<meta name="description">` baked into every route's HTML. |
| 4 | ✅ **Descriptive `alt` Text on All Images** | Every app icon, phone mockup, feature graphic, and blog visual gets descriptive `alt` text; build validator flags any `<img>` missing `alt`. |
| 5 | ✅ **Core Web Vitals (LCP / CLS / INP)** | Route-level `React.lazy` code splitting (<160 KB initial JS), zero blocking preloader, WebP compressed images with explicit `width`/`height` (zero CLS), `font-display: swap` + preconnect, lazy loading below-the-fold images. |
| 6 | ✅ **Auto-Generated `sitemap.xml`** | `prerender.js` dynamically builds `dist/sitemap.xml` on every deploy with `<loc>`, `<lastmod>`, `<changefreq>`, and `<priority>` for all pages, apps, tools, and live Supabase blog posts. |
| 7 | ✅ **Branded `og:image` & Twitter Cards** | Generate crisp local `1200×630` branded WebP/PNG OG image (`/images/og-default.png`) plus app-specific OG cards for `Ipynb Viewer`, `Pro`, etc. — removing the old external Unsplash image! |
| 8 | ❌ **Zero Broken Links** | Automated post-build link crawler inside `prerender.js` verifies every internal `href` resolves to a valid prerendered route or static asset in `dist/`. |
| 9 | ✅ **Strict Header Hierarchy** | Clean semantic `<h1>` → `<h2>` → `<h3>` nesting on every page (no skipped heading levels for styling). |
| 10 | ✅ **Only ONE `<h1>` per Page** | Enforced across every page component and checked automatically by the build validator on every prerendered HTML file! |
| 11 | ✅ **Clean URL Slugs** | Human-readable, keyword-rich lowercase slugs: `/apps/ipynb-viewer`, `/tools/ipynb-viewer`, `/tools/emi-calculator`, `/tools/pdf-tools`, `/tools/code-inspector`, `/engineering`, `/blog`. |
| 12 | ✅ **Strategic Internal Linking Mesh** | Bidirectional links connecting `/` ↔ `/apps/:id` ↔ `/tools/:slug` ↔ `/blog/:id` ↔ `/engineering` ↔ `/privacy`, distributing PageRank cleanly to every tool & app page. |
| 13 | ✅ **Canonical Tags (`rel="canonical"`)** | Self-referencing canonical baked into every prerendered page using a single `SITE_URL` config (`https://solomondev.pages.dev` until `solomonj.com` custom domain is connected, then 1-line switch to `https://solomonj.com`). |
| 14 | ✅ **Enforce HTTPS** | Cloudflare SSL (Full/Strict) + Automatic HTTPS Rewrites + Always Use HTTPS enabled on `solomonj.com`. |
| 15 | ✅ **Compress All Images** | Automated Python/Pillow WebP optimization pipeline converting all app icons (128px WebP ~6 KB), phone mockups (420px WebP ~25 KB), and banners (960px WebP ~45 KB) before bundling. |
| 16 | ✅ **Rich JSON-LD Schema Markup** | `Person` + `WebSite` on Home; `MobileApplication` (with Play Store `installUrl`, OS, category, price) on `/apps/:id`; `WebApplication` + `FAQPage` on `/tools/:slug`; `BlogPosting` on `/blog/:id`; `BreadcrumbList` across all sub-pages. |
| 17 | ✅ **Clean `robots.txt`** | `Allow: /`, `Disallow: /admin`, `Disallow: /admin-login`, and explicit `Sitemap:` pointer. |
| 18 | ✅ **Mobile Responsiveness + Search Console + Backlink Strategy** | Verified across `375px`, `768px`, and `1440px` viewports; Google Search Console DNS TXT verification on Cloudflare Registrar + `sitemap.xml` submission; **Backlink Flywheel:** Google Play Developer Website (`solomonj.com`), GitHub profile & repo READMEs, in-app About/Privacy links, Dev.to/Hashnode canonical blog posts linking to `/tools/*`, and Play Store UTM tracking on every install CTA! |

---

## 6. Real Visual Asset Plan (Using Your Existing Local App Assets)

Before building the UI, we will run a one-time automated WebP optimization script pulling real assets from `C:\Users\solom\OneDrive\Android Development Apps\` (and `StudioProjects` where needed) into `public/images/apps/`:

- **11 Real Squircle App Icons** (`160×160` WebP, ~5–10 KB each):
  `ipynb-viewer.webp`, `ipynb-viewer-pro.webp`, `pdfolio.webp`, `emi-buddy.webp`, `universal-reader.webp`, `tamil-quiz.webp`, `bible-quiz.webp`, `onegrid.webp`, `tanglish-bible.webp`, `zip.webp`, `wend.webp`
- **Hero & Showcase Real Android Phone Screens** (`440px` width WebP, ~25–45 KB each):
  - `Ipynb Viewer 3.0` (`01_hero_offline_jupyter`, `02_native_latex_dark`, `00_feature_graphic_1024x500`)
  - `Ipynb Viewer Pro 3.0` (`00_pro_feature_graphic_1024x500`)
  - `Tamil Quiz` (`01_home_dashboard`, `02_interactive_quiz`)
  - `Bible Quiz` (`01_home_dashboard`)
  - `Wend` (`01_connect_and_spell`)
  - `EMI Buddy` & `Universal Reader` & `PDFolio` (best available local screens / feature graphics)
- **Branded OG Share Card (`public/images/og-solomonj.png`, `1200×630`):** Clean studio graphic featuring `Solomon J — Independent Android Engineer & App Studio · 233K+ Downloads · 11 Apps · Free Web Tools`.

---

## 7. Phased Implementation Roadmap

### Phase 1 — Foundation, Tailwind v4, Code Splitting & WebP Asset Pipeline
- Install `tailwindcss`, `@tailwindcss/vite`, `pdf-lib`, `marked`, `katex`, `dompurify`.
- Configure `vite.config.js` with Tailwind v4 + smart `manualChunks` code splitting.
- Run asset optimization script to generate compressed WebP icons for all 11 apps, Hero phone screenshots, and `og-solomonj.png`.
- Build clean core layout shell: new `Navbar`, `Footer`, `usePageMeta` hook, design tokens, and remove old `BlobBackground` & juggling `HeroParticles`.

### Phase 2 — Core Pillars Overhaul (`/`, `/apps`, `/apps/:id`, `/engineering`, `/blog`, `/contact`, `/privacy`)
- Build the new **Split Hero** on `/` with 3 fanned real Android phones + verified stats + Top 4 Flagship Apps + `/tools` preview + `/engineering` highlight + Blog/Changelogs + Reviews.
- Overhaul `/apps` & `/apps/:id` with real squircle icons, category filtering, screenshot showcases, companion tool links, and Play Store UTM buttons.
- Build brand-new **`/engineering`** page (Architecture Case Studies, QA & Release Telemetry, Open Source, Tech Stack).
- Polish **`/blog`**, **`/blog/:id`**, **`/contact`** (4-intent routing hub), and ensure **`/privacy`**, `/changelogs`, `/roadmap`, `/bugs`, `/features`, `/resources`, and `/admin*` look crisp and cohesive in the new design system.

### Phase 3 — `/tools` Organic Growth Suite (4 Client-Side Browser Utilities)
- Build `/tools` hub + 4 fully functional, 100% client-side lazy-loaded tools:
  1. `/tools/ipynb-viewer` (Notebook renderer + `.py`/`.md` export + Output Stripper → **Ipynb Viewer**)
  2. `/tools/emi-calculator` (EMI + visual ring + amortization table + Loan Comparator + CSV → **EMI Buddy**)
  3. `/tools/pdf-tools` (Private local PDF Merge + Split + Images-to-PDF via `pdf-lib` → **PDFolio**)
  4. `/tools/code-inspector` (JSON formatter/validator + CSV table viewer + Markdown previewer → **Universal Reader**)
- Add `WebApplication` + `FAQPage` JSON-LD schemas and subtle Android app cross-promotion cards with UTM tracking on every tool.

### Phase 4 — SSG v2, 18-Point SEO Gate, Visual QA & `solomonj.com` Launch
- Upgrade `prerender.js` to prerender all ~30+ routes (including all `/tools/*` and `/engineering`), inject all JSON-LD schemas, generate `sitemap.xml` & `robots.txt`, and run an automated **build-time SEO gate** (checks: 1 `<h1>` per page, unique `<title>` & `<meta description>`, canonical tag, zero `noindex` on public routes, zero missing `alt` attributes, zero broken internal links).
- Verify `dist/app-ads.txt` and `/privacy/?app=...` are 100% intact.
- Capture & visually inspect desktop (`1440px`) + tablet (`768px`) + mobile (`390px`) screenshots across all core routes + test every interactive browser tool end-to-end.
- Run local preview for your final sign-off → Commit & Push → Connect **`solomonj.com`** in Cloudflare Pages (keeping `solomondev.pages.dev` alive simultaneously) → Flip `SITE_URL` canonical/sitemap to `https://solomonj.com` → Verify **Google Search Console** & submit `https://solomonj.com/sitemap.xml`.

---

## 8. Quick Confirmation Before Phase 1 Begins
Please confirm or tweak any of these 3 choices so Phase 1 executes exactly to your taste:
1. **Theme Style:** Crisp **Light Editorial Body + Dark Obsidian Product Stages** (like Readdle/Linear hybrid — best readability for `/tools` and `/privacy`) — or pure Dark Mode everywhere?
2. **Initial 4 Browser Tools:** Are `.ipynb Viewer`, `EMI Calculator`, `Private PDF Tools`, and `JSON/CSV/MD Inspector` the exact 4 you want first?
3. **Domain Canonical Timing:** Keep `SITE_URL=https://solomondev.pages.dev` during development & push, then flip to `https://solomonj.com` in the final step once you attach the domain in Cloudflare Pages?
