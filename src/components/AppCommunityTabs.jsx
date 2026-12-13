import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronUp,
  Send,
  ShieldAlert,
  Sparkles,
  CheckCircle2,
  ArrowUpRight,
  Plus,
  X,
  Bug,
  Mail,
} from 'lucide-react';
import { voteFeature, addFeatureRequest, addBugReport } from '../data/db';
import { formatShortDate, SUPPORT_EMAIL } from '../config/site';

const FEATURE_CATEGORIES = ['Feature', 'UI Improvement', 'Performance', 'Security', 'Bug Fix'];
const FEATURE_STATUS_FILTERS = ['All', 'Under Review', 'Planned', 'In Progress', 'Released'];
const BUG_STATUS_FILTERS = ['All', 'Open', 'Investigating', 'Fixed', 'Closed'];

const STATUS_BADGE = {
  Released: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  Fixed: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  'In Progress': 'border-cyan-200 bg-cyan-50 text-cyan-700',
  Planned: 'border-blue-200 bg-blue-50 text-blue-700',
  Investigating: 'border-violet-200 bg-violet-50 text-violet-700',
  Closed: 'border-zinc-200 bg-zinc-100 text-zinc-600',
  Open: 'border-rose-200 bg-rose-50 text-rose-700',
  'Under Review': 'border-amber-200 bg-amber-50 text-amber-700',
};

function getStarterPrompts(app, displayCat) {
  if (app?.id === 'ipynb-viewer' || app?.id === 'ipynb-viewer-pro') {
    return [
      'Batch export multiple notebooks to PDF',
      'Pin favorite Google Drive folders',
      'Adjustable font size in code cells',
    ];
  }
  switch (displayCat) {
    case 'Finance':
      return [
        'Home screen next-EMI countdown widget',
        'Multi-currency symbol presets',
        'Yearly interest tax summary export',
      ];
    case 'Education':
      return [
        'Daily custom study reminder time',
        'Bookmark difficult questions for revision',
        'Warm sepia night reading mode',
      ];
    case 'Games':
      return [
        'Extra 7x7 hard daily challenge grids',
        'High-contrast colorblind tile palette',
        'Weekly best-time personal stats',
      ];
    default:
      return [
        'Custom toolbar quick actions',
        'Batch file export support',
        'Split-pane tablet layout',
      ];
  }
}

export function FeatureBoardTab({
  app,
  displayCat,
  features = [],
  onReloadFeatures,
  votedMap,
  setVotedMap,
  setFeatures,
}) {
  const [composerOpen, setComposerOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('votes');

  const [featTitle, setFeatTitle] = useState('');
  const [featDesc, setFeatDesc] = useState('');
  const [featCat, setFeatCat] = useState('Feature');
  const [featSubmitting, setFeatSubmitting] = useState(false);
  const [featSuccess, setFeatSuccess] = useState(false);
  const [votingLock, setVotingLock] = useState({});
  const votingRefs = useRef({});

  const isEmpty = features.length === 0;
  const showComposer = isEmpty || composerOpen;
  const starterPrompts = getStarterPrompts(app, displayCat);

  const visibleFeatures = features
    .filter((f) => statusFilter === 'All' || (f.status || 'Under Review') === statusFilter)
    .sort((a, b) => {
      if (sortBy === 'newest') {
        return new Date(b.created_at || 0) - new Date(a.created_at || 0);
      }
      return (b.votes || 0) - (a.votes || 0);
    });

  const handleVote = async (requestId) => {
    if (votingRefs.current[requestId]) return;
    votingRefs.current[requestId] = true;
    setVotingLock((prev) => ({ ...prev, [requestId]: true }));

    const currentVote = votedMap[requestId];
    const isUpvoting = currentVote !== 'up';
    const newVoteType = isUpvoting ? 'up' : null;
    const originalVotesCount = features.find((f) => f.id === requestId)?.votes || 0;

    setVotedMap((prev) => ({ ...prev, [requestId]: newVoteType }));
    setFeatures((prev) =>
      prev.map((f) =>
        f.id === requestId
          ? { ...f, votes: Math.max(0, (f.votes || 0) + (isUpvoting ? 1 : -1)) }
          : f
      )
    );

    const { data, error } = await voteFeature(requestId, 'up');

    if (error) {
      setVotedMap((prev) => ({ ...prev, [requestId]: currentVote }));
      setFeatures((prev) =>
        prev.map((f) => (f.id === requestId ? { ...f, votes: originalVotesCount } : f))
      );
      console.error('Voting failed:', error);
    } else if (data) {
      setFeatures((prev) => prev.map((f) => (f.id === requestId ? { ...f, votes: data.votes } : f)));
      setVotedMap((prev) => {
        const next = { ...prev, [requestId]: newVoteType };
        localStorage.setItem('my_feature_votes', JSON.stringify(next));
        return next;
      });
    }

    votingRefs.current[requestId] = false;
    setVotingLock((prev) => ({ ...prev, [requestId]: false }));
  };

  const handleFeatureSubmit = async (e) => {
    e.preventDefault();
    if (!featTitle.trim() || !featDesc.trim() || featSubmitting) return;

    setFeatSubmitting(true);
    const { data, error } = await addFeatureRequest({
      title: featTitle.trim(),
      description: featDesc.trim(),
      app_id: app.id,
      category: featCat,
      status: 'Under Review',
      votes: 1,
    });

    if (!error && data) {
      const updatedVotes = { ...votedMap, [data.id]: 'up' };
      localStorage.setItem('my_feature_votes', JSON.stringify(updatedVotes));
      setVotedMap(updatedVotes);

      setFeatTitle('');
      setFeatDesc('');
      setFeatSuccess(true);
      setComposerOpen(false);
      setTimeout(() => setFeatSuccess(false), 3500);

      await onReloadFeatures();
    }
    setFeatSubmitting(false);
  };

  return (
    <div className="space-y-6">
      {/* Header Control Bar */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
            Community Roadmap · {features.length}{' '}
            {features.length === 1 ? 'request' : 'requests'}
          </span>
          <h2 className="mt-1 font-heading text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">
            Feature Board
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/features"
            className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-4 py-2 text-xs font-semibold text-zinc-800 transition-colors hover:border-zinc-400 hover:bg-white hover:text-zinc-950"
          >
            <span>All Apps Board</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>

          {!isEmpty && (
            <button
              type="button"
              onClick={() => setComposerOpen((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                composerOpen
                  ? 'border border-zinc-300 bg-white text-zinc-800 hover:border-zinc-500'
                  : 'bg-zinc-950 text-white hover:bg-zinc-800'
              }`}
            >
              {composerOpen ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
              <span>{composerOpen ? 'Close Composer' : 'Suggest Feature'}</span>
            </button>
          )}
        </div>
      </div>

      {featSuccess && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            Suggestion submitted to the {app.name} board and upvoted automatically.
          </span>
        </div>
      )}

      {/* Sleek 2-Zone Obsidian + Form Composer (Expanded when empty or toggled) */}
      {showComposer && (
        <div className="overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-xs">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Obsidian Context Rail */}
            <div className="flex flex-col justify-between bg-zinc-950 p-6 text-white sm:p-8 lg:col-span-5">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-zinc-200 uppercase">
                  <Sparkles className="h-3 w-3 text-amber-300" />
                  {isEmpty ? 'Be The First' : 'Idea Composer'}
                </span>

                <h3 className="mt-4 font-heading text-xl font-bold tracking-tight text-white sm:text-2xl">
                  Shape the next {app.name} release
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                  Tell us what capability, polish, or export improvement would save you the most
                  time. Top-voted ideas go straight into upcoming updates.
                </p>

                <div className="mt-6">
                  <p className="mb-2.5 font-mono text-[10.5px] font-semibold tracking-wider text-zinc-400 uppercase">
                    Quick starters · tap to fill
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {starterPrompts.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => setFeatTitle(prompt)}
                        className="rounded-full border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-left text-xs font-medium text-zinc-200 transition-colors hover:border-zinc-500 hover:bg-zinc-800 hover:text-white"
                      >
                        + {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-8 flex items-center gap-2 border-t border-white/10 pt-4 font-mono text-[11px] text-zinc-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                <span>Direct developer triage · Zero login required</span>
              </div>
            </div>

            {/* Right Clean Composer Form */}
            <form onSubmit={handleFeatureSubmit} className="p-6 sm:p-8 lg:col-span-7">
              <div className="mb-5 flex items-center justify-between gap-3">
                <h4 className="font-heading text-lg font-bold text-zinc-950">
                  Suggest an Idea
                </h4>
                {!isEmpty && (
                  <button
                    type="button"
                    onClick={() => setComposerOpen(false)}
                    aria-label="Close suggestion form"
                    className="rounded-full border border-zinc-200 p-1.5 text-zinc-500 transition-colors hover:border-zinc-400 hover:text-zinc-950"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="space-y-4">
                <div>
                  <span className="mb-2 block font-mono text-[11px] font-semibold text-zinc-500 uppercase">
                    Category
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {FEATURE_CATEGORIES.map((cat) => {
                      const active = featCat === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setFeatCat(cat)}
                          className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-all ${
                            active
                              ? 'border-zinc-950 bg-zinc-950 text-white'
                              : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-zinc-400 hover:bg-white'
                          }`}
                        >
                          {cat}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block font-mono text-[11px] font-semibold text-zinc-500 uppercase">
                    Feature Title
                  </label>
                  <input
                    type="text"
                    required
                    value={featTitle}
                    onChange={(e) => setFeatTitle(e.target.value)}
                    placeholder={`e.g. ${starterPrompts[0]}`}
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50/50 px-3.5 py-2.5 text-sm text-zinc-950 outline-none transition-colors focus:border-zinc-950 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block font-mono text-[11px] font-semibold text-zinc-500 uppercase">
                    Detailed Explanation
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={featDesc}
                    onChange={(e) => setFeatDesc(e.target.value)}
                    placeholder="Describe the workflow problem it solves and how it should behave..."
                    className="w-full resize-y rounded-xl border border-zinc-200 bg-zinc-50/50 px-3.5 py-2.5 text-sm text-zinc-950 outline-none transition-colors focus:border-zinc-950 focus:bg-white"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <span className="font-mono text-[11px] text-zinc-400">
                    Starts automatically with 1 upvote
                  </span>
                  <button
                    type="submit"
                    disabled={featSubmitting}
                    className="inline-flex items-center gap-2 rounded-full bg-zinc-950 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 disabled:opacity-60"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>{featSubmitting ? 'Submitting...' : 'Submit Suggestion'}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Community Filter Toolbar + 2-Column Upvote Cards */}
      {!isEmpty && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 border-y border-zinc-200 py-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {FEATURE_STATUS_FILTERS.map((status) => {
                const count =
                  status === 'All'
                    ? features.length
                    : features.filter((f) => (f.status || 'Under Review') === status).length;
                if (status !== 'All' && count === 0) return null;
                const active = statusFilter === status;
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setStatusFilter(status)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-zinc-950 text-white'
                        : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200/70 hover:text-zinc-950'
                    }`}
                  >
                    <span>{status}</span>
                    <span
                      className={`font-mono text-[10px] ${
                        active ? 'text-zinc-300' : 'text-zinc-400'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="inline-flex rounded-full border border-zinc-200 bg-zinc-100 p-0.5">
              {[
                { id: 'votes', label: 'Top Voted' },
                { id: 'newest', label: 'Newest' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSortBy(opt.id)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                    sortBy === opt.id
                      ? 'bg-white text-zinc-950 shadow-2xs'
                      : 'text-zinc-500 hover:text-zinc-950'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {visibleFeatures.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-zinc-300 bg-zinc-50/70 p-10 text-center">
              <p className="text-sm text-zinc-600">
                No requests marked <span className="font-semibold text-zinc-950">{statusFilter}</span> yet.
              </p>
              <button
                type="button"
                onClick={() => setStatusFilter('All')}
                className="mt-3 rounded-full border border-zinc-200 bg-white px-4 py-1.5 text-xs font-semibold text-zinc-800 hover:border-zinc-400"
              >
                Show All Requests
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {visibleFeatures.map((feat) => {
                const isVoted = votedMap[feat.id] === 'up';
                const statusLabel = feat.status || 'Under Review';
                return (
                  <article
                    key={feat.id}
                    className="flex items-start justify-between gap-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-2xs transition-colors hover:border-zinc-300"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="mb-2.5 flex flex-wrap items-center gap-2">
                        <span className="rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 font-mono text-[10.5px] font-semibold text-zinc-600">
                          {feat.category}
                        </span>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase ${
                            STATUS_BADGE[statusLabel] || STATUS_BADGE['Under Review']
                          }`}
                        >
                          {statusLabel}
                        </span>
                        <span className="font-mono text-[11px] text-zinc-400">
                          {formatShortDate(feat.created_at)}
                        </span>
                      </div>
                      <h3 className="font-heading text-base font-bold text-zinc-950">
                        {feat.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">
                        {feat.description}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={votingLock[feat.id]}
                      onClick={() => handleVote(feat.id)}
                      aria-label={`Upvote ${feat.title}`}
                      className={`flex min-w-[58px] shrink-0 flex-col items-center justify-center rounded-2xl border px-3 py-2.5 transition-all ${
                        isVoted
                          ? 'border-zinc-950 bg-zinc-950 text-white'
                          : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-zinc-400 hover:bg-white'
                      }`}
                    >
                      <ChevronUp className="h-4 w-4" />
                      <span className="font-mono text-sm font-bold">{feat.votes || 0}</span>
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export function BugPortalTab({ app, bugs = [], onReloadBugs }) {
  const [composerOpen, setComposerOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState('All');

  const [bugVersion, setBugVersion] = useState('');
  const [bugAndroid, setBugAndroid] = useState('');
  const [bugDevice, setBugDevice] = useState('');
  const [bugDesc, setBugDesc] = useState('');
  const [bugLogs, setBugLogs] = useState('');
  const [bugSubmitting, setBugSubmitting] = useState(false);
  const [bugSuccess, setBugSuccess] = useState(false);

  const isEmpty = bugs.length === 0;
  const showComposer = isEmpty || composerOpen;

  const visibleBugs = bugs.filter(
    (b) => statusFilter === 'All' || (b.status || 'Open') === statusFilter
  );

  const handleBugSubmit = async (e) => {
    e.preventDefault();
    if (
      !bugVersion.trim() ||
      !bugAndroid.trim() ||
      !bugDevice.trim() ||
      !bugDesc.trim() ||
      bugSubmitting
    ) {
      return;
    }

    setBugSubmitting(true);
    const { error } = await addBugReport({
      app_id: app.id,
      app_version: bugVersion.trim(),
      android_version: bugAndroid.trim(),
      device: bugDevice.trim(),
      description: bugDesc.trim(),
      logs: bugLogs.trim() || null,
      status: 'Open',
    });

    if (!error) {
      setBugVersion('');
      setBugAndroid('');
      setBugDevice('');
      setBugDesc('');
      setBugLogs('');
      setBugSuccess(true);
      setComposerOpen(false);
      setTimeout(() => setBugSuccess(false), 3500);
      await onReloadBugs();
    }
    setBugSubmitting(false);
  };

  return (
    <div className="space-y-6">
      {/* Header Control Bar */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
            Issue Tracker · {bugs.length} {bugs.length === 1 ? 'ticket' : 'tickets'}
          </span>
          <h2 className="mt-1 font-heading text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">
            Bug Portal
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/bugs"
            className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-4 py-2 text-xs font-semibold text-zinc-800 transition-colors hover:border-zinc-400 hover:bg-white hover:text-zinc-950"
          >
            <span>All Bug Tickets</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>

          {!isEmpty && (
            <button
              type="button"
              onClick={() => setComposerOpen((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                composerOpen
                  ? 'border border-zinc-300 bg-white text-zinc-800 hover:border-zinc-500'
                  : 'bg-zinc-950 text-white hover:bg-zinc-800'
              }`}
            >
              {composerOpen ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
              <span>{composerOpen ? 'Close Form' : 'Report Issue'}</span>
            </button>
          )}
        </div>
      </div>

      {bugSuccess && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <span>Bug report logged for {app.name}. Thank you for helping improve stability!</span>
        </div>
      )}

      {/* Sleek 2-Zone Obsidian + Bug Form Composer */}
      {showComposer && (
        <div className="overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-xs">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Obsidian Triage Rail */}
            <div className="flex flex-col justify-between bg-zinc-950 p-6 text-white sm:p-8 lg:col-span-5">
              <div>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider uppercase ${
                    isEmpty
                      ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300'
                      : 'border-rose-500/30 bg-rose-500/15 text-rose-200'
                  }`}
                >
                  {isEmpty ? (
                    <>
                      <CheckCircle2 className="h-3 w-3" />0 Open Tickets · All Clear
                    </>
                  ) : (
                    <>
                      <Bug className="h-3 w-3" />
                      Bug Diagnostics
                    </>
                  )}
                </span>

                <h3 className="mt-4 font-heading text-xl font-bold tracking-tight text-white sm:text-2xl">
                  {isEmpty
                    ? `Spot a glitch in ${app.name}?`
                    : `Report an issue in ${app.name}`}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                  Clear reproduction details help trace device-specific quirks quickly without back-and-forth emails.
                </p>

                <ul className="mt-6 space-y-2.5 text-xs text-zinc-300">
                  <li className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5">
                    <span className="font-mono text-[11px] font-bold text-rose-400">01</span>
                    <span>Include your app version, Android OS &amp; phone model</span>
                  </li>
                  <li className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5">
                    <span className="font-mono text-[11px] font-bold text-rose-400">02</span>
                    <span>List the exact tap sequence before the issue appeared</span>
                  </li>
                  <li className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5">
                    <span className="font-mono text-[11px] font-bold text-rose-400">03</span>
                    <span>Paste any stacktrace or crash log below (optional)</span>
                  </li>
                </ul>
              </div>

              <div className="mt-8 flex items-center justify-between gap-2 border-t border-white/10 pt-4 font-mono text-[11px] text-zinc-400">
                <span>Need private file help?</span>
                <a
                  href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(`${app.name} Bug Report`)}`}
                  className="inline-flex items-center gap-1 text-zinc-200 hover:text-white hover:underline"
                >
                  <Mail className="h-3.5 w-3.5" />
                  <span>{SUPPORT_EMAIL}</span>
                </a>
              </div>
            </div>

            {/* Right Clean Bug Ticket Form */}
            <form onSubmit={handleBugSubmit} className="p-6 sm:p-8 lg:col-span-7">
              <div className="mb-5 flex items-center justify-between gap-3">
                <h4 className="flex items-center gap-2 font-heading text-lg font-bold text-zinc-950">
                  <ShieldAlert className="h-4.5 w-4.5 text-rose-600" />
                  <span>Ticket Details</span>
                </h4>
                {!isEmpty && (
                  <button
                    type="button"
                    onClick={() => setComposerOpen(false)}
                    aria-label="Close bug report form"
                    className="rounded-full border border-zinc-200 p-1.5 text-zinc-500 transition-colors hover:border-zinc-400 hover:text-zinc-950"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1.5 block font-mono text-[11px] font-semibold text-zinc-500 uppercase">
                      App Version
                    </label>
                    <input
                      type="text"
                      required
                      value={bugVersion}
                      onChange={(e) => setBugVersion(e.target.value)}
                      placeholder="e.g. v3.0.1"
                      className="w-full rounded-xl border border-zinc-200 bg-zinc-50/50 px-3.5 py-2.5 text-sm text-zinc-950 outline-none transition-colors focus:border-zinc-950 focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block font-mono text-[11px] font-semibold text-zinc-500 uppercase">
                      Android OS
                    </label>
                    <input
                      type="text"
                      required
                      value={bugAndroid}
                      onChange={(e) => setBugAndroid(e.target.value)}
                      placeholder="e.g. Android 15"
                      className="w-full rounded-xl border border-zinc-200 bg-zinc-50/50 px-3.5 py-2.5 text-sm text-zinc-950 outline-none transition-colors focus:border-zinc-950 focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block font-mono text-[11px] font-semibold text-zinc-500 uppercase">
                      Device Model
                    </label>
                    <input
                      type="text"
                      required
                      value={bugDevice}
                      onChange={(e) => setBugDevice(e.target.value)}
                      placeholder="e.g. Pixel 8 Pro"
                      className="w-full rounded-xl border border-zinc-200 bg-zinc-50/50 px-3.5 py-2.5 text-sm text-zinc-950 outline-none transition-colors focus:border-zinc-950 focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block font-mono text-[11px] font-semibold text-zinc-500 uppercase">
                    What happened?
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={bugDesc}
                    onChange={(e) => setBugDesc(e.target.value)}
                    placeholder="Describe steps to reproduce the issue..."
                    className="w-full resize-y rounded-xl border border-zinc-200 bg-zinc-50/50 px-3.5 py-2.5 text-sm text-zinc-950 outline-none transition-colors focus:border-zinc-950 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block font-mono text-[11px] font-semibold text-zinc-500 uppercase">
                    Logs / Error Stacktrace (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={bugLogs}
                    onChange={(e) => setBugLogs(e.target.value)}
                    placeholder="Paste optional stacktrace..."
                    className="w-full resize-y rounded-xl border border-zinc-200 bg-zinc-50/50 px-3.5 py-2.5 font-mono text-xs text-zinc-950 outline-none transition-colors focus:border-zinc-950 focus:bg-white"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
                  <button
                    type="submit"
                    disabled={bugSubmitting}
                    className="inline-flex items-center gap-2 rounded-full bg-rose-600 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-rose-700 disabled:opacity-60"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>{bugSubmitting ? 'Submitting...' : 'Submit Bug Report'}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bug Status Filter Strip + 2-Column Ticket Grid */}
      {!isEmpty && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 border-y border-zinc-200 py-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {BUG_STATUS_FILTERS.map((status) => {
                const count =
                  status === 'All'
                    ? bugs.length
                    : bugs.filter((b) => (b.status || 'Open') === status).length;
                if (status !== 'All' && count === 0) return null;
                const active = statusFilter === status;
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setStatusFilter(status)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-zinc-950 text-white'
                        : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200/70 hover:text-zinc-950'
                    }`}
                  >
                    <span>{status}</span>
                    <span
                      className={`font-mono text-[10px] ${
                        active ? 'text-zinc-300' : 'text-zinc-400'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            <span className="font-mono text-xs text-zinc-400">
              {visibleBugs.length} visible
            </span>
          </div>

          {visibleBugs.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-zinc-300 bg-zinc-50/70 p-10 text-center">
              <p className="text-sm text-zinc-600">
                No tickets marked <span className="font-semibold text-zinc-950">{statusFilter}</span>.
              </p>
              <button
                type="button"
                onClick={() => setStatusFilter('All')}
                className="mt-3 rounded-full border border-zinc-200 bg-white px-4 py-1.5 text-xs font-semibold text-zinc-800 hover:border-zinc-400"
              >
                Show All Tickets
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {visibleBugs.map((bug) => {
                const statusLabel = bug.status || 'Open';
                return (
                  <article
                    key={bug.id}
                    className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-2xs transition-colors hover:border-zinc-300"
                  >
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
                        <span className="rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-zinc-700">
                          v{bug.app_version}
                        </span>
                        <span className="rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-zinc-700">
                          {bug.device}
                        </span>
                        <span className="rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-zinc-700">
                          {bug.android_version}
                        </span>
                      </div>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase ${
                          STATUS_BADGE[statusLabel] || STATUS_BADGE.Open
                        }`}
                      >
                        {statusLabel}
                      </span>
                    </div>

                    <p className="text-sm leading-relaxed whitespace-pre-wrap text-zinc-800">
                      {bug.description}
                    </p>

                    {bug.created_at && (
                      <p className="mt-2.5 font-mono text-[11px] text-zinc-400">
                        Reported {formatShortDate(bug.created_at)}
                      </p>
                    )}

                    {bug.logs && (
                      <details className="mt-3">
                        <summary className="cursor-pointer font-mono text-xs font-semibold text-blue-600 select-none">
                          View Error Logs
                        </summary>
                        <div className="mt-2 overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950">
                          <div className="flex items-center gap-1.5 border-b border-zinc-800 bg-zinc-900 px-3 py-2">
                            <span className="h-2 w-2 rounded-full bg-rose-500" />
                            <span className="h-2 w-2 rounded-full bg-amber-400" />
                            <span className="h-2 w-2 rounded-full bg-emerald-500" />
                            <span className="ml-2 font-mono text-[10px] text-zinc-400">
                              stacktrace_log.txt
                            </span>
                          </div>
                          <pre className="overflow-x-auto p-3.5 font-mono text-xs leading-relaxed whitespace-pre-wrap text-emerald-400">
                            {bug.logs}
                          </pre>
                        </div>
                      </details>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
