import Icon from './Icon';
import { SITE } from '../config/site';

/** Pesan privasi wajib: tampil di landing & booth. */
export default function PrivacyNote({ tone = 'light', className = '' }: { tone?: 'light' | 'dark'; className?: string }) {
  const styles =
    tone === 'dark' ? 'bg-white/10 text-white ring-1 ring-white/20' : 'bg-sun-soft text-navy ring-1 ring-sun';
  return (
    <p className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ${styles} ${className}`}>
      <Icon name="shield" size={18} className="shrink-0" />
      <span>{SITE.privacyNote}</span>
    </p>
  );
}
