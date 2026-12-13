import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Clock,
  ThumbsUp,
  Eye,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Sparkles,
} from 'lucide-react';
import { getBlogs } from '../data/db';
import { APP_GUIDES, resolveBlogCover } from '../data/appGuides';
import { formatShortDate, getGuideCategoryMeta, getBlogSlug } from '../config/site';
import { usePageMeta } from '../hooks/usePageMeta';
import { useSsrData } from '../context/SsrDataContext';

const DEV_CATEGORIES = new Set(['Android', 'AI', 'Automation', 'General']);

export default function Blog() {
  const { blogPosts: ssrBlogs } = useSsrData();
  const [blogs, setBlogs] = useState(() => (ssrBlogs && ssrBlogs.length > 0 ? ssrBlogs : APP_GUIDES));
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('All');

  usePageMeta({
    title: 'App Guides, Tech Stories & Dev Notes | Solomon J',
    description:
      'Stories and practical tutorials on local-first software in 2026, cutting home loan EMIs, offline PDFs, opening Jupyter .ipynb notebooks offline, plus Android dev notes.',
    path: '/blog',
  });

  useEffect(() => {
    let active = true;
    async function loadBlogs() {
      const data = await getBlogs();
      if (active && Array.isArray(data) && data.length > 0) {
        setBlogs(data);
      }
    }
    loadBlogs();
    return () => {
      active = false;
    };
  }, []);

  const appGuideCount = useMemo(
    () =>
      blogs.filter(
        (p) => p.category === 'App Guide' || p.category === 'Trending' || p.isStaticGuide
      ).length,
    [blogs]
  );
  const devNoteCount = useMemo(
    () =>
      blogs.filter(
        (p) => p.category !== 'App Guide' && p.category !== 'Trending' && !p.isStaticGuide
      ).length,
    [blogs]
  );

  const filterTabs = useMemo(() => {
    const tabs = [{ id: 'All', label: `All (${blogs.length})` }];
    if (appGuideCount > 0) {
      tabs.push({ id: 'Guides', label: `Trending & Guides (${appGuideCount})` });
    }
    if (devNoteCount > 0) {
      tabs.push({ id: 'Dev Notes', label: `Dev Notes (${devNoteCount})` });
    }
    return tabs;
  }, [blogs.length, appGuideCount, devNoteCount]);

  const filteredBlogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return blogs.filter((post) => {
      const matchesSearch =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.content.toLowerCase().includes(q) ||
        (post.appName && post.appName.toLowerCase().includes(q));
      const isGuide =
        post.category === 'App Guide' || post.category === 'Trending' || post.isStaticGuide;
      const matchesTab =
        activeTab === 'All' ||
        (activeTab === 'Guides' && isGuide) ||
        (activeTab === 'Dev Notes' && (!isGuide || DEV_CATEGORIES.has(post.category)));
      return matchesSearch && matchesTab;
    });
  }, [blogs, searchQuery, activeTab]);

  const leadPost = filteredBlogs[0];
  const secondaryPosts = filteredBlogs.slice(1);

  return (
    <div className="bg-white py-12 sm:py-16">
      <div className="mx-auto w-full max-w-[1520px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold tracking-widest text-zinc-500 uppercase">
              Editorial · App Guides &amp; Dev Notes
            </p>
            <h1 className="mt-2 font-heading text-4xl font-bold tracking-tight text-zinc-950 sm:text-5xl">
              Stories, Guides &amp; Field Notes
            </h1>
            <p className="mt-3 text-base text-zinc-600">
              Deep dives on local-first apps, cutting years off loans, zero-upload PDFs, offline .ipynb workflows, and mobile engineering. Also browse{' '}
              <Link to="/changelogs" className="font-semibold text-zinc-950 underline underline-offset-4">
                App Changelogs
              </Link>{' '}
              &amp;{' '}
              <Link to="/resources" className="font-semibold text-zinc-950 underline underline-offset-4">
                Developer Resources
              </Link>
              .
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

        {/* Search & Dynamic Category Filter */}
        <div className="mt-8 rounded-2xl border border-zinc-200 bg-zinc-50/70 p-4 sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                placeholder="Search local-first stories, EMI math, PDF privacy, or Compose tips..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-zinc-200 bg-white py-2.5 pr-4 pl-10 text-sm text-zinc-950 outline-none transition-colors focus:border-zinc-950"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {filterTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                    activeTab === tab.id
                      ? 'bg-zinc-950 text-white'
                      : 'border border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Guides Layout */}
        {filteredBlogs.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-zinc-200 bg-zinc-50/70 p-12 text-center">
            <BookOpen className="mx-auto mb-3 h-10 w-10 text-zinc-400" />
            <h2 className="font-heading text-lg font-bold text-zinc-950">No Guides Found</h2>
            <p className="mt-1 text-sm text-zinc-600">Try clearing your search or switching tabs.</p>
          </div>
        ) : (
          <div className="mt-8 space-y-8">
            {/* Featured Dark Obsidian Spotlight with Cover Picture */}
            {leadPost && (() => {
              const style = getGuideCategoryMeta(leadPost.category);
              const coverUrl = resolveBlogCover(leadPost);
              const excerpt = (leadPost.content || '')
                .slice(0, 600)
                .replace(/!\[.*?\]\(.*?\)/g, '')
                .replace(/\|.*?\|/g, ' ')
                .replace(/[#*`>]/g, '')
                .replace(/\s+/g, ' ')
                .trim()
                .slice(0, 220);

              return (
                <article className="group relative overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-950 p-6 text-white shadow-xl sm:p-8">
                  <div
                    className="pointer-events-none absolute -top-20 -right-16 h-60 w-60 rounded-full bg-emerald-500/15 blur-3xl"
                    aria-hidden="true"
                  />
                  <div className="relative grid grid-cols-1 items-center gap-7 lg:grid-cols-12">
                    <div className="lg:col-span-7">
                      <div className="mb-4 flex flex-wrap items-center gap-2">
                        <span className="rounded-full border border-zinc-700 bg-zinc-900 px-3 py-1 font-mono text-[10.5px] font-semibold tracking-wider text-zinc-300 uppercase">
                          Featured · 01
                        </span>
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase ${style.darkBadge}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
                          {leadPost.category || 'Guide'}
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono text-xs text-zinc-400">
                          <Clock className="h-3.5 w-3.5" /> {leadPost.reading_time} min read
                        </span>
                      </div>

                      <h2 className="font-heading text-2xl leading-tight font-bold tracking-tight text-white sm:text-3xl lg:text-[2.1rem]">
                        <Link to={`/blog/${getBlogSlug(leadPost)}`} className="transition-colors hover:text-emerald-300">
                          {leadPost.title}
                        </Link>
                      </h2>
                      <p className="mt-3 line-clamp-3 max-w-2xl text-sm leading-relaxed text-zinc-300 sm:text-base">
                        {excerpt}
                      </p>

                      <div className="mt-6 flex flex-wrap items-center gap-3">
                        <Link
                          to={`/blog/${getBlogSlug(leadPost)}`}
                          className="inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-emerald-50"
                        >
                          <span>Read Full Story</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                        {leadPost.toolSlug && (
                          <Link
                            to={leadPost.toolSlug}
                            className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-xs font-semibold text-zinc-200 transition-colors hover:border-zinc-500 hover:text-white"
                          >
                            <span>{leadPost.toolLabel || 'Try Interactive Tool'}</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </Link>
                        )}
                      </div>
                    </div>

                    <div className="lg:col-span-5">
                      <Link
                        to={`/blog/${getBlogSlug(leadPost)}`}
                        className="block overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900 shadow-lg"
                      >
                        <img
                          src={coverUrl}
                          alt={leadPost.title}
                          className="aspect-[16/9] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })()}

            {/* Editorial Cards Grid with Cover Images */}
            {secondaryPosts.length > 0 && (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {secondaryPosts.map((post, idx) => {
                  const style = getGuideCategoryMeta(post.category);
                  const isGuide =
                    post.category === 'App Guide' || post.category === 'Trending' || post.isStaticGuide;
                  const coverUrl = resolveBlogCover(post);
                  const cleanExcerpt = (post.content || '')
                    .slice(0, 600)
                    .replace(/!\[.*?\]\(.*?\)/g, '')
                    .replace(/\|.*?\|/g, ' ')
                    .replace(/[#*`>]/g, '')
                    .replace(/\s+/g, ' ')
                    .trim()
                    .slice(0, 180);

                  return (
                    <article
                      key={post.id}
                      className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-zinc-400 hover:shadow-lg"
                    >
                      <div>
                        <Link
                          to={`/blog/${getBlogSlug(post)}`}
                          className="relative block aspect-[16/9] overflow-hidden border-b border-zinc-100 bg-zinc-950"
                        >
                          <img
                            src={coverUrl}
                            alt={post.title}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                          />
                          <div className="absolute top-3 left-3 flex items-center gap-1.5">
                            <span className="inline-flex h-6 items-center justify-center rounded-full bg-zinc-950/85 px-2.5 font-mono text-[10.5px] font-bold text-white backdrop-blur-xs">
                              {String(idx + 2).padStart(2, '0')}
                            </span>
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase backdrop-blur-xs ${style.badge}`}
                            >
                              <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
                              {isGuide ? post.category : `Dev · ${post.category || 'Note'}`}
                            </span>
                          </div>
                        </Link>

                        <div className="p-6 pb-4">
                          <div className="mb-2.5 flex items-center justify-between gap-2">
                            {post.appId ? (
                              <div className="flex items-center gap-2">
                                <img
                                  src={`/images/apps/icons/${post.appId}.webp`}
                                  alt={post.appName}
                                  className="h-5 w-5 rounded-md border border-zinc-200 object-cover"
                                />
                                <span className="font-mono text-[11px] font-semibold text-zinc-600">
                                  {post.appName}
                                </span>
                              </div>
                            ) : (
                              <span className="font-mono text-[11px] font-medium text-zinc-500">
                                Solomon J Studio
                              </span>
                            )}
                            <span className="inline-flex items-center gap-1 font-mono text-[11px] text-zinc-500">
                              <Clock className="h-3 w-3" /> {post.reading_time} min
                            </span>
                          </div>

                          <h2 className="font-heading text-lg leading-snug font-bold tracking-tight text-zinc-950 transition-colors group-hover:text-blue-700">
                            <Link to={`/blog/${getBlogSlug(post)}`}>{post.title}</Link>
                          </h2>

                          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-zinc-600">
                            {cleanExcerpt}
                          </p>
                        </div>
                      </div>

                      <div className="mx-6 mb-5 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-3.5 text-xs text-zinc-500">
                        <div className="flex items-center gap-3 font-mono text-[11px]">
                          <span>{formatShortDate(post.created_at)}</span>
                          {post.views > 0 && (
                            <span className="inline-flex items-center gap-1">
                              <Eye className="h-3.5 w-3.5" /> {post.views}
                            </span>
                          )}
                          {post.likes > 0 && (
                            <span className="inline-flex items-center gap-1">
                              <ThumbsUp className="h-3.5 w-3.5" /> {post.likes}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-3">
                          {post.toolSlug && (
                            <Link
                              to={post.toolSlug}
                              className="font-mono text-[11px] font-semibold text-emerald-700 hover:underline"
                            >
                              Try Tool ↗
                            </Link>
                          )}
                          <Link
                            to={`/blog/${getBlogSlug(post)}`}
                            className="inline-flex items-center gap-1 font-semibold text-zinc-950"
                          >
                            <span>Read</span>
                            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                          </Link>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
