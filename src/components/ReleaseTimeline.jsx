import React from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Sparkles,
  ArrowUpRight,
  CheckCircle2,
  MinusCircle,
  Plus,
  Check,
  Info,
} from 'lucide-react';
import { getAppMedia } from '../data/appMedia';
import { formatShortDate } from '../config/site';

const CHANGE_GROUPS = [
  {
    key: 'added',
    title: "What's New",
    iconClass: 'bg-emerald-100 text-emerald-700',
    markerClass: 'text-emerald-600',
    HeaderIcon: Sparkles,
    ItemIcon: Plus,
  },
  {
    key: 'improved',
    title: 'Improvements',
    iconClass: 'bg-blue-100 text-blue-700',
    markerClass: 'text-blue-600',
    HeaderIcon: ArrowUpRight,
    ItemIcon: ArrowUpRight,
  },
  {
    key: 'fixed',
    title: 'Bug Fixes',
    iconClass: 'bg-zinc-200 text-zinc-800',
    markerClass: 'text-zinc-600',
    HeaderIcon: CheckCircle2,
    ItemIcon: Check,
  },
  {
    key: 'removed',
    title: 'Removed',
    iconClass: 'bg-zinc-100 text-zinc-500',
    markerClass: 'text-zinc-400',
    HeaderIcon: MinusCircle,
    ItemIcon: MinusCircle,
  },
];

export default function ReleaseTimeline({
  changelogs = [],
  showAppIdentity = false,
  emptyTitle = 'No Release Logs Yet',
  emptyDescription = 'Version notes will appear here as new updates roll out.',
}) {
  if (!changelogs || changelogs.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-zinc-300 bg-zinc-50/70 p-12 text-center">
        <Info className="mx-auto mb-3 h-8 w-8 text-zinc-400" />
        <h3 className="font-heading text-base font-bold text-zinc-950">{emptyTitle}</h3>
        <p className="mt-1 text-sm text-zinc-600">{emptyDescription}</p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-zinc-200/80 border-t border-zinc-200">
      {changelogs.map((log, index) => {
        const isLatest = index === 0;
        const activeGroups = CHANGE_GROUPS.map((group) => ({
          ...group,
          items: Array.isArray(log[group.key]) ? log[group.key].filter(Boolean) : [],
        })).filter((group) => group.items.length > 0);

        const totalChanges = activeGroups.reduce((sum, g) => sum + g.items.length, 0);
        const media = showAppIdentity ? getAppMedia({ id: log.app_id }) : null;
        const appTitle = log.apps?.name || log.app_id;

        return (
          <article
            key={log.id || `${log.app_id}-${log.version}-${index}`}
            className="grid grid-cols-1 gap-6 py-8 first:pt-7 lg:grid-cols-12 lg:gap-10"
          >
            {/* Left Sticky Version & Date Rail */}
            <div className="lg:sticky lg:top-24 lg:col-span-3 lg:self-start">
              {showAppIdentity && media && (
                <Link
                  to={`/apps/${log.app_id}`}
                  className="group mb-3 inline-flex items-center gap-2.5 rounded-full border border-zinc-200 bg-white py-1 pr-3 pl-1 transition-colors hover:border-zinc-400"
                >
                  <img
                    src={media.icon}
                    alt={`${appTitle} icon`}
                    width="28"
                    height="28"
                    className="h-7 w-7 shrink-0 rounded-full border border-zinc-100 bg-zinc-50 object-cover"
                  />
                  <span className="text-xs font-semibold text-zinc-900 group-hover:underline">
                    {appTitle}
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-zinc-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-zinc-950" />
                </Link>
              )}

              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="font-heading text-2xl font-bold tracking-tight text-zinc-950 sm:text-[26px]">
                  v{log.version}
                </h2>
                {log.buildCode && (
                  <span className="inline-flex items-center rounded-full border border-zinc-200 bg-zinc-50 px-2 py-0.5 font-mono text-[10px] font-medium text-zinc-500">
                    Code {log.buildCode}
                  </span>
                )}
                {isLatest && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-950 px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-white uppercase">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Latest
                  </span>
                )}
              </div>

              <div className="mt-1.5 flex items-center gap-1.5 font-mono text-xs text-zinc-500">
                <Calendar className="h-3.5 w-3.5" />
                <time dateTime={log.release_date}>{formatShortDate(log.release_date)}</time>
              </div>

              {totalChanges > 0 && (
                <p className="mt-2 font-mono text-[11px] text-zinc-400">
                  {totalChanges} {totalChanges === 1 ? 'change' : 'changes'} shipped
                </p>
              )}
            </div>

            {/* Right Bento Stage */}
            <div className="lg:col-span-9">
              {activeGroups.length === 0 ? (
                <div className="rounded-2xl border border-zinc-200 bg-zinc-50/70 p-5 text-sm text-zinc-500">
                  Maintenance and compatibility update.
                </div>
              ) : (
                <div
                  className={`rounded-3xl border p-4 sm:p-5 ${
                    isLatest
                      ? 'border-zinc-300/80 bg-white shadow-xs'
                      : 'border-zinc-200/80 bg-zinc-50/50'
                  }`}
                >
                  <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
                    {activeGroups.map((group, gIdx) => {
                      const isOddTrailing =
                        activeGroups.length % 2 === 1 && gIdx === activeGroups.length - 1;
                      const HeaderIcon = group.HeaderIcon;
                      const ItemIcon = group.ItemIcon;
                      const useTwoColItems = isOddTrailing && group.items.length > 1;

                      return (
                        <section
                          key={group.key}
                          className={`rounded-2xl border p-4 sm:p-5 ${
                            isLatest
                              ? 'border-zinc-200 bg-zinc-50/70'
                              : 'border-zinc-200/80 bg-white'
                          } ${isOddTrailing ? 'md:col-span-2' : ''}`}
                        >
                          <div className="mb-3 flex items-center justify-between gap-2">
                            <h3 className="flex items-center gap-2 text-sm font-bold text-zinc-950">
                              <span
                                className={`inline-flex h-6 w-6 items-center justify-center rounded-lg ${group.iconClass}`}
                              >
                                <HeaderIcon className="h-3.5 w-3.5" />
                              </span>
                              <span>{group.title}</span>
                            </h3>
                            <span className="font-mono text-[11px] font-medium text-zinc-400">
                              {group.items.length}
                            </span>
                          </div>

                          <ul
                            className={`space-y-2 text-[13.5px] leading-relaxed text-zinc-700 ${
                              useTwoColItems ? 'md:grid md:grid-cols-2 md:gap-x-6 md:gap-y-2 md:space-y-0' : ''
                            }`}
                          >
                            {group.items.map((item, itemIdx) => (
                              <li key={itemIdx} className="flex items-start gap-2">
                                <ItemIcon
                                  className={`mt-1 h-3.5 w-3.5 shrink-0 ${group.markerClass}`}
                                />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </section>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}
