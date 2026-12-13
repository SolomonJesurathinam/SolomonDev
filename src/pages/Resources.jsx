import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Download,
  FileText,
  Code,
  GitFork,
  ArrowUpRight,
  ArrowRight,
  BookOpen,
  Search,
  Terminal,
  Copy,
  Check,
  X,
  Sparkles,
  ExternalLink,
  CheckCircle2,
} from 'lucide-react';
import { getResources } from '../data/db';
import { STUDIO_RESOURCES, resolveResourceDisplay } from '../data/studioResources';
import { usePageMeta } from '../hooks/usePageMeta';

const TYPE_STYLE = {
  'Studio Kit': {
    box: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    icon: Terminal,
    pill: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  },
  Repository: {
    box: 'border-pink-200 bg-pink-50 text-pink-600',
    icon: Code,
    pill: 'border-pink-200 bg-pink-50 text-pink-700',
  },
  Template: {
    box: 'border-indigo-200 bg-indigo-50 text-indigo-600',
    icon: GitFork,
    pill: 'border-indigo-200 bg-indigo-50 text-indigo-700',
  },
  PDF: {
    box: 'border-rose-200 bg-rose-50 text-rose-600',
    icon: BookOpen,
    pill: 'border-rose-200 bg-rose-50 text-rose-700',
  },
  'Cheat Sheet': {
    box: 'border-sky-200 bg-sky-50 text-sky-600',
    icon: FileText,
    pill: 'border-sky-200 bg-sky-50 text-sky-700',
  },
};

const CATEGORY_BADGE = {
  'play store': 'border-amber-200 bg-amber-50 text-amber-800',
  'dev tools': 'border-emerald-200 bg-emerald-50 text-emerald-700',
  android: 'border-blue-200 bg-blue-50 text-blue-700',
  automation: 'border-teal-200 bg-teal-50 text-teal-700',
  ai: 'border-violet-200 bg-violet-50 text-violet-700',
};

export default function Resources() {
  const [resources, setResources] = useState(STUDIO_RESOURCES);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeType, setActiveType] = useState('All');
  const [activeCategory, setActiveCategory] = useState('All Topics');
  const [activeSnippet, setActiveSnippet] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  usePageMeta({
    title: 'Developer Resources, Starter Kits & Checklists | Solomon J',
    description:
      'Copy-ready Android R8 shrink configs, Play Store launch checklists, signed AAB CI workflows, curated repos, and official SDK references.',
    path: '/resources',
  });

  useEffect(() => {
    let active = true;
    async function loadResources() {
      const data = await getResources(true);
      if (active && Array.isArray(data) && data.length > 0) {
        setResources(data);
      }
    }
    loadResources();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!activeSnippet) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setActiveSnippet(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeSnippet]);

  const typeTabs = useMemo(() => {
    const order = ['Studio Kit', 'Template', 'Repository', 'Cheat Sheet', 'PDF'];
    const tabs = [{ id: 'All', label: `All (${resources.length})` }];
    for (const t of order) {
      const count = resources.filter((r) => r.type === t).length;
      if (count > 0) tabs.push({ id: t, label: `${t} (${count})` });
    }
    return tabs;
  }, [resources]);

  const categories = useMemo(() => {
    const set = new Set(['All Topics']);
    for (const r of resources) {
      if (r.category) set.add(r.category);
    }
    return Array.from(set);
  }, [resources]);

  const filteredResources = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return resources.filter((res) => {
      const matchesType = activeType === 'All' || res.type === activeType;
      const matchesCategory = activeCategory === 'All Topics' || res.category === activeCategory;
      const matchesSearch =
        !q ||
        res.title.toLowerCase().includes(q) ||
        (res.description || '').toLowerCase().includes(q) ||
        (res.category || '').toLowerCase().includes(q) ||
        (res.url || '').toLowerCase().includes(q);
      return matchesType && matchesCategory && matchesSearch;
    });
  }, [resources, activeType, activeCategory, searchQuery]);

  const showSpotlight =
    activeType === 'All' &&
    activeCategory === 'All Topics' &&
    !searchQuery.trim() &&
    filteredResources[0]?.isStudioKit;

  const featuredResource = showSpotlight ? filteredResources[0] : null;
  const gridResources = showSpotlight ? filteredResources.slice(1) : filteredResources;

  const copySnippet = async (res) => {
    if (!res?.snippet) return;
    try {
      await navigator.clipboard.writeText(res.snippet);
      setCopiedId(res.id);
      setTimeout(() => {
        setCopiedId((prev) => (prev === res.id ? null : prev));
      }, 2000);
    } catch {}
  };

  const downloadSnippetFile = (res) => {
    if (!res?.snippet) return;
    const blob = new Blob([res.snippet], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = res.filename || `${res.id}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white py-12 sm:py-16">
      <div className="mx-auto w-full max-w-[1520px] px-5 sm:px-8 lg:px-12">
        {/* Editorial Page Header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold tracking-widest text-zinc-500 uppercase">
              Studio Library &middot; Checklists, Configs &amp; Docs
            </p>
            <h1 className="mt-2 font-heading text-4xl font-bold tracking-tight text-zinc-950 sm:text-5xl">
              Developer Resources &amp; Starter Kits
            </h1>
            <p className="mt-3 text-base text-zinc-600">
              Copy-ready Play Store release audits, Android R8 shrink rules, signed{' '}
              <code className="rounded-md bg-zinc-100 px-1.5 py-0.5 font-mono text-sm text-zinc-800">
                .aab
              </code>{' '}
              CI pipelines, and verified official SDK guides.
            </p>
          </div>

          <Link
            to="/tools"
            className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-4 py-2 text-xs font-semibold text-zinc-900 transition-colors hover:border-zinc-950 hover:bg-zinc-950 hover:text-white"
          >
            <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
            <span>Open 9 Free Web Tools</span>
          </Link>
        </div>

        {/* Search + Dynamic Type & Topic Toolbar */}
        <div className="mt-8 space-y-3 rounded-2xl border border-zinc-200 bg-zinc-50/70 p-4 sm:p-5">
          <div className="flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Play Store checklist, Gradle R8, Compose, Appium, TFLite..."
                className="w-full rounded-xl border border-zinc-200 bg-white py-2.5 pr-4 pl-10 text-sm text-zinc-950 transition-colors outline-none focus:border-zinc-950"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {typeTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveType(tab.id)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                    activeType === tab.id
                      ? 'bg-zinc-950 text-white'
                      : 'border border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-zinc-200/70 pt-3">
            <span className="mr-1 font-mono text-[10.5px] font-semibold tracking-wider text-zinc-400 uppercase">
              Topic:
            </span>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`rounded-full px-3 py-1 font-mono text-[11px] font-semibold transition-colors ${
                  activeCategory === cat
                    ? 'bg-zinc-900 text-emerald-300'
                    : 'border border-zinc-200 bg-white text-zinc-600 hover:border-zinc-400 hover:text-zinc-950'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Spotlight Featured Dark Obsidian Studio Kit */}
        {featuredResource && (
          <section className="relative mt-8 overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-950 p-7 text-white shadow-xl sm:p-9">
            <div
              className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-emerald-500/15 blur-3xl"
              aria-hidden="true"
            />
            <div className="relative grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <div className="mb-3.5 flex flex-wrap items-center gap-2.5">
                  <span className="rounded-full border border-zinc-700 bg-zinc-900 px-3 py-1 font-mono text-[10.5px] font-semibold text-zinc-300 uppercase">
                    Featured &middot; 01
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 font-mono text-[10.5px] font-semibold text-emerald-300 uppercase">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    {featuredResource.category}
                  </span>
                </div>

                <h2 className="font-heading text-2xl leading-tight font-bold tracking-tight text-white sm:text-3xl">
                  {featuredResource.title}
                </h2>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-300 sm:text-base">
                  {featuredResource.description}
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveSnippet(featuredResource)}
                    className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-emerald-50"
                  >
                    <Terminal className="h-3.5 w-3.5" />
                    <span>Inspect &amp; Copy Checklist</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => downloadSnippetFile(featuredResource)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-xs font-semibold text-zinc-200 transition-colors hover:border-zinc-500 hover:text-white"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download .md</span>
                  </button>

                  {featuredResource.internalRoute && (
                    <Link
                      to={featuredResource.internalRoute}
                      className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-emerald-300 hover:underline"
                    >
                      <span>{featuredResource.internalLabel}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  )}
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/90 shadow-lg">
                  <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-2.5">
                    <span className="font-mono text-[10.5px] font-semibold text-zinc-400">
                      {featuredResource.filename}
                    </span>
                    <button
                      type="button"
                      onClick={() => copySnippet(featuredResource)}
                      className="inline-flex items-center gap-1 rounded-md bg-zinc-800 px-2 py-0.5 font-mono text-[10.5px] font-semibold text-zinc-200 hover:bg-zinc-700"
                    >
                      {copiedId === featuredResource.id ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-400" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                  <div className="space-y-2.5 p-4 font-mono text-xs leading-relaxed text-zinc-200">
                    {(featuredResource.previewLines || []).map((line, i) => (
                      <div key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                        <span>{line.replace(/^\[x\]\s*/i, '')}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Resources Grid */}
        <div className="mt-8">
          {gridResources.length === 0 ? (
            <div className="rounded-3xl border border-zinc-200 bg-zinc-50/70 p-12 text-center">
              <FileText className="mx-auto mb-3 h-9 w-9 text-zinc-400" />
              <h2 className="font-heading text-lg font-bold text-zinc-950">No Resources Found</h2>
              <p className="mt-1 text-sm text-zinc-600">
                Try clearing your search or choosing another filter above.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {gridResources.map((res) => {
                const style = TYPE_STYLE[res.type] || TYPE_STYLE['Cheat Sheet'];
                const TypeIcon = style.icon;
                const display = resolveResourceDisplay(res);
                const catStyle =
                  CATEGORY_BADGE[res.category?.toLowerCase()] ||
                  'border-zinc-200 bg-zinc-50 text-zinc-600';

                return (
                  <article
                    key={res.id}
                    className="group flex flex-col justify-between rounded-3xl border border-zinc-200 bg-white p-6 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-zinc-400 hover:shadow-lg"
                  >
                    <div>
                      <div className="mb-4 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <div
                            className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border ${style.box}`}
                          >
                            <TypeIcon className="h-5 w-5" />
                          </div>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${style.pill}`}
                          >
                            {res.type}
                          </span>
                        </div>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase ${catStyle}`}
                        >
                          {res.category}
                        </span>
                      </div>

                      <h2 className="font-heading text-lg leading-snug font-bold tracking-tight text-zinc-950">
                        {res.title}
                      </h2>
                      <p className="mt-2.5 line-clamp-4 text-sm leading-relaxed text-zinc-600">
                        {res.description}
                      </p>

                      {res.secondaryRoutes?.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {res.secondaryRoutes.map((link) => (
                            <Link
                              key={link.to}
                              to={link.to}
                              className="rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 font-mono text-[10.5px] font-semibold text-zinc-700 transition-colors hover:border-zinc-950 hover:bg-zinc-950 hover:text-white"
                            >
                              {link.label} &rarr;
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="mt-6 border-t border-zinc-100 pt-4">
                      <div className="mb-3 flex items-center justify-between font-mono text-[11px] text-zinc-500">
                        <span className="inline-flex items-center gap-1.5">
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              res.isStudioKit ? 'bg-emerald-500' : 'bg-zinc-400'
                            }`}
                          />
                          {display.domain}
                        </span>
                        {res.filename && (
                          <span className="truncate text-zinc-400">{res.filename}</span>
                        )}
                      </div>

                      {display.kind === 'snippet' ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setActiveSnippet(res)}
                            className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-zinc-950 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800"
                          >
                            <Terminal className="h-3.5 w-3.5" />
                            <span>{display.ctaLabel}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => copySnippet(res)}
                            aria-label={`Copy ${res.title}`}
                            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-zinc-200 bg-zinc-50 text-zinc-700 transition-colors hover:border-zinc-950 hover:bg-white"
                          >
                            {copiedId === res.id ? (
                              <Check className="h-3.5 w-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      ) : display.kind === 'internal' ? (
                        <Link
                          to={res.internalRoute}
                          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-zinc-950 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800"
                        >
                          <span>{display.ctaLabel}</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      ) : (
                        <a
                          href={res.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-zinc-200 bg-zinc-950 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800"
                        >
                          {display.kind === 'download' ? (
                            <>
                              <Download className="h-3.5 w-3.5" />
                              <span>{display.ctaLabel}</span>
                            </>
                          ) : (
                            <>
                              <span>{display.ctaLabel}</span>
                              {display.kind === 'github' ? (
                                <ArrowUpRight className="h-3.5 w-3.5" />
                              ) : (
                                <ExternalLink className="h-3.5 w-3.5" />
                              )}
                            </>
                          )}
                        </a>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Studio Snippet & Checklist Inspector Modal */}
      {activeSnippet && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/75 p-4 backdrop-blur-xs sm:p-6"
          onClick={() => setActiveSnippet(null)}
        >
          <div
            className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-950 text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-zinc-800 px-6 py-5">
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-300 uppercase">
                    {activeSnippet.type}
                  </span>
                  {activeSnippet.filename && (
                    <span className="font-mono text-xs text-zinc-400">
                      {activeSnippet.filename}
                    </span>
                  )}
                </div>
                <h3 className="mt-1.5 font-heading text-xl font-bold text-white">
                  {activeSnippet.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveSnippet(null)}
                aria-label="Close snippet modal"
                className="rounded-full p-2 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              <p className="mb-4 text-sm leading-relaxed text-zinc-300">
                {activeSnippet.description}
              </p>
              <pre className="overflow-x-auto rounded-2xl border border-zinc-800 bg-black p-5 font-mono text-xs leading-relaxed text-emerald-300 sm:text-[13px]">
                {activeSnippet.snippet}
              </pre>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-800 bg-zinc-900/60 px-6 py-4">
              {activeSnippet.internalRoute ? (
                <Link
                  to={activeSnippet.internalRoute}
                  onClick={() => setActiveSnippet(null)}
                  className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-emerald-300 hover:underline"
                >
                  <span>{activeSnippet.internalLabel || 'Open Related Tool'}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              ) : (
                <span className="font-mono text-[11px] text-zinc-400">
                  Zero dependencies &middot; Copy directly into your project
                </span>
              )}

              <div className="flex items-center gap-2.5">
                {activeSnippet.filename && (
                  <button
                    type="button"
                    onClick={() => downloadSnippetFile(activeSnippet)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-900 px-4 py-2 text-xs font-semibold text-zinc-200 hover:border-zinc-500 hover:text-white"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download File</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => copySnippet(activeSnippet)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2 text-xs font-semibold text-zinc-950 hover:bg-emerald-50"
                >
                  {copiedId === activeSnippet.id ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy Snippet</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
