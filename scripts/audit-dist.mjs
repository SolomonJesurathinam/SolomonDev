/**
 * Production Build & SEO Audit Script (Cloudflare Pages / SSG)
 *
 * Usage:
 *   npm run audit          -> Runs full static audit across dist/ (38+ routes, sitemap, orphans, SEO, images)
 *   npm run audit:chrome   -> Also starts a local static server and audits mobile/desktop rendering & React hydration in Chrome
 *   npm run verify         -> Runs `npm run build` followed by `npm run audit`
 */
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { SITE_URL } from '../src/config/site.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const RUN_CHROME = process.argv.includes('--chrome');

const walk = (dir) =>
  fs.existsSync(dir)
    ? fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        const full = path.join(dir, entry.name);
        return entry.isDirectory() ? walk(full) : [full];
      })
    : [];

function fail(msg) {
  console.error(`\n[AUDIT FAILED] ${msg}`);
  process.exit(1);
}

if (!fs.existsSync(DIST)) {
  fail('dist/ directory not found. Run `npm run build` first.');
}

const errors = [];
const warnings = [];

// 1. Verify Cloudflare Pages / AdSense / SEO special root files
const requiredRootFiles = ['robots.txt', '_headers', '_redirects', 'app-ads.txt', 'sitemap.xml', 'favicon.svg'];
for (const file of requiredRootFiles) {
  if (!fs.existsSync(path.join(DIST, file))) {
    errors.push(`Missing required root file in dist/: ${file}`);
  }
}

if (fs.existsSync(path.join(DIST, 'robots.txt'))) {
  const robots = fs.readFileSync(path.join(DIST, 'robots.txt'), 'utf8');
  if (!robots.includes(`Sitemap: ${SITE_URL}/sitemap.xml`)) {
    errors.push(`dist/robots.txt missing "Sitemap: ${SITE_URL}/sitemap.xml"`);
  }
  if (!/Disallow:\s*\/admin/i.test(robots)) {
    errors.push('dist/robots.txt missing Disallow rule for /admin');
  }
}

if (fs.existsSync(path.join(DIST, 'app-ads.txt'))) {
  const ads = fs.readFileSync(path.join(DIST, 'app-ads.txt'), 'utf8');
  if (!ads.includes('pub-1715775523919691') || !ads.includes('148993340')) {
    errors.push('dist/app-ads.txt missing required AdMob or Unity Ads entries');
  }
}

// 2. Verify image optimization budget (<= 250 KB; WebP/SVG/ICO preferred, PNG allowed only for OpenGraph card)
const imgFiles = walk(path.join(DIST, 'images'));
for (const img of imgFiles) {
  const rel = path.relative(DIST, img).replace(/\\/g, '/');
  const sizeKb = Math.round(fs.statSync(img).size / 1024);
  const ext = path.extname(img).toLowerCase();
  if (sizeKb > 250) {
    errors.push(`Oversized image (${sizeKb} KB > 250 KB): ${rel}`);
  }
  if (!['.webp', '.svg', '.ico'].includes(ext) && rel !== 'images/og-solomonj.png') {
    warnings.push(`Non-WebP image outside OpenGraph card (${sizeKb} KB): ${rel}`);
  }
}

// 3. Parse dist/sitemap.xml routes and audit every prerendered HTML document
const sitemapXml = fs.readFileSync(path.join(DIST, 'sitemap.xml'), 'utf8');
const rawSitemapLocs = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
for (const rawLoc of rawSitemapLocs) {
  if (!rawLoc.endsWith('/')) {
    errors.push(`Sitemap URL missing trailing slash (causes Cloudflare Pages 308 redirect): ${rawLoc}`);
  }
}
const sitemapLocs = rawSitemapLocs.map((rawLoc) => {
  const parsed = new URL(rawLoc);
  return parsed.pathname.length > 1 && parsed.pathname.endsWith('/')
    ? parsed.pathname.slice(0, -1)
    : parsed.pathname;
});

if (sitemapLocs.length === 0) {
  errors.push('dist/sitemap.xml contains 0 URLs.');
}

const inboundLinks = new Map(sitemapLocs.map((loc) => [loc, new Set()]));
const seenTitles = new Map();
const seenDescs = new Map();

for (const loc of sitemapLocs) {
  const relDir = loc === '/' ? '.' : loc.replace(/^\//, '');
  const htmlPath = path.join(DIST, relDir, 'index.html');
  if (!fs.existsSync(htmlPath)) {
    errors.push(`Missing prerendered HTML for sitemap route: ${loc}`);
    continue;
  }

  const html = fs.readFileSync(htmlPath, 'utf8');

  if (!/<meta\b[^>]*charset="UTF-8"/i.test(html)) errors.push(`Missing UTF-8 charset on ${loc}`);
  if (!/<meta\b[^>]*name="viewport"/i.test(html)) errors.push(`Missing viewport meta tag on ${loc}`);
  if (!/<link\b[^>]*rel="icon"/i.test(html)) errors.push(`Missing favicon <link> on ${loc}`);
  if (/noindex/i.test(html)) errors.push(`Accidental noindex found on public route ${loc}`);
  if (/[0-9a-f]{8}-[0-9a-f]{4}-/i.test(loc)) errors.push(`Raw UUID slug in sitemap: ${loc}`);

  const title = html.match(/<title>([\s\S]*?)<\/title>/i)?.[1]?.trim() || '';
  if (!title) {
    errors.push(`Missing <title> on ${loc}`);
  } else if (seenTitles.has(title)) {
    errors.push(`Duplicate <title> "${title}" on ${loc} and ${seenTitles.get(title)}`);
  } else {
    seenTitles.set(title, loc);
  }

  const desc = html.match(/<meta\b[^>]*name="description"[^>]*content="([^"]*)"/i)?.[1]?.trim() || '';
  if (!desc) {
    errors.push(`Missing meta description on ${loc}`);
  } else if (seenDescs.has(desc)) {
    errors.push(`Duplicate meta description on ${loc} and ${seenDescs.get(desc)}`);
  } else {
    seenDescs.set(desc, loc);
  }

  const canonical = html.match(/<link\b[^>]*rel="canonical"[^>]*href="([^"]+)"/i)?.[1] || '';
  const expectedCanonical = `${SITE_URL}${loc === '/' ? '/' : `${loc}/`}`;
  if (canonical !== expectedCanonical) {
    errors.push(`Canonical mismatch on ${loc}: got "${canonical}", expected "${expectedCanonical}"`);
  }

  const ogUrl = html.match(/<meta\b[^>]*property="og:url"[^>]*content="([^"]+)"/i)?.[1] || '';
  if (ogUrl !== expectedCanonical) {
    errors.push(`og:url mismatch on ${loc}: got "${ogUrl}", expected "${expectedCanonical}"`);
  }

  const ogImg = html.match(/<meta\b[^>]*property="og:image"[^>]*content="([^"]+)"/i)?.[1] || '';
  if (!ogImg.startsWith('https://')) {
    errors.push(`Missing or non-HTTPS og:image on ${loc}: ${ogImg}`);
  } else {
    const ogFile = path.join(DIST, new URL(ogImg).pathname.replace(/^\//, ''));
    if (!fs.existsSync(ogFile)) {
      errors.push(`Broken og:image file missing in dist/ on ${loc}: ${ogImg}`);
    }
  }

  // Validate JSON-LD Schema markup
  const schemas = [...html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
  if (schemas.length === 0) {
    errors.push(`Missing JSON-LD schema markup on ${loc}`);
  }
  for (const s of schemas) {
    try {
      JSON.parse(s[1]);
    } catch (e) {
      errors.push(`Invalid JSON-LD on ${loc}: ${e.message}`);
    }
  }

  // Check single H1 and heading hierarchy (no skipped levels like h1 -> h3)
  const headings = [...html.matchAll(/<h([1-6])\b/gi)].map((m) => Number(m[1]));
  const h1Count = headings.filter((h) => h === 1).length;
  if (h1Count !== 1) {
    errors.push(`Expected 1 <h1> on ${loc}, found ${h1Count}`);
  }
  for (let i = 1; i < headings.length; i++) {
    if (headings[i] - headings[i - 1] > 1) {
      errors.push(`Heading hierarchy skip h${headings[i - 1]} -> h${headings[i]} on ${loc}`);
      break;
    }
  }

  // Verify local images inside HTML
  for (const imgMatch of html.matchAll(/<img\b([^>]*)>/gi)) {
    const attrs = imgMatch[1];
    if (!/\balt="/i.test(attrs)) {
      errors.push(`<img> missing alt attribute on ${loc}`);
    }
    const srcMatch = attrs.match(/\bsrc="(\/[^"?#]+)"/i);
    if (srcMatch && !fs.existsSync(path.join(DIST, srcMatch[1].replace(/^\//, '')))) {
      errors.push(`Broken local <img src="${srcMatch[1]}"> on ${loc}`);
    }
  }

  // Collect internal <a href> links (excluding #root leading <head> preloads)
  const rootBody = html.slice(html.indexOf('<div id="root">'));
  if (/^<div id="root"><link\b/i.test(rootBody)) {
    errors.push(`Uncaptured React preload <link> inside #root on ${loc} (risks hydration error #418)`);
  }
  for (const aMatch of rootBody.matchAll(/<a\b[^>]*\bhref="(\/[^"?#]*)"/gi)) {
    const target = aMatch[1].length > 1 && aMatch[1].endsWith('/') ? aMatch[1].slice(0, -1) : aMatch[1];
    if (target !== loc && inboundLinks.has(target)) {
      inboundLinks.get(target).add(loc);
    }
  }
}

// Check 0 orphan URLs across sitemap
for (const [loc, callers] of inboundLinks.entries()) {
  if (callers.size === 0) {
    errors.push(`Orphan sitemap URL with 0 inbound HTML links: ${loc}`);
  }
}

console.log(
  `Static Audit: ${sitemapLocs.length} routes audited | ${imgFiles.length} images checked | ${warnings.length} warnings | ${errors.length} errors`
);
if (warnings.length > 0) {
  console.warn('Warnings:\n' + warnings.map((w) => `  - ${w}`).join('\n'));
}
if (errors.length > 0) {
  console.error('Errors:\n' + errors.map((e) => `  - ${e}`).join('\n'));
  process.exit(1);
}

// 4. Optional Live Headless Chrome Audit (--chrome)
if (RUN_CHROME) {
  const defaultChrome =
    process.platform === 'win32'
      ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
      : '/usr/bin/google-chrome';
  const chromeBin = process.env.CHROME_BIN || defaultChrome;
  if (!fs.existsSync(chromeBin)) {
    fail(`Chrome binary not found at "${chromeBin}". Set CHROME_BIN to run --chrome audit.`);
  }

  const MIME = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.webp': 'image/webp',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.json': 'application/json',
    '.xml': 'application/xml',
    '.txt': 'text/plain; charset=utf-8',
  };

  const server = http.createServer((req, res) => {
    const urlPath = (req.url || '/').split('?')[0];
    let fp = path.join(DIST, urlPath === '/' ? 'index.html' : urlPath);
    if (fs.existsSync(fp) && fs.statSync(fp).isDirectory()) fp = path.join(fp, 'index.html');
    if (!fs.existsSync(fp)) {
      const candidate = path.join(DIST, urlPath, 'index.html');
      fp = fs.existsSync(candidate) ? candidate : path.join(DIST, 'index.html');
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream' });
    fs.createReadStream(fp).pipe(res);
  });

  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const { port } = server.address();
  const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), 'devwebsite-audit-chrome-'));
  const chrome = spawn(chromeBin, [
    '--headless=new',
    '--remote-debugging-port=9259',
    `--user-data-dir=${profileDir}`,
    '--no-first-run',
    '--disable-gpu',
    'about:blank',
  ]);

  const waitPort = async () => {
    for (let i = 0; i < 40; i++) {
      try {
        const res = await fetch('http://127.0.0.1:9259/json/list');
        const list = await res.json();
        const page = list.find((p) => p.type === 'page');
        if (page) return page.webSocketDebuggerUrl;
      } catch {}
      await new Promise((r) => setTimeout(r, 150));
    }
    throw new Error('Timeout waiting for headless Chrome DevTools port 9259');
  };

  try {
    const ws = new WebSocket(await waitPort());
    await new Promise((r) => ws.addEventListener('open', r));
    let id = 0;
    const pend = new Map();
    const runtimeErrors = [];
    ws.addEventListener('message', (ev) => {
      const m = JSON.parse(ev.data);
      if (m.id && pend.has(m.id)) {
        const { resolve } = pend.get(m.id);
        pend.delete(m.id);
        resolve(m.result);
      } else if (m.method === 'Runtime.exceptionThrown') {
        runtimeErrors.push(m.params?.exceptionDetails?.exception?.description?.split('\n')[0] || 'Runtime exception');
      } else if (m.method === 'Log.entryAdded' && m.params?.entry?.level === 'error') {
        runtimeErrors.push(`${m.params.entry.text} (${m.params.entry.url || ''})`);
      } else if (m.method === 'Network.responseReceived' && m.params?.response?.status >= 400) {
        runtimeErrors.push(`HTTP ${m.params.response.status}: ${m.params.response.url}`);
      }
    });

    const send = (method, params = {}) =>
      new Promise((resolve) => {
        const myId = ++id;
        pend.set(myId, { resolve });
        ws.send(JSON.stringify({ id: myId, method, params }));
      });
    const evalJs = async (expression) =>
      (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }))?.result?.value;
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));

    await send('Page.enable');
    await send('Runtime.enable');
    await send('Log.enable');
    await send('Network.enable');

    const routesToCheck = [
      '/',
      '/apps',
      '/apps/ipynb-viewer',
      '/tools',
      '/tools/puzzle-arcade',
      '/blog',
      '/blog/local-first-2026-offline-apps',
      '/blog/jetpack-compose-performance-5-mistakes-killing-your-frame-rate',
      '/changelogs',
      '/roadmap',
      '/features',
      '/bugs',
      '/resources',
      '/privacy',
      '/contact',
    ];

    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    for (const r of routesToCheck) {
      await send('Page.navigate', { url: `http://127.0.0.1:${port}${r}` });
      await wait(700);
      const check = await evalJs(`(() => ({
        title: document.title,
        h1: document.querySelectorAll('h1').length,
        overflow: document.documentElement.scrollWidth > window.innerWidth,
        brokenImgs: Array.from(document.images).filter(i => i.complete && i.naturalWidth === 0).length
      }))()`);
      if (!check.title) runtimeErrors.push(`Empty document.title on ${r}`);
      if (check.h1 !== 1) runtimeErrors.push(`Expected h1=1 on ${r}, got ${check.h1}`);
      if (check.overflow) runtimeErrors.push(`Mobile 390px horizontal overflow on ${r}`);
      if (check.brokenImgs > 0) runtimeErrors.push(`${check.brokenImgs} broken image(s) on ${r}`);
    }

    await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 960, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url: `http://127.0.0.1:${port}/` });
    await wait(700);
    const desk = await evalJs(`document.documentElement.scrollWidth > window.innerWidth`);
    if (desk) runtimeErrors.push('Desktop 1440px horizontal overflow on /');

    ws.close();
    console.log(`Chrome Runtime Audit: ${routesToCheck.length} routes tested on 390px & 1440px | ${runtimeErrors.length} errors`);
    if (runtimeErrors.length > 0) {
      console.error(runtimeErrors.map((e) => `  - ${e}`).join('\n'));
      process.exit(1);
    }
  } finally {
    chrome.kill();
    server.close();
    await new Promise((r) => setTimeout(r, 300));
    try {
      fs.rmSync(profileDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 150 });
    } catch {}
  }
}
