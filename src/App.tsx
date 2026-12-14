import { lazy, Suspense } from 'react';
import { usePathname, useRouteFocus } from './router/Router';
import { usePageMeta } from './hooks/usePageMeta';
import Landing from './pages/Landing';

// Code splitting: halaman selain landing dimuat saat dibutuhkan saja.
const Booth = lazy(() => import('./pages/Booth'));
const Privacy = lazy(() => import('./pages/Privacy'));
const Terms = lazy(() => import('./pages/Terms'));
const NotFound = lazy(() => import('./pages/NotFound'));

function PageLoading() {
  return (
    <div className="grid min-h-dvh place-items-center bg-white" role="status" aria-live="polite">
      <div className="flex flex-col items-center gap-4">
        <img src="/brand/logo-icon.svg" alt="" width={56} height={56} className="animate-pulse" />
        <p className="font-bold">Lagi disiapkan…</p>
      </div>
    </div>
  );
}

export default function App() {
  const pathname = usePathname();
  usePageMeta(pathname);
  useRouteFocus(pathname);

  let page;
  switch (pathname) {
    case '/':
      page = <Landing />;
      break;
    case '/booth':
      page = <Booth />;
      break;
    case '/privasi':
      page = <Privacy />;
      break;
    case '/ketentuan':
      page = <Terms />;
      break;
    default:
      page = <NotFound />;
  }

  return <Suspense fallback={<PageLoading />}>{page}</Suspense>;
}
