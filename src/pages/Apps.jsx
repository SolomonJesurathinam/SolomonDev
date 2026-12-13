import React, { useState, useEffect } from 'react';
import { Search, Link as LinkIcon, Star, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import AppCard from '../components/AppCard';
import { getApps } from '../data/db';
import { apps } from '../data/apps';
import { getAppMedia } from '../data/appMedia';
import { PLAY_STORE_DEV_URL, withPlayUtm } from '../config/site';
import { usePageMeta } from '../hooks/usePageMeta';

const CATEGORIES = ['All', 'Productivity', 'Finance', 'Education', 'Games'];

export default function Apps() {
  const [appsList, setAppsList] = useState(apps);
  const [activeTab, setActiveTab] = useState('All');
  const [search, setSearch] = useState('');

  usePageMeta({
    title: 'All 11 Android Apps on Google Play | Solomon J',
    description:
      'Browse the complete Google Play Store portfolio of Solomon J: Ipynb Viewer, Pro, Universal Reader, EMI Buddy, PDFolio, Tamil Quiz, Bible Quiz, OneGrid, Tanglish Bible, Zip, and Wend.',
    path: '/apps',
  });

  useEffect(() => {
    async function fetchApps() {
      const data = await getApps().catch(() => apps);
      if (data && data.length > 0) setAppsList(data);
    }
    fetchApps();
  }, []);

  const filtered = appsList.filter((app) => {
    const media = getAppMedia(app);
    const cat = media.displayCategory || app.category || 'Productivity';
    const matchesCat = activeTab === 'All' || cat === activeTab;
    const q = search.trim().toLowerCase();
    const matchesQuery =
      !q ||
      app.name.toLowerCase().includes(q) ||
      (app.shortDesc || app.short_desc || '').toLowerCase().includes(q) ||
      (app.packageId || app.package_id || '').toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  return (
    <div className="bg-white">
      {/* Light Atmospheric Studio Header & Single-Row App Icon Dock */}
      <section className="relative overflow-hidden border-b border-zinc-200 bg-zinc-50/80 py-12 sm:py-14">
        <div
          className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-blue-500/10 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -top-20 right-12 h-72 w-72 rounded-full bg-orange-400/10 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative mx-auto w-full max-w-[1520px] px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-3 py-1 shadow-2xs">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                <span className="font-mono text-[11px] font-semibold tracking-wider text-zinc-700 uppercase">
                  Google Play Portfolio · 11 Live Applications
                </span>
              </div>
              <h1 className="mt-3 font-heading text-4xl font-bold tracking-tight text-zinc-950 sm:text-5xl">
                Android App Studio
              </h1>
              <p className="mt-3 text-base text-zinc-600">
                Offline-first productivity utilities, personal finance trackers, study companions, and puzzle games — built with zero mandatory accounts.
              </p>
            </div>

            <a
              href={withPlayUtm(PLAY_STORE_DEV_URL, 'apps_header', 'portfolio_badge')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-fit items-center gap-2.5 rounded-full border border-zinc-200 bg-white px-4 py-2 text-xs font-semibold text-zinc-800 shadow-2xs transition-colors hover:border-zinc-400 hover:text-zinc-950"
            >
              <span className="inline-flex items-center gap-1 text-amber-500">
                <Star className="h-3.5 w-3.5 fill-amber-500" />
                <strong className="font-mono text-zinc-950">5.0</strong>
              </span>
              <span className="h-3.5 w-px bg-zinc-200" aria-hidden="true" />
              <span>233K+ downloads · 44K+ active devices · Google Play</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-zinc-400" />
            </a>
          </div>

          {/* Interactive White App Switcher Dock */}
          <div className="mt-8 flex flex-wrap items-center gap-2">
            {appsList.map((app) => {
              const media = getAppMedia(app);
              return (
                <Link
                  key={app.id}
                  to={`/apps/${app.id}`}
                  title={app.name}
                  className="group inline-flex items-center gap-2 rounded-2xl border border-zinc-200 bg-white px-2.5 py-1.5 pr-3 shadow-2xs transition-all hover:-translate-y-0.5 hover:border-zinc-400 hover:shadow-sm"
                >
                  <img
                    src={media.icon}
                    alt={`${app.name} icon`}
                    width="28"
                    height="28"
                    className="h-7 w-7 shrink-0 rounded-lg border border-zinc-100 object-cover"
                  />
                  <span className="font-heading text-xs font-semibold whitespace-nowrap text-zinc-800 group-hover:text-zinc-950">
                    {app.name.replace(/ \(.*\)$/, '')}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Filters & Catalog */}
      <section className="py-12 sm:py-16">
        <div className="mx-auto w-full max-w-[1520px] px-5 sm:px-8 lg:px-12">
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-1.5 rounded-2xl border border-zinc-200 bg-zinc-50 p-1.5">
              {CATEGORIES.map((cat) => {
                const count =
                  cat === 'All'
                    ? appsList.length
                    : appsList.filter((a) => getAppMedia(a).displayCategory === cat).length;
                const active = activeTab === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveTab(cat)}
                    className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${
                      active
                        ? 'bg-zinc-950 text-white shadow-xs'
                        : 'text-zinc-600 hover:bg-white hover:text-zinc-950'
                    }`}
                  >
                    {cat} <span className="ml-1 font-mono opacity-70">{count}</span>
                  </button>
                );
              })}
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter by app name or package..."
                className="w-full rounded-xl border border-zinc-300 bg-white py-2.5 pr-3.5 pl-10 text-sm text-zinc-950 outline-none focus:border-zinc-950"
              />
            </div>
          </div>

          <h2 className="sr-only">Published Android Applications</h2>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((app) => (
              <AppCard key={app.id} app={app} />
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="rounded-2xl border border-dashed border-zinc-300 py-14 text-center">
              <p className="text-sm text-zinc-600">No applications matched your filter.</p>
            </div>
          )}

          {/* Cross-link to Browser Tools */}
          <div className="mt-14 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-zinc-200 bg-zinc-50 p-6">
            <div>
              <p className="font-mono text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
                Desktop &amp; Web Companions
              </p>
              <h2 className="mt-1 font-heading text-xl font-bold text-zinc-950">
                Try the free offline browser tools too
              </h2>
              <p className="text-sm text-zinc-600">
                Inspect notebooks, calculate EMIs, merge PDFs, or view JSON/CSV straight in Chrome.
              </p>
            </div>
            <Link
              to="/tools"
              className="inline-flex items-center gap-1.5 rounded-full bg-zinc-950 px-5 py-2.5 text-xs font-semibold text-white hover:bg-zinc-800"
            >
              <LinkIcon className="h-3.5 w-3.5" />
              <span>Open Free Tools</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
