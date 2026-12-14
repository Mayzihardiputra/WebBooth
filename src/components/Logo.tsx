import { Link } from '../router/Router';

/** Logo WebBooth (file SVG brand). Rasio 280x64. */
export default function Logo({ dark = false, className = 'h-9 w-auto', asLink = true }: { dark?: boolean; className?: string; asLink?: boolean }) {
  const img = (
    <img
      src={dark ? '/brand/logo-primary-dark-bg.svg' : '/brand/logo-primary.svg'}
      alt="WebBooth"
      width={280}
      height={64}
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
