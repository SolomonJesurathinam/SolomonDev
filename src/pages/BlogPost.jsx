import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Clock,
  ThumbsUp,
  Eye,
  Share2,
  MessageSquare,
  Send,
  Check,
  ArrowRight,
  ArrowUpRight,
} from 'lucide-react';
import { getBlogById, incrementBlogViews, incrementBlogLikes, checkIfUserLikedBlog, supabase } from '../data/db';
import { getStaticGuideById, resolveBlogCover } from '../data/appGuides';
import {
  formatShortDate,
  getGuideCategoryMeta,
  getBlogSlug,
  SUPABASE_BLOG_COMMENTS_ENABLED,
  SUPABASE_BLOG_VIEWS_RPC_ENABLED,
} from '../config/site';
import { usePageMeta } from '../hooks/usePageMeta';
import { useSsrData } from '../context/SsrDataContext';
import { renderArticleMarkdown, getAvatarColor } from '../utils/blogMarkdown';

export default function BlogPost() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { blogPosts: ssrBlogs } = useSsrData();
  const viewedPostIdRef = useRef(null);
  const loadedMetaRef = useRef(null);
  const initialStatic =
    getStaticGuideById(id) ||
    (ssrBlogs || []).find((b) => getBlogSlug(b) === id || b.id === id) ||
    null;
  const [post, setPost] = useState(initialStatic);
  const [loading, setLoading] = useState(!initialStatic);
  const [comments, setComments] = useState([]);
  const [commentName, setCommentName] = useState('');
  const [commentText, setCommentText] = useState('');
  const [hasLiked, setHasLiked] = useState(false);
  const [submittingComment, setSubmittingComment] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const canonicalSlug = post ? getBlogSlug(post) : '';

  usePageMeta({
    title: post ? `${post.title} | Solomon J` : 'App Guide | Solomon J',
    description: post?.content
      ? post.content.replace(/[#*`>]/g, '').substring(0, 155).trim()
      : 'Practical Android & offline app guide by Solomon J.',
    path: canonicalSlug ? `/blog/${canonicalSlug}` : `/blog/${id}`,
  });

  useEffect(() => {
    let cancelled = false;
    async function loadPostData() {
      const staticMatch = getStaticGuideById(id);
      if (staticMatch) {
        if (!cancelled) {
          loadedMetaRef.current = { id: staticMatch.id, slug: staticMatch.id };
          setPost(staticMatch);
          const localLiked = localStorage.getItem(`guide_like_${id}`) === '1';
          setHasLiked(localLiked);
          if (localLiked) {
            setPost({ ...staticMatch, likes: (staticMatch.likes || 0) + 1 });
          }
          const localComments = JSON.parse(localStorage.getItem(`comments_${id}`) || '[]');
          setComments(localComments);
          setLoading(false);
        }
        return;
      }

      if (loadedMetaRef.current?.slug === id) {
        if (!cancelled) setLoading(false);
        return;
      }

      if (!initialStatic) {
        setLoading(true);
      }
      const data = await getBlogById(id);
      if (!cancelled && data) {
        const resolvedSlug = getBlogSlug(data);
        loadedMetaRef.current = { id: data.id, slug: resolvedSlug };
        setPost(data);
        if (viewedPostIdRef.current !== data.id) {
          viewedPostIdRef.current = data.id;
          if (SUPABASE_BLOG_VIEWS_RPC_ENABLED) {
            incrementBlogViews(data.id, data.views);
          }
        }
        await fetchComments(data.id);
        const likedDb = await checkIfUserLikedBlog(data.id);
        setHasLiked(likedDb);
        if (resolvedSlug && resolvedSlug !== id) {
          navigate(`/blog/${resolvedSlug}`, { replace: true });
        }
      }
      if (!cancelled) setLoading(false);
    }
    loadPostData();
    return () => {
      cancelled = true;
    };
  }, [id, navigate]);

  const fetchComments = async (postId) => {
    if (!SUPABASE_BLOG_COMMENTS_ENABLED) {
      const localComments = JSON.parse(localStorage.getItem(`comments_${postId}`) || '[]');
      setComments(localComments);
      return;
    }
    try {
      const { data, error } = await supabase
        .from('blog_comments')
        .select('*')
        .eq('post_id', postId)
        .order('created_at', { ascending: true });
        
      if (!error && data) {
        setComments(data);
      } else {
        const localComments = JSON.parse(localStorage.getItem(`comments_${postId}`) || '[]');
        setComments(localComments);
      }
    } catch {
      const localComments = JSON.parse(localStorage.getItem(`comments_${postId}`) || '[]');
      setComments(localComments);
    }
  };

  const handleLike = async () => {
    if (!post) return;
    const previousHasLiked = hasLiked;
    const previousLikes = post.likes || 0;
    const nextHasLiked = !previousHasLiked;
    const nextLikes = nextHasLiked ? previousLikes + 1 : Math.max(0, previousLikes - 1);

    setHasLiked(nextHasLiked);
    setPost((prev) => ({ ...prev, likes: nextLikes }));

    if (post.isStaticGuide) {
      localStorage.setItem(`guide_like_${post.id}`, nextHasLiked ? '1' : '0');
      return;
    }

    try {
      const { data, error } = await incrementBlogLikes(post.id);
      if (error) {
        setHasLiked(previousHasLiked);
        setPost((prev) => ({ ...prev, likes: previousLikes }));
      } else if (data) {
        setPost((prev) => ({ ...prev, likes: data.likes }));
        setHasLiked(data.userHasLiked);
      }
    } catch {
      setHasLiked(previousHasLiked);
      setPost((prev) => ({ ...prev, likes: previousLikes }));
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!commentName.trim() || !commentText.trim() || !post) return;

    setSubmittingComment(true);
    const newComment = {
      post_id: post.id,
      name: commentName.trim(),
      message: commentText.trim()
    };

    const saveLocalComment = () => {
      const commentWithMeta = {
        ...newComment,
        id: 'local_' + Math.random().toString(36).substring(2),
        created_at: new Date().toISOString(),
      };
      const localComments = JSON.parse(localStorage.getItem(`comments_${post.id}`) || '[]');
      const updated = [...localComments, commentWithMeta];
      localStorage.setItem(`comments_${post.id}`, JSON.stringify(updated));
      setComments(updated);
    };

    if (post.isStaticGuide || !SUPABASE_BLOG_COMMENTS_ENABLED) {
      saveLocalComment();
    } else {
      try {
        const { data, error } = await supabase
          .from('blog_comments')
          .insert([newComment])
          .select();

        if (!error && data) {
          setComments((prev) => [...prev, data[0]]);
        } else {
          saveLocalComment();
        }
      } catch {
        saveLocalComment();
      }
    }

    setCommentName('');
    setCommentText('');
    setSubmittingComment(false);
  };

  const copyShareLink = async () => {
    try {
      const shareUrl = post ? `${window.location.origin}/blog/${getBlogSlug(post)}` : window.location.href;
      await navigator.clipboard.writeText(shareUrl);
    } catch (err) {
      console.warn('Clipboard write failed:', err);
    }
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  if (loading) {
    return (
      <div className="bg-white py-28 text-center">
        <div className="loading-spinner" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="bg-white px-6 py-28 text-center">
        <h1 className="font-heading text-2xl font-bold text-zinc-950">Guide Not Found</h1>
        <Link
          to="/blog"
          className="mt-6 inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-5 py-2.5 text-xs font-semibold text-zinc-950 hover:border-zinc-400"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Guides
        </Link>
      </div>
    );
  }

  const categoryStyle = getGuideCategoryMeta(post.category);
  const coverImage = resolveBlogCover(post);

  return (
    <div className="bg-white py-12 sm:py-16">
      <div className="mx-auto w-full max-w-[1520px] px-5 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-4xl">
          <Link
            to="/blog"
            className="mb-6 inline-flex items-center gap-1.5 font-mono text-xs font-medium text-zinc-500 transition-colors hover:text-zinc-950"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to all guides</span>
          </Link>

          {/* Article Header */}
          <header className="mb-8 border-b border-zinc-200 pb-8">
            <div className="mb-4 flex flex-wrap items-center gap-2.5">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase ${categoryStyle.badge}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${categoryStyle.dot}`} />
                {post.category || 'Guide'}
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-xs text-zinc-500">
                <Clock className="h-3.5 w-3.5" /> {post.reading_time} min read
              </span>
              {post.views > 0 && (
                <span className="inline-flex items-center gap-1 font-mono text-xs text-zinc-500">
                  <Eye className="h-3.5 w-3.5" /> {post.views} views
                </span>
              )}
              <span className="font-mono text-xs text-zinc-400">
                {formatShortDate(post.created_at)}
              </span>
            </div>

            <h1 className="font-heading text-3xl leading-tight font-bold tracking-tight text-zinc-950 sm:text-4xl lg:text-[2.6rem]">
              {post.title}
            </h1>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                {post.appId ? (
                  <img
                    src={`/images/apps/icons/${post.appId}.webp`}
                    alt={post.appName}
                    className="h-10 w-10 rounded-xl border border-zinc-200 object-cover"
                  />
                ) : (
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-950 font-heading text-xs font-bold text-white">
                    SJ
                  </div>
                )}
                <div>
                  <p className="font-heading text-sm font-bold text-zinc-950">
                    {post.appName ? `${post.appName} · Guide` : 'Solomon J'}
                  </p>
                  <p className="font-mono text-[11px] text-zinc-500">Android App Studio</p>
                </div>
              </div>

              <div className="relative flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleLike}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 font-mono text-xs font-semibold transition-colors ${
                    hasLiked
                      ? 'border-zinc-950 bg-zinc-950 text-white'
                      : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-zinc-400 hover:bg-white'
                  }`}
                >
                  <ThumbsUp className="h-3.5 w-3.5" />
                  <span>{post.likes || 0}</span>
                </button>

                <button
                  type="button"
                  onClick={copyShareLink}
                  aria-label="Share guide link"
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-3.5 font-mono text-xs font-semibold text-zinc-700 transition-colors hover:border-zinc-400 hover:bg-white"
                >
                  {copiedLink ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="h-3.5 w-3.5" />
                      <span>Share</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </header>

          {/* Hero Cover Banner */}
          {coverImage && (
            <figure className="mb-10 overflow-hidden rounded-3xl border border-zinc-200 bg-zinc-950 shadow-sm">
              <div className="aspect-[16/9] w-full overflow-hidden">
                <img
                  src={coverImage}
                  alt={post.title}
                  className="h-full w-full object-cover"
                />
              </div>
            </figure>
          )}

          {/* Article Body */}
          <article className="mb-14">{renderArticleMarkdown(post.content)}</article>

          {/* Cross-promo App Studio Strip */}
          <div className="mb-12 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-zinc-800 bg-zinc-950 p-6 text-white sm:p-7">
            <div>
              <span className="font-mono text-[10.5px] font-semibold tracking-wider text-emerald-400 uppercase">
                {post.appName ? `Companion App · ${post.appName}` : 'Offline-First Studio'}
              </span>
              <h2 className="mt-1 font-heading text-xl font-bold text-white">
                {post.appName
                  ? `Try ${post.appName} on Android or in your browser`
                  : 'Try the Android apps & free browser utilities'}
              </h2>
              <p className="mt-1 text-xs text-zinc-400">
                No forced logins, zero cloud lock-in — built across Productivity, Finance &amp; Study.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                to={post.toolSlug || '/tools'}
                className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-900 px-4 py-2 text-xs font-semibold text-zinc-200 hover:border-zinc-500 hover:text-white"
              >
                <span>{post.toolLabel || 'Try Web Tools'}</span>
              </Link>
              {post.playUrl ? (
                <a
                  href={post.playUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-emerald-400"
                >
                  <span>Download {post.appName}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              ) : (
                <Link
                  to="/apps"
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-zinc-200"
                >
                  <span>Explore 11 Apps</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>
          </div>

          {/* Comments Section */}
          <section className="border-t border-zinc-200 pt-10">
            <h2 className="mb-6 flex items-center gap-2 font-heading text-2xl font-bold text-zinc-950">
              <MessageSquare className="h-5 w-5 text-blue-600" />
              <span>Discussion ({comments.length})</span>
            </h2>

            <form
              onSubmit={handleCommentSubmit}
              className="mb-8 rounded-3xl border border-zinc-200 bg-zinc-50/70 p-6"
            >
              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Your Name"
                  required
                  value={commentName}
                  onChange={(e) => setCommentName(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-950 outline-none focus:border-zinc-950"
                />
                <textarea
                  placeholder="Share your thoughts or questions..."
                  required
                  rows={4}
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  className="w-full resize-y rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-950 outline-none focus:border-zinc-950"
                />
              </div>
              <div className="mt-4 flex justify-end">
                <button
                  type="submit"
                  disabled={submittingComment}
                  className="inline-flex items-center gap-2 rounded-full bg-zinc-950 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 disabled:opacity-60"
                >
                  <span>{submittingComment ? 'Posting...' : 'Post Comment'}</span>
                  {!submittingComment && <Send className="h-3.5 w-3.5" />}
                </button>
              </div>
            </form>

            <div className="flex flex-col gap-4">
              {comments.length === 0 ? (
                <p className="py-6 text-center text-sm text-zinc-500">
                  No comments yet. Start the discussion!
                </p>
              ) : (
                comments.map((c) => (
                  <div
                    key={c.id}
                    className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-2xs"
                  >
                    <div className="flex items-start gap-3.5">
                      <div
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white uppercase"
                        style={{ background: getAvatarColor(c.name) }}
                      >
                        {c.name ? c.name.charAt(0) : '?'}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
                          <span className="font-heading text-sm font-bold text-zinc-950">
                            {c.name}
                          </span>
                          <span className="font-mono text-[11px] text-zinc-400">
                            {new Date(c.created_at).toLocaleDateString(undefined, {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                        <p className="text-sm leading-relaxed whitespace-pre-wrap text-zinc-700">
                          {c.message}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
