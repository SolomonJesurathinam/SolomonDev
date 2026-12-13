import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { withPlayUtm } from '../config/site';
import { TOOLS_CATALOG } from '../data/toolsCatalog';

const COMPACT_SWITCHER_LABELS = {
  '/tools/ipynb-viewer': '.ipynb Viewer',
  '/tools/pdf-tools': 'PDF Studio',
  '/tools/code-inspector': 'JSON & CSV',
  '/tools/daily-focus-grid': 'Focus Grid',
  '/tools/emi-calculator': 'EMI Calc',
  '/tools/tamil-gk-quiz': 'Tamil Quiz',
  '/tools/bible-ot-quiz': 'Bible Quiz',
  '/tools/tanglish-bible': 'Tanglish Bible',
  '/tools/puzzle-arcade': 'Zip & Wend',
};

export default function ToolShell({
  slug,
  title,
  subtitle,
  badge = '100% CLIENT-SIDE · ZERO UPLOAD',
  appId,
  appName,
  appTagline,
  appPlayUrl,
  secondaryAppId,
  secondaryAppName,
  faqs = [],
  children,
}) {
  const [openFaq, setOpenFaq] = useState(0);
  const navRef = useRef(null);
  const activePillRef = useRef(null);
  const playHref = withPlayUtm(appPlayUrl, `tool_${appId}`, 'web_tool_cta');
  const currentTool = TOOLS_CATALOG.find((t) => t.slug === slug);
  const siblingTools = TOOLS_CATALOG.filter((t) => t.slug !== slug).slice(0, 4);

  useEffect(() => {
    const nav = navRef.current;
    const pill = activePillRef.current;
    if (!nav || !pill) return;
    // Keep the active switcher pill centered inside the horizontal tray on narrow viewports
    nav.scrollLeft = Math.max(0, pill.offsetLeft - nav.clientWidth / 2 + pill.offsetWidth / 2);
  }, [slug]);

  return (
    <div className="bg-white">
      {/* Compact Light Studio Header */}
      <section className="border-b border-zinc-200 bg-gradient-to-b from-zinc-50 via-zinc-50/40 to-white py-5 sm:py-7">
        <div className="mx-auto w-full max-w-[1520px] px-5 sm:px-8 lg:px-12">
          {/* Studio Switcher Ribbon */}
          <div className="mb-5 flex flex-col gap-2.5 border-b border-zinc-200/80 pb-3.5 lg:flex-row lg:items-center lg:justify-between">
            <Link
              to="/tools"
              className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-1 font-mono text-[11px] font-semibold text-zinc-700 shadow-2xs transition-colors hover:border-zinc-950 hover:text-zinc-950"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>All {TOOLS_CATALOG.length} Tools</span>
            </Link>

            <nav
              ref={navRef}
              aria-label="Quick browser tool switcher"
              className="flex items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {TOOLS_CATALOG.map((tool) => {
                const isActive = tool.slug === slug;
                const label = COMPACT_SWITCHER_LABELS[tool.slug] || tool.shortTitle || tool.name;
                return (
                  <Link
                    key={tool.slug}
                    ref={isActive ? activePillRef : null}
                    to={tool.slug}
                    title={tool.name}
                    className={`shrink-0 whitespace-nowrap rounded-full border px-3 py-1 text-[11.5px] font-semibold transition-colors ${
                      isActive
                        ? 'border-zinc-950 bg-zinc-950 text-white shadow-2xs'
                        : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-400 hover:text-zinc-950'
                    }`}
                  >
                    {label}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Balanced 12-Col Title + Unclipped Companion Dock */}
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-mono text-[10.5px] font-semibold text-emerald-800">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                  <span>{badge}</span>
                </span>
                {currentTool?.category && (
                  <span className="rounded-full border border-zinc-200 bg-white px-2.5 py-0.5 font-mono text-[10.5px] font-semibold text-zinc-600 uppercase">
                    {currentTool.category}
                  </span>
                )}
              </div>

              <h1 className="mt-2.5 font-heading text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl lg:text-[34px]">
                {title}
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-600 sm:text-[15px]">
                {subtitle}
              </p>
            </div>

            {appName && (
              <div className="lg:col-span-5">
                <div className="flex flex-col justify-between gap-3.5 rounded-2xl border border-zinc-200 bg-white p-4 shadow-xs">
                  <div className="flex items-start gap-3.5">
                    <img
                      src={`/images/apps/icons/${appId}.webp`}
                      alt={`${appName} Android app icon`}
                      width="48"
                      height="48"
                      className="h-12 w-12 shrink-0 rounded-xl border border-zinc-200 object-cover shadow-2xs"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="font-mono text-[10px] font-semibold tracking-wider text-emerald-700 uppercase">
                        Offline Android Companion
                      </div>
                      <div className="font-heading text-base font-bold leading-snug text-zinc-950">
                        {appName}
                      </div>
                      <p className="mt-0.5 text-xs leading-relaxed text-zinc-600">{appTagline}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-3">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] text-zinc-500">
                      <Smartphone className="h-3.5 w-3.5 text-zinc-400" />
                      <span>Available offline on Android</span>
                    </span>
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/apps/${appId}`}
                        className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-semibold text-zinc-800 transition-colors hover:border-zinc-400 hover:bg-white"
                      >
                        <span>App Details</span>
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                      <a
                        href={playHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-full bg-zinc-950 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800"
                      >
                        <span>Play Store</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Main Interactive Workspace */}
      <section className="py-7 sm:py-10">
        <div className="mx-auto w-full max-w-[1520px] px-5 sm:px-8 lg:px-12">{children}</div>
      </section>

      {/* Cross-Promote App + Privacy + FAQs */}
      <section className="border-t border-zinc-200 bg-zinc-50/70 py-14">
        <div className="mx-auto w-full max-w-[1520px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* FAQ Column */}
            <div className="lg:col-span-7">
              <h2 className="font-heading text-2xl font-bold text-zinc-950">
                Frequently Asked Questions
              </h2>
              <div className="mt-5 flex flex-col gap-3">
                {faqs.map((faq, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div
                      key={faq.q}
                      className="rounded-2xl border border-zinc-200 bg-white px-5 py-4"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                        className="flex w-full items-center justify-between gap-3 text-left font-heading text-sm font-bold text-zinc-950"
                      >
                        <span>{faq.q}</span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-zinc-500 transition-transform ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <p className="mt-2.5 text-sm leading-relaxed text-zinc-600">{faq.a}</p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Companion App & Sibling Tools Column */}
            <div className="flex flex-col gap-5 lg:col-span-5">
              {appName && (
                <div className="rounded-3xl border border-zinc-800 bg-zinc-950 p-6 text-white">
                  <div className="flex items-center gap-3.5">
                    <img
                      src={`/images/apps/icons/${appId}.webp`}
                      alt={`${appName} icon`}
                      width="48"
                      height="48"
                      className="h-12 w-12 rounded-xl border border-zinc-700 object-cover"
                    />
                    <div>
                      <span className="font-mono text-[10.5px] font-semibold tracking-wider text-emerald-400 uppercase">
                        Need this offline on Android?
                      </span>
                      <h3 className="font-heading text-xl font-bold text-white">{appName}</h3>
                    </div>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                    {appTagline}. Built offline-first with zero mandatory account registration.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2.5">
                    <a
                      href={playHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-zinc-200"
                    >
                      <span>Install on Google Play</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                    <Link
                      to={`/apps/${appId}`}
                      className="inline-flex items-center gap-1 rounded-full border border-zinc-700 px-4 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-900"
                    >
                      <span>App Details</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    {secondaryAppId && secondaryAppName && (
                      <Link
                        to={`/apps/${secondaryAppId}`}
                        className="inline-flex items-center gap-1 rounded-full border border-zinc-700 px-4 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-900"
                      >
                        <span>Explore {secondaryAppName}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    )}
                  </div>
                </div>
              )}

              <div className="rounded-3xl border border-zinc-200 bg-white p-5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-mono text-xs font-semibold tracking-wider text-zinc-500 uppercase">
                    More Free Browser Tools
                  </h3>
                  <Link
                    to="/tools"
                    className="font-mono text-[11px] font-semibold text-zinc-700 hover:text-zinc-950 hover:underline"
                  >
                    All {TOOLS_CATALOG.length} →
                  </Link>
                </div>
                <div className="mt-3 flex flex-col gap-2">
                  {siblingTools.map((st) => (
                    <Link
                      key={st.slug}
                      to={st.slug}
                      className="flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm font-medium text-zinc-900 transition-colors hover:border-zinc-400 hover:bg-white"
                    >
                      <span>{st.shortTitle || st.name}</span>
                      <ArrowRight className="h-4 w-4 text-zinc-400" />
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
