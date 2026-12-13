import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { withPlayUtm } from '../config/site';
import { usePageMeta } from '../hooks/usePageMeta';
import ToolVisualArt from '../components/ToolVisualArt';
import { TOOLS_CATALOG, TOOL_CATEGORIES } from '../data/toolsCatalog';

export default function Tools() {
  const [selectedCat, setSelectedCat] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');

  usePageMeta({
    title: 'Free Offline Browser Tools — Jupyter, EMI, PDF, Quizzes & Puzzles | Solomon J',
    description:
      'Free 100% client-side browser utilities & interactive previews for all 11 Solomon J Android apps: Jupyter viewer, EMI calculator, PDF tools, OneGrid matrix, Tamil GK, Bible OT quiz, Tanglish verse cards, and puzzle demos.',
    path: '/tools',
  });

  const q = searchTerm.trim().toLowerCase();
  const filteredTools = TOOLS_CATALOG.filter((tool) => {
    const matchesCat = selectedCat === 'All' || tool.category === selectedCat;
    const matchesQuery =
      !q ||
      tool.name.toLowerCase().includes(q) ||
      tool.summary.toLowerCase().includes(q) ||
      tool.appName.toLowerCase().includes(q) ||
      tool.features.some((f) => f.toLowerCase().includes(q));
    return matchesCat && matchesQuery;
  });

  return (
    <div className="bg-white">
      {/* Compact Light Studio Header */}
      <section className="border-b border-zinc-200 bg-zinc-50/70 py-9 sm:py-11">
        <div className="mx-auto w-full max-w-[1520px] px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 font-mono text-[11px] font-semibold text-emerald-800">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                <span>100% CLIENT-SIDE · {TOOLS_CATALOG.length} INTERACTIVE BROWSER TOOLS</span>
              </div>
              <h1 className="font-heading text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl lg:text-[42px]">
                Free Browser Utilities &amp; App Demos
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-zinc-600 sm:text-base">
                Lightweight, zero-upload web tools and playable previews paired with every app in the Android studio.
              </p>
            </div>

            {/* Category Quick Dock */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Filter tools or apps..."
                  className="w-full rounded-full border border-zinc-200 bg-white py-2 pr-4 pl-9 text-xs text-zinc-950 outline-none transition-colors focus:border-zinc-950 sm:w-56"
                />
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-1.5">
            {TOOL_CATEGORIES.map((cat) => {
              const count =
                cat === 'All'
                  ? TOOLS_CATALOG.length
                  : TOOLS_CATALOG.filter((t) => t.category === cat).length;
              const active = selectedCat === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCat(cat)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-zinc-950 bg-zinc-950 text-white'
                      : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400 hover:text-zinc-950'
                  }`}
                >
                  <span>{cat}</span>
                  <span className={`font-mono text-[10px] ${active ? 'text-zinc-300' : 'text-zinc-400'}`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Compact 3-Column Bento Grid */}
      <section className="py-10 sm:py-12">
        <div className="mx-auto w-full max-w-[1520px] px-5 sm:px-8 lg:px-12">
          {filteredTools.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-zinc-300 bg-zinc-50/70 p-12 text-center">
              <p className="text-sm text-zinc-600">No browser tools match that filter.</p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCat('All');
                  setSearchTerm('');
                }}
                className="mt-3 rounded-full bg-zinc-950 px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-800"
              >
                Show All {TOOLS_CATALOG.length} Tools
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {filteredTools.map((tool) => (
                <article
                  key={tool.slug}
                  className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-400 hover:shadow-lg"
                >
                  <div>
                    <ToolVisualArt type={tool.type} compact />
                    <div className="p-5 pb-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] font-semibold tracking-wider text-zinc-500 uppercase">
                          {tool.category}
                        </span>
                        <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-700">
                          0 UPLOAD
                        </span>
                      </div>

                      <h2 className="mt-2 font-heading text-lg font-bold tracking-tight text-zinc-950">
                        <Link to={tool.slug} className="hover:underline">
                          {tool.shortTitle || tool.name}
                        </Link>
                      </h2>
                      <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-zinc-600">
                        {tool.summary}
                      </p>

                      <div className="mt-3.5 flex flex-wrap gap-1.5">
                        {tool.features.map((f) => (
                          <span
                            key={f}
                            className="rounded-md border border-zinc-200/80 bg-zinc-50 px-2 py-0.5 font-mono text-[10.5px] text-zinc-600"
                          >
                            {f}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="mx-5 mt-2 mb-4 flex items-center justify-between gap-3 border-t border-zinc-100 pt-3.5">
                    <div className="flex min-w-0 items-center gap-2">
                      <div className="flex -space-x-1.5">
                        <img
                          src={`/images/apps/icons/${tool.appId}.webp`}
                          alt={`${tool.appName} icon`}
                          width="26"
                          height="26"
                          className="h-6.5 w-6.5 rounded-lg border border-zinc-200 bg-white object-cover"
                        />
                        {tool.secondaryAppId && (
                          <img
                            src={`/images/apps/icons/${tool.secondaryAppId}.webp`}
                            alt=""
                            width="26"
                            height="26"
                            className="h-6.5 w-6.5 rounded-lg border border-zinc-200 bg-white object-cover"
                          />
                        )}
                      </div>
                      <a
                        href={withPlayUtm(tool.playUrl, `tools_hub_${tool.appId}`, 'tools_index')}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-w-0 items-center gap-1 truncate text-xs font-semibold text-zinc-700 hover:text-zinc-950 hover:underline"
                      >
                        <span className="truncate">{tool.appName}</span>
                        <ArrowUpRight className="h-3 w-3 shrink-0" />
                      </a>
                    </div>

                    <Link
                      to={tool.slug}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-zinc-950 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-600"
                    >
                      <span>Launch</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
