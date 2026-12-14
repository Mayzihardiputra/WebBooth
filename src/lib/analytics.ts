/**
 * Analytics opsional & ramah privasi (tanpa cookie). Nonaktif secara default.
 * Aktifkan lewat env saat build: VITE_ANALYTICS = plausible | umami | vercel.
 *
 * Aturan: hanya event umum dengan properti non-pribadi (layout, filter, format).
 * Data gambar TIDAK PERNAH dikirim.
 */
export type AnalyticsEvent = 'mulai_foto' | 'foto_selesai' | 'download' | 'bagikan' | 'upload_foto';
type Props = Record<string, string | number>;

type Provider = 'plausible' | 'umami' | 'vercel';

declare global {
  interface Window {
    plausible?: ((event: string, opts?: { props?: Props }) => void) & { q?: unknown[] };
    umami?: { track: (event: string, data?: Props) => void };
    va?: (...args: unknown[]) => void;
    vaq?: unknown[];
  }
}

const env = import.meta.env;
const provider = (env.VITE_ANALYTICS || '').toLowerCase() as Provider | '';
let started = false;

function addScript(src: string, attrs: Record<string, string> = {}) {
  const s = document.createElement('script');
  s.src = src;
  s.defer = true;
  for (const [k, v] of Object.entries(attrs)) s.setAttribute(k, v);
  document.head.appendChild(s);
}

/** Muat script analytics setelah halaman siap (tidak mengganggu performa awal). */
export function initAnalytics() {
  if (started || !provider || import.meta.env.DEV) return;
  started = true;

  const load = () => {
    if (provider === 'plausible' && env.VITE_PLAUSIBLE_DOMAIN) {
      // Antrean supaya event sebelum script termuat tidak hilang.
      window.plausible =
        window.plausible ||
        Object.assign((...args: unknown[]) => (window.plausible!.q = window.plausible!.q || []).push(args), {});
      addScript(env.VITE_PLAUSIBLE_SRC || 'https://plausible.io/js/script.js', {
        'data-domain': env.VITE_PLAUSIBLE_DOMAIN,
      });
    } else if (provider === 'umami' && env.VITE_UMAMI_WEBSITE_ID) {
      addScript(env.VITE_UMAMI_SRC || 'https://cloud.umami.is/script.js', {
        'data-website-id': env.VITE_UMAMI_WEBSITE_ID,
      });
    } else if (provider === 'vercel') {
      window.va = window.va || ((...args: unknown[]) => (window.vaq = window.vaq || []).push(args));
      addScript('/_vercel/insights/script.js');
    }
  };

  if ('requestIdleCallback' in window) window.requestIdleCallback(load, { timeout: 4000 });
  else setTimeout(load, 2000);
}

/** Catat event umum. Aman dipanggil kapan saja; diabaikan kalau analytics nonaktif. */
export function track(event: AnalyticsEvent, props?: Props) {
  if (!started) return;
  try {
    if (provider === 'plausible') window.plausible?.(event, props ? { props } : undefined);
    else if (provider === 'umami') window.umami?.track(event, props);
    else if (provider === 'vercel') window.va?.('event', { name: event, data: props });
  } catch {
    /* analytics tidak boleh pernah merusak aplikasi */
  }
}
