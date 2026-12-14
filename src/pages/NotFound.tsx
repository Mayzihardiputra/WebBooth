import SiteLayout from '../components/SiteLayout';
import { Link } from '../router/Router';

export default function NotFound() {
  return (
    <SiteLayout>
      <section className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
        <p className="text-7xl font-extrabold text-pink" aria-hidden="true">404</p>
        <h1 className="mt-4 text-3xl sm:text-4xl">Yah, halamannya nggak ketemu</h1>
        <p className="mt-3 text-lg text-ink-muted">Mungkin link-nya salah ketik. Yuk balik dan mulai foto aja.</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link to="/booth" className="btn-primary">Mulai Foto</Link>
          <Link to="/" className="btn-secondary">Ke beranda</Link>
        </div>
      </section>
    </SiteLayout>
  );
}
