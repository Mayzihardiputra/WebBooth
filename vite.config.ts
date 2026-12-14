import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import { seoPlugin } from './build/seoPlugin.ts';

/** URL publik untuk canonical/OG/sitemap: SITE_URL, lalu domain produksi Vercel/Netlify, lalu localhost. */
function resolveSiteUrl(env: Record<string, string>): string {
  if (env.SITE_URL) return env.SITE_URL;
  if (env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`;
  if (env.URL) return env.URL; // Netlify
  return 'http://localhost:4173';
}

export default defineConfig(({ mode, command }) => {
  const env = { ...process.env, ...loadEnv(mode, process.cwd(), '') } as Record<string, string>;
  const siteUrl = resolveSiteUrl(env);
  if (command === 'build' && siteUrl.includes('localhost')) {
    console.warn('\n[webbooth] SITE_URL belum diatur: meta Open Graph & sitemap memakai localhost.\n');
  }

  return {
    plugins: [
      react(),
      tailwindcss(),
      seoPlugin(siteUrl),
      VitePWA({
        registerType: 'autoUpdate',
        injectRegister: 'script-defer',
        includeAssets: ['favicon.ico', 'favicon-32.png', 'apple-touch-icon-180.png', 'brand/*.svg'],
        manifestFilename: 'manifest.webmanifest',
        manifest: {
          id: '/',
          name: 'WebBooth: Photobooth Online',
          short_name: 'WebBooth',
          description: 'Photobooth online di browser. Pose. Klik. Download.',
          lang: 'id',
          start_url: '/',
          scope: '/',
          display: 'standalone',
          orientation: 'any',
          background_color: '#1E1B3A',
          theme_color: '#1E1B3A',
          categories: ['photo', 'entertainment'],
          icons: [
            { src: '/pwa-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
            { src: '/pwa-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
            { src: '/pwa-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
        },
        workbox: {
          // Semua aset aplikasi (termasuk halaman booth) di-precache, jadi tetap terbuka saat offline.
          globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2,webmanifest}'],
          globIgnores: ['og-image.png'],
          navigateFallback: '/index.html',
          navigateFallbackDenylist: [/^\/assets\//, /\.(?:xml|txt|png|svg|ico)$/],
          cleanupOutdatedCaches: true,
        },
      }),
    ],
    build: {
      target: 'es2020',
      // Budget ukuran: peringatkan kalau ada chunk yang membengkak.
      chunkSizeWarningLimit: 300,
    },
  };
});
