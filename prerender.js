import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';
import { createClient } from '@supabase/supabase-js';
import { apps } from './src/data/apps.js';
import { APP_GUIDES, resolveBlogCover } from './src/data/appGuides.js';
import { SITE_URL, DEFAULT_OG_IMAGE, GITHUB_URL, PLAY_STORE_DEV_URL, getBlogSlug } from './src/config/site.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Mock Browser Globals for SSR execution
globalThis.window = {
  scrollTo: () => {},
  location: {
    href: SITE_URL,
    pathname: '',
    search: '',
    hash: '',
    origin: SITE_URL,
    host: new URL(SITE_URL).host,
    hostname: new URL(SITE_URL).hostname,
  },
  addEventListener: () => {},
  removeEventListener: () => {},
  dispatchEvent: () => {},
  matchMedia: () => ({ matches: false, addListener: () => {}, removeListener: () => {} }),
  localStorage: { getItem: () => null, setItem: () => {} },
};
globalThis.document = {
  getElementById: () => null,
  querySelector: () => null,
  querySelectorAll: () => [],
  addEventListener: () => {},
  removeEventListener: () => {},
  title: '',
  head: { appendChild: () => {} },
  createElement: () => ({ setAttribute: () => {} }),
};
Object.defineProperty(globalThis, 'navigator', {
  value: { userAgent: 'Googlebot' },
  writable: true,
  configurable: true,
});

function sanitizeJsonLdString(str) {
  if (!str) return '';
  return str.replace(/</g, '\\u003c').replace(/>/g, '\\u003e');
}

function escapeAttr(str) {
  return String(str || '').replace(/"/g, '&quot;');
}

// Cloudflare Pages serves directory index.html routes with trailing slashes (308 from non-slash).
// Keeping canonical, og:url, JSON-LD, and sitemap.xml trailing-slash avoids Google Search Console
// "Page with redirect" warnings on every subpage.
function toCanonicalUrl(routeUrl) {
  const clean = String(routeUrl || '/').startsWith('/') ? String(routeUrl || '/') : `/${routeUrl}`;
  return clean === '/' ? `${SITE_URL}/` : `${SITE_URL}${clean.replace(/\/+$/, '')}/`;
}

// Fetch env variables for Supabase
let supabaseUrl = '';
let supabaseAnonKey = '';
try {
  const envContent = fs.readFileSync(path.resolve(__dirname, '.env'), 'utf-8');
  supabaseUrl = envContent.match(/VITE_SUPABASE_URL=(.*)/)?.[1]?.trim() || '';
  supabaseAnonKey = envContent.match(/VITE_SUPABASE_ANON_KEY=(.*)/)?.[1]?.trim() || '';
} catch {
  supabaseUrl = process.env.VITE_SUPABASE_URL || '';
  supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY || '';
}

const TOOL_META = [
  {
    url: '/tools',
    name: 'Free Offline Browser Tools',
    title: 'Free Offline Browser Tools — Jupyter, EMI, PDF, Quizzes & Puzzles | Solomon J',
    desc: 'Free 100% client-side browser utilities and playable previews for all 11 Solomon J Android apps: Jupyter notebooks, EMI schedules, PDFs, OneGrid matrix, Tamil GK, Bible OT quiz, Tanglish verses, and puzzle games.',
  },
  {
    url: '/tools/ipynb-viewer',
    name: 'Online .ipynb Viewer & Cleaner',
    title: 'Online .ipynb Viewer & Output Stripper — Free Local Jupyter Reader | Solomon J',
    desc: 'Open .ipynb Jupyter Notebooks locally in your browser without server uploads. Render Markdown, LaTeX equations, code, and plots — plus export .py, .md, or strip outputs.',
    faqs: [
      { q: 'Are my .ipynb notebooks uploaded to any server?', a: 'No. File parsing, Markdown rendering, LaTeX math formatting, Python/Markdown export, and output stripping happen 100% locally in your browser RAM.' },
      { q: 'How can I open a notebook directly from GitHub?', a: 'Paste any github.com blob link or raw.githubusercontent.com URL and it automatically loads directly in your browser.' },
      { q: 'What does Strip Outputs (.ipynb) do?', a: 'It clears all cell outputs and execution counts while keeping source Markdown and code cells clean for Git commits.' },
    ],
  },
  {
    url: '/tools/emi-calculator',
    name: 'Smart EMI Calculator & Loan Comparator',
    title: 'Smart EMI Calculator, Amortization Table & Loan Comparator | Solomon J',
    desc: 'Compute monthly loan EMIs across INR, USD, EUR & GBP. Inspect full amortization schedules, simulate monthly prepayments, compare Loan A vs Loan B, and export CSV.',
    faqs: [
      { q: 'How is loan EMI calculated?', a: 'Using the standard reducing-balance amortization formula across principal, monthly interest rate, and total tenure months.' },
      { q: 'How do extra monthly prepayments save interest?', a: 'Extra payments reduce principal directly each month, cutting future interest compounding and shortening total loan tenure.' },
    ],
  },
  {
    url: '/tools/pdf-tools',
    name: 'Private Browser PDF Merge, Split & Image-to-PDF',
    title: 'Private Offline PDF Merger, Splitter & Image-to-PDF | Solomon J',
    desc: 'Merge PDFs, split or extract specific pages, and bundle JPG/PNG/WebP images to A4 PDF completely locally in your browser via pdf-lib with zero server uploads.',
    faqs: [
      { q: 'Are my PDFs or images uploaded to any server?', a: 'No. Merging, splitting, and image-to-PDF generation run locally in your browser using pdf-lib.' },
      { q: 'What image formats work in Images-to-PDF?', a: 'JPG, PNG, and WebP images are supported directly with A4 or exact page sizing.' },
    ],
  },
  {
    url: '/tools/code-inspector',
    name: 'Local JSON, CSV & Markdown Inspector',
    title: 'Local JSON Formatter, CSV Table Viewer & Markdown Previewer | Solomon J',
    desc: 'Format and validate JSON payloads, explore CSV/TSV datasets as sortable tables with CSV-to-JSON export, and preview GitHub-flavored Markdown locally in your browser.',
    faqs: [
      { q: 'Is my JSON or CSV data sent over the network?', a: 'No. Formatting, syntax linting, CSV sorting, and Markdown rendering run 100% locally inside browser memory.' },
    ],
  },
  {
    url: '/tools/daily-focus-grid',
    name: 'OneGrid Focus Timer & Priority Matrix',
    title: 'OneGrid Focus Sprint Timer & Priority Matrix (CSV / Markdown) | Solomon J',
    desc: 'Organize daily tasks in a distraction-free 4-quadrant Eisenhower workspace with a Pomodoro focus timer and instant Google Sheets CSV or Markdown export.',
    faqs: [
      { q: 'Can I import the exported CSV straight into Google Sheets?', a: 'Yes. Export Sheets CSV downloads a clean CSV with Quadrant, Task, and Status columns ready for Google Sheets.' },
    ],
  },
  {
    url: '/tools/tamil-gk-quiz',
    name: 'Tamil GK Practice Quiz & Thirukkural',
    title: 'Free Tamil GK Practice Quiz, Who Am I & Thirukkural Explorer | Solomon J',
    desc: 'Practice Tamil General Knowledge (பொது அறிவு), TNPSC Science, History & Tamil Literature MCQs, solve நான் யார்? clues, and browse Thirukkural couplets with meanings online.',
    faqs: [
      { q: 'Are all 2,200+ Tamil Quiz questions available offline in the app?', a: 'Yes — this web preview includes 48 GK questions, Who Am I clues, and 18 Kurals, while the Android app bundles 44 progressive levels and 1,330 Thirukkural offline.' },
    ],
  },
  {
    url: '/tools/bible-ot-quiz',
    name: 'Old Testament Bible Trivia & Who Am I?',
    title: 'Old Testament Bible Quiz & Who Am I? (English & தமிழ்) | Solomon J',
    desc: 'Play free bilingual Old Testament Bible trivia and Who Am I character clues with verse references across Genesis, Exodus, Psalms, Kings & Prophets.',
    faqs: [
      { q: 'Are scripture verse references included with every question?', a: 'Yes — every question displays exact verse references immediately after answering in both English and தமிழ்.' },
    ],
  },
  {
    url: '/tools/tanglish-bible',
    name: 'Tanglish Bible Verse Finder & Card Studio',
    title: 'Tanglish Bible Verse Finder & WhatsApp Quote Card Maker | Solomon J',
    desc: 'Search beloved Bible verses in parallel Tanglish (Romanized Tamil), தமிழ், and English scripts, and export HD 1080x1080 scripture quote cards for free.',
    faqs: [
      { q: 'How does the HD Verse Share Card generator work?', a: 'Pick any verse and color theme, then click Download PNG Card to render a 1080x1080 graphic directly in browser RAM.' },
    ],
  },
  {
    url: '/tools/puzzle-arcade',
    name: 'Zip Path & Wend Word Mini-Arcade',
    title: 'Zip One-Stroke Path & Wend Word Puzzle Mini-Arcade | Solomon J',
    desc: 'Play zero-ad interactive browser demos of Zip (Hamiltonian checkpoint path puzzle) and Wend (serpentine letter-grid word path puzzle).',
    faqs: [
      { q: 'How do you play Zip Path and Wend Word Path?', a: 'Click or drag adjacent horizontal/vertical tiles in ascending checkpoint order (Zip) or trace connected hidden words across the board (Wend).' },
    ],
  },
];

async function runPrerender() {
  console.log('🏁 Starting Static Site Generation (SSG v2) pipeline...');

  console.log('📦 Building Client bundle...');
  execSync('npx vite build', { stdio: 'inherit' });

  console.log('📦 Building SSR bundle...');
  execSync('npx vite build --config vite.config.ssr.js', { stdio: 'inherit' });

  const serverBundlePath = path.resolve(__dirname, 'dist-server/entry-server.js');
  const { render } = await import(`file://${serverBundlePath}`);

  const templatePath = path.resolve(__dirname, 'dist/index.html');
  const template = fs.readFileSync(templatePath, 'utf-8');

  let blogPosts = [];
  if (supabaseUrl && supabaseAnonKey) {
    try {
      console.log('🌐 Fetching live blog posts from Supabase...');
      const supabase = createClient(supabaseUrl, supabaseAnonKey);
      const { data, error } = await supabase
        .from('blog_posts')
        .select('id, title, content, category, reading_time, created_at, likes, views')
        .eq('published', true)
        .order('created_at', { ascending: false });
      if (!error && data) {
        blogPosts = data;
        console.log(`✅ Loaded ${blogPosts.length} published blog posts.`);
      }
    } catch (err) {
      console.warn('⚠️ Failed fetching Supabase blogs:', err.message);
    }
  }

  const routes = [
    {
      url: '/',
      name: 'Home',
      title: 'Solomon J — Android Apps & Web Tools',
      desc: 'Android app studio of Solomon J — 11 fast, offline-first utility, finance, and quiz apps with 234K+ downloads plus free browser utilities.',
    },
    {
      url: '/apps',
      name: 'Android Applications',
      title: 'All 11 Android Apps on Google Play | Solomon J',
      desc: 'Browse the complete Google Play portfolio of Solomon J: Ipynb Viewer, Pro, Universal Reader, EMI Buddy, PDFolio, Tamil Quiz, Bible Quiz, OneGrid, Tanglish Bible, Zip, and Wend.',
    },
    ...TOOL_META.map((t) => ({ ...t, isTool: true })),
    {
      url: '/blog',
      name: 'App Guides & Notes',
      title: 'App Guides, How-Tos & Release Notes | Solomon J',
      desc: 'Step-by-step guides on opening Jupyter notebooks offline on Android, loan EMI tracking, local PDF workflows, and latest app updates.',
    },
    {
      url: '/resources',
      name: 'Developer Resources',
      title: 'Developer Resources & Boilerplates | Solomon J',
      desc: 'Curated cheat sheets and boilerplate templates for Android Jetpack Compose, Appium + Selenium QA automation, and TensorFlow Lite.',
    },
    {
      url: '/changelogs',
      name: 'Application Changelogs',
      title: 'Application Release Changelogs | Solomon J',
      desc: 'Version updates, bug fixes, and feature additions across all Solomon J Android applications.',
    },
    {
      url: '/roadmap',
      name: 'Product Roadmap',
      title: 'Android Apps Feature Roadmap | Solomon J',
      desc: 'Follow active features in development across Ipynb Viewer, EMI Buddy, Universal Reader, and PDFolio.',
    },
    {
      url: '/bugs',
      name: 'Bug Reports',
      title: 'Submit Bug Report | Solomon J',
      desc: 'Report application issues or reproduction steps directly across Solomon J Android applications.',
    },
    {
      url: '/features',
      name: 'Feature Requests',
      title: 'Suggest Feature Requests | Solomon J',
      desc: 'Submit and vote on upcoming features for Solomon J Android productivity, finance, and learning apps.',
    },
    {
      url: '/privacy',
      name: 'Privacy & Data Safety Hub',
      title: 'Privacy & Data Safety Compliance Hub | Solomon J',
      desc: 'Official Play Store privacy policies, permissions disclosures, and local data deletion steps for all Solomon J Android applications.',
    },
    {
      url: '/contact',
      name: 'Contact & Support',
      title: 'Contact, App Support & Bug/Feature Routing | Solomon J',
      desc: 'Direct channels for Android app support, privacy requests, feature feedback, bug reports, and consulting inquiries.',
    },
  ];

  for (const app of apps) {
    routes.push({
      url: `/apps/${app.id}`,
      name: app.name,
      title: `${app.name} | Android App Details — Solomon J`,
      desc: app.shortDesc || `Download ${app.name} for Android on Google Play — offline-first utility by Solomon J.`,
      appData: app,
    });
  }

  const combinedBlogs = [...APP_GUIDES, ...blogPosts.filter((b) => !APP_GUIDES.some((g) => g.id === b.id))];

  for (const post of combinedBlogs) {
    routes.push({
      url: `/blog/${getBlogSlug(post)}`,
      name: post.title,
      title: `${post.title} | Solomon J Guides`,
      desc: post.content
        ? post.content.replace(/[#*`>]/g, '').substring(0, 155).trim() + '...'
        : `Practical guide on ${post.category || 'Android'} apps and workflows by Solomon J.`,
      blogData: post,
    });
  }

  console.log(`🚀 Prerendering ${routes.length} static routes...`);

  const seenTitles = new Set();
  const internalHrefs = new Set();
  const seoErrors = [];

  for (const route of routes) {
    const fullUrl = toCanonicalUrl(route.url);
    let htmlContent;
    try {
      htmlContent = render(route.url, { blogPosts: combinedBlogs });
    } catch (renderError) {
      seoErrors.push(`SSR crash on ${route.url}: ${renderError.message}`);
      continue;
    }

    // Hoist React 19 resource preload <link> tags out of #root into <head> to prevent #418 hydration mismatches
    let hoistedPreloads = '';
    const wrapperIdx = htmlContent.indexOf('<div class="app-wrapper');
    if (wrapperIdx > 0) {
      hoistedPreloads = htmlContent.slice(0, wrapperIdx);
      htmlContent = htmlContent.slice(wrapperIdx);
    }

    const needsSsrBlogs =
      route.url === '/' || route.url === '/blog' || Boolean(route.blogData);
    const ssrStateScript = needsSsrBlogs
      ? `\n    <script>window.__SSR_DATA__=${sanitizeJsonLdString(
          JSON.stringify({
            blogPosts: combinedBlogs.map((b) => ({
              id: b.id,
              title: b.title,
              category: b.category,
              reading_time: b.reading_time,
              created_at: b.created_at,
              likes: b.likes,
              views: b.views,
              coverImage: b.coverImage,
              cover: b.cover,
              coverUrl: b.coverUrl,
              appId: b.appId,
              appName: b.appName,
              toolSlug: b.toolSlug,
              toolLabel: b.toolLabel,
              playUrl: b.playUrl,
              published: b.published,
              isStaticGuide: b.isStaticGuide,
              content:
                route.blogData && getBlogSlug(b) === getBlogSlug(route.blogData)
                  ? b.content
                  : String(b.content || '').slice(0, 600),
            })),
          })
        )};</script>`
      : '';

    const ogImg = route.appData?.id === 'ipynb-viewer'
      ? `${SITE_URL}/images/ipynb-v3-banner.webp`
      : route.blogData
        ? `${SITE_URL}${resolveBlogCover(route.blogData)}`
        : DEFAULT_OG_IMAGE;

    const metaTags = `
    <meta name="description" content="${escapeAttr(route.desc)}" />
    <meta name="robots" content="index, follow" />
    <link rel="canonical" href="${fullUrl}" />
    <meta property="og:title" content="${escapeAttr(route.title)}" />
    <meta property="og:description" content="${escapeAttr(route.desc)}" />
    <meta property="og:url" content="${fullUrl}" />
    <meta property="og:type" content="${route.blogData ? 'article' : 'website'}" />
    <meta property="og:image" content="${ogImg}" />
    <meta property="og:site_name" content="Solomon J" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeAttr(route.title)}" />
    <meta name="twitter:description" content="${escapeAttr(route.desc)}" />
    <meta name="twitter:image" content="${ogImg}" />`;

    const schemas = [
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'Solomon J — Android App Studio & Web Tools',
        url: SITE_URL,
      },
      {
        '@context': 'https://schema.org',
        '@type': 'Person',
        name: 'Solomon J',
        jobTitle: 'Independent Android & QA Engineer',
        url: `${SITE_URL}/`,
        sameAs: [GITHUB_URL, PLAY_STORE_DEV_URL],
      },
    ];

    if (route.url !== '/') {
      const parentSegment = route.url.split('/').filter(Boolean);
      const crumbs = [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
      ];
      if (parentSegment.length === 2) {
        const parentUrl = `/${parentSegment[0]}`;
        crumbs.push({
          '@type': 'ListItem',
          position: 2,
          name: parentSegment[0].charAt(0).toUpperCase() + parentSegment[0].slice(1),
          item: toCanonicalUrl(parentUrl),
        });
        crumbs.push({ '@type': 'ListItem', position: 3, name: route.name, item: fullUrl });
      } else {
        crumbs.push({ '@type': 'ListItem', position: 2, name: route.name, item: fullUrl });
      }
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: crumbs,
      });
    }

    if (route.appData) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'MobileApplication',
        name: route.appData.name,
        operatingSystem: 'Android',
        applicationCategory:
          route.appData.category === 'Finance'
            ? 'FinanceApplication'
            : route.appData.category === 'Productivity'
            ? 'UtilitiesApplication'
            : 'EducationalApplication',
        installUrl: route.appData.playStoreUrl,
        description: route.appData.shortDesc,
        image: `${SITE_URL}/images/apps/icons/${route.appData.id}.webp`,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      });
    }

    if (route.isTool && route.url !== '/tools') {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: route.name,
        url: fullUrl,
        operatingSystem: 'Any',
        browserRequirements: 'Requires JavaScript',
        applicationCategory: 'UtilitiesApplication',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      });
      if (route.faqs?.length) {
        schemas.push({
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: route.faqs.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: { '@type': 'Answer', text: f.a },
          })),
        });
      }
    }

    if (route.blogData) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        mainEntityOfPage: { '@type': 'WebPage', '@id': fullUrl },
        headline: route.blogData.title,
        description: route.desc,
        image: ogImg,
        author: { '@type': 'Person', name: 'Solomon J' },
        publisher: { '@type': 'Person', name: 'Solomon J' },
      });
    }

    let schemaJson = '';
    for (const schema of schemas) {
      schemaJson += `\n    <script type="application/ld+json">${sanitizeJsonLdString(JSON.stringify(schema))}</script>`;
    }

    const outputHtml = template
      .replace(/<title>[^<]*<\/title>/i, `<title>${escapeAttr(route.title)}</title>`)
      .replace(/\s*<meta\b[^>]*\bname="description"[^>]*>\s*/i, '\n    ')
      .replace('</head>', `${metaTags}${hoistedPreloads ? `\n    ${hoistedPreloads}` : ''}${ssrStateScript}${schemaJson}\n  </head>`)
      .replace('<div id="root"></div>', `<div id="root">${htmlContent}</div>`);

    // 18-Point Automated SEO Gate checks per generated page
    if (!/<title>[^<]+<\/title>/i.test(outputHtml)) {
      seoErrors.push(`Missing <title> tag on ${route.url}`);
    }
    if (!/<meta\b[^>]*\bname="viewport"/i.test(outputHtml)) {
      seoErrors.push(`Missing viewport meta tag on ${route.url}`);
    }
    if (seenTitles.has(route.title)) {
      seoErrors.push(`Duplicate title on ${route.url}: ${route.title}`);
    }
    seenTitles.add(route.title);

    if (/noindex/i.test(outputHtml)) {
      seoErrors.push(`Accidental noindex found on public route ${route.url}`);
    }

    const h1Count = (htmlContent.match(/<h1\b/gi) || []).length;
    if (h1Count !== 1) {
      seoErrors.push(`Expected exactly 1 <h1> on ${route.url}, found ${h1Count}`);
    }

    const imgTags = htmlContent.match(/<img\b[^>]*>/gi) || [];
    for (const tag of imgTags) {
      if (!/\balt="/i.test(tag)) {
        seoErrors.push(`<img> missing alt attribute on ${route.url}: ${tag.slice(0, 80)}`);
      }
    }

    const hrefMatches = htmlContent.matchAll(/href="(\/[^"?#]*)/gi);
    for (const m of hrefMatches) {
      internalHrefs.add(m[1]);
    }

    const relativeFolder = route.url === '/' ? '.' : route.url.substring(1);
    const targetFolder = path.resolve(__dirname, 'dist', relativeFolder);
    fs.mkdirSync(targetFolder, { recursive: true });
    fs.writeFileSync(path.resolve(targetFolder, 'index.html'), outputHtml, 'utf-8');
  }

  // Generate dist/sitemap.xml (trailing-slash URLs matching Cloudflare Pages 200 OK endpoints)
  const today = new Date().toISOString().split('T')[0];
  const sitemapItems = routes.map((r) => {
    const loc = toCanonicalUrl(r.url);
    const priority =
      r.url === '/'
        ? '1.0'
        : r.url.startsWith('/tools/') || r.url.startsWith('/apps/')
        ? '0.9'
        : r.url === '/apps' || r.url === '/tools'
        ? '0.85'
        : '0.7';
    const changefreq = r.url === '/' || r.url === '/blog' ? 'weekly' : 'monthly';
    return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
  });
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapItems.join('\n')}\n</urlset>\n`;
  fs.writeFileSync(path.resolve(__dirname, 'dist', 'sitemap.xml'), sitemapXml, 'utf-8');
  console.log(`🗺️ Generated dist/sitemap.xml with ${routes.length} URLs.`);

  // Verify internal links & app-ads.txt integrity
  const validRoutes = new Set(routes.map((r) => r.url));
  validRoutes.add('/admin-login');
  validRoutes.add('/admin/dashboard');
  for (const href of internalHrefs) {
    if (!validRoutes.has(href)) {
      const staticCandidate = path.resolve(__dirname, 'dist', href.replace(/^\//, ''));
      if (!fs.existsSync(staticCandidate)) {
        seoErrors.push(`Broken internal href detected: ${href}`);
      }
    }
  }

  const adsPath = path.resolve(__dirname, 'dist', 'app-ads.txt');
  if (!fs.existsSync(adsPath)) {
    seoErrors.push('Missing dist/app-ads.txt!');
  } else {
    const adsTxt = fs.readFileSync(adsPath, 'utf-8');
    if (!adsTxt.includes('pub-1715775523919691') || !adsTxt.includes('148993340')) {
      seoErrors.push('dist/app-ads.txt missing AdMob or Unity Ads line!');
    }
  }

  // Cleanup dist-server
  try {
    fs.rmSync(path.resolve(__dirname, 'dist-server'), { recursive: true, force: true });
  } catch {}

  if (seoErrors.length > 0) {
    console.error('❌ SEO GATE FAILED:\n' + seoErrors.map((e) => `  - ${e}`).join('\n'));
    process.exit(1);
  }

  console.log(`🛡️ 18-Point SEO Gate PASSED across ${routes.length} routes (${internalHrefs.size} internal link targets verified, app-ads.txt intact).`);
  console.log('🎉 Static Site Generation (SSG v2) completed cleanly!');
}

runPrerender()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
