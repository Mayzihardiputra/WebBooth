import { useEffect, useState } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';

/**
 * Efek flash putih setiap `trigger` bertambah.
 * Dengan prefers-reduced-motion: tanpa animasi, hanya bingkai terang singkat (tidak menyilaukan).
 */
export default function Flash({ trigger }: { trigger: number }) {
  const reduced = useReducedMotion();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (trigger === 0) return;
    setVisible(true);
    const t = setTimeout(() => setVisible(false), reduced ? 250 : 500);
    return () => clearTimeout(t);
  }, [trigger, reduced]);

  if (!visible) return null;
  if (reduced) {
    return <div className="pointer-events-none absolute inset-0 rounded-4xl ring-[12px] ring-white ring-inset" aria-hidden="true" />;
  }
  return <div key={trigger} className="pointer-events-none absolute inset-0 animate-flash bg-white" aria-hidden="true" />;
}
