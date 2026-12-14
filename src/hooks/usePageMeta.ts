import { useEffect } from 'react';
import { getRouteMeta } from '../config/seo';

function setMeta(selector: string, attr: 'content' | 'href', value: string) {
  document.querySelector(selector)?.setAttribute(attr, value);
}

/** Sinkronkan title, description, canonical & meta OG dengan halaman aktif (navigasi SPA). */
export function usePageMeta(pathname: string) {
  useEffect(() => {
    const meta = getRouteMeta(pathname);
    document.title = meta.title;
    const url = window.location.origin + (meta.path === '*' ? pathname : meta.path);
    setMeta('meta[name="description"]', 'content', meta.description);
    setMeta('meta[name="robots"]', 'content', meta.indexable ? 'index, follow' : 'noindex, follow');
    setMeta('meta[property="og:title"]', 'content', meta.title);
    setMeta('meta[property="og:description"]', 'content', meta.description);
    setMeta('meta[property="og:url"]', 'content', url);
    setMeta('meta[name="twitter:title"]', 'content', meta.title);
    setMeta('meta[name="twitter:description"]', 'content', meta.description);
    setMeta('link[rel="canonical"]', 'href', url);
  }, [pathname]);
}
