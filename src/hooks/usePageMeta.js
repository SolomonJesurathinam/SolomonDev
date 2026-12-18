import { useEffect } from 'react';
import { SITE_URL, DEFAULT_OG_IMAGE } from '../config/site';

function upsertMeta(attrName, attrVal, content) {
  if (typeof document === 'undefined' || !content) return;
  let el = document.querySelector(`meta[${attrName}="${attrVal}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrVal);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel, href) {
  if (typeof document === 'undefined' || !href) return;
  let el = document.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export function usePageMeta({
  title,
  description,
  path = '/',
  ogImage = DEFAULT_OG_IMAGE,
  type = 'website',
  noindex = false,
}) {
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    const normalizedPath = cleanPath === '/' ? '/' : `${cleanPath.replace(/\/+$/, '')}/`;
    const fullUrl = `${SITE_URL}${normalizedPath}`;

    if (title) document.title = title;
    if (description) upsertMeta('name', 'description', description);

    upsertMeta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow');
    upsertLink('canonical', fullUrl);

    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:url', fullUrl);
    upsertMeta('property', 'og:type', type);
    upsertMeta('property', 'og:image', ogImage);

    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:image', ogImage);
  }, [title, description, path, ogImage, type, noindex]);
}
