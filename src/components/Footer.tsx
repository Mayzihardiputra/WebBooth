import Logo from './Logo';
import { Link } from '../router/Router';
import { SITE } from '../config/site';

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="bg-navy text-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo dark className="-ml-2.5 h-15 w-auto" />
          <p className="mt-4 text-lg font-extrabold text-sun">{SITE.tagline}</p>
          <p className="mt-2 max-w-sm text-white/80">
            Photobooth online yang jalan sepenuhnya di browser. {SITE.privacyNote}
          </p>
        </div>
        <nav aria-label="Jelajahi">
          <h2 className="text-sm font-bold tracking-wider text-white/70 uppercase">Jelajahi</h2>
          <ul className="mt-3 space-y-1">
            <li><Link className="inline-flex min-h-11 items-center hover:text-sun" to="/booth">Mulai Foto</Link></li>
            <li><Link className="inline-flex min-h-11 items-center hover:text-sun" to="/#cara-pakai">Cara Pakai</Link></li>
            <li><Link className="inline-flex min-h-11 items-center hover:text-sun" to="/#galeri">Galeri Contoh</Link></li>
          </ul>
        </nav>
        <nav aria-label="Legal">
          <h2 className="text-sm font-bold tracking-wider text-white/70 uppercase">Legal</h2>
          <ul className="mt-3 space-y-1">
            <li><Link className="inline-flex min-h-11 items-center hover:text-sun" to="/privasi">Kebijakan Privasi</Link></li>
            <li><Link className="inline-flex min-h-11 items-center hover:text-sun" to="/ketentuan">Syarat &amp; Ketentuan</Link></li>
          </ul>
        </nav>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-6xl px-4 py-6 text-sm text-white/70 sm:px-6">
          © {year} WebBooth. Dibuat dengan HTML, Canvas, dan sedikit gaya.
        </p>
      </div>
    </footer>
  );
}
