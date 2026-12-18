import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  LogOut,
  BarChart3,
  FileText,
  CheckSquare,
  Bug,
  Plus,
  Trash2,
  Edit2,
  Mail,
  RefreshCw,
  ShieldCheck,
  Eye,
  Calendar,
  Clock,
  BookOpen,
  Search,
  ArrowUpRight,
  X,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Rocket,
  TrendingUp,
} from 'lucide-react';
import { supabase } from '../supabaseClient';
import {
  getBlogs,
  addBlog,
  updateBlog,
  deleteBlog,
  getFeatureRequests,
  updateFeatureStatus,
  deleteFeatureRequest,
  getBugReports,
  updateBugStatus,
  deleteBugReport,
  getApps,
  addChangelog,
  updateChangelog,
  deleteChangelog,
  getChangelogs,
  getContactMessages,
  markMessageRead,
  deleteContactMessage,
  getResources,
  addResource,
  updateResource,
  deleteResource,
  getDailyMetrics,
  getTelemetrySyncRuns,
} from '../data/db';
import { APP_GUIDES } from '../data/appGuides';
import { STUDIO_CHANGELOGS } from '../data/studioChangelogs';
import { STUDIO_RESOURCES } from '../data/studioResources';
import { TOOLS_CATALOG } from '../data/toolsCatalog';
import { getAppMedia } from '../data/appMedia';
import { formatShortDate, getBlogSlug, slugifyBlogTitle } from '../config/site';
import { usePageMeta } from '../hooks/usePageMeta';
import { renderArticleMarkdown } from '../utils/blogMarkdown';
import CustomDropdown from '../components/CustomDropdown';
import AdminAnalyticsOverview from '../components/admin/AdminAnalyticsOverview';
import AdminLiveMetrics from '../components/admin/AdminLiveMetrics';

const FEATURE_STATUSES = ['All', 'Under Review', 'Planned', 'In Progress', 'Released', 'Rejected'];
const BUG_STATUSES = ['All', 'Open', 'Investigating', 'Fixed', 'Closed'];

const FEATURE_BADGE = {
  Released: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  'In Progress': 'border-blue-200 bg-blue-50 text-blue-700',
  Planned: 'border-violet-200 bg-violet-50 text-violet-700',
  Rejected: 'border-red-200 bg-red-50 text-red-700',
  'Under Review': 'border-amber-200 bg-amber-50 text-amber-800',
};

const BUG_BADGE = {
  Closed: 'border-zinc-200 bg-zinc-100 text-zinc-600',
  Fixed: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  Investigating: 'border-amber-200 bg-amber-50 text-amber-800',
  Open: 'border-red-200 bg-red-50 text-red-700',
};

const inputCls =
  'w-full rounded-xl border border-zinc-200 bg-zinc-50/50 px-3.5 py-2.5 text-sm text-zinc-950 transition-colors outline-none placeholder:text-zinc-400 focus:border-zinc-950 focus:bg-white focus:ring-2 focus:ring-zinc-950/10';

export default function AdminDashboard() {
  const [session, setSession] = useState(null);
  const [activeTab, setActiveTab] = useState('metrics');
  const [loading, setLoading] = useState(true);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState(null);
  const [notice, setNotice] = useState(null);
  const navigate = useNavigate();

  // Supabase Entities
  const [blogs, setBlogs] = useState([]);
  const [features, setFeatures] = useState([]);
  const [bugs, setBugs] = useState([]);
  const [apps, setApps] = useState([]);
  const [changelogs, setChangelogs] = useState([]);
  const [messages, setMessages] = useState([]);
  const [resources, setResources] = useState([]);
  const [dailyMetrics, setDailyMetrics] = useState([]);
  const [syncRuns, setSyncRuns] = useState([]);

  // Filters & Search
  const [featureFilter, setFeatureFilter] = useState('All');
  const [bugFilter, setBugFilter] = useState('All');
  const [bugSearch, setBugSearch] = useState('');
  const [changelogAppFilter, setChangelogAppFilter] = useState('all');
  const [messageFilter, setMessageFilter] = useState('All');

  // Preview Modal
  const [previewBlog, setPreviewBlog] = useState(null);

  // Blog Editor State
  const [blogFormOpen, setBlogFormOpen] = useState(false);
  const [editBlogId, setEditBlogId] = useState(null);
  const [blogTitle, setBlogTitle] = useState('');
  const [blogCategory, setBlogCategory] = useState('Android');
  const [blogContent, setBlogContent] = useState('');
  const [blogReadTime, setBlogReadTime] = useState(5);
  const [blogPublished, setBlogPublished] = useState(false);

  // Changelog Editor State
  const [changelogFormOpen, setChangelogFormOpen] = useState(false);
  const [editChangelogId, setEditChangelogId] = useState(null);
  const [changeApp, setChangeApp] = useState('');
  const [changeVersion, setChangeVersion] = useState('');
  const [changeAdded, setChangeAdded] = useState('');
  const [changeImproved, setChangeImproved] = useState('');
  const [changeFixed, setChangeFixed] = useState('');

  // Resource Editor State
  const [resourceFormOpen, setResourceFormOpen] = useState(false);
  const [editResourceId, setEditResourceId] = useState(null);
  const [resourceTitle, setResourceTitle] = useState('');
  const [resourceDescription, setResourceDescription] = useState('');
  const [resourceType, setResourceType] = useState('Cheat Sheet');
  const [resourceCategory, setResourceCategory] = useState('Android');
  const [resourceUrl, setResourceUrl] = useState('');

  usePageMeta({
    title: 'Studio Live Ops & Analytics | Solomon J',
    description: 'Private management console for releases, bug triage, feature requests, blogs & analytics.',
    path: '/admin/dashboard',
    noindex: true,
  });

  const showNotice = useCallback((type, text) => {
    setNotice({ type, text });
    setTimeout(() => {
      setNotice((prev) => (prev?.text === text ? null : prev));
    }, 3500);
  }, []);

  const loadDashboardData = useCallback(async () => {
    setLoading(true);
    try {
      const [
        blogData,
        featureData,
        bugData,
        appData,
        logsData,
        msgResult,
        resData,
        metricsRes,
        runsRes,
      ] = await Promise.all([
        getBlogs(true),
        getFeatureRequests(),
        getBugReports(),
        getApps(),
        getChangelogs('', false),
        getContactMessages(),
        getResources(),
        getDailyMetrics(45),
        getTelemetrySyncRuns(10),
      ]);

      setBlogs(blogData || []);
      setFeatures(featureData || []);
      setBugs(bugData || []);
      setApps(appData || []);
      setChangelogs(logsData || []);
      setMessages(msgResult?.data || []);
      setResources(resData || []);
      setDailyMetrics(metricsRes?.data || []);
      setSyncRuns(runsRes?.data || []);

      if (appData?.length > 0) {
        setChangeApp((prev) => prev || appData[0].id);
      }
      setLastSyncedAt(new Date());
      setHasLoaded(true);
    } catch (err) {
      console.error('Error loading admin data:', err);
      showNotice('error', 'Failed to refresh some Supabase tables.');
    }
    setLoading(false);
  }, [showNotice]);

  useEffect(() => {
    async function checkSession() {
      const { data } = await supabase.auth.getSession();
      if (!data?.session) {
        navigate('/admin-login');
      } else {
        setSession(data.session);
        loadDashboardData();
      }
    }
    checkSession();
  }, [navigate, loadDashboardData]);

  useEffect(() => {
    if (!previewBlog) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setPreviewBlog(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [previewBlog]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/admin-login');
  };

  // --- BLOG ACTIONS ---
  const openBlogForm = (blog = null) => {
    if (blog) {
      setEditBlogId(blog.id);
      setBlogTitle(blog.title);
      setBlogCategory(blog.category || 'Android');
      setBlogContent(blog.content || '');
      setBlogReadTime(blog.reading_time || 5);
      setBlogPublished(Boolean(blog.published));
    } else {
      setEditBlogId(null);
      setBlogTitle('');
      setBlogCategory('Android');
      setBlogContent('');
      setBlogReadTime(5);
      setBlogPublished(true);
    }
    setBlogFormOpen(true);
  };

  const handleBlogSubmit = async (e) => {
    e.preventDefault();
    if (!blogTitle.trim() || !blogContent.trim()) return;

    const payload = {
      title: blogTitle.trim(),
      category: blogCategory,
      content: blogContent.trim(),
      reading_time: parseInt(blogReadTime, 10) || 5,
      published: blogPublished,
    };

    const result = editBlogId
      ? await updateBlog(editBlogId, payload)
      : await addBlog(payload);

    if (!result.error) {
      setBlogFormOpen(false);
      showNotice('success', editBlogId ? 'Article updated cleanly.' : 'New article saved cleanly.');
      loadDashboardData();
    } else {
      showNotice('error', `Failed to save blog post: ${result.error.message}`);
    }
  };

  const handleDeleteBlog = async (id) => {
    if (!window.confirm('Delete this blog post permanently?')) return;
    setBlogs((prev) => prev.filter((b) => b.id !== id));
    const { error } = await deleteBlog(id);
    if (error) {
      showNotice('error', `Failed to delete blog post: ${error.message}`);
    } else {
      showNotice('success', 'Blog post deleted.');
    }
    loadDashboardData();
  };

  // --- FEATURE ACTIONS ---
  const handleFeatureStatus = async (id, status) => {
    const { error } = await updateFeatureStatus(id, status);
    if (!error) {
      showNotice('success', `Feature status updated to "${status}".`);
      loadDashboardData();
    } else {
      showNotice('error', 'Failed to update feature status.');
    }
  };

  const handleDeleteFeature = async (id) => {
    if (!window.confirm('Delete this feature request?')) return;
    setFeatures((prev) => prev.filter((f) => f.id !== id));
    const { error } = await deleteFeatureRequest(id);
    if (error) {
      showNotice('error', `Failed to delete feature: ${error.message}`);
    } else {
      showNotice('success', 'Feature ticket removed.');
    }
    loadDashboardData();
  };

  // --- BUG ACTIONS ---
  const handleBugStatus = async (id, status) => {
    const { error } = await updateBugStatus(id, status);
    if (!error) {
      showNotice('success', `Bug marked as "${status}".`);
      loadDashboardData();
    } else {
      showNotice('error', 'Failed to update bug status.');
    }
  };

  const handleDeleteBug = async (id) => {
    if (!window.confirm('Delete this bug report?')) return;
    setBugs((prev) => prev.filter((b) => b.id !== id));
    const { error } = await deleteBugReport(id);
    if (error) {
      showNotice('error', `Failed to delete bug: ${error.message}`);
    } else {
      showNotice('success', 'Bug report deleted.');
    }
    loadDashboardData();
  };

  // --- CHANGELOG ACTIONS ---
  const openChangelogForm = (log = null) => {
    if (log) {
      setEditChangelogId(log.id);
      setChangeApp(log.app_id);
      setChangeVersion(log.version);
      setChangeAdded(log.added ? log.added.join(', ') : '');
      setChangeImproved(log.improved ? log.improved.join(', ') : '');
      setChangeFixed(log.fixed ? log.fixed.join(', ') : '');
    } else {
      setEditChangelogId(null);
      setChangeApp(apps.length > 0 ? apps[0].id : '');
      setChangeVersion('');
      setChangeAdded('');
      setChangeImproved('');
      setChangeFixed('');
    }
    setActiveTab('changelogs');
    setChangelogFormOpen(true);
  };

  const splitChangeList = (val) =>
    val
      .split(/\n|,(?=\s*[^,])/)
      .map((s) => s.trim())
      .filter(Boolean);

  const handleChangelogSubmit = async (e) => {
    e.preventDefault();
    if (!changeVersion.trim() || !changeApp) return;

    const payload = {
      app_id: changeApp,
      version: changeVersion.trim(),
      added: splitChangeList(changeAdded),
      improved: splitChangeList(changeImproved),
      fixed: splitChangeList(changeFixed),
      release_date: new Date().toISOString().split('T')[0],
    };

    const result = editChangelogId
      ? await updateChangelog(editChangelogId, payload)
      : await addChangelog(payload);

    if (!result.error) {
      setChangelogFormOpen(false);
      setEditChangelogId(null);
      setChangeVersion('');
      setChangeAdded('');
      setChangeImproved('');
      setChangeFixed('');
      showNotice('success', editChangelogId ? 'Release log updated.' : 'Release log published live!');
      loadDashboardData();
    } else {
      showNotice('error', result.error.message || 'Failed to save release log.');
    }
  };

  const handleDeleteChangelog = async (id) => {
    if (!window.confirm('Delete this changelog version entry?')) return;
    setChangelogs((prev) => prev.filter((log) => log.id !== id));
    const { error } = await deleteChangelog(id);
    if (error) {
      showNotice('error', `Failed to delete changelog: ${error.message}`);
    } else {
      showNotice('success', 'Release log deleted.');
    }
    loadDashboardData();
  };

  // --- MESSAGE ACTIONS ---
  const handleMarkMessageRead = async (id, isRead) => {
    const { error } = await markMessageRead(id, isRead);
    if (!error) {
      loadDashboardData();
    } else {
      showNotice('error', 'Failed to update message status.');
    }
  };

  const handleDeleteMessage = async (id) => {
    if (!window.confirm('Delete this message permanently?')) return;
    setMessages((prev) => prev.filter((msg) => msg.id !== id));
    const { error } = await deleteContactMessage(id);
    if (error) {
      showNotice('error', `Failed to delete message: ${error.message}`);
    } else {
      showNotice('success', 'Message removed from inbox.');
    }
    loadDashboardData();
  };

  // --- RESOURCE ACTIONS ---
  const openResourceForm = (resource = null) => {
    if (resource) {
      setEditResourceId(resource.id);
      setResourceTitle(resource.title);
      setResourceDescription(resource.description || '');
      setResourceType(resource.type || 'Cheat Sheet');
      setResourceCategory(resource.category || 'Android');
      setResourceUrl(resource.url || '');
    } else {
      setEditResourceId(null);
      setResourceTitle('');
      setResourceDescription('');
      setResourceType('Cheat Sheet');
      setResourceCategory('Android');
      setResourceUrl('');
    }
    setResourceFormOpen(true);
  };

  const handleResourceSubmit = async (e) => {
    e.preventDefault();
    if (!resourceTitle.trim() || !resourceUrl.trim()) return;

    const payload = {
      title: resourceTitle.trim(),
      description: resourceDescription.trim(),
      type: resourceType,
      category: resourceCategory,
      url: resourceUrl.trim(),
    };

    const result = editResourceId
      ? await updateResource(editResourceId, payload)
      : await addResource(payload);

    if (!result.error) {
      setResourceFormOpen(false);
      setEditResourceId(null);
      setResourceTitle('');
      setResourceDescription('');
      setResourceUrl('');
      showNotice('success', editResourceId ? 'Resource updated.' : 'Resource added live!');
      loadDashboardData();
    } else {
      showNotice('error', result.error.message || 'Failed to save resource.');
    }
  };

  const handleDeleteResource = async (id) => {
    if (!window.confirm('Delete this resource permanently?')) return;
    setResources((prev) => prev.filter((r) => r.id !== id));
    const { error } = await deleteResource(id);
    if (error) {
      showNotice('error', `Failed to delete resource: ${error.message}`);
    } else {
      showNotice('success', 'Resource deleted.');
    }
    loadDashboardData();
  };

  // Derived Collections
  const openBugCount = useMemo(
    () => bugs.filter((b) => b.status === 'Open' || b.status === 'Investigating').length,
    [bugs]
  );
  const unreadCount = useMemo(() => messages.filter((m) => !m.is_read).length, [messages]);

  const filteredFeatures = useMemo(
    () => (featureFilter === 'All' ? features : features.filter((f) => f.status === featureFilter)),
    [features, featureFilter]
  );

  const filteredBugs = useMemo(() => {
    const q = bugSearch.trim().toLowerCase();
    return bugs.filter((b) => {
      const matchesStatus = bugFilter === 'All' || b.status === bugFilter;
      const matchesQuery =
        !q ||
        (b.description || '').toLowerCase().includes(q) ||
        (b.apps?.name || '').toLowerCase().includes(q) ||
        (b.device || '').toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [bugs, bugFilter, bugSearch]);

  const filteredChangelogs = useMemo(
    () =>
      changelogAppFilter === 'all'
        ? changelogs
        : changelogs.filter((c) => c.app_id === changelogAppFilter),
    [changelogs, changelogAppFilter]
  );

  const baselineChangelogs = useMemo(
    () =>
      changelogAppFilter === 'all'
        ? STUDIO_CHANGELOGS
        : STUDIO_CHANGELOGS.filter((c) => c.app_id === changelogAppFilter),
    [changelogAppFilter]
  );

  const analyticsChangelogs = useMemo(() => {
    const merged = new Map();
    for (const item of [...changelogs, ...STUDIO_CHANGELOGS]) {
      const key = `${item.app_id}::${String(item.version || '').trim().toLowerCase()}`;
      if (!merged.has(key)) merged.set(key, item);
    }
    return Array.from(merged.values());
  }, [changelogs]);

  const filteredMessages = useMemo(
    () => (messageFilter === 'Unread' ? messages.filter((m) => !m.is_read) : messages),
    [messages, messageFilter]
  );

  const navItems = [
    { id: 'metrics', label: 'Live Metrics', icon: TrendingUp, count: null },
    { id: 'overview', label: 'Analytics & Ops', icon: BarChart3, count: null },
    {
      id: 'bugs',
      label: 'Bug Triage',
      icon: Bug,
      count: bugs.length,
      alert: openBugCount > 0 ? openBugCount : null,
    },
    { id: 'features', label: 'Feature Board', icon: CheckSquare, count: features.length },
    { id: 'changelogs', label: 'Release Logs', icon: Rocket, count: analyticsChangelogs.length },
    { id: 'blogs', label: 'Blog & Notes', icon: FileText, count: blogs.length },
    { id: 'resources', label: 'Resources', icon: BookOpen, count: resources.length },
    {
      id: 'messages',
      label: 'Contact Inbox',
      icon: Mail,
      count: messages.length,
      alert: unreadCount > 0 ? unreadCount : null,
    },
  ];

  if (loading && !session) {
    return (
      <div className="bg-white py-32 text-center">
        <div className="loading-spinner" />
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-80px)] bg-zinc-50/70 py-8 sm:py-10">
      <div className="mx-auto w-full max-w-[1520px] px-5 sm:px-8 lg:px-12">
        {/* Toast Notice */}
        {notice && (
          <div
            className={`fixed right-5 bottom-5 z-50 flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-xs font-semibold shadow-xl ${
              notice.type === 'error'
                ? 'border-red-200 bg-red-50 text-red-700'
                : 'border-emerald-200 bg-zinc-950 text-white'
            }`}
          >
            {notice.type === 'error' ? (
              <AlertCircle className="h-4 w-4 text-red-600" />
            ) : (
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            )}
            <span>{notice.text}</span>
          </div>
        )}

        {/* Obsidian Studio Command Header */}
        <header className="mb-7 overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-950 p-6 text-white shadow-lg sm:p-8">
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 font-mono text-[10.5px] font-semibold tracking-wider text-emerald-300 uppercase">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  LIVE OPS CONSOLE
                </span>
                {session?.user?.email && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900 px-3 py-1 font-mono text-[10.5px] text-zinc-300">
                    <ShieldCheck className="h-3 w-3 text-zinc-400" />
                    {session.user.email}
                  </span>
                )}
                {lastSyncedAt && (
                  <span className="font-mono text-[11px] text-zinc-500">
                    Synced {lastSyncedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                )}
              </div>

              <h1 className="mt-3 font-heading text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Solomon J &mdash; Studio Control &amp; Telemetry
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                to="/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-900 px-4 py-2 text-xs font-semibold text-zinc-200 transition-colors hover:border-zinc-500 hover:text-white"
              >
                <span>Live Site</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>

              <button
                type="button"
                onClick={loadDashboardData}
                disabled={loading}
                className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:border-zinc-500"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
                <span>Reload</span>
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-red-500"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </header>

        {/* Responsive Rail + Main Content */}
        <div className="flex flex-col gap-7 lg:flex-row lg:items-start">
          {/* Navigation Rail */}
          <aside className="w-full shrink-0 lg:sticky lg:top-24 lg:w-64">
            <nav className="flex gap-2 overflow-x-auto rounded-3xl border border-zinc-200 bg-white p-2 shadow-xs lg:flex-col lg:p-3">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`flex shrink-0 items-center justify-between gap-2.5 rounded-2xl px-3.5 py-2.5 text-xs font-semibold transition-all ${
                      isActive
                        ? 'bg-zinc-950 text-white shadow-xs'
                        : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon
                        className={`h-4 w-4 ${isActive ? 'text-emerald-400' : 'text-zinc-400'}`}
                      />
                      <span>{item.label}</span>
                    </span>

                    <span className="flex items-center gap-1.5">
                      {item.alert && (
                        <span className="rounded-full bg-red-500 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                          {item.alert}
                        </span>
                      )}
                      {item.count !== null && (
                        <span
                          className={`rounded-full px-2 py-0.5 font-mono text-[10.5px] font-semibold ${
                            isActive ? 'bg-zinc-800 text-zinc-200' : 'bg-zinc-100 text-zinc-600'
                          }`}
                        >
                          {item.count}
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Main Tab Content */}
          <main className="min-w-0 flex-1">
            {loading && !hasLoaded ? (
              <div className="flex min-h-[420px] flex-col items-center justify-center rounded-3xl border border-zinc-200 bg-white">
                <div className="loading-spinner mb-3" />
                <span className="font-mono text-xs text-zinc-500">
                  Syncing Supabase studio telemetry...
                </span>
              </div>
            ) : (
              <>
                {/* 0. LIVE PLAY + ADMOB + UNITY METRICS */}
                {activeTab === 'metrics' && (
                  <AdminLiveMetrics
                    metrics={dailyMetrics}
                    syncRuns={syncRuns}
                    apps={apps}
                    loading={loading}
                    onRefresh={loadDashboardData}
                  />
                )}

                {/* 1. ANALYTICS & OVERVIEW */}
                {activeTab === 'overview' && (
                  <AdminAnalyticsOverview
                    blogs={blogs}
                    staticGuides={APP_GUIDES}
                    apps={apps}
                    features={features}
                    bugs={bugs}
                    changelogs={analyticsChangelogs}
                    messages={messages}
                    resources={resources}
                    toolsCount={TOOLS_CATALOG.length}
                    onNavigateTab={setActiveTab}
                    onOpenNewChangelog={() => openChangelogForm()}
                  />
                )}

                {/* 2. BUG TRIAGE */}
                {activeTab === 'bugs' && (
                  <div className="space-y-5">
                    <div className="flex flex-col justify-between gap-4 rounded-3xl border border-zinc-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center">
                      <div>
                        <h2 className="font-heading text-xl font-bold text-zinc-950">Bug Triage</h2>
                        <p className="mt-0.5 text-xs text-zinc-500">
                          Review user-reported crashes, inspect logs, and update live ticket status.
                        </p>
                      </div>

                      <div className="relative w-full sm:w-64">
                        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                        <input
                          type="text"
                          value={bugSearch}
                          onChange={(e) => setBugSearch(e.target.value)}
                          placeholder="Search bug, app, device..."
                          className="w-full rounded-xl border border-zinc-200 bg-zinc-50 py-2 pr-3 pl-9 text-xs text-zinc-950 outline-none focus:border-zinc-950 focus:bg-white"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {BUG_STATUSES.map((status) => {
                        const count =
                          status === 'All'
                            ? bugs.length
                            : bugs.filter((b) => b.status === status).length;
                        return (
                          <button
                            key={status}
                            type="button"
                            onClick={() => setBugFilter(status)}
                            className={`rounded-full border px-3.5 py-1.5 font-mono text-xs font-semibold transition-colors ${
                              bugFilter === status
                                ? 'border-zinc-950 bg-zinc-950 text-white'
                                : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-400 hover:text-zinc-950'
                            }`}
                          >
                            {status} ({count})
                          </button>
                        );
                      })}
                    </div>

                    {filteredBugs.length === 0 ? (
                      <div className="rounded-3xl border border-zinc-200 bg-white py-14 text-center text-sm text-zinc-500">
                        No bug reports match the selected filter.
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {filteredBugs.map((b) => (
                          <div
                            key={b.id}
                            className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-xs"
                          >
                            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="rounded-full border border-zinc-200 bg-zinc-100 px-3 py-1 font-mono text-[11px] font-semibold text-zinc-800">
                                  {b.apps?.name || b.app_id || 'General'}
                                </span>
                                <span
                                  className={`rounded-full border px-2.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase ${
                                    BUG_BADGE[b.status] || BUG_BADGE.Open
                                  }`}
                                >
                                  {b.status}
                                </span>
                                <span className="font-mono text-[11px] text-zinc-500">
                                  v{b.app_version || '—'} &middot; {b.device || 'Unknown Device'}{' '}
                                  &middot; Android {b.android_version || '—'}
                                </span>
                              </div>

                              <div className="flex items-center gap-2">
                                <div className="w-40">
                                  <CustomDropdown
                                    options={BUG_STATUSES.slice(1)}
                                    value={b.status}
                                    onChange={(val) => handleBugStatus(b.id, val)}
                                  />
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteBug(b.id)}
                                  aria-label="Delete bug report"
                                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-200 text-red-600 transition-colors hover:border-red-200 hover:bg-red-50"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </div>

                            <p className="text-sm leading-relaxed whitespace-pre-wrap text-zinc-800">
                              {b.description}
                            </p>

                            {b.logs && (
                              <div className="mt-4 overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950">
                                <div className="border-b border-zinc-800 px-4 py-2 font-mono text-[10.5px] font-semibold text-zinc-400 uppercase">
                                  Stack Trace / System Logs
                                </div>
                                <pre className="max-h-56 overflow-auto p-4 font-mono text-xs leading-relaxed text-emerald-300">
                                  {b.logs}
                                </pre>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* 3. FEATURE BOARD */}
                {activeTab === 'features' && (
                  <div className="space-y-5">
                    <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-xs">
                      <h2 className="font-heading text-xl font-bold text-zinc-950">
                        Feature Suggestions &amp; Roadmap
                      </h2>
                      <p className="mt-0.5 text-xs text-zinc-500">
                        Promote community ideas onto your public Roadmap or mark shipped updates as Released.
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {FEATURE_STATUSES.map((status) => {
                        const count =
                          status === 'All'
                            ? features.length
                            : features.filter((f) => f.status === status).length;
                        return (
                          <button
                            key={status}
                            type="button"
                            onClick={() => setFeatureFilter(status)}
                            className={`rounded-full border px-3.5 py-1.5 font-mono text-xs font-semibold transition-colors ${
                              featureFilter === status
                                ? 'border-zinc-950 bg-zinc-950 text-white'
                                : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-400 hover:text-zinc-950'
                            }`}
                          >
                            {status} ({count})
                          </button>
                        );
                      })}
                    </div>

                    {filteredFeatures.length === 0 ? (
                      <div className="rounded-3xl border border-zinc-200 bg-white py-14 text-center text-sm text-zinc-500">
                        No feature requests match this status.
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {filteredFeatures.map((f) => (
                          <div
                            key={f.id}
                            className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-xs"
                          >
                            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="rounded-full border border-zinc-200 bg-zinc-100 px-3 py-1 font-mono text-[11px] font-semibold text-zinc-800">
                                  {f.apps?.name || 'General'}
                                </span>
                                <span
                                  className={`rounded-full border px-2.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase ${
                                    FEATURE_BADGE[f.status] || FEATURE_BADGE['Under Review']
                                  }`}
                                >
                                  {f.status}
                                </span>
                                <span className="rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-0.5 font-mono text-[11px] font-bold text-zinc-950">
                                  {f.votes || 0} votes
                                </span>
                              </div>

                              <div className="flex items-center gap-2">
                                <div className="w-44">
                                  <CustomDropdown
                                    options={FEATURE_STATUSES.slice(1)}
                                    value={f.status}
                                    onChange={(val) => handleFeatureStatus(f.id, val)}
                                  />
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteFeature(f.id)}
                                  aria-label="Delete feature request"
                                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-200 text-red-600 transition-colors hover:border-red-200 hover:bg-red-50"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </div>

                            <h3 className="font-heading text-lg font-bold text-zinc-950">
                              {f.title}
                            </h3>
                            <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">
                              {f.description}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* 4. RELEASE CHANGELOGS */}
                {activeTab === 'changelogs' && (
                  <div className="space-y-5">
                    {changelogFormOpen ? (
                      <form
                        onSubmit={handleChangelogSubmit}
                        className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-xs sm:p-8"
                      >
                        <div className="mb-6 flex items-center justify-between">
                          <h2 className="font-heading text-xl font-bold text-zinc-950">
                            {editChangelogId ? 'Edit Release Note' : 'Publish Release Note'}
                          </h2>
                          <button
                            type="button"
                            onClick={() => {
                              setChangelogFormOpen(false);
                              setEditChangelogId(null);
                            }}
                            className="rounded-full p-2 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-800"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div>
                            <label className="mb-1.5 block font-mono text-[11px] font-semibold text-zinc-600 uppercase">
                              Target App
                            </label>
                            <CustomDropdown
                              options={apps.map((app) => ({ value: app.id, label: app.name }))}
                              value={changeApp}
                              onChange={setChangeApp}
                            />
                          </div>
                          <div>
                            <label className="mb-1.5 block font-mono text-[11px] font-semibold text-zinc-600 uppercase">
                              Version String
                            </label>
                            <input
                              type="text"
                              required
                              placeholder="e.g. 3.0.1"
                              value={changeVersion}
                              onChange={(e) => setChangeVersion(e.target.value)}
                              className={inputCls}
                            />
                          </div>
                        </div>

                        <div className="space-y-4">
                          <div>
                            <label className="mb-1.5 block font-mono text-[11px] font-semibold text-zinc-600 uppercase">
                              Features Added (comma or newline separated)
                            </label>
                            <textarea
                              rows={2}
                              value={changeAdded}
                              onChange={(e) => setChangeAdded(e.target.value)}
                              placeholder="Offline Chart Export, Google Drive Picker"
                              className={inputCls}
                            />
                          </div>
                          <div>
                            <label className="mb-1.5 block font-mono text-[11px] font-semibold text-zinc-600 uppercase">
                              Improvements (comma or newline separated)
                            </label>
                            <textarea
                              rows={2}
                              value={changeImproved}
                              onChange={(e) => setChangeImproved(e.target.value)}
                              placeholder="Faster notebook parser, Smaller APK footprint"
                              className={inputCls}
                            />
                          </div>
                          <div>
                            <label className="mb-1.5 block font-mono text-[11px] font-semibold text-zinc-600 uppercase">
                              Bug Fixes (comma or newline separated)
                            </label>
                            <textarea
                              rows={2}
                              value={changeFixed}
                              onChange={(e) => setChangeFixed(e.target.value)}
                              placeholder="Fixed dark mode contrast in tables"
                              className={inputCls}
                            />
                          </div>
                        </div>

                        <div className="mt-6 flex justify-end gap-2.5">
                          <button
                            type="button"
                            onClick={() => {
                              setChangelogFormOpen(false);
                              setEditChangelogId(null);
                            }}
                            className="rounded-full border border-zinc-200 px-5 py-2.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="rounded-full bg-zinc-950 px-5 py-2.5 text-xs font-semibold text-white hover:bg-zinc-800"
                          >
                            {editChangelogId ? 'Save Changes' : 'Publish Release Log'}
                          </button>
                        </div>
                      </form>
                    ) : (
                      <>
                        <div className="flex flex-col justify-between gap-4 rounded-3xl border border-zinc-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center">
                          <div>
                            <h2 className="font-heading text-xl font-bold text-zinc-950">
                              Release Changelogs ({filteredChangelogs.length})
                            </h2>
                            <p className="mt-0.5 text-xs text-zinc-500">
                              Appears immediately on /changelogs and individual /apps/:id pages.
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-3">
                            <div className="w-52">
                              <CustomDropdown
                                options={[
                                  { value: 'all', label: 'All Apps' },
                                  ...apps.map((a) => ({ value: a.id, label: a.name })),
                                ]}
                                value={changelogAppFilter}
                                onChange={setChangelogAppFilter}
                              />
                            </div>
                            <button
                              type="button"
                              onClick={() => openChangelogForm()}
                              className="inline-flex items-center gap-1.5 rounded-full bg-zinc-950 px-4 py-2.5 text-xs font-semibold text-white hover:bg-zinc-800"
                            >
                              <Plus className="h-3.5 w-3.5" />
                              <span>Publish Release</span>
                            </button>
                          </div>
                        </div>

                        <div className="space-y-3.5">
                          {filteredChangelogs.length === 0 ? (
                            <div className="rounded-3xl border border-dashed border-zinc-200 bg-zinc-50/70 p-6 text-center text-xs text-zinc-500">
                              No post-baseline Supabase release entries yet — click{' '}
                              <strong className="font-semibold text-zinc-800">Publish Release</strong> above to add one live, or review the bundled baseline releases below.
                            </div>
                          ) : (
                            filteredChangelogs.map((log) => {
                              const media = getAppMedia({ id: log.app_id });
                              return (
                                <div
                                  key={log.id}
                                  className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-xs"
                                >
                                  <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div className="flex items-center gap-3">
                                      <img
                                        src={media.icon}
                                        alt={log.apps?.name || log.app_id}
                                        className="h-9 w-9 rounded-xl border border-zinc-200 object-cover"
                                      />
                                      <div>
                                        <div className="flex items-center gap-2">
                                          <h3 className="font-heading text-base font-bold text-zinc-950">
                                            {log.apps?.name || log.app_id}
                                          </h3>
                                          <span className="rounded-full bg-zinc-950 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-300">
                                            v{log.version}
                                          </span>
                                          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-700 uppercase">
                                            Supabase Live
                                          </span>
                                        </div>
                                        <p className="mt-0.5 font-mono text-[11px] text-zinc-500">
                                          Released {formatShortDate(log.release_date)}
                                        </p>
                                      </div>
                                    </div>

                                    <div className="flex items-center gap-2">
                                      <button
                                        type="button"
                                        onClick={() => openChangelogForm(log)}
                                        className="inline-flex items-center gap-1 rounded-full border border-zinc-200 px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:border-zinc-400 hover:text-zinc-950"
                                      >
                                        <Edit2 className="h-3 w-3" />
                                        <span>Edit</span>
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteChangelog(log.id)}
                                        className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                                      >
                                        <Trash2 className="h-3 w-3" />
                                        <span>Delete</span>
                                      </button>
                                    </div>
                                  </div>

                                  {(log.added?.length > 0 ||
                                    log.improved?.length > 0 ||
                                    log.fixed?.length > 0) && (
                                    <div className="mt-3 flex flex-wrap gap-1.5 border-t border-zinc-100 pt-3">
                                      {(log.added || []).map((t, i) => (
                                        <span
                                          key={`add-${i}`}
                                          className="rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-800"
                                        >
                                          + {t}
                                        </span>
                                      ))}
                                      {(log.improved || []).map((t, i) => (
                                        <span
                                          key={`imp-${i}`}
                                          className="rounded-lg border border-blue-200 bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-800"
                                        >
                                          &uarr; {t}
                                        </span>
                                      ))}
                                      {(log.fixed || []).map((t, i) => (
                                        <span
                                          key={`fix-${i}`}
                                          className="rounded-lg border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800"
                                        >
                                          Fix: {t}
                                        </span>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              );
                            })
                          )}
                        </div>

                        {/* Bundled Verified Studio Baseline Releases */}
                        <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-xs">
                          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-zinc-100 pb-3">
                            <div>
                              <h3 className="font-heading text-base font-bold text-zinc-950">
                                Verified Repo &amp; Play Store Baseline ({baselineChangelogs.length})
                              </h3>
                              <p className="text-xs text-zinc-500">
                                Synced from <code className="font-mono text-zinc-700">studioChangelogs.js</code> (legacy 2026-07-13 placeholder rows are automatically excluded on public pages).
                              </p>
                            </div>
                          </div>
                          <div className="space-y-3">
                            {baselineChangelogs.map((log) => {
                              const media = getAppMedia({ id: log.app_id });
                              return (
                                <div
                                  key={log.id}
                                  className="rounded-2xl border border-zinc-200 bg-zinc-50/60 p-4"
                                >
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div className="flex items-center gap-2.5">
                                      <img
                                        src={media.icon}
                                        alt={log.apps?.name || log.app_id}
                                        className="h-8 w-8 rounded-xl border border-zinc-200 bg-white object-cover"
                                      />
                                      <div>
                                        <div className="flex flex-wrap items-center gap-2">
                                          <span className="font-heading text-sm font-bold text-zinc-950">
                                            {log.apps?.name || log.app_id}
                                          </span>
                                          <span className="rounded-full bg-zinc-950 px-2 py-0.5 font-mono text-[10.5px] font-semibold text-emerald-300">
                                            v{log.version}
                                          </span>
                                          {log.buildCode && (
                                            <span className="rounded-full border border-zinc-200 bg-white px-2 py-0.5 font-mono text-[10px] text-zinc-500">
                                              Code {log.buildCode}
                                            </span>
                                          )}
                                        </div>
                                        <p className="font-mono text-[10.5px] text-zinc-500">
                                          Released {formatShortDate(log.release_date)}
                                        </p>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                )}

                {/* 5. BLOG & DEV NOTES */}
                {activeTab === 'blogs' && (
                  <div className="space-y-5">
                    {blogFormOpen ? (
                      <form
                        onSubmit={handleBlogSubmit}
                        className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-xs sm:p-8"
                      >
                        <div className="mb-6 flex items-center justify-between">
                          <div>
                            <h2 className="font-heading text-xl font-bold text-zinc-950">
                              {editBlogId ? 'Edit Dev Note / Article' : 'Compose New Article'}
                            </h2>
                            {blogTitle.trim() && (
                              <p className="mt-1 font-mono text-[11px] text-zinc-500">
                                Public URL: /blog/{slugifyBlogTitle(blogTitle)}
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => setBlogFormOpen(false)}
                            className="rounded-full p-2 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-800"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div>
                            <label className="mb-1.5 block font-mono text-[11px] font-semibold text-zinc-600 uppercase">
                              Article Title
                            </label>
                            <input
                              type="text"
                              required
                              value={blogTitle}
                              onChange={(e) => setBlogTitle(e.target.value)}
                              placeholder="e.g. Profiling LazyColumn Recomposition in Compose"
                              className={inputCls}
                            />
                          </div>

                          <div>
                            <label className="mb-1.5 block font-mono text-[11px] font-semibold text-zinc-600 uppercase">
                              Category
                            </label>
                            <CustomDropdown
                              options={[
                                'Android',
                                'AI',
                                'Automation',
                                'General',
                                'App Guide',
                                'Trending',
                              ]}
                              value={blogCategory}
                              onChange={setBlogCategory}
                            />
                          </div>
                        </div>

                        <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div>
                            <label className="mb-1.5 block font-mono text-[11px] font-semibold text-zinc-600 uppercase">
                              Read Time (Minutes)
                            </label>
                            <input
                              type="number"
                              required
                              min={1}
                              value={blogReadTime}
                              onChange={(e) => setBlogReadTime(e.target.value)}
                              className={inputCls}
                            />
                          </div>

                          <div className="flex items-end pb-2">
                            <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-zinc-950">
                              <input
                                type="checkbox"
                                checked={blogPublished}
                                onChange={(e) => setBlogPublished(e.target.checked)}
                                className="h-4 w-4 rounded border-zinc-300 accent-zinc-950"
                              />
                              <span>Published Publicly</span>
                            </label>
                          </div>
                        </div>

                        <div>
                          <label className="mb-1.5 block font-mono text-[11px] font-semibold text-zinc-600 uppercase">
                            Markdown Content (headings, tables, code blocks, images supported)
                          </label>
                          <textarea
                            rows={14}
                            required
                            value={blogContent}
                            onChange={(e) => setBlogContent(e.target.value)}
                            placeholder="Write article Markdown here..."
                            className={`${inputCls} font-mono text-xs leading-relaxed`}
                          />
                        </div>

                        <div className="mt-6 flex justify-end gap-2.5">
                          <button
                            type="button"
                            onClick={() => setBlogFormOpen(false)}
                            className="rounded-full border border-zinc-200 px-5 py-2.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="rounded-full bg-zinc-950 px-5 py-2.5 text-xs font-semibold text-white hover:bg-zinc-800"
                          >
                            Save Article
                          </button>
                        </div>
                      </form>
                    ) : (
                      <>
                        <div className="flex flex-col justify-between gap-4 rounded-3xl border border-zinc-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center">
                          <div>
                            <h2 className="font-heading text-xl font-bold text-zinc-950">
                              Supabase Blog Articles ({blogs.length})
                            </h2>
                            <p className="mt-0.5 text-xs text-zinc-500">
                              Live editable posts in Supabase + {APP_GUIDES.length} static guides synced via Git.
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => openBlogForm()}
                            className="inline-flex items-center gap-1.5 rounded-full bg-zinc-950 px-4 py-2.5 text-xs font-semibold text-white hover:bg-zinc-800"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            <span>Compose Article</span>
                          </button>
                        </div>

                        <div className="space-y-3.5">
                          {blogs.map((b) => {
                            const slug = getBlogSlug(b);
                            return (
                              <div
                                key={b.id}
                                className="flex flex-col justify-between gap-4 rounded-3xl border border-zinc-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center"
                              >
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <h3 className="font-heading text-base font-bold text-zinc-950">
                                      {b.title}
                                    </h3>
                                    <span
                                      className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                                        b.published
                                          ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                          : 'border-zinc-200 bg-zinc-100 text-zinc-600'
                                      }`}
                                    >
                                      {b.published ? 'Published' : 'Draft'}
                                    </span>
                                  </div>
                                  <p className="mt-1 truncate font-mono text-[11px] text-zinc-500">
                                    {b.category} &middot; /blog/{slug} &middot; {b.likes || 0} likes
                                  </p>
                                </div>

                                <div className="flex shrink-0 flex-wrap items-center gap-2">
                                  {b.published && (
                                    <Link
                                      to={`/blog/${slug}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 rounded-full border border-zinc-200 px-3 py-1.5 text-xs font-semibold text-blue-600 hover:border-blue-300"
                                    >
                                      <span>Open</span>
                                      <ArrowUpRight className="h-3 w-3" />
                                    </Link>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => setPreviewBlog(b)}
                                    className="inline-flex items-center gap-1 rounded-full border border-zinc-200 px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:border-zinc-400 hover:text-zinc-950"
                                  >
                                    <Eye className="h-3 w-3" />
                                    <span>Preview</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => openBlogForm(b)}
                                    className="inline-flex items-center gap-1 rounded-full border border-zinc-200 px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:border-zinc-400 hover:text-zinc-950"
                                  >
                                    <Edit2 className="h-3 w-3" />
                                    <span>Edit</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteBlog(b.id)}
                                    className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                                  >
                                    <Trash2 className="h-3 w-3" />
                                    <span>Delete</span>
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </>
                    )}
                  </div>
                )}

                {/* 6. RESOURCES */}
                {activeTab === 'resources' && (
                  <div className="space-y-5">
                    {resourceFormOpen ? (
                      <form
                        onSubmit={handleResourceSubmit}
                        className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-xs sm:p-8"
                      >
                        <div className="mb-6 flex items-center justify-between">
                          <h2 className="font-heading text-xl font-bold text-zinc-950">
                            {editResourceId ? 'Edit Resource' : 'Add Developer Resource'}
                          </h2>
                          <button
                            type="button"
                            onClick={() => {
                              setResourceFormOpen(false);
                              setEditResourceId(null);
                            }}
                            className="rounded-full p-2 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-800"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="space-y-4">
                          <div>
                            <label className="mb-1.5 block font-mono text-[11px] font-semibold text-zinc-600 uppercase">
                              Resource Title
                            </label>
                            <input
                              type="text"
                              required
                              placeholder="e.g. Kotlin Coroutines Cheat Sheet"
                              value={resourceTitle}
                              onChange={(e) => setResourceTitle(e.target.value)}
                              className={inputCls}
                            />
                          </div>

                          <div>
                            <label className="mb-1.5 block font-mono text-[11px] font-semibold text-zinc-600 uppercase">
                              Description
                            </label>
                            <textarea
                              rows={3}
                              required
                              placeholder="Summary of the repository, boilerplate or cheat sheet..."
                              value={resourceDescription}
                              onChange={(e) => setResourceDescription(e.target.value)}
                              className={inputCls}
                            />
                          </div>

                          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                              <label className="mb-1.5 block font-mono text-[11px] font-semibold text-zinc-600 uppercase">
                                Type
                              </label>
                              <CustomDropdown
                                options={['Cheat Sheet', 'Repository', 'Template', 'PDF']}
                                value={resourceType}
                                onChange={setResourceType}
                              />
                            </div>
                            <div>
                              <label className="mb-1.5 block font-mono text-[11px] font-semibold text-zinc-600 uppercase">
                                Category
                              </label>
                              <CustomDropdown
                                options={['Android', 'Automation', 'AI', 'Other']}
                                value={resourceCategory}
                                onChange={setResourceCategory}
                              />
                            </div>
                          </div>

                          <div>
                            <label className="mb-1.5 block font-mono text-[11px] font-semibold text-zinc-600 uppercase">
                              Destination URL
                            </label>
                            <input
                              type="url"
                              required
                              placeholder="https://github.com/..."
                              value={resourceUrl}
                              onChange={(e) => setResourceUrl(e.target.value)}
                              className={inputCls}
                            />
                          </div>
                        </div>

                        <div className="mt-6 flex justify-end gap-2.5">
                          <button
                            type="button"
                            onClick={() => {
                              setResourceFormOpen(false);
                              setEditResourceId(null);
                            }}
                            className="rounded-full border border-zinc-200 px-5 py-2.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="rounded-full bg-zinc-950 px-5 py-2.5 text-xs font-semibold text-white hover:bg-zinc-800"
                          >
                            {editResourceId ? 'Save Changes' : 'Add Resource'}
                          </button>
                        </div>
                      </form>
                    ) : (
                      <>
                        <div className="flex flex-col justify-between gap-4 rounded-3xl border border-zinc-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center">
                          <div>
                            <h2 className="font-heading text-xl font-bold text-zinc-950">
                              Supabase Resources ({resources.length})
                            </h2>
                            <p className="mt-0.5 text-xs text-zinc-500">
                              Live editable links in Supabase + {STUDIO_RESOURCES.length} built-in Studio Kits on /resources.
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => openResourceForm()}
                            className="inline-flex items-center gap-1.5 rounded-full bg-zinc-950 px-4 py-2.5 text-xs font-semibold text-white hover:bg-zinc-800"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            <span>Add Resource</span>
                          </button>
                        </div>

                        {resources.length === 0 ? (
                          <div className="rounded-3xl border border-zinc-200 bg-white py-14 text-center text-sm text-zinc-500">
                            No resources published yet.
                          </div>
                        ) : (
                          <div className="space-y-3.5">
                            {resources.map((res) => (
                              <div
                                key={res.id}
                                className="flex flex-col justify-between gap-4 rounded-3xl border border-zinc-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center"
                              >
                                <div className="min-w-0">
                                  <h3 className="font-heading text-base font-bold text-zinc-950">
                                    {res.title}
                                  </h3>
                                  <div className="mt-1.5 flex flex-wrap items-center gap-2">
                                    <span className="rounded-full border border-zinc-200 bg-zinc-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-zinc-800 uppercase">
                                      {res.type}
                                    </span>
                                    <span className="rounded-full border border-zinc-200 bg-zinc-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-zinc-600 uppercase">
                                      {res.category}
                                    </span>
                                    <a
                                      href={res.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 truncate font-mono text-[11px] text-blue-600 hover:underline"
                                    >
                                      <span className="max-w-xs truncate">{res.url}</span>
                                      <ExternalLink className="h-3 w-3 shrink-0" />
                                    </a>
                                  </div>
                                </div>

                                <div className="flex shrink-0 items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => openResourceForm(res)}
                                    className="inline-flex items-center gap-1 rounded-full border border-zinc-200 px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:border-zinc-400 hover:text-zinc-950"
                                  >
                                    <Edit2 className="h-3 w-3" />
                                    <span>Edit</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteResource(res.id)}
                                    className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                                  >
                                    <Trash2 className="h-3 w-3" />
                                    <span>Delete</span>
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}

                {/* 7. CONTACT INBOX */}
                {activeTab === 'messages' && (
                  <div className="space-y-5">
                    <div className="flex flex-col justify-between gap-4 rounded-3xl border border-zinc-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center">
                      <div>
                        <h2 className="font-heading text-xl font-bold text-zinc-950">
                          Contact Inbox ({messages.length})
                        </h2>
                        <p className="mt-0.5 text-xs text-zinc-500">
                          User support inquiries submitted from /contact.
                        </p>
                      </div>

                      <div className="flex gap-2">
                        {['All', 'Unread'].map((tab) => (
                          <button
                            key={tab}
                            type="button"
                            onClick={() => setMessageFilter(tab)}
                            className={`rounded-full border px-3.5 py-1.5 font-mono text-xs font-semibold transition-colors ${
                              messageFilter === tab
                                ? 'border-zinc-950 bg-zinc-950 text-white'
                                : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-400 hover:text-zinc-950'
                            }`}
                          >
                            {tab === 'Unread'
                              ? `Unread (${unreadCount})`
                              : `All (${messages.length})`}
                          </button>
                        ))}
                      </div>
                    </div>

                    {filteredMessages.length === 0 ? (
                      <div className="rounded-3xl border border-zinc-200 bg-white py-14 text-center text-sm text-zinc-500">
                        {messageFilter === 'Unread' ? 'Inbox zero — no unread messages!' : 'No messages in inbox.'}
                      </div>
                    ) : (
                      <div className="space-y-3.5">
                        {filteredMessages.map((msg) => {
                          const appName = apps.find((a) => a.id === msg.app_id)?.name || msg.app_id;
                          return (
                            <div
                              key={msg.id}
                              className={`rounded-3xl border bg-white p-6 shadow-xs ${
                                msg.is_read
                                  ? 'border-zinc-200'
                                  : 'border-zinc-950 ring-1 ring-zinc-950/10'
                              }`}
                            >
                              <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
                                <div>
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="font-heading text-base font-bold text-zinc-950">
                                      {msg.name}
                                    </span>
                                    {!msg.is_read && (
                                      <span className="rounded-full bg-zinc-950 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-300 uppercase">
                                        New
                                      </span>
                                    )}
                                    {msg.app_id && (
                                      <span className="rounded-full border border-zinc-200 bg-zinc-100 px-2.5 py-0.5 font-mono text-[10.5px] font-semibold text-zinc-700">
                                        {appName}
                                      </span>
                                    )}
                                  </div>
                                  <p className="mt-0.5 font-mono text-xs text-zinc-500">
                                    {msg.email || 'No email provided'} &middot;{' '}
                                    {new Date(msg.created_at).toLocaleString()}
                                  </p>
                                </div>

                                <div className="flex flex-wrap items-center gap-2">
                                  {msg.email && (
                                    <a
                                      href={`mailto:${msg.email}?subject=${encodeURIComponent(
                                        `Re: ${appName ? `${appName} — ` : ''}Solomon J Support`
                                      )}`}
                                      className="inline-flex items-center gap-1 rounded-full bg-zinc-950 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-zinc-800"
                                    >
                                      <span>Reply</span>
                                      <ArrowUpRight className="h-3 w-3" />
                                    </a>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => handleMarkMessageRead(msg.id, !msg.is_read)}
                                    className="rounded-full border border-zinc-200 px-3.5 py-1.5 text-xs font-semibold text-zinc-700 hover:border-zinc-400 hover:text-zinc-950"
                                  >
                                    {msg.is_read ? 'Mark Unread' : 'Mark Read'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteMessage(msg.id)}
                                    aria-label="Delete message"
                                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-red-200 bg-red-50 text-red-600 hover:bg-red-100"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </div>

                              <p className="text-sm leading-relaxed whitespace-pre-wrap text-zinc-700">
                                {msg.message}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </main>
        </div>
      </div>

      {/* Blog Preview Modal (Shared Markdown + Tables Renderer) */}
      {previewBlog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/70 p-4 backdrop-blur-xs sm:p-6"
          onClick={() => setPreviewBlog(null)}
        >
          <div
            className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-zinc-200 bg-zinc-50 px-6 py-5">
              <div>
                <span className="inline-flex rounded-full border border-zinc-200 bg-white px-2.5 py-0.5 font-mono text-[10.5px] font-semibold text-zinc-700 uppercase">
                  {previewBlog.category}
                </span>
                <h3 className="mt-1.5 font-heading text-xl font-bold text-zinc-950">
                  {previewBlog.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewBlog(null)}
                aria-label="Close preview"
                className="rounded-full p-2 text-zinc-500 hover:bg-zinc-200 hover:text-zinc-950"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6 sm:px-8">
              <div className="mb-6 flex flex-wrap gap-4 border-b border-zinc-100 pb-4 font-mono text-xs text-zinc-500">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" /> {previewBlog.reading_time} min read
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" />{' '}
                  {formatShortDate(previewBlog.created_at || new Date())}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Eye className="h-3.5 w-3.5" /> {previewBlog.likes || 0} likes
                </span>
              </div>

              <div>{renderArticleMarkdown(previewBlog.content)}</div>
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-zinc-200 bg-zinc-50 px-6 py-4">
              <button
                type="button"
                onClick={() => setPreviewBlog(null)}
                className="rounded-full border border-zinc-200 bg-white px-4 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-100"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = previewBlog;
                  setPreviewBlog(null);
                  openBlogForm(target);
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-zinc-950 px-5 py-2 text-xs font-semibold text-white hover:bg-zinc-800"
              >
                <Edit2 className="h-3 w-3" />
                <span>Edit Article</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
