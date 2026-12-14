import { useEffect, useSyncExternalStore, type AnchorHTMLAttributes, type MouseEvent } from 'react';

/**
 * Router mini berbasis History API (cukup untuk beberapa halaman, tanpa dependensi tambahan).
 * - navigate(to): pushState + beri tahu subscriber.
 * - usePathname(): path aktif, re-render saat berubah (termasuk tombol back/forward).
 * - <Link>: <a> biasa yang menangani klik kiri tanpa modifier secara client-side.
 */
const NAV_EVENT = 'webbooth:navigate';

function subscribe(cb: () => void) {
  window.addEventListener('popstate', cb);
  window.addEventListener(NAV_EVENT, cb);
  return () => {
    window.removeEventListener('popstate', cb);
    window.removeEventListener(NAV_EVENT, cb);
  };
}

/** Normalisasi: tanpa garis miring di akhir dan tanpa ".html" (mis. /booth.html → /booth). */
function normalize(pathname: string) {
  const p = pathname.replace(/\.html$/, '').replace(/\/index$/, '/').replace(/\/+$/, '');
  return p === '' ? '/' : p;
}

export function usePathname() {
  return useSyncExternalStore(
    subscribe,
    () => normalize(window.location.pathname),
    () => '/',
  );
}

export function navigate(to: string, { replace = false } = {}) {
  const url = new URL(to, window.location.href);
  const samePage = url.pathname === window.location.pathname;
  if (replace) window.history.replaceState(null, '', url);
  else window.history.pushState(null, '', url);
  window.dispatchEvent(new Event(NAV_EVENT));
  if (samePage && url.hash) scrollToHash(url.hash);
}

function scrollToHash(hash: string) {
  const el = document.getElementById(decodeURIComponent(hash.slice(1)));
  if (!el) return false;
  el.scrollIntoView();
  // Pindahkan fokus ke bagian tujuan untuk pengguna keyboard & pembaca layar.
  if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
  el.focus({ preventScroll: true });
  return true;
}

/**
 * Setelah pindah halaman: scroll ke atas (atau ke #anchor) dan fokuskan <main>
 * supaya pembaca layar mengumumkan konten baru.
 */
export function useRouteFocus(pathname: string) {
  useEffect(() => {
    const { hash } = window.location;
    // Tunggu satu frame supaya halaman (termasuk yang lazy) sudah ter-render.
    const id = requestAnimationFrame(() => {
      if (hash && scrollToHash(hash)) return;
      window.scrollTo(0, 0);
      const main = document.getElementById('konten');
      main?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(id);
  }, [pathname]);
}

type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { to: string };

export function Link({ to, onClick, ...rest }: LinkProps) {
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (rest.target && rest.target !== '_self') return;
    e.preventDefault();
    navigate(to);
  };
  return <a href={to} onClick={handle} {...rest} />;
}
