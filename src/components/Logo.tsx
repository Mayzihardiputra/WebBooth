import { Link } from '../router/Router';

/**
 * Logo resmi WebBooth (public/brand, dari paket logo-webbooth.zip). Rasio 960x280,
 * sudah termasuk ruang kosong 40 unit di tiap sisi; margin negatif kiri meratakan ikon dengan konten.
 */
export default function Logo({ dark = false, className = 'h-12 w-auto', asLink = true }: { dark?: boolean; className?: string; asLink?: boolean }) {
  const img = (
    <img
      src={dark ? '/brand/logo-primary-dark-bg.svg' : '/brand/logo-primary.svg'}
      alt="WebBooth"
      width={960}
      height={280}
      className={className}
    />
  );
  if (!asLink) return img;
  return (
    <Link to="/" className="inline-flex shrink-0 rounded-xl" aria-label="WebBooth, ke beranda">
      {img}
    </Link>
  );
}
