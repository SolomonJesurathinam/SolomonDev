import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ThumbsUp, Calendar, ChevronRight, Sparkles } from 'lucide-react';
import { getFeatureRequests } from '../data/db';
import { getAppMedia } from '../data/appMedia';
import { formatShortDate } from '../config/site';
import { usePageMeta } from '../hooks/usePageMeta';

const COLUMNS = [
  {
    status: 'Under Review',
    title: 'Under Review',
    desc: 'Evaluating ideas & feasibility',
    dot: 'bg-amber-500',
  },
  {
    status: 'Planned',
    title: 'Planned',
    desc: 'Committed to upcoming updates',
    dot: 'bg-blue-600',
  },
  {
    status: 'In Progress',
    title: 'In Progress',
    desc: 'Actively building & testing',
    dot: 'bg-cyan-500',
  },
  {
    status: 'Released',
    title: 'Released',
    desc: 'Live on Google Play Store',
    dot: 'bg-emerald-500',
  },
];

export default function Roadmap() {
  const [features, setFeatures] = useState([]);
  const [loading, setLoading] = useState(true);

  usePageMeta({
    title: 'Android Apps Feature Roadmap | Solomon J',
    description:
      'Follow active features in development across Ipynb Viewer, EMI Buddy, Universal Reader, and PDFolio.',
    path: '/roadmap',
  });

  useEffect(() => {
    async function loadFeatures() {
      const data = await getFeatureRequests('', '', 'votes');
      setFeatures(data);
      setLoading(false);
    }
    loadFeatures();
  }, []);

  const getFeaturesByStatus = (status) => features.filter((f) => f.status === status);

  return (
    <div className="bg-white py-12 sm:py-16">
      <div className="mx-auto w-full max-w-[1520px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col justify-between gap-6 border-b border-zinc-200 pb-8 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold tracking-widest text-zinc-500 uppercase">
              Release Pipeline · Transparent Priorities
            </p>
            <h1 className="mt-2 font-heading text-4xl font-bold tracking-tight text-zinc-950 sm:text-5xl">
              Product Roadmap
            </h1>
            <p className="mt-3 text-base text-zinc-600">
              Follow requested features from initial review through live Play Store releases.
            </p>
          </div>

          <Link
            to="/features"
            className="inline-flex items-center gap-2 rounded-full bg-zinc-950 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Suggest or Vote on Features</span>
          </Link>
        </div>

        <div className="mt-10">
          {loading ? (
            <div className="py-20 text-center">
              <div className="loading-spinner" />
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {COLUMNS.map((col) => {
                const items = getFeaturesByStatus(col.status);
                return (
                  <div
                    key={col.status}
                    className="flex flex-col rounded-3xl border border-zinc-200 bg-zinc-50/70 p-5"
                  >
                    <div className="mb-4 border-b border-zinc-200/80 pb-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-zinc-950">
                          <span className={`h-2 w-2 rounded-full ${col.dot}`} />
                          <span>{col.title}</span>
                        </h2>
                        <span className="rounded-full border border-zinc-200 bg-white px-2.5 py-0.5 font-mono text-xs font-bold text-zinc-700">
                          {items.length}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-zinc-500">{col.desc}</p>
                    </div>

                    <div className="flex flex-1 flex-col gap-3">
                      {items.length === 0 ? (
                        <Link
                          to="/features"
                          className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-300 bg-white/60 px-4 py-8 text-center transition-colors hover:border-zinc-400 hover:bg-white"
                        >
                          <span className="text-xs font-medium text-zinc-500">No active items</span>
                          <span className="mt-1 font-mono text-[11px] font-semibold text-zinc-700">
                            Suggest a feature →
                          </span>
                        </Link>
                      ) : (
                        items.map((item) => {
                          const media = getAppMedia({ id: item.app_id });
                          return (
                            <div
                              key={item.id}
                              className="flex flex-col gap-2 rounded-2xl border border-zinc-200 bg-white p-4 shadow-2xs transition-colors hover:border-zinc-400"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-semibold text-zinc-700">
                                  <img
                                    src={media.icon}
                                    alt={`${item.apps?.name || 'App'} icon`}
                                    width="16"
                                    height="16"
                                    className="h-4 w-4 rounded object-cover"
                                  />
                                  {item.apps?.name || 'General'}
                                </span>
                                <span className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-zinc-50 px-2 py-0.5 font-mono text-[11px] font-bold text-zinc-800">
                                  <ThumbsUp className="h-3 w-3" />
                                  {item.votes || 0}
                                </span>
                              </div>

                              <h3 className="font-heading text-sm leading-snug font-bold text-zinc-950">
                                {item.title}
                              </h3>
                              <p className="line-clamp-3 text-xs leading-relaxed text-zinc-600">
                                {item.description}
                              </p>

                              <div className="mt-1 flex items-center justify-between border-t border-zinc-100 pt-2.5 text-[11px]">
                                <span className="inline-flex items-center gap-1 font-mono text-zinc-400">
                                  <Calendar className="h-3 w-3" />
                                  {formatShortDate(item.created_at)}
                                </span>
                                <Link
                                  to="/features"
                                  className="inline-flex items-center font-semibold text-zinc-950 hover:underline"
                                >
                                  <span>Vote</span>
                                  <ChevronRight className="h-3 w-3" />
                                </Link>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
