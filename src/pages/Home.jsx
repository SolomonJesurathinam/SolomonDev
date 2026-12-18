import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Clock,
  ChevronRight,
  Star,
  ThumbsUp,
  ShieldCheck,
  Sparkles,
  MessageSquarePlus,
  Quote,
  Bug,
} from 'lucide-react';
import { apps } from '../data/apps';
import { STUDIO_CHANGELOGS } from '../data/studioChangelogs';
import { getApps, getBlogs, getFeatureRequests, getChangelogs } from '../data/db';
import {
  PLAY_STORE_DEV_URL,
  PORTFOLIO_METRICS,
  formatShortDate,
  getBlogSlug,
  getGuideCategoryMeta,
  withPlayUtm,
} from '../config/site';
import { usePageMeta } from '../hooks/usePageMeta';
import AppCard from '../components/AppCard';
import PhoneShowcase from '../components/PhoneShowcase';
import ToolVisualArt from '../components/ToolVisualArt';
import { getAppMedia } from '../data/appMedia';
import { useSsrData } from '../context/SsrDataContext';

const TOOL_PREVIEWS = [
  {
    type: 'ipynb',
    slug: '/tools/ipynb-viewer',
    name: 'Online .ipynb Viewer & Cleaner',
    desc: 'Render Jupyter Notebooks with LaTeX, export .py / .md scripts, or strip outputs — 100% in your browser.',
    appId: 'ipynb-viewer',
    appName: 'Ipynb Viewer',
  },
  {
    type: 'emi',
    slug: '/tools/emi-calculator',
    name: 'Smart EMI & Loan Comparator',
    desc: 'Calculate EMIs, inspect full amortization tables, simulate prepayments, and compare two loans side-by-side.',
    appId: 'emi-buddy',
    appName: 'EMI Buddy',
  },
  {
    type: 'pdf',
    slug: '/tools/pdf-tools',
    name: 'Private PDF Merge & Split',
    desc: 'Merge PDFs, extract page ranges, or combine images to PDF locally in browser memory — files never upload.',
    appId: 'pdfolio',
    appName: 'PDFolio',
  },
  {
    type: 'code',
    slug: '/tools/code-inspector',
    name: 'JSON, CSV & Markdown Inspector',
    desc: 'Prettify JSON with error checks, explore CSV files as sortable tables, and preview GitHub Markdown.',
    appId: 'universal-reader',
    appName: 'Universal Reader',
  },
];

export default function Home() {
  const { blogPosts: ssrBlogs } = useSsrData();
  const [appsList, setAppsList] = useState(apps);
  const [latestBlogs, setLatestBlogs] = useState(() =>
    ssrBlogs && ssrBlogs.length > 0 ? ssrBlogs.slice(0, 3) : []
  );
  const [topFeatures, setTopFeatures] = useState([]);
  const [recentLogs, setRecentLogs] = useState(() => STUDIO_CHANGELOGS.slice(0, 3));

  usePageMeta({
    title: 'Solomon J — Android Apps & Web Tools',
    description:
      'Android app studio of Solomon J — 11 fast, offline-first utility, finance, and quiz apps (234K+ downloads) plus free browser tools with zero uploads.',
    path: '/',
  });

  useEffect(() => {
    async function load() {
      const [appsData, blogsData, featuresData, logsData] = await Promise.all([
        getApps().catch(() => apps),
        getBlogs().catch(() => []),
        getFeatureRequests('', '', 'votes').catch(() => []),
        getChangelogs().catch(() => []),
      ]);
      if (appsData && appsData.length > 0) setAppsList(appsData);
      setLatestBlogs((blogsData || []).slice(0, 3));
      setTopFeatures((featuresData || []).slice(0, 3));
      setRecentLogs((logsData || []).slice(0, 3));
    }
    load();
  }, []);

  const showcaseIds = ['emi-buddy', 'universal-reader', 'tamil-quiz'];
  const featuredGrid = appsList.filter((a) => showcaseIds.includes(a.id)).slice(0, 3);
  const ipynbFreePlay = withPlayUtm(
    'https://play.google.com/store/apps/details?id=com.solomonj.ipynbviewer',
    'home_spotlight',
    'hero_spotlight'
  );
  const ipynbProPlay = withPlayUtm(
    'https://play.google.com/store/apps/details?id=com.solomonj.ipynbviewerpro',
    'home_spotlight_pro',
    'hero_spotlight'
  );

  return (
    <div className="bg-white">
      {/* Split Hero: Editorial Intro Left + Fanned Android Phones Right */}
      <section className="relative overflow-hidden border-b border-zinc-200/80 pt-10 pb-16 sm:pt-14 sm:pb-20">
        <div className="mx-auto w-full max-w-[1520px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
            <div className="min-w-0 lg:col-span-6">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                <span className="font-mono text-[11px] font-semibold tracking-wide text-zinc-700">
                  NOW · Shipping Ipynb Viewer 3.0 &amp; Pro
                </span>
              </div>

              <h1 className="font-heading text-4xl font-bold tracking-tight text-zinc-950 sm:text-5xl lg:text-[3.4rem] lg:leading-[1.04]">
                Solomon J
                <span className="mt-2 block text-2xl font-semibold text-zinc-600 sm:text-3xl">
                  Offline-first Android apps &amp; free browser tools.
                </span>
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-relaxed text-zinc-600 sm:text-lg">
                Independent app maker building fast, zero-account Android utilities — from full{' '}
                <strong className="font-semibold text-zinc-900">Jupyter Notebook studios</strong> to{' '}
                <strong className="font-semibold text-zinc-900">personal finance trackers</strong> and{' '}
                <strong className="font-semibold text-zinc-900">offline learning apps</strong>.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  to="/apps"
                  className="inline-flex items-center gap-2 rounded-full bg-zinc-950 px-6 py-3 text-sm font-semibold text-white shadow-xs transition-all hover:-translate-y-0.5 hover:bg-zinc-800"
                >
                  <span>Explore all 11 apps</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/tools"
                  className="inline-flex items-center gap-2 rounded-full border border-zinc-300 bg-white px-5 py-3 text-sm font-semibold text-zinc-900 transition-colors hover:bg-zinc-100"
                >
                  <span>Try free web tools</span>
                  <ArrowRight className="h-4 w-4 text-zinc-500" />
                </Link>
              </div>

              {/* Quick App Icon Trust Strip */}
              <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-zinc-200 pt-6">
                <div className="flex -space-x-2">
                  {[
                    { id: 'ipynb-viewer', name: 'Ipynb Viewer' },
                    { id: 'emi-buddy', name: 'EMI Buddy' },
                    { id: 'universal-reader', name: 'Universal Reader' },
                    { id: 'tamil-quiz', name: 'Tamil Quiz' },
                    { id: 'pdfolio', name: 'PDFolio' },
                  ].map((item) => (
                    <Link key={item.id} to={`/apps/${item.id}`} title={item.name}>
                      <img
                        src={`/images/apps/icons/${item.id}.webp`}
                        alt={`${item.name} icon`}
                        width="36"
                        height="36"
                        className="h-9 w-9 rounded-xl border-2 border-white bg-zinc-50 object-cover shadow-xs transition-transform hover:-translate-y-0.5"
                      />
                    </Link>
                  ))}
                </div>
                <div className="text-xs leading-snug text-zinc-600">
                  <strong className="font-semibold text-zinc-950">234K+ downloads</strong> across 11 live Play Store apps
                  <span className="block font-mono text-[11px] text-zinc-500">
                    44K+ active devices · 5.0★ rated apps · Zero mandatory logins
                  </span>
                </div>
              </div>
            </div>

            <div className="min-w-0 lg:col-span-6">
              <PhoneShowcase />
            </div>
          </div>
        </div>
      </section>

      {/* Verified Metrics Strip */}
      <section className="border-b border-zinc-200 bg-zinc-50/70 py-8">
        <div className="mx-auto w-full max-w-[1520px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
            {PORTFOLIO_METRICS.map((m) => (
              <div key={m.label}>
                <div className={`font-heading text-3xl font-bold tracking-tight sm:text-4xl ${m.accent}`}>
                  {m.value}
                </div>
                <p className="mt-1 text-xs font-medium text-zinc-600">{m.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pillar 1: Flagship Products Spotlight (Dark Obsidian Stage + Cards) */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto w-full max-w-[1520px] px-5 sm:px-8 lg:px-12">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs font-semibold tracking-widest text-zinc-500 uppercase">
                01 / Android App Studio
              </p>
              <h2 className="mt-1.5 font-heading text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl">
                Flagship applications
              </h2>
            </div>
            <Link
              to="/apps"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-950 transition-opacity hover:opacity-70"
            >
              <span>View all 11 apps</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Dark Obsidian Spotlight for Ipynb Viewer 3.0 & Pro */}
          <div className="group/spot mb-8 overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-950 p-6 text-white shadow-xl transition-colors hover:border-zinc-700 sm:p-8">
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <Link
                to="/apps/ipynb-viewer"
                className="block overflow-hidden rounded-2xl border border-zinc-800 bg-black lg:col-span-6"
              >
                <img
                  src="/images/ipynb-v3-banner.webp"
                  alt="Ipynb Viewer 3.0 Android app rendering dark mode code, Plotly 2D/3D charts, and LaTeX math"
                  width="960"
                  height="469"
                  loading="eager"
                  className="block h-auto w-full object-cover transition-transform duration-300 group-hover/spot:scale-[1.02]"
                />
              </Link>

              <div className="lg:col-span-6">
                <div className="mb-4 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-500/30 bg-orange-500/15 px-3 py-0.5 font-mono text-[11px] font-semibold text-orange-300">
                    FLAGSHIP · 40,800+ ACTIVE DEVICES
                  </span>
                  <span className="rounded-full border border-zinc-700 bg-zinc-900 px-3 py-0.5 font-mono text-[11px] text-zinc-300">
                    Native + Core + Lite + Cloud
                  </span>
                </div>

                <h3 className="font-heading text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  <Link to="/apps/ipynb-viewer" className="hover:underline">
                    Ipynb Viewer 3.0 &amp; Pro Studio
                  </Link>
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-zinc-300 sm:text-base">
                  Open <code className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono text-xs text-orange-200">.ipynb</code>,{' '}
                  <code className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono text-xs text-orange-200">.py</code>,{' '}
                  <code className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono text-xs text-orange-200">.md</code>, and{' '}
                  <code className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono text-xs text-orange-200">.csv</code> files directly from device storage, Google Drive folders, or GitHub URLs. Render LaTeX math, offline 2D/3D Plotly charts, GeoJSON maps — then export Dark/Light PDFs, HTML, Python scripts, or stripped notebooks.
                </p>

                <div className="mt-6 flex flex-wrap gap-2.5">
                  <a
                    href={ipynbFreePlay}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-zinc-200"
                  >
                    <span>Google Play (Free)</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                  <Link
                    to="/apps/ipynb-viewer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800"
                  >
                    <span>Free Details</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    to="/apps/ipynb-viewer-pro"
                    className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-xs font-semibold text-zinc-200 transition-colors hover:bg-zinc-800"
                  >
                    <span>Pro Details (0 Trackers)</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <a
                    href={ipynbProPlay}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/35 bg-amber-500/10 px-4 py-2.5 text-xs font-semibold text-amber-200 transition-colors hover:bg-amber-500/20"
                  >
                    <span>Pro on Play</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                  <Link
                    to="/tools/ipynb-viewer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-orange-500/40 bg-orange-500/15 px-4 py-2.5 text-xs font-semibold text-orange-200 transition-colors hover:bg-orange-500/25"
                  >
                    <span>Open Online Viewer</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {featuredGrid.map((app) => (
              <AppCard key={app.id} app={app} compact />
            ))}
          </div>
        </div>
      </section>

      {/* Pillar 2: Free Browser Tools (Organic Growth Engine) */}
      <section className="border-y border-zinc-200 bg-zinc-50/80 py-16 sm:py-20">
        <div className="mx-auto w-full max-w-[1520px] px-5 sm:px-8 lg:px-12">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs font-semibold tracking-widest text-zinc-500 uppercase">
                02 / Free Web Utilities
              </p>
              <h2 className="mt-1.5 font-heading text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl">
                Browser tools — zero uploads, zero cost
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-zinc-600 sm:text-base">
                Every file is processed 100% locally in your browser. Need the same capabilities offline in your pocket? Each tool pairs directly with an Android companion app.
              </p>
            </div>
            <Link
              to="/tools"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-950 transition-opacity hover:opacity-70"
            >
              <span>Launch Tools Hub</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {TOOL_PREVIEWS.map((tool) => (
              <Link
                key={tool.slug}
                to={tool.slug}
                className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-zinc-400 hover:shadow-xl"
              >
                <div>
                  <ToolVisualArt type={tool.type} />
                  <div className="p-5 pb-3">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="font-mono text-[10.5px] font-semibold tracking-wider text-emerald-700 uppercase">
                        ● 100% Client-Side
                      </span>
                      <span className="rounded-full border border-zinc-200 bg-zinc-50 px-2 py-0.5 font-mono text-[10px] text-zinc-500">
                        Free
                      </span>
                    </div>
                    <h3 className="font-heading text-lg font-bold text-zinc-950 group-hover:underline">
                      {tool.name}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-zinc-600">{tool.desc}</p>
                  </div>
                </div>

                <div className="mx-5 mt-2 mb-5 flex items-center justify-between border-t border-zinc-100 pt-3.5">
                  <span className="inline-flex items-center gap-2 font-mono text-[11px] text-zinc-600">
                    <img
                      src={`/images/apps/icons/${tool.appId}.webp`}
                      alt=""
                      width="20"
                      height="20"
                      className="h-5 w-5 rounded-md border border-zinc-200 object-cover"
                    />
                    {tool.appName}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-950 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors group-hover:bg-blue-600">
                    <span>Try Live</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Pillar 3: Privacy & User Trust Promise (Obsidian Band) */}
      <section className="bg-zinc-950 py-16 text-white sm:py-20">
        <div className="mx-auto w-full max-w-[1520px] px-5 sm:px-8 lg:px-12">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs font-semibold tracking-widest text-zinc-400 uppercase">
                03 / Privacy &amp; User Promise
              </p>
              <h2 className="mt-1.5 font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Why 234K+ users trust these apps
              </h2>
            </div>
            <Link
              to="/privacy"
              className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-zinc-800"
            >
              <span>Read Privacy Hub</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            <div className="flex flex-col justify-between rounded-2xl border border-zinc-800 bg-zinc-900/70 p-6">
              <div>
                <ShieldCheck className="mb-4 h-6 w-6 text-emerald-400" />
                <h3 className="font-heading text-lg font-bold text-white">
                  Your files stay on your device
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                  Zero forced logins, zero cloud lock-in. Open notebooks, calculate EMIs, or split PDFs completely offline on Android — and even the free browser tools run 100% locally in memory.
                </p>
              </div>
              <Link
                to="/privacy"
                className="mt-5 inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-emerald-400 transition-colors hover:text-emerald-300"
              >
                <span>Verify privacy policies</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-zinc-800 bg-zinc-900/70 p-6">
              <div>
                <Sparkles className="mb-4 h-6 w-6 text-amber-400" />
                <h3 className="font-heading text-lg font-bold text-white">
                  Free forever or one-time Pro
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                  Core utilities stay free without aggressive paywalls. Prefer a pure ad-free workspace? <strong className="font-semibold text-zinc-200">Ipynb Viewer Pro</strong> strips out every ad SDK and tracker — pay once, keep forever.
                </p>
              </div>
              <Link
                to="/apps/ipynb-viewer-pro"
                className="mt-5 inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-amber-300 transition-colors hover:text-amber-200"
              >
                <span>Explore Pro (0 trackers)</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-zinc-800 bg-zinc-900/70 p-6">
              <div>
                <MessageSquarePlus className="mb-4 h-6 w-6 text-blue-400" />
                <h3 className="font-heading text-lg font-bold text-white">
                  Direct support &amp; rapid updates
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                  Spotted a rendering issue or want a new export format? Every bug report and feature vote goes straight to the maker — major v3.0 features came directly from user requests.
                </p>
              </div>
              <Link
                to="/features"
                className="mt-5 inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-blue-400 transition-colors hover:text-blue-300"
              >
                <span>Vote or report a bug</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Pillar 4: App Guides & Shipped Releases */}
      {(latestBlogs.length > 0 || recentLogs.length > 0 || topFeatures.length > 0) && (
        <section className="border-b border-zinc-200 bg-zinc-50/60 py-16 sm:py-20">
          <div className="mx-auto w-full max-w-[1520px] px-5 sm:px-8 lg:px-12">
            {latestBlogs.length > 0 && (
              <div className="mb-12">
                <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="font-mono text-xs font-semibold tracking-widest text-zinc-500 uppercase">
                      04 / App Guides &amp; Notes
                    </p>
                    <h2 className="mt-1.5 font-heading text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl">
                      Guides &amp; release updates
                    </h2>
                  </div>
                  <Link
                    to="/blog"
                    className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-4 py-2 text-xs font-semibold text-zinc-950 shadow-2xs transition-colors hover:border-zinc-400"
                  >
                    <span>All guides</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                  {/* Lead Featured Guide — Obsidian Surface */}
                  {(() => {
                    const lead = latestBlogs[0];
                    const style = getGuideCategoryMeta(lead.category);
                    const hasMore = latestBlogs.length > 1;
                    return (
                      <Link
                        key={lead.id}
                        to={`/blog/${getBlogSlug(lead)}`}
                        className={`group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-950 p-7 text-white shadow-xl transition-all duration-300 hover:-translate-y-1 hover:border-zinc-700 sm:p-8 ${
                          hasMore ? 'lg:col-span-5' : 'lg:col-span-12'
                        }`}
                      >
                        <div
                          className="pointer-events-none absolute -top-16 -right-16 h-52 w-52 rounded-full bg-blue-500/15 blur-3xl transition-opacity duration-300 group-hover:opacity-90"
                          aria-hidden="true"
                        />
                        <div className="relative">
                          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="rounded-full border border-zinc-700 bg-zinc-900 px-2.5 py-0.5 font-mono text-[10.5px] font-semibold text-zinc-300 uppercase">
                                Featured · 01
                              </span>
                              <span
                                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase ${style.darkBadge}`}
                              >
                                <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
                                {lead.category || 'Guide'}
                              </span>
                            </div>
                            <span className="inline-flex items-center gap-1 font-mono text-[11px] text-zinc-400">
                              <Clock className="h-3.5 w-3.5" /> {lead.reading_time} min
                            </span>
                          </div>

                          <h3 className="font-heading text-2xl leading-snug font-bold tracking-tight text-white transition-colors group-hover:text-blue-300 sm:text-[1.6rem]">
                            {lead.title}
                          </h3>
                          <p className="mt-3 line-clamp-4 text-sm leading-relaxed text-zinc-400">
                            {(lead.content || '').slice(0, 600).replace(/[#*`>]/g, '').slice(0, 240)}
                          </p>
                        </div>

                        <div className="relative mt-8 flex items-center justify-between border-t border-zinc-800 pt-5">
                          <span className="font-mono text-xs text-zinc-500">
                            {formatShortDate(lead.created_at)}
                          </span>
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-zinc-950 transition-colors group-hover:bg-blue-50">
                            <span>Read guide</span>
                            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                          </span>
                        </div>
                      </Link>
                    );
                  })()}

                  {/* Secondary Guides — Crisp Light Stack */}
                  {latestBlogs.length > 1 && (
                    <div className="flex flex-col gap-5 lg:col-span-7">
                      {latestBlogs.slice(1).map((post, idx) => {
                        const style = getGuideCategoryMeta(post.category);
                        return (
                          <Link
                            key={post.id}
                            to={`/blog/${getBlogSlug(post)}`}
                            className="group flex flex-1 flex-col justify-between rounded-3xl border border-zinc-200 bg-white p-6 shadow-xs transition-all duration-300 hover:-translate-y-0.5 hover:border-zinc-400 hover:shadow-md sm:p-7"
                          >
                            <div>
                              <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-2.5">
                                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 font-mono text-[11px] font-bold text-zinc-700">
                                    0{idx + 2}
                                  </span>
                                  <span
                                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase ${style.badge}`}
                                  >
                                    <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
                                    {post.category || 'Guide'}
                                  </span>
                                </div>
                                <span className="inline-flex items-center gap-1 rounded-full border border-zinc-200/80 bg-zinc-50 px-2.5 py-0.5 font-mono text-[11px] text-zinc-500">
                                  <Clock className="h-3 w-3" /> {post.reading_time} min
                                </span>
                              </div>

                              <h3 className="font-heading text-lg leading-snug font-bold tracking-tight text-zinc-950 transition-colors group-hover:text-blue-700 sm:text-xl">
                                {post.title}
                              </h3>
                              <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-zinc-600">
                                {(post.content || '').slice(0, 600).replace(/[#*`>]/g, '').slice(0, 180)}
                              </p>
                            </div>

                            <div className="mt-5 flex items-center justify-between border-t border-zinc-100 pt-3.5 text-xs">
                              <span className="font-mono text-zinc-500">
                                {formatShortDate(post.created_at)}
                              </span>
                              <span className="inline-flex items-center gap-1 font-semibold text-zinc-950">
                                <span>Read guide</span>
                                <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                              </span>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {(recentLogs.length > 0 || topFeatures.length > 0) && (
              <div className={`grid grid-cols-1 gap-6 ${recentLogs.length > 0 && topFeatures.length > 0 ? 'lg:grid-cols-2' : ''}`}>
                {topFeatures.length > 0 && (
                  <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-xs">
                    <div className="mb-5 flex items-center justify-between gap-2">
                      <div>
                        <span className="font-mono text-[10.5px] font-semibold tracking-wider text-blue-600 uppercase">
                          Community Roadmap
                        </span>
                        <h3 className="font-heading text-xl font-bold text-zinc-950">Top feature requests</h3>
                      </div>
                      <Link
                        to="/features"
                        className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-semibold text-zinc-800 transition-colors hover:border-zinc-400"
                      >
                        Vote or suggest →
                      </Link>
                    </div>
                    <div className="flex flex-col gap-3">
                      {topFeatures.map((feat) => {
                        const media = getAppMedia({ id: feat.app_id });
                        return (
                          <Link
                            key={feat.id}
                            to={`/apps/${feat.app_id}?tab=features`}
                            className="flex items-start gap-3.5 rounded-2xl border border-zinc-200 bg-zinc-50/70 p-4 transition-all hover:border-zinc-400 hover:bg-white"
                          >
                            <div className="flex min-w-[44px] flex-col items-center rounded-xl border border-zinc-200 bg-white py-1.5 font-mono text-xs font-bold text-zinc-900">
                              <ThumbsUp className="mb-0.5 h-3.5 w-3.5 text-blue-600" />
                              <span>{feat.votes}</span>
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="mb-1 flex items-center justify-between gap-2">
                                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-zinc-600">
                                  <img
                                    src={media.icon}
                                    alt={`${feat.apps?.name || 'App'} icon`}
                                    width="16"
                                    height="16"
                                    className="h-4 w-4 rounded object-cover"
                                  />
                                  {feat.apps?.name}
                                </span>
                                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-700 uppercase">
                                  {feat.status}
                                </span>
                              </div>
                              <h4 className="font-heading text-sm font-bold text-zinc-950">{feat.title}</h4>
                              <p className="mt-1 line-clamp-2 text-xs text-zinc-600">{feat.description}</p>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}

                {recentLogs.length > 0 && (
                  <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-xs sm:p-7">
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-mono text-[10.5px] font-semibold text-emerald-700 uppercase">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                          Release Feed
                        </span>
                        <h3 className="font-heading text-xl font-bold text-zinc-950">Shipped lately</h3>
                      </div>
                      <Link
                        to="/changelogs"
                        className="rounded-full border border-zinc-200 bg-zinc-50 px-3.5 py-1.5 text-xs font-semibold text-zinc-800 transition-colors hover:border-zinc-400 hover:bg-white"
                      >
                        All release notes →
                      </Link>
                    </div>
                    <div className={`grid grid-cols-1 gap-4 ${topFeatures.length === 0 ? 'md:grid-cols-3' : ''}`}>
                      {recentLogs.map((log) => {
                        const media = getAppMedia({ id: log.app_id });
                        const appTitle = log.apps?.name || log.app_id;
                        return (
                          <Link
                            key={log.id}
                            to={`/apps/${log.app_id}?tab=changelogs`}
                            className="group flex flex-col justify-between rounded-2xl border border-zinc-200 bg-zinc-50/50 p-5 transition-all hover:-translate-y-0.5 hover:border-zinc-400 hover:bg-white hover:shadow-md"
                          >
                            <div>
                              <div className="flex items-center justify-between gap-3">
                                <div className="flex min-w-0 items-center gap-3">
                                  <img
                                    src={media.icon}
                                    alt={`${appTitle} icon`}
                                    width="38"
                                    height="38"
                                    className="h-9.5 w-9.5 shrink-0 rounded-xl border border-zinc-200 bg-white object-cover shadow-2xs"
                                  />
                                  <div className="min-w-0">
                                    <h4 className="truncate font-heading text-sm font-bold text-zinc-950 group-hover:text-blue-700">
                                      {appTitle}
                                    </h4>
                                    <span className="block font-mono text-[11px] text-zinc-500">
                                      {formatShortDate(log.release_date)}
                                    </span>
                                  </div>
                                </div>
                                <span className="shrink-0 rounded-full border border-orange-200 bg-orange-50 px-2.5 py-0.5 font-mono text-[11px] font-bold text-orange-700">
                                  v{log.version}
                                </span>
                              </div>

                              <div className="mt-4 space-y-2 border-t border-zinc-200/70 pt-3.5">
                                {log.added?.[0] && (
                                  <div className="flex items-start gap-2 text-xs leading-relaxed text-zinc-700">
                                    <span className="mt-0.5 shrink-0 rounded border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 font-mono text-[9.5px] font-bold text-emerald-700 uppercase">
                                      New
                                    </span>
                                    <span className="line-clamp-2">{log.added[0]}</span>
                                  </div>
                                )}
                                {log.fixed?.[0] && (
                                  <div className="flex items-start gap-2 text-xs leading-relaxed text-zinc-600">
                                    <span className="mt-0.5 shrink-0 rounded border border-sky-200 bg-sky-50 px-1.5 py-0.5 font-mono text-[9.5px] font-bold text-sky-700 uppercase">
                                      Fix
                                    </span>
                                    <span className="line-clamp-2">{log.fixed[0]}</span>
                                  </div>
                                )}
                              </div>
                            </div>

                            <div className="mt-4 flex items-center justify-end font-mono text-[11px] font-semibold text-zinc-500 transition-colors group-hover:text-zinc-950">
                              <span>View release notes</span>
                              <ChevronRight className="ml-0.5 h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Real Play Store Reviews */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto w-full max-w-[1520px] px-5 sm:px-8 lg:px-12">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs font-semibold tracking-widest text-zinc-500 uppercase">
                05 / Google Play Feedback
              </p>
              <h2 className="mt-1.5 font-heading text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl">
                What Play Store users say
              </h2>
            </div>

            <a
              href={withPlayUtm(PLAY_STORE_DEV_URL, 'home_reviews', 'reviews_badge')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 rounded-full border border-zinc-200 bg-zinc-50 px-4 py-2 text-xs font-semibold text-zinc-900 transition-colors hover:border-zinc-400 hover:bg-white"
            >
              <span className="inline-flex items-center gap-1 text-amber-500">
                <Star className="h-3.5 w-3.5 fill-amber-500" />
                <strong className="font-mono text-zinc-950">5.0</strong>
              </span>
              <span className="h-3.5 w-px bg-zinc-300" aria-hidden="true" />
              <span>Verified 5★ Google Play reviews · 234K+ installs</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-zinc-500" />
            </a>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {[
              {
                quote:
                  'Very useful for viewing jupyter notebook files in mobile, clean UI best design, easy to use.',
                author: 'Rameshkanna Balagopalan',
                initials: 'RB',
                avatarTint: 'border-amber-200 bg-amber-50 text-amber-700',
                app: 'Ipynb Viewer Pro',
                appId: 'ipynb-viewer-pro',
              },
              {
                quote:
                  'One of the best pdf scanning app with cleaner and helps in decluttur the pdf junk and categorises for seeking them easily.',
                author: 'Aravind Kamaraj Rajendran',
                initials: 'AK',
                avatarTint: 'border-orange-200 bg-orange-50 text-orange-700',
                app: 'PDFolio',
                appId: 'pdfolio',
              },
              {
                quote:
                  "It is a very useful app and brings a lot of information from the text of bible. I'm glad to use this because it takes me to the path of holiness and faith.",
                author: 'S.R Mahesh Raj',
                initials: 'SM',
                avatarTint: 'border-emerald-200 bg-emerald-50 text-emerald-700',
                app: 'Bible Quiz (OT & NT)',
                appId: 'bible-ot-quiz',
              },
              {
                quote:
                  "I really appreciate that this app exist, it's way faster to preview the notebooks ipynb files from the phone when not near my PC.",
                author: 'Google Play User',
                initials: 'GP',
                avatarTint: 'border-indigo-200 bg-indigo-50 text-indigo-700',
                app: 'Ipynb Viewer',
                appId: 'ipynb-viewer',
              },
              {
                quote:
                  'Great user experience. I have used to review my code from phone app. Easy to use and get it explored.',
                author: 'Google Play User',
                initials: 'GP',
                avatarTint: 'border-blue-200 bg-blue-50 text-blue-700',
                app: 'Universal Reader',
                appId: 'universal-reader',
              },
              {
                quote:
                  'This is very useful for those who cannot read Tamil but still want to read the Bible verses in Tamil.',
                author: 'Google Play User',
                initials: 'GP',
                avatarTint: 'border-violet-200 bg-violet-50 text-violet-700',
                app: 'Tanglish Bible',
                appId: 'tanglish-bible',
              },
            ].map((item) => {
              const media = getAppMedia({ id: item.appId });
              return (
                <Link
                  key={`${item.appId}-${item.author}`}
                  to={`/apps/${item.appId}`}
                  className="group flex flex-col justify-between rounded-3xl border border-zinc-200 bg-white p-6 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-zinc-400 hover:shadow-lg sm:p-7"
                >
                  <div>
                    <div className="mb-5 flex items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <img
                          src={media.icon}
                          alt={`${item.app} icon`}
                          width="32"
                          height="32"
                          className="h-8 w-8 shrink-0 rounded-xl border border-zinc-200 bg-zinc-50 object-cover shadow-2xs"
                        />
                        <div className="min-w-0">
                          <div className="truncate font-heading text-xs font-bold text-zinc-950">
                            {item.app}
                          </div>
                          <div className="font-mono text-[10px] text-zinc-500 uppercase">
                            Google Play Review
                          </div>
                        </div>
                      </div>

                      <div
                        className="inline-flex shrink-0 items-center gap-0.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-amber-500"
                        aria-label="5 out of 5 stars"
                      >
                        {Array.from({ length: 5 }).map((_, idx) => (
                          <Star key={idx} className="h-3 w-3 fill-amber-500" />
                        ))}
                      </div>
                    </div>

                    <div className="relative">
                      <Quote className="mb-2 h-5 w-5 text-zinc-300" aria-hidden="true" />
                      <p className="text-[15px] leading-relaxed font-medium text-zinc-800">
                        {item.quote}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-zinc-100 pt-4">
                    <div className="flex items-center gap-3">
                      <span
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-full border font-mono text-[11px] font-bold ${item.avatarTint}`}
                      >
                        {item.initials}
                      </span>
                      <div>
                        <strong className="block text-xs font-bold text-zinc-950">{item.author}</strong>
                        <span className="font-mono text-[10.5px] text-zinc-500">Verified user</span>
                      </div>
                    </div>

                    <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-zinc-500 transition-colors group-hover:text-zinc-950">
                      <span>View app</span>
                      <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Closing Support & Feedback Obsidian Band */}
          <div className="relative mt-10 overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-950 p-7 text-white shadow-xl sm:p-9">
            <div
              className="pointer-events-none absolute -top-20 -right-16 h-56 w-56 rounded-full bg-blue-500/15 blur-3xl"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -bottom-20 left-1/3 h-48 w-48 rounded-full bg-emerald-500/10 blur-3xl"
              aria-hidden="true"
            />

            <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-zinc-700 bg-zinc-900 px-3 py-1 font-mono text-[10.5px] font-semibold tracking-wide text-zinc-300 uppercase">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  <span>Direct Developer Support · 24–48h Reply</span>
                </div>
                <h3 className="font-heading text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  Have feedback, a bug report, or a feature idea?
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400 sm:text-base">
                  Reach me directly for app support, feature votes, bug reports, or privacy requests — no bots or automated tickets.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  to="/bugs"
                  className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-xs font-semibold text-zinc-200 transition-colors hover:border-zinc-500 hover:text-white"
                >
                  <Bug className="h-3.5 w-3.5 text-rose-400" />
                  <span>Report a bug</span>
                </Link>
                <Link
                  to="/features"
                  className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-xs font-semibold text-zinc-200 transition-colors hover:border-zinc-500 hover:text-white"
                >
                  <Sparkles className="h-3.5 w-3.5 text-blue-400" />
                  <span>Vote features</span>
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-zinc-200"
                >
                  <span>Get in touch</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
