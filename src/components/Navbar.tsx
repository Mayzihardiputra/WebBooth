import { useEffect, useState } from 'react';
import Logo from './Logo';
import Icon from './Icon';
import { Link, usePathname } from '../router/Router';

const LINKS = [
  { to: '/#cara-pakai', label: 'Cara Pakai' },
  { to: '/#galeri', label: 'Galeri Contoh' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // Tutup menu mobile saat pindah halaman atau menekan Esc.
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b-2 border-navy/5 bg-white/90 backdrop-blur supports-[backdrop-filter]:bg-white/75">
      <a
        href="#konten"
        className="sr-only z-50 rounded-full bg-navy px-4 py-2 font-bold text-white focus:not-sr-only focus:absolute focus:top-3 focus:left-3"
      >
        Lewati ke konten
      </a>
      <nav aria-label="Navigasi utama" className="mx-auto flex h-18 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo className="-ml-2 h-13 w-auto sm:h-15" />

        <ul className="hidden items-center gap-1 md:flex">
          {LINKS.map((l) => (
            <li key={l.to}>
              <Link to={l.to} className="rounded-full px-4 py-2.5 font-semibold hover:bg-cloud">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <Link to="/booth" className="btn-primary hidden min-h-11 px-5 text-[1.1875rem] sm:inline-flex">
            Mulai Foto
          </Link>
          <button
            type="button"
            className="inline-flex size-12 items-center justify-center rounded-full hover:bg-cloud md:hidden"
            aria-expanded={open}
            aria-controls="menu-mobile"
            aria-label={open ? 'Tutup menu' : 'Buka menu'}
            onClick={() => setOpen((o) => !o)}
          >
            <Icon name={open ? 'close' : 'menu'} />
          </button>
        </div>
      </nav>

      <div id="menu-mobile" hidden={!open} className="border-t-2 border-navy/5 bg-white px-4 pb-5 md:hidden">
        <ul className="flex flex-col gap-1 pt-3">
          {LINKS.map((l) => (
            <li key={l.to}>
              <Link to={l.to} onClick={() => setOpen(false)} className="flex min-h-12 items-center rounded-2xl px-4 font-semibold hover:bg-cloud">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <Link to="/booth" className="btn-primary mt-3 w-full">
          Mulai Foto
        </Link>
      </div>
    </header>
  );
}
