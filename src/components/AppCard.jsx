import { Link } from 'react-router-dom';
import { ArrowUpRight, ArrowRight, Play, ShieldCheck } from 'lucide-react';
import { getAppMedia } from '../data/appMedia';
import { withPlayUtm } from '../config/site';

const DOT_COLOR = {
  Productivity: 'bg-blue-500',
  Finance: 'bg-emerald-500',
  Education: 'bg-amber-500',
  Games: 'bg-violet-500',
};

const COMPACT_TOOL_LABEL = {
  '/tools/ipynb-viewer': 'Try .ipynb',
  '/tools/emi-calculator': 'EMI Tool',
  '/tools/pdf-tools': 'PDF Tool',
  '/tools/code-inspector': 'JSON / CSV',
  '/tools/daily-focus-grid': 'Focus Grid',
  '/tools/tamil-gk-quiz': 'Try Quiz',
  '/tools/bible-ot-quiz': 'OT Trivia',
  '/tools/tanglish-bible': 'Verse Card',
  '/tools/puzzle-arcade': 'Play Demo',
};

export default function AppCard({ app, compact = false }) {
  const media = getAppMedia(app);
  const category = media.displayCategory || app.category || 'Productivity';
  const dotClass = DOT_COLOR[category] || 'bg-zinc-500';
  const description = app.shortDesc || app.short_desc || media.tagline;
  const playUrl = withPlayUtm(
    app.playStoreUrl || app.play_store_url,
    app.id || 'app_card',
    'catalog_card'
  );
  const pkg = app.packageId || app.package_id || `com.solomonj.${app.id}`;
  const previewSrc = media.rawScreen || media.screens?.[0];
  const toolLabel = media.toolSlug
    ? COMPACT_TOOL_LABEL[media.toolSlug] || 'Web Tool'
    : null;

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-zinc-400 hover:shadow-[0_24px_48px_-24px_rgba(9,9,11,0.22)]">
      {/* Compact Visual Stage with Uniform Phone Mockup */}
      <Link
        to={`/apps/${app.id}`}
        className="relative block h-44 w-full overflow-hidden border-b border-zinc-800 bg-zinc-950"
        aria-label={`Preview ${app.name}`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 -right-10 h-40 w-40 rounded-full opacity-25 blur-2xl transition-opacity duration-300 group-hover:opacity-45"
          style={{ backgroundColor: media.accent || '#3b82f6' }}
        />

        {previewSrc && (
          <div className="relative mx-auto mt-3.5 h-[220px] w-[158px] overflow-hidden rounded-t-[22px] border-[4px] border-b-0 border-zinc-700/90 bg-zinc-900 shadow-2xl transition-transform duration-300 group-hover:-translate-y-1">
            <div className="pointer-events-none absolute top-1.5 left-1/2 z-10 h-1 w-8 -translate-x-1/2 rounded-full bg-zinc-700/80" />
            <img
              src={previewSrc}
              alt={`${app.name} interface preview`}
              width="316"
              height="440"
              loading="lazy"
              className="block h-full w-full object-cover object-top"
            />
          </div>
        )}

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-zinc-950/85 to-transparent" />
        <div className="absolute right-3 bottom-2.5 left-3 flex items-center justify-between gap-2">
          <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/15 bg-zinc-950/80 px-2.5 py-0.5 font-mono text-[10px] font-medium tracking-wider text-zinc-200 uppercase backdrop-blur-sm">
            <span className={`h-1.5 w-1.5 rounded-full ${dotClass}`} />
            {category}
          </span>
          <span className="truncate whitespace-nowrap rounded-full border border-white/15 bg-zinc-950/80 px-2.5 py-0.5 font-mono text-[10px] font-medium text-zinc-200 backdrop-blur-sm">
            {media.badge}
          </span>
        </div>
      </Link>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div>
          <div className="flex items-center gap-3">
            <img
              src={media.icon}
              alt={`${app.name} app icon`}
              width="38"
              height="38"
              loading="lazy"
              className="h-9.5 w-9.5 shrink-0 rounded-xl border border-zinc-200 bg-zinc-50 object-cover shadow-xs"
            />
            <div className="min-w-0 flex-1">
              <h3 className="truncate font-heading text-base font-bold tracking-tight text-zinc-950 sm:text-lg">
                <Link to={`/apps/${app.id}`} className="hover:underline">
                  {app.name}
                </Link>
              </h3>
              <div className="flex items-center gap-1.5 font-mono text-[10.5px]">
                <span className="min-w-0 truncate text-zinc-400">{pkg}</span>
                {app.version && (
                  <span className="shrink-0 font-semibold text-zinc-600">
                    · v{app.version}
                  </span>
                )}
              </div>
            </div>
          </div>

          <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-zinc-600">
            {description}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            {(media.techTags || [])
              .slice(0, compact ? 3 : 3)
              .map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-0.5 font-mono text-[10.5px] text-zinc-600"
                >
                  {tag}
                </span>
              ))}
          </div>
        </div>

        {/* Single-Line 3-Button Footer Action Row */}
        <div className="mt-4 flex items-center gap-1.5 border-t border-zinc-100 pt-3.5">
          <Link
            to={`/apps/${app.id}`}
            className="group/btn inline-flex items-center justify-center gap-1 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-2 text-[11.5px] font-semibold whitespace-nowrap text-zinc-900 transition-all hover:border-zinc-300 hover:bg-zinc-100"
          >
            <span>Details</span>
            <ArrowRight className="h-3 w-3 transition-transform group-hover/btn:translate-x-0.5" />
          </Link>

          {media.toolSlug ? (
            <Link
              to={media.toolSlug}
              title={media.toolCta}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 px-3 py-2 text-[11.5px] font-semibold whitespace-nowrap text-white shadow-xs transition-all hover:from-blue-700 hover:to-indigo-700"
            >
              <Play className="h-2.5 w-2.5 shrink-0 fill-white" />
              <span>{toolLabel}</span>
            </Link>
          ) : (
            <Link
              to={`/privacy?app=${app.id}`}
              className="inline-flex flex-1 items-center justify-center gap-1 rounded-full border border-zinc-200 bg-white px-2.5 py-2 text-[11.5px] font-medium whitespace-nowrap text-zinc-600 transition-colors hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-950"
            >
              <ShieldCheck className="h-3 w-3 shrink-0 text-emerald-600" />
              <span>Privacy</span>
            </Link>
          )}

          <a
            href={playUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1 rounded-full bg-zinc-950 px-3.5 py-2 text-[11.5px] font-semibold whitespace-nowrap text-white transition-all hover:bg-zinc-800"
          >
            <span>Play</span>
            <ArrowUpRight className="h-3 w-3 shrink-0" />
          </a>
        </div>
      </div>
    </article>
  );
}
