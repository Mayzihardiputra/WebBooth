import type { Plugin } from 'vite';
import { NOT_FOUND_META, ROUTES_META, type RouteMeta } from '../src/config/seo.ts';

/**
 * Plugin SEO WebBooth.
 *
 * index.html memakai token (__PAGE_TITLE__, __PAGE_DESCRIPTION__, __PAGE_URL__, __SITE_URL__, __ROBOTS__).
 * - dev: token diganti dengan meta halaman utama.
 * - build: membuat salinan HTML per rute (booth.html, privasi.html, ...) dengan meta masing-masing,
 *   plus sitemap.xml dan robots.txt dari SITE_URL. Hosting (Vercel cleanUrls / Netlify pretty URLs)
 *   menyajikan /booth dari booth.html, sehingga preview link selalu memakai meta yang tepat.
 * - 404.html: disajikan hosting untuk alamat yang tidak ada, dengan status HTTP 404 asli (bukan
 *   "soft 404"). Isinya app yang sama, jadi router menampilkan halaman 404 WebBooth.
 */
export function seoPlugin(siteUrl: string): Plugin {
  const site = siteUrl.replace(/\/+$/, '');

  const escapeHtml = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  const fill = (html: string, meta: RouteMeta) =>
    html
      .replaceAll('__PAGE_TITLE__', escapeHtml(meta.title))
      .replaceAll('__PAGE_DESCRIPTION__', escapeHtml(meta.description))
      .replaceAll('__PAGE_URL__', site + meta.path)
      .replaceAll('__SITE_URL__', site)
      .replaceAll('__ROBOTS__', meta.indexable ? 'index, follow' : 'noindex, follow');

  const home = ROUTES_META[0];

  return {
    name: 'webbooth-seo',
    enforce: 'post',

    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        // Saat build, token dibiarkan dulu supaya generateBundle bisa membuat versi per rute.
        return ctx.server ? fill(html, home) : html;
      },
    },

    generateBundle(_options, bundle) {
      const index = bundle['index.html'];
      if (!index || index.type !== 'asset') {
        this.error('index.html tidak ditemukan di bundle; plugin SEO tidak bisa membuat HTML per rute.');
      }
      const template = String(index.source);

      for (const meta of ROUTES_META) {
        if (meta.path === '/') continue;
        this.emitFile({ type: 'asset', fileName: `${meta.path.slice(1)}.html`, source: fill(template, meta) });
      }
      // Canonical 404 diarahkan ke beranda; halaman ini sendiri noindex.
      this.emitFile({ type: 'asset', fileName: '404.html', source: fill(template, { ...NOT_FOUND_META, path: '/' }) });
      index.source = fill(template, home);

      const today = new Date().toISOString().slice(0, 10);
      const urls = ROUTES_META.filter((r) => r.indexable)
        .map(
          (r) =>
            `  <url>\n    <loc>${site}${r.path}</loc>\n    <lastmod>${today}</lastmod>\n    <priority>${(r.priority ?? 0.5).toFixed(1)}</priority>\n  </url>`,
        )
        .join('\n');
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
      });
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`,
      });
    },
  };
}
