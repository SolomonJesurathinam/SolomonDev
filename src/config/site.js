// Single source of truth for canonicals, sitemap & brand metadata.
// Switch SITE_URL to 'https://solomonj.com' once custom domain is bound on Cloudflare Pages.
export const SITE_URL = 'https://solomondev.pages.dev';
export const SITE_NAME = 'Solomon J';
export const SITE_HANDLE = 'solomonj.com';
export const AUTHOR_NAME = 'Solomon J';
export const SUPPORT_EMAIL = 'support@solomonj.com';
export const GITHUB_URL = 'https://github.com/SolomonJesurathinam';
export const LINKEDIN_URL = 'https://www.linkedin.com/in/solomon-jesurathinam/';
export const PLAY_STORE_DEV_URL = 'https://play.google.com/store/apps/developer?id=Solomon+J';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/images/og-solomonj.png`;

export const PORTFOLIO_METRICS = [
  { value: '233K+', label: 'Play Store downloads', accent: 'text-blue-600' },
  { value: '44K+', label: 'Active Android devices', accent: 'text-orange-600' },
  { value: '11', label: 'Published Android apps', accent: 'text-emerald-600' },
  { value: '5.0★', label: 'Rated across utility & quiz apps', accent: 'text-amber-600' },
];

export function withPlayUtm(baseUrl, campaign = 'portfolio', medium = 'website') {
  if (!baseUrl) return PLAY_STORE_DEV_URL;
  const sep = baseUrl.includes('?') ? '&' : '?';
  const referrer = encodeURIComponent(
    `utm_source=solomonj_com&utm_medium=${medium}&utm_campaign=${campaign}`
  );
  return `${baseUrl}${sep}referrer=${referrer}`;
}

export const GUIDE_CATEGORY_META = {
  Trending: {
    badge: 'border-amber-200 bg-amber-50 text-amber-800',
    darkBadge: 'border-amber-400/30 bg-amber-500/15 text-amber-300',
    dot: 'bg-amber-500',
  },
  'App Guide': {
    badge: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    darkBadge: 'border-emerald-400/30 bg-emerald-500/15 text-emerald-300',
    dot: 'bg-emerald-500',
  },
  Android: {
    badge: 'border-blue-200 bg-blue-50 text-blue-700',
    darkBadge: 'border-blue-400/30 bg-blue-500/15 text-blue-200',
    dot: 'bg-blue-500',
  },
  AI: {
    badge: 'border-violet-200 bg-violet-50 text-violet-700',
    darkBadge: 'border-violet-400/30 bg-violet-500/15 text-violet-200',
    dot: 'bg-violet-500',
  },
  Automation: {
    badge: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    darkBadge: 'border-emerald-400/30 bg-emerald-500/15 text-emerald-200',
    dot: 'bg-emerald-500',
  },
  General: {
    badge: 'border-amber-200 bg-amber-50 text-amber-700',
    darkBadge: 'border-amber-400/30 bg-amber-500/15 text-amber-200',
    dot: 'bg-amber-500',
  },
};

export function getGuideCategoryMeta(category) {
  return GUIDE_CATEGORY_META[category] || GUIDE_CATEGORY_META.General;
}

export function formatShortDate(dateValue) {
  if (!dateValue) return '';
  return new Date(dateValue).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value) {
  return typeof value === 'string' && UUID_REGEX.test(value.trim());
}

export function slugifyBlogTitle(title = '') {
  return String(title)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
    .replace(/-+$/, '');
}

// Toggle once optional blog_comments table & increment_blog_views RPC exist in Supabase SQL
export const SUPABASE_BLOG_COMMENTS_ENABLED = false;
export const SUPABASE_BLOG_VIEWS_RPC_ENABLED = false;

export function getBlogSlug(post) {
  if (!post) return '';
  if (post.slug) return post.slug;
  if (post.id && !isUuid(String(post.id))) return String(post.id);
  return slugifyBlogTitle(post.title) || String(post.id || '');
}
