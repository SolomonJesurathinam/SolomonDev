import React, { useState, useEffect } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import { 
  ArrowLeft, ArrowRight, Play, Shield, Mail, CheckCircle2, Info, 
  Bug, MessageSquare, Calendar, ChevronDown, HelpCircle, 
  Sparkles, Wrench,
  Maximize2, X, ChevronLeft, ChevronRight
} from 'lucide-react';
import { 
  getAppById, getChangelogs, getFeatureRequests, getBugReports 
} from '../data/db';
import ReleaseTimeline from '../components/ReleaseTimeline';
import { FeatureBoardTab, BugPortalTab } from '../components/AppCommunityTabs';
import { apps } from '../data/apps';
import { getAppMedia } from '../data/appMedia';
import { STUDIO_CHANGELOGS } from '../data/studioChangelogs';
import { withPlayUtm, SUPPORT_EMAIL, formatShortDate } from '../config/site';
import { usePageMeta } from '../hooks/usePageMeta';

const TABS = [
  { id: 'overview', label: 'Overview', icon: <Info size={16} /> },
  { id: 'changelogs', label: 'Changelog', icon: <Calendar size={16} /> },
  { id: 'features', label: 'Feature Board', icon: <MessageSquare size={16} /> },
  { id: 'bugs', label: 'Bug Portal', icon: <Bug size={16} /> }
];

const APP_SAFETY_META = {
  'ipynb-viewer-pro': {
    data: 'Zero PII · 0 Trackers',
    model: 'One-Time Purchase · Ad-Free',
    offline: '100% Local Readers & Exports',
  },
  'ipynb-viewer': {
    data: 'Zero PII · Ephemeral Cloud',
    model: 'Free · Ad-Supported Exports',
    offline: 'Offline Native, Core & Lite',
  },
  pdfolio: {
    data: 'Zero Collection',
    model: '100% Free · No Ads',
    offline: 'Fully Offline PDF & Scan',
  },
  'universal-reader': {
    data: 'Zero Collection',
    model: '100% Free',
    offline: '100% Offline Reader',
  },
  zip: {
    data: 'Zero PII · Local Progress',
    model: 'Free · Ad-Supported',
    offline: 'Playable Offline Anywhere',
  },
  wend: {
    data: 'Zero PII · Local Progress',
    model: 'Free · Ad-Supported',
    offline: 'Playable Offline Anywhere',
  },
};

function getAppFaqs(app, media) {
  const name = app?.name || 'This app';
  if (app?.id === 'ipynb-viewer') {
    return [
      {
        q: 'How is the Free edition different from Ipynb Viewer Pro?',
        a: 'All offline readers (Native, Core, Lite), Google Drive SAF folders, GitHub links, and system print PDF work free. Studio exports (Dark/Light A4 PDF, .py, .md, HTML, chart extraction, strip outputs) unlock per export or via one-time Pro.',
      },
      {
        q: 'Do my notebooks get uploaded anywhere?',
        a: 'No by default — Native, Core, and Lite engines run completely locally on your phone. Only if you explicitly trigger optional Cloud Render is a file converted ephemerally over HTTPS and purged immediately.',
      },
      {
        q: 'Can I read .ipynb files from Google Drive or GitHub?',
        a: 'Yes. Connect local folders or Google Drive directories securely using Android storage permissions, or paste any GitHub / Google Colab URL for offline reading.',
      },
    ];
  }

  if (app?.id === 'ipynb-viewer-pro') {
    return [
      {
        q: 'Are all Studio exports & features unlocked in Pro?',
        a: 'Yes. Every Studio tool — Dark/Light A4 PDF, Standalone HTML, Python/Markdown export, embedded image extraction, and output stripping — is unlocked with zero ads.',
      },
      {
        q: 'Does Ipynb Viewer Pro contain ad SDKs or trackers?',
        a: 'No. Pro ships as a strict zero-tracker build with no AdMob, Unity Ads, analytics, or AD_ID permission — reducing app size and keeping everything private.',
      },
      {
        q: 'Is it a subscription or one-time payment?',
        a: 'It is a single one-time purchase on Google Play with permanent access across your Google account.',
      },
    ];
  }

  switch (media?.displayCategory || app?.category) {
    case 'Finance':
      return [
        {
          q: `Are my loan details and financial logs private in ${name}?`,
          a: 'Yes. All EMI schedules, peer debt entries, and prepayment calculations stay stored strictly locally on your device without account logins or cloud servers.',
        },
        {
          q: 'Can I compare two loans and export reports offline?',
          a: 'Yes — EMI calculations, side-by-side loan comparison charts, and amortization exports to PDF or Excel work offline right on your phone.',
        },
        {
          q: 'How can I request a currency or calculation feature?',
          a: 'Switch to the Feature Board tab above or email support@solomonj.com directly.',
        },
      ];
    case 'Education':
      return [
        {
          q: `Can I use ${name} offline without mobile data?`,
          a: 'Yes. Quizzes, reading packs, verse search, bookmarks, and learning progress are bundled offline so you can study or play anywhere.',
        },
        {
          q: 'Do I need to create an account to save my progress?',
          a: 'No sign-up or email is required — quiz scores, streaks, and reading history remain saved locally on your device.',
        },
        {
          q: 'How do I report a question typo or audio issue?',
          a: 'Use the Bug Portal tab above with your app version or send a quick note to support@solomonj.com.',
        },
      ];
    case 'Games':
      return [
        {
          q: `Can I play ${name} in airplane mode or offline?`,
          a: 'Yes. Core puzzles, daily levels, campaign progress, and haptics run 100% offline with zero mandatory login.',
        },
        {
          q: 'Does the game collect personal contacts or location?',
          a: 'No personal PII, contacts, or location are ever collected. All level clears and best times are saved locally on your phone.',
        },
        {
          q: 'Have a level difficulty idea or bug report?',
          a: 'Switch to the Feature Board or Bug Portal tabs right above to message the developer.',
        },
      ];
    default:
      return [
        {
          q: `Does ${name} upload my documents or files to external servers?`,
          a: 'No. File parsing, viewing, and processing happen completely offline on your Android device — zero accounts and zero mandatory cloud syncing.',
        },
        {
          q: 'Do core features work without an internet connection?',
          a: 'Yes. Open documents, code files, PDFs, or local workspaces completely offline whenever you need.',
        },
        {
          q: 'How can I request a feature or report an issue?',
          a: 'Switch to the Feature Board or Bug Portal tabs right above, or write to support@solomonj.com.',
        },
      ];
  }
}

function AppSpecsCard({
  appId,
  appName,
  category,
  safety,
  version,
  versionCode,
  lastUpdated,
  installsLabel,
  activeLabel,
}) {
  return (
    <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-xs sm:p-7">
      <h2 className="mb-4 border-b border-zinc-100 pb-3 font-heading text-lg font-bold text-zinc-950">
        App Info &amp; Safety
      </h2>
      <dl className="divide-y divide-zinc-100 text-sm">
        {version && (
          <div className="flex items-center justify-between gap-4 py-2.5">
            <dt className="shrink-0 text-zinc-500">Latest Version</dt>
            <dd className="text-right font-mono font-semibold text-zinc-950">
              v{version}
              {versionCode ? <span className="ml-1.5 text-xs font-normal text-zinc-400">(Code {versionCode})</span> : null}
            </dd>
          </div>
        )}
        {lastUpdated && (
          <div className="flex items-center justify-between gap-4 py-2.5">
            <dt className="shrink-0 text-zinc-500">Updated</dt>
            <dd className="text-right font-semibold text-zinc-950">{formatShortDate(lastUpdated)}</dd>
          </div>
        )}
        {(installsLabel || activeLabel) && (
          <div className="flex items-center justify-between gap-4 py-2.5">
            <dt className="shrink-0 text-zinc-500">Play Footprint</dt>
            <dd className="text-right font-semibold text-zinc-950">
              {installsLabel || activeLabel}
              {installsLabel && activeLabel ? (
                <span className="ml-1.5 text-xs font-normal text-zinc-500">({activeLabel})</span>
              ) : null}
            </dd>
          </div>
        )}
        <div className="flex items-center justify-between gap-4 py-2.5">
          <dt className="shrink-0 text-zinc-500">Data &amp; Privacy</dt>
          <dd className="text-right font-semibold text-zinc-950">{safety.data}</dd>
        </div>
        <div className="flex items-center justify-between gap-4 py-2.5">
          <dt className="shrink-0 text-zinc-500">Edition</dt>
          <dd className="text-right font-semibold text-zinc-950">{safety.model}</dd>
        </div>
        <div className="flex items-center justify-between gap-4 py-2.5">
          <dt className="shrink-0 text-zinc-500">Offline Mode</dt>
          <dd className="text-right font-medium text-emerald-700">{safety.offline}</dd>
        </div>
        <div className="flex items-center justify-between gap-4 py-2.5">
          <dt className="shrink-0 text-zinc-500">Account Needed</dt>
          <dd className="font-semibold text-zinc-950">None</dd>
        </div>
        <div className="flex items-center justify-between gap-4 py-2.5">
          <dt className="shrink-0 text-zinc-500">Category</dt>
          <dd className="font-semibold text-zinc-950">{category}</dd>
        </div>
        <div className="flex items-center justify-between gap-4 py-2.5">
          <dt className="shrink-0 text-zinc-500">Direct Support</dt>
          <dd>
            <a
              href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(appName)}`}
              className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-blue-600 hover:underline"
            >
              <Mail className="h-3.5 w-3.5" />
              <span>{SUPPORT_EMAIL}</span>
            </a>
          </dd>
        </div>
      </dl>

      <Link
        to={`/privacy?app=${appId}`}
        className="mt-5 flex w-full items-center justify-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-xs font-semibold text-zinc-800 transition-colors hover:border-zinc-400 hover:bg-white hover:text-zinc-950"
      >
        <Shield className="h-3.5 w-3.5 text-emerald-600" />
        <span>Read Official Privacy Policy</span>
        <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    </div>
  );
}

export default function AppDetail() {
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  
  // Set tab from URL query param if present
  const tabParam = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState(tabParam || 'overview');
  
  const localApp = apps.find(a => a.id === id);
  const [app, setApp] = useState(localApp || null);
  const [loading, setLoading] = useState(!localApp);
  const [activeFaq, setActiveFaq] = useState(0);
  const [activeScreenIdx, setActiveScreenIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  usePageMeta({
    title: app ? `${app.name} | Android App Details — Solomon J` : 'Application Details | Solomon J',
    description: app?.short_desc || app?.shortDesc || 'Offline-first Android application built by Solomon J.',
    path: `/apps/${id}`,
  });

  // Tab Data States
  const [changelogs, setChangelogs] = useState(() =>
    STUDIO_CHANGELOGS.filter((log) => log.app_id === id)
  );
  const [features, setFeatures] = useState([]);
  const [bugs, setBugs] = useState([]);
  const [votedMap, setVotedMap] = useState({});

  const reloadFeatures = async () => {
    const featuresData = await getFeatureRequests(id, '', 'votes');
    setFeatures(featuresData);
  };

  const reloadBugs = async () => {
    const bugsData = await getBugReports(id);
    setBugs(bugsData);
  };

  useEffect(() => {
    async function loadAppHub() {
      if (!app) {
        setLoading(true);
      }
      const appData = await getAppById(id);
      if (appData) {
        setApp(appData);
        document.title = `${appData.name} | Solomon J Apps`;
        
        // Parallel data loading
        const [logsData, featuresData, bugsData] = await Promise.all([
          getChangelogs(id),
          getFeatureRequests(id, '', 'votes'),
          getBugReports(id)
        ]);

        setChangelogs(logsData);
        setFeatures(featuresData);
        setBugs(bugsData);
      }
      setLoading(false);
    }
    loadAppHub();

    // Load local fingerprint votes
    const votes = JSON.parse(localStorage.getItem('my_feature_votes') || '{}');
    setVotedMap(votes);
    setActiveFaq(0);
    setActiveScreenIdx(0);
    setLightboxOpen(false);
  }, [id]);

  // Sync state tab switcher to query params
  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    setSearchParams({ tab: tabId });
  };

  if (loading) {
    return (
      <div style={{ padding: '140px 0', textAlign: 'center' }}>
        <div className="loading-spinner"></div>
      </div>
    );
  }

  if (!app) {
    return (
      <div className="container fade-in" style={{ padding: '100px 24px', textAlign: 'center' }}>
        <Info size={48} style={{ color: 'var(--primary)', marginBottom: '16px', opacity: 0.6 }} />
        <h2>Application Not Found</h2>
        <p style={{ color: 'var(--text-secondary)', margin: '16px 0 30px' }}>
          The application you are looking for does not exist or has been moved.
        </p>
        <Link to="/apps" className="btn btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
          <ArrowLeft size={16} />
          <span>Back to Apps</span>
        </Link>
      </div>
    );
  }

  const media = getAppMedia(app);
  const pkg = app.package_id || app.packageId || `com.solomonj.${app.id}`;
  const playUrl = withPlayUtm(app.play_store_url || app.playStoreUrl, app.id, 'app_detail');
  const featuresList = app.features || localApp?.features || [];
  const longDescText = app.long_desc || app.longDesc || localApp?.longDesc || '';
  const leadSummary = longDescText.split(/\n\n+/)[0]?.trim() || app.short_desc || app.shortDesc || '';
  const screensList = media.screens && media.screens.length > 0 ? media.screens : [];
  const safeScreenIdx = screensList.length > 0 ? Math.min(activeScreenIdx, screensList.length - 1) : 0;
  const currentScreen = screensList[safeScreenIdx] || null;
  const isRawShot = (src) => Boolean(src && src.includes('-raw'));

  const faqs = getAppFaqs(app, media);
  const safety = APP_SAFETY_META[app.id] || {
    data: 'Zero PII Collection',
    model: 'Free on Google Play',
    offline: 'Works Offline-First',
  };
  const displayCat = media.displayCategory || app.category || 'Utility';

  return (
    <div className="bg-white">
      {/* Split Light Editorial + Interactive Obsidian Showcase Header */}
      <section className="relative overflow-hidden border-b border-zinc-200 bg-zinc-50/80 py-10 sm:py-12">
        <div
          className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full opacity-15 blur-3xl"
          style={{ backgroundColor: media.accent || '#3b82f6' }}
          aria-hidden="true"
        />

        <div className="relative mx-auto w-full max-w-[1520px] px-5 sm:px-8 lg:px-12">
          <Link
            to="/apps"
            className="mb-6 inline-flex items-center gap-1.5 font-mono text-xs font-medium text-zinc-500 transition-colors hover:text-zinc-950"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to all 11 apps</span>
          </Link>

          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Left Info & Action Cluster */}
            <div className="min-w-0 lg:col-span-5">
              <div className="mb-4 flex items-center gap-4">
                <img
                  src={media.icon}
                  alt={`${app.name} app icon`}
                  width="72"
                  height="72"
                  className="h-18 w-18 shrink-0 rounded-2xl border border-zinc-200 bg-white object-cover shadow-sm"
                />
                <div className="min-w-0">
                  <div className="mb-1.5 flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-zinc-200 bg-white px-2.5 py-0.5 font-mono text-[10.5px] font-semibold text-zinc-700 uppercase shadow-2xs">
                      {media.displayCategory || app.category}
                    </span>
                    <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-mono text-[10.5px] font-semibold text-emerald-700">
                      {media.badge}
                    </span>
                  </div>
                  <p className="truncate font-mono text-xs text-zinc-500">
                    {pkg}
                    {app.version ? ` · v${app.version}` : ''}
                    {app.lastUpdated ? ` · Updated ${formatShortDate(app.lastUpdated)}` : ''}
                  </p>
                </div>
              </div>

              <h1 className="font-heading text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl lg:text-[2.65rem]">
                {app.name}
              </h1>

              <p className="mt-3 text-sm leading-relaxed text-zinc-600 sm:text-base">
                {app.short_desc || app.shortDesc}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-2.5">
                <a
                  href={playUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-zinc-950 px-5 py-3 text-xs font-semibold text-white shadow-xs transition-all hover:-translate-y-0.5 hover:bg-zinc-800 sm:text-sm"
                >
                  <Play className="h-3.5 w-3.5 fill-white" />
                  <span>Get on Google Play</span>
                </a>

                {media.toolSlug && (
                  <Link
                    to={media.toolSlug}
                    className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-3 text-xs font-semibold text-white shadow-xs transition-all hover:-translate-y-0.5 hover:from-blue-700 hover:to-indigo-700 sm:text-sm"
                  >
                    <Wrench className="h-3.5 w-3.5" />
                    <span>{media.toolCta?.replace(/\s*→$/, '') || 'Open Web Tool'}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                )}

                <Link
                  to={`/privacy?app=${app.id}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-4 py-3 text-xs font-semibold text-zinc-700 shadow-2xs transition-colors hover:border-zinc-400 hover:text-zinc-950"
                >
                  <Shield className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Privacy Policy</span>
                </Link>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-zinc-200/80 pt-5">
                {(media.techTags || []).slice(0, 4).map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-zinc-200 bg-white px-3 py-1 font-mono text-[11px] text-zinc-600"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Right Interactive Rounded Obsidian Stage */}
            {screensList.length > 0 && (
              <div className="lg:col-span-7">
                <div className="relative overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-950 p-5 text-white shadow-2xl sm:p-6">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-20 -right-16 h-64 w-64 rounded-full opacity-20 blur-3xl"
                    style={{ backgroundColor: media.accent || '#3b82f6' }}
                  />

                  <div className="relative flex flex-col items-center gap-5 sm:flex-row sm:items-stretch sm:justify-between">
                    {/* Active Enlarged Preview */}
                    <button
                      type="button"
                      onClick={() => setLightboxOpen(true)}
                      className="group relative flex flex-1 items-center justify-center rounded-2xl border border-white/10 bg-zinc-900/60 p-4 transition-colors hover:border-white/25"
                      aria-label={`Expand ${app.name} screenshot ${safeScreenIdx + 1}`}
                    >
                      {isRawShot(currentScreen) ? (
                        <div className="overflow-hidden rounded-[22px] border-[4px] border-zinc-700 bg-zinc-950 shadow-2xl">
                          <img
                            src={currentScreen}
                            alt={`${app.name} interface screen ${safeScreenIdx + 1}`}
                            width="260"
                            height="500"
                            className="block h-[300px] w-auto object-contain sm:h-[340px]"
                          />
                        </div>
                      ) : (
                        <img
                          src={currentScreen}
                          alt={`${app.name} Play Store screen ${safeScreenIdx + 1}`}
                          width="260"
                          height="500"
                          className="block h-[300px] w-auto rounded-2xl border border-zinc-800 object-contain shadow-2xl sm:h-[340px]"
                        />
                      )}

                      <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-zinc-950/85 px-2.5 py-1 font-mono text-[10.5px] text-zinc-200 opacity-85 backdrop-blur-sm transition-opacity group-hover:opacity-100">
                        <Maximize2 className="h-3 w-3" />
                        <span>Zoom</span>
                      </span>
                    </button>

                    {/* Clickable Thumbnail Selector Rail */}
                    <div className="flex shrink-0 flex-row gap-2.5 overflow-x-auto sm:w-24 sm:flex-col sm:justify-center">
                      {screensList.map((scr, idx) => {
                        const isSelected = idx === safeScreenIdx;
                        return (
                          <button
                            key={scr}
                            type="button"
                            onClick={() => setActiveScreenIdx(idx)}
                            aria-label={`View screenshot ${idx + 1}`}
                            className={`group relative shrink-0 overflow-hidden rounded-xl border-2 p-1 transition-all ${
                              isSelected
                                ? 'border-white bg-zinc-800 shadow-lg'
                                : 'border-zinc-800 bg-zinc-900/70 opacity-65 hover:border-zinc-600 hover:opacity-100'
                            }`}
                          >
                            <img
                              src={scr}
                              alt={`${app.name} thumbnail ${idx + 1}`}
                              width="72"
                              height="120"
                              loading="lazy"
                              className="h-16 w-12 rounded-lg object-cover sm:h-18 sm:w-full"
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Fullscreen Screenshot Lightbox Modal */}
      {lightboxOpen && currentScreen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/90 p-4 backdrop-blur-md sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={`${app.name} screenshot gallery`}
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close gallery"
            className="absolute top-5 right-5 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-zinc-900 text-white hover:bg-zinc-800"
          >
            <X className="h-5 w-5" />
          </button>

          <div
            className="relative flex max-h-full max-w-4xl items-center gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            {screensList.length > 1 && (
              <button
                type="button"
                aria-label="Previous screenshot"
                onClick={() =>
                  setActiveScreenIdx((i) => (i - 1 + screensList.length) % screensList.length)
                }
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 bg-zinc-900 text-white hover:bg-zinc-800"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}

            <img
              src={currentScreen}
              alt={`${app.name} fullscreen screenshot ${safeScreenIdx + 1}`}
              className="max-h-[82vh] w-auto rounded-2xl border border-zinc-700 object-contain shadow-2xl"
            />

            {screensList.length > 1 && (
              <button
                type="button"
                aria-label="Next screenshot"
                onClick={() => setActiveScreenIdx((i) => (i + 1) % screensList.length)}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 bg-zinc-900 text-white hover:bg-zinc-800"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            )}
          </div>
        </div>
      )}

      <div className="mx-auto w-full max-w-[1520px] px-5 py-10 sm:px-8 sm:py-12 lg:px-12">
        {/* Capsule Tabs */}
        <div className="mb-8 inline-flex max-w-full gap-1 overflow-x-auto rounded-full border border-zinc-200 bg-zinc-100 p-1">
          {TABS.map((tab) => {
            const count =
              tab.id === 'changelogs'
                ? changelogs.length
                : tab.id === 'features'
                ? features.length
                : tab.id === 'bugs'
                ? bugs.length
                : null;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTabChange(tab.id)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold whitespace-nowrap transition-all sm:px-5 sm:text-sm ${
                  isActive
                    ? 'bg-zinc-950 text-white shadow-2xs'
                    : 'text-zinc-600 hover:text-zinc-950'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
                {count !== null && count > 0 && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                      isActive ? 'bg-white/20 text-white' : 'bg-zinc-200/80 text-zinc-700'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-12">
              {/* Left: Scannable Summary + Key Capabilities + Per-App FAQ */}
              <div className="flex flex-col gap-7 lg:col-span-8">
                <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-xs sm:p-8">
                  <div className="mb-5 border-b border-zinc-100 pb-5">
                    <span className="font-mono text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
                      What It Does
                    </span>
                    <p className="mt-2 text-base leading-relaxed text-zinc-700">
                      {leadSummary}
                    </p>
                  </div>

                  <h2 className="mb-4 font-heading text-lg font-bold text-zinc-950">
                    Key Capabilities
                  </h2>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {featuresList.map((feature, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-2.5 rounded-2xl border border-zinc-200/80 bg-zinc-50/70 p-3.5 text-sm leading-relaxed text-zinc-700"
                      >
                        <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-600" />
                        <span>{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-xs sm:p-8">
                  <h2 className="mb-4 border-b border-zinc-100 pb-3 font-heading text-xl font-bold text-zinc-950">
                    Frequently Asked Questions
                  </h2>
                  <div className="divide-y divide-zinc-100">
                    {faqs.map((faq, idx) => {
                      const isOpen = activeFaq === idx;
                      return (
                        <div key={idx} className="py-3.5 first:pt-0 last:pb-0">
                          <button
                            type="button"
                            onClick={() => setActiveFaq(isOpen ? null : idx)}
                            aria-expanded={isOpen}
                            className="flex w-full items-center justify-between gap-3 text-left"
                          >
                            <span className="flex items-center gap-2.5 text-sm font-bold text-zinc-950 sm:text-[15px]">
                              <HelpCircle size={16} className="shrink-0 text-blue-600" />
                              <span>{faq.q}</span>
                            </span>
                            <ChevronDown
                              size={16}
                              className={`shrink-0 text-zinc-400 transition-transform duration-200 ${
                                isOpen ? 'rotate-180 text-zinc-950' : ''
                              }`}
                            />
                          </button>
                          {isOpen && (
                            <p className="mt-2.5 pl-6 text-sm leading-relaxed text-zinc-600">
                              {faq.a}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right: Safety & Specs + Pro Upgrade / Quick Feedback CTA */}
              <div className="flex flex-col gap-6 lg:col-span-4">
                <AppSpecsCard
                  appId={app.id}
                  appName={app.name}
                  category={displayCat}
                  safety={safety}
                  version={app.version}
                  versionCode={app.versionCode}
                  lastUpdated={app.lastUpdated}
                  installsLabel={app.installsLabel}
                  activeLabel={app.activeLabel}
                />

                {app.id === 'ipynb-viewer' ? (
                  <div className="rounded-3xl border border-zinc-800 bg-zinc-950 p-6 text-white shadow-lg">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 font-mono text-[10.5px] font-semibold text-amber-300 uppercase">
                      Pro Edition · 0 Trackers
                    </span>
                    <h3 className="mt-3 font-heading text-lg font-bold text-white">
                      Prefer an ad-free studio?
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                      Unlock all PDF, HTML, Python, and Markdown exports permanently with zero ad SDKs and zero <code className="font-mono text-zinc-200">AD_ID</code>.
                    </p>
                    <Link
                      to="/apps/ipynb-viewer-pro"
                      className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-white px-4 py-2.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-zinc-200"
                    >
                      <span>Explore Ipynb Viewer Pro</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                ) : (
                  <div className="rounded-3xl border border-zinc-200 bg-zinc-50/70 p-6">
                    <span className="font-mono text-[10.5px] font-semibold tracking-wider text-zinc-500 uppercase">
                      Community Loop
                    </span>
                    <h3 className="mt-1.5 font-heading text-base font-bold text-zinc-950">
                      Found a bug or missing a feature?
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-zinc-600">
                      Send suggestions or crash logs directly to the developer for the next release.
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handleTabChange('features')}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-zinc-950 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-zinc-800"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>Suggest Feature</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleTabChange('bugs')}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-800 transition-colors hover:border-zinc-400"
                      >
                        <Bug className="h-3.5 w-3.5 text-rose-600" />
                        <span>Report Bug</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
        )}

        {/* TAB 2: CHANGELOG */}
        {activeTab === 'changelogs' && (
          <div>
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="font-mono text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
                  Release History · {changelogs.length} {changelogs.length === 1 ? 'version' : 'versions'}
                </span>
                <h2 className="mt-1 font-heading text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">
                  Version Release Logs
                </h2>
              </div>

              <Link
                to="/changelogs"
                className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-4 py-2 text-xs font-semibold text-zinc-800 transition-colors hover:border-zinc-400 hover:bg-white hover:text-zinc-950"
              >
                <span>All App Releases</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <ReleaseTimeline
              changelogs={changelogs}
              showAppIdentity={false}
              emptyTitle="No Release Logs Yet"
              emptyDescription={`Version notes for ${app.name} will appear here as new updates roll out.`}
            />
          </div>
        )}

        {/* TAB 3: FEATURE SUGGESTIONS */}
        {activeTab === 'features' && (
          <FeatureBoardTab
            key={app.id}
            app={app}
            displayCat={displayCat}
            features={features}
            setFeatures={setFeatures}
            votedMap={votedMap}
            setVotedMap={setVotedMap}
            onReloadFeatures={reloadFeatures}
          />
        )}

        {/* TAB 4: BUG TRACKER */}
        {activeTab === 'bugs' && (
          <BugPortalTab
            key={app.id}
            app={app}
            bugs={bugs}
            onReloadBugs={reloadBugs}
          />
        )}
      </div>
    </div>
  );
}
