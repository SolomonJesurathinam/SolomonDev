import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bug,
  CheckSquare,
  Mail,
  Rocket,
  ArrowUpRight,
  BarChart3,
  Globe,
  Database,
  Copy,
  Check,
  Sparkles,
  FileText,
  ThumbsUp,
  ChevronDown,
  ChevronUp,
  Plus,
} from 'lucide-react';
import { STUDIO_RESOURCES } from '../../data/studioResources';
import { getAppMedia } from '../../data/appMedia';
import {
  formatShortDate,
  getBlogSlug,
  SUPABASE_BLOG_COMMENTS_ENABLED,
  SUPABASE_BLOG_VIEWS_RPC_ENABLED,
} from '../../config/site';

const OPTIONAL_TELEMETRY_SQL = `-- Optional: Enable server-side blog views, persistent comments & click events
CREATE TABLE IF NOT EXISTS public.blog_comments (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  post_id uuid REFERENCES public.blog_posts(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  message text NOT NULL,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE public.blog_comments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read blog_comments" ON public.blog_comments FOR SELECT USING (true);
CREATE POLICY "Public insert blog_comments" ON public.blog_comments FOR INSERT WITH CHECK (true);

CREATE OR REPLACE FUNCTION public.increment_blog_views(post_id uuid)
RETURNS void LANGUAGE sql SECURITY DEFINER AS $$
  UPDATE public.blog_posts SET views = COALESCE(views, 0) + 1 WHERE id = post_id;
$$;`;

const PIPELINE_COLORS = [
  { status: 'Under Review', bar: 'bg-amber-500', badge: 'bg-amber-50 text-amber-700 border-amber-200' },
  { status: 'Planned', bar: 'bg-violet-500', badge: 'bg-violet-50 text-violet-700 border-violet-200' },
  { status: 'In Progress', bar: 'bg-blue-500', badge: 'bg-blue-50 text-blue-700 border-blue-200' },
  { status: 'Released', bar: 'bg-emerald-500', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  { status: 'Rejected', bar: 'bg-zinc-400', badge: 'bg-zinc-100 text-zinc-600 border-zinc-200' },
];

export default function AdminAnalyticsOverview({
  blogs = [],
  staticGuides = [],
  apps = [],
  features = [],
  bugs = [],
  changelogs = [],
  messages = [],
  resources = [],
  toolsCount = 9,
  onNavigateTab,
  onOpenNewChangelog,
}) {
  const [showSql, setShowSql] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);

  const openBugs = useMemo(
    () => bugs.filter((b) => b.status === 'Open' || b.status === 'Investigating').length,
    [bugs]
  );
  const activeFeatures = useMemo(
    () => features.filter((f) => f.status !== 'Released' && f.status !== 'Rejected').length,
    [features]
  );
  const totalFeatureVotes = useMemo(
    () => features.reduce((sum, f) => sum + (f.votes || 0), 0),
    [features]
  );
  const unreadMessages = useMemo(() => messages.filter((m) => !m.is_read).length, [messages]);
  const publishedBlogs = useMemo(() => blogs.filter((b) => b.published).length, [blogs]);
  const totalBlogLikes = useMemo(
    () => blogs.reduce((sum, b) => sum + (b.likes || 0), 0),
    [blogs]
  );

  // Release frequency grouped by app
  const releasesByApp = useMemo(() => {
    const map = new Map();
    for (const app of apps) {
      map.set(app.id, {
        id: app.id,
        name: app.name,
        count: 0,
        latestVersion: null,
        latestDate: null,
      });
    }
    for (const log of changelogs) {
      const existing = map.get(log.app_id) || {
        id: log.app_id,
        name: log.apps?.name || log.app_id,
        count: 0,
        latestVersion: null,
        latestDate: null,
      };
      existing.count += 1;
      if (
        !existing.latestDate ||
        new Date(log.release_date || 0) > new Date(existing.latestDate || 0)
      ) {
        existing.latestDate = log.release_date;
        existing.latestVersion = log.version;
      }
      map.set(log.app_id, existing);
    }
    return Array.from(map.values())
      .filter((item) => item.count > 0)
      .sort((a, b) => b.count - a.count);
  }, [apps, changelogs]);

  const maxReleases = useMemo(
    () => Math.max(1, ...releasesByApp.map((r) => r.count)),
    [releasesByApp]
  );

  const portfolioMix = useMemo(() => {
    const counts = new Map();
    for (const app of apps) {
      const cat = getAppMedia(app).displayCategory || app.category || 'Productivity';
      counts.set(cat, (counts.get(cat) || 0) + 1);
    }
    return Array.from(counts.entries()).map(([category, count]) => ({ category, count }));
  }, [apps]);

  const pipelineBreakdown = useMemo(
    () =>
      PIPELINE_COLORS.map((item) => ({
        ...item,
        count: features.filter((f) => f.status === item.status).length,
      })),
    [features]
  );

  const combinedArticles = useMemo(
    () => [
      ...blogs.map((b) => ({ ...b, source: 'Supabase' })),
      ...staticGuides.map((g) => ({ ...g, source: 'Local Git' })),
    ],
    [blogs, staticGuides]
  );

  const copySql = async () => {
    try {
      await navigator.clipboard.writeText(OPTIONAL_TELEMETRY_SQL);
      setCopiedSql(true);
      setTimeout(() => setCopiedSql(false), 2000);
    } catch {}
  };

  return (
    <div className="space-y-6">
      {/* Top 4 KPI Action Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <button
          type="button"
          onClick={() => onNavigateTab('bugs')}
          className="group flex flex-col justify-between rounded-3xl border border-zinc-200 bg-white p-5 text-left shadow-xs transition-all hover:-translate-y-0.5 hover:border-zinc-400 hover:shadow-md"
        >
          <div className="flex w-full items-center justify-between">
            <span className="font-mono text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
              Bug Triage Queue
            </span>
            <span
              className={`inline-flex h-8 w-8 items-center justify-center rounded-xl ${
                openBugs > 0 ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'
              }`}
            >
              <Bug className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-4 flex items-baseline gap-2.5">
            <span className="font-heading text-3xl font-bold text-zinc-950">{openBugs}</span>
            <span className="font-mono text-xs text-zinc-500">
              open / {bugs.length} total
            </span>
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-zinc-100 pt-2.5 font-mono text-[11px] font-semibold text-zinc-600 group-hover:text-zinc-950">
            <span>{openBugs === 0 ? 'Zero active regressions' : 'Review bug reports'}</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('messages')}
          className="group flex flex-col justify-between rounded-3xl border border-zinc-200 bg-white p-5 text-left shadow-xs transition-all hover:-translate-y-0.5 hover:border-zinc-400 hover:shadow-md"
        >
          <div className="flex w-full items-center justify-between">
            <span className="font-mono text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
              Support Inbox
            </span>
            <span
              className={`inline-flex h-8 w-8 items-center justify-center rounded-xl ${
                unreadMessages > 0 ? 'bg-blue-50 text-blue-600' : 'bg-zinc-100 text-zinc-700'
              }`}
            >
              <Mail className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-4 flex items-baseline gap-2.5">
            <span className="font-heading text-3xl font-bold text-zinc-950">{unreadMessages}</span>
            <span className="font-mono text-xs text-zinc-500">
              unread / {messages.length} total
            </span>
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-zinc-100 pt-2.5 font-mono text-[11px] font-semibold text-zinc-600 group-hover:text-zinc-950">
            <span>Open contact inbox</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('features')}
          className="group flex flex-col justify-between rounded-3xl border border-zinc-200 bg-white p-5 text-left shadow-xs transition-all hover:-translate-y-0.5 hover:border-zinc-400 hover:shadow-md"
        >
          <div className="flex w-full items-center justify-between">
            <span className="font-mono text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
              Feature Backlog
            </span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <CheckSquare className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-4 flex items-baseline gap-2.5">
            <span className="font-heading text-3xl font-bold text-zinc-950">{activeFeatures}</span>
            <span className="font-mono text-xs text-zinc-500">
              active · {totalFeatureVotes} votes
            </span>
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-zinc-100 pt-2.5 font-mono text-[11px] font-semibold text-zinc-600 group-hover:text-zinc-950">
            <span>Manage roadmap status</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('changelogs')}
          className="group flex flex-col justify-between rounded-3xl border border-zinc-800 bg-zinc-950 p-5 text-left text-white shadow-md transition-all hover:-translate-y-0.5 hover:border-zinc-700"
        >
          <div className="flex w-full items-center justify-between">
            <span className="font-mono text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
              Release Velocity
            </span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-zinc-900 text-emerald-400">
              <Rocket className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-4 flex items-baseline gap-2.5">
            <span className="font-heading text-3xl font-bold text-white">{changelogs.length}</span>
            <span className="font-mono text-xs text-zinc-400">
              releases · {publishedBlogs + staticGuides.length} guides
            </span>
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-zinc-800 pt-2.5 font-mono text-[11px] font-semibold text-emerald-300 group-hover:text-emerald-200">
            <span>Publish release note</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </div>
        </button>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Release Velocity per App Bar Chart */}
        <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-xs lg:col-span-7">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 font-mono text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
                <BarChart3 className="h-3.5 w-3.5 text-emerald-600" />
                <span>Release Telemetry (Supabase Changelogs)</span>
              </div>
              <h3 className="mt-1 font-heading text-xl font-bold text-zinc-950">
                Shipping Frequency by App
              </h3>
            </div>
            <button
              type="button"
              onClick={onOpenNewChangelog}
              className="inline-flex items-center gap-1.5 rounded-full bg-zinc-950 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-zinc-800"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Log Release</span>
            </button>
          </div>

          {releasesByApp.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-zinc-200 bg-zinc-50 py-10 text-center text-sm text-zinc-500">
              No release changelogs recorded in Supabase yet.
            </p>
          ) : (
            <div className="space-y-3.5">
              {releasesByApp.map((item) => {
                const widthPct = Math.max(8, Math.round((item.count / maxReleases) * 100));
                const media = getAppMedia({ id: item.id });
                return (
                  <div key={item.id} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-3 text-xs">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <img
                          src={media.icon}
                          alt={item.name}
                          className="h-6 w-6 shrink-0 rounded-lg border border-zinc-200 object-cover"
                        />
                        <span className="truncate font-semibold text-zinc-950">{item.name}</span>
                        {item.latestVersion && (
                          <span className="rounded-md bg-zinc-100 px-1.5 py-0.5 font-mono text-[10.5px] font-semibold text-zinc-700">
                            v{item.latestVersion}
                          </span>
                        )}
                      </div>
                      <div className="flex shrink-0 items-center gap-2 font-mono text-[11px] text-zinc-500">
                        {item.latestDate && <span>{formatShortDate(item.latestDate)}</span>}
                        <span className="font-bold text-zinc-950">{item.count}</span>
                      </div>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-zinc-100">
                      <div
                        className="h-full rounded-full bg-zinc-950 transition-all duration-500"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Pipeline & Portfolio Footprint */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-xs">
            <div className="flex items-center gap-2 font-mono text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
              <Sparkles className="h-3.5 w-3.5 text-blue-600" />
              <span>Portfolio Footprint (Git + Cloudflare Edge)</span>
            </div>
            <h3 className="mt-1 font-heading text-xl font-bold text-zinc-950">
              {apps.length} Android Apps &middot; {toolsCount} Web Tools
            </h3>

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              {portfolioMix.map(({ category, count }) => (
                <div
                  key={category}
                  className="flex items-center justify-between rounded-2xl border border-zinc-200 bg-zinc-50/70 px-3.5 py-2.5"
                >
                  <span className="text-xs font-semibold text-zinc-700">{category}</span>
                  <span className="font-mono text-sm font-bold text-zinc-950">{count}</span>
                </div>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-between rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-xs">
              <span className="font-medium text-zinc-600">
                Developer Resources ({resources.length} DB + {STUDIO_RESOURCES.length} Kits)
              </span>
              <button
                type="button"
                onClick={() => onNavigateTab('resources')}
                className="font-mono font-bold text-zinc-950 hover:underline"
              >
                {resources.length + STUDIO_RESOURCES.length} total &rarr;
              </button>
            </div>
          </div>

          <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-lg font-bold text-zinc-950">
                Feature Request Pipeline
              </h3>
              <span className="font-mono text-xs text-zinc-500">{features.length} tickets</span>
            </div>

            {features.length > 0 ? (
              <div className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-zinc-100">
                {pipelineBreakdown.map((seg) =>
                  seg.count > 0 ? (
                    <div
                      key={seg.status}
                      className={seg.bar}
                      style={{ width: `${(seg.count / features.length) * 100}%` }}
                      title={`${seg.status}: ${seg.count}`}
                    />
                  ) : null
                )}
              </div>
            ) : (
              <div className="mt-3 rounded-2xl border border-dashed border-zinc-200 bg-zinc-50 px-4 py-3 text-xs text-zinc-500">
                No public feature submissions yet — users can submit ideas on /features.
              </div>
            )}

            <div className="mt-4 flex flex-wrap gap-2">
              {pipelineBreakdown.map((seg) => (
                <span
                  key={seg.status}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10.5px] font-semibold ${seg.badge}`}
                >
                  <span>{seg.status}:</span>
                  <strong>{seg.count}</strong>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Blog Telemetry Table + Cloudflare / Supabase Diagnostics */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Content & Blog Slugs */}
        <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-xs lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2 font-mono text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
                <FileText className="h-3.5 w-3.5 text-zinc-700" />
                <span>Editorial &amp; SEO Inventory</span>
              </div>
              <h3 className="mt-1 font-heading text-xl font-bold text-zinc-950">
                Published Articles &amp; Engagement ({combinedArticles.length})
              </h3>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 font-mono text-xs font-semibold text-zinc-700">
              <ThumbsUp className="h-3.5 w-3.5 text-emerald-600" />
              <span>{totalBlogLikes} DB likes</span>
            </span>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-zinc-200">
            <table className="w-full min-w-[520px] border-collapse text-left text-xs">
              <thead className="border-b border-zinc-200 bg-zinc-50 font-mono text-[10.5px] tracking-wider text-zinc-600 uppercase">
                <tr>
                  <th className="px-4 py-3">Title &amp; Slug</th>
                  <th className="px-3 py-3">Source</th>
                  <th className="px-3 py-3 text-right">Likes</th>
                  <th className="px-3 py-3 text-right">Live</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {combinedArticles.map((art) => {
                  const slug = getBlogSlug(art);
                  return (
                    <tr key={`${art.source}-${art.id}`} className="hover:bg-zinc-50/80">
                      <td className="max-w-[290px] px-4 py-3">
                        <div className="truncate font-semibold text-zinc-950">{art.title}</div>
                        <div className="mt-0.5 truncate font-mono text-[10.5px] text-zinc-400">
                          /blog/{slug}
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className={`inline-flex rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold ${
                            art.source === 'Supabase'
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                              : 'border-zinc-200 bg-zinc-100 text-zinc-700'
                          }`}
                        >
                          {art.source}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-right font-mono font-semibold text-zinc-800">
                        {art.likes || 0}
                      </td>
                      <td className="px-3 py-3 text-right">
                        <Link
                          to={`/blog/${slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-blue-600 hover:underline"
                        >
                          <span>Open</span>
                          <ArrowUpRight className="h-3 w-3" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Cloudflare Traffic & Optional Supabase SQL Card */}
        <div className="space-y-4 rounded-3xl border border-zinc-800 bg-zinc-950 p-6 text-white shadow-md lg:col-span-5">
          <div className="flex items-center gap-2 font-mono text-[11px] font-semibold tracking-wider text-emerald-400 uppercase">
            <Globe className="h-3.5 w-3.5" />
            <span>Traffic &amp; Telemetry Setup</span>
          </div>

          <h3 className="font-heading text-xl font-bold text-white">
            Cloudflare Edge Analytics
          </h3>
          <p className="text-xs leading-relaxed text-zinc-400">
            For visitor pageviews across <code className="text-zinc-200">/tools/*</code>,{' '}
            <code className="text-zinc-200">/apps/*</code>, countries, and Play referrer sources with
            zero DB usage or cookie banners, enable free{' '}
            <strong className="text-white">Web Analytics</strong> in Cloudflare Dashboard &rarr;{' '}
            <em>Analytics &amp; Logs</em> for <code className="text-zinc-200">solomonj.com</code>.
          </p>

          <a
            href="https://dash.cloudflare.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-emerald-50"
          >
            <span>Open Cloudflare Dashboard</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>

          <div className="border-t border-zinc-800 pt-4">
            <div className="mb-2.5 flex items-center gap-2 font-mono text-[11px] font-semibold text-zinc-300 uppercase">
              <Database className="h-3.5 w-3.5 text-zinc-400" />
              <span>Optional Supabase Modules</span>
            </div>

            <div className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between rounded-xl bg-zinc-900 px-3 py-2">
                <span className="text-zinc-300">
                  Server Blog Comments (<code className="text-zinc-100">blog_comments</code>)
                </span>
                <span
                  className={`font-mono text-[10.5px] font-semibold ${
                    SUPABASE_BLOG_COMMENTS_ENABLED ? 'text-emerald-400' : 'text-amber-300'
                  }`}
                >
                  {SUPABASE_BLOG_COMMENTS_ENABLED ? 'Enabled' : 'Local Fallback'}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-zinc-900 px-3 py-2">
                <span className="text-zinc-300">Server View Counter RPC</span>
                <span
                  className={`font-mono text-[10.5px] font-semibold ${
                    SUPABASE_BLOG_VIEWS_RPC_ENABLED ? 'text-emerald-400' : 'text-amber-300'
                  }`}
                >
                  {SUPABASE_BLOG_VIEWS_RPC_ENABLED ? 'Enabled' : 'Paused (No 404)'}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowSql((prev) => !prev)}
              className="mt-3 inline-flex w-full items-center justify-between rounded-xl border border-zinc-800 bg-zinc-900/70 px-3.5 py-2 text-left font-mono text-[11px] text-zinc-300 transition-colors hover:border-zinc-700 hover:text-white"
            >
              <span>SQL Setup for Comments &amp; View Counter</span>
              {showSql ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>

            {showSql && (
              <div className="mt-2.5 overflow-hidden rounded-2xl border border-zinc-800 bg-black">
                <div className="flex items-center justify-between border-b border-zinc-800 px-3 py-1.5">
                  <span className="font-mono text-[10px] text-zinc-400 uppercase">PostgreSQL RLS</span>
                  <button
                    type="button"
                    onClick={copySql}
                    className="inline-flex items-center gap-1 rounded-md bg-zinc-800 px-2 py-0.5 font-mono text-[10px] font-semibold text-zinc-200 hover:bg-zinc-700"
                  >
                    {copiedSql ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                    <span>{copiedSql ? 'Copied' : 'Copy SQL'}</span>
                  </button>
                </div>
                <pre className="max-h-48 overflow-auto p-3 font-mono text-[10.5px] leading-relaxed text-emerald-300">
                  {OPTIONAL_TELEMETRY_SQL}
                </pre>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
