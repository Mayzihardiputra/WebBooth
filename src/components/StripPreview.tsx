import { useEffect, useRef } from 'react';
import { composeStrip, ensureStripFonts, type ComposeOptions } from '../utils/composeStrip';

/** Skala pratinjau: cukup tajam di layar retina, jauh lebih ringan dari resolusi penuh. */
const PREVIEW_SCALE = 0.6;

/** Pratinjau strip final. Memakai fungsi yang sama persis dengan file download. */
export default function StripPreview({ options, label, className = '' }: { options: ComposeOptions; label: string; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let cancelled = false;
    let raf = 0;
    void ensureStripFonts().then(() => {
      if (cancelled) return;
      raf = requestAnimationFrame(() => {
        if (ref.current) composeStrip(ref.current, { ...options, scale: PREVIEW_SCALE });
      });
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
    };
  }, [options]);

  return <canvas ref={ref} role="img" aria-label={label} className={className} />;
}
