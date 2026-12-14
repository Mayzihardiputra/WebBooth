import { useEffect, useMemo, useState } from 'react';
import { BASIC_FRAMES, SEASONAL_FRAMES, STYLE_FRAMES, THEME_FRAMES, isInSeason, type FrameId, type FrameStyle } from '../config/frames';
import type { FilterConfig } from '../config/filters';
import type { LayoutConfig } from '../config/layouts';
import { composeStrip, ensureStripFonts, stripGeometry, type StripPhoto } from '../utils/composeStrip';
import Icon from './Icon';

interface Props {
  value: FrameId;
  onChange: (id: FrameId) => void;
  /** Data untuk membuat thumbnail tema musiman dari foto pengguna sendiri. */
  preview: { photos: StripPhoto[]; layout: LayoutConfig; filter: FilterConfig; mirror: boolean; date: Date; dateText: string };
}

const THUMB_WIDTH = 200;

/** Pilihan warna dasar (bulatan) dan edisi musiman (kartu dengan pratinjau). */
export default function FramePicker({ value, onChange, preview }: Props) {
  const { photos, layout, filter, mirror, date, dateText } = preview;

  // Gaya khusus selalu di depan, lalu edisi musiman (yang sedang musim lebih dulu).
  const themes = useMemo(
    () => [...STYLE_FRAMES, ...[...SEASONAL_FRAMES].sort((a, b) => Number(isInSeason(b, date)) - Number(isInSeason(a, date)))],
    [date],
  );

  // Thumbnail = strip asli versi mini (pakai composeStrip yang sama), jadi yang dilihat = yang didapat.
  const [thumbs, setThumbs] = useState<Record<string, string>>({});
  useEffect(() => {
    let cancelled = false;
    void ensureStripFonts().then(() => {
      if (cancelled) return;
      const next: Record<string, string> = {};
      for (const f of THEME_FRAMES) {
        const headline = f.headline?.(date) ?? '';
        const scale = THUMB_WIDTH / stripGeometry(layout, Boolean(headline), 1, f).width;
        const c = composeStrip(document.createElement('canvas'), { photos, layout, filter, frame: f, mirror, dateText, customText: headline, scale });
        next[f.id] = c.toDataURL('image/jpeg', 0.82);
      }
      setThumbs(next);
    });
    return () => {
      cancelled = true;
    };
  }, [photos, layout, filter, mirror, date, dateText]);

  const radio = (f: FrameStyle) => (
    <input type="radio" name="frame" value={f.id} checked={f.id === value} onChange={() => onChange(f.id as FrameId)} className="sr-only" />
  );

  return (
    <div className="space-y-5">
      <fieldset>
        <legend className="text-lg font-extrabold">Warna frame</legend>
        <div className="mt-3 flex flex-wrap gap-3">
          {BASIC_FRAMES.map((f) => {
            const active = f.id === value;
            return (
              <label key={f.id} className="choice flex cursor-pointer flex-col items-center gap-1.5 rounded-2xl p-1">
                {radio(f)}
                <span
                  className={`grid size-12 place-items-center rounded-full border-2 transition ${active ? 'border-navy ring-4 ring-sun' : 'border-navy/20'}`}
                  style={{ background: f.swatch }}
                  aria-hidden="true"
                >
                  {active ? (
                    <span className="grid size-6 place-items-center rounded-full bg-white text-navy shadow">
                      <Icon name="check" size={16} strokeWidth={3} />
                    </span>
                  ) : null}
                </span>
                <span className="text-xs font-bold">{f.label}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-lg font-extrabold">Tema spesial</legend>
        <p className="mt-1 text-sm text-ink-muted">Gaya film retro, edisi musiman, dan perayaan. Lengkap dengan ornamen.</p>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {themes.map((f) => {
            const active = f.id === value;
            const hot = isInSeason(f, date);
            return (
              <label
                key={f.id}
                className={`choice relative flex cursor-pointer flex-col gap-1.5 rounded-2xl border-2 p-1.5 transition ${
                  active ? 'border-navy bg-pink-soft' : 'border-navy/10 hover:border-navy/40'
                }`}
              >
                {radio(f)}
                <span className="block aspect-[3/4] overflow-hidden rounded-xl" style={{ background: f.background }}>
                  {thumbs[f.id] ? <img src={thumbs[f.id]} alt="" className="size-full object-cover object-top" /> : null}
                </span>
                <span className="text-center text-sm leading-tight font-bold">{f.label}</span>
                {hot ? (
                  <span className="absolute -top-2 left-1/2 -translate-x-1/2 rounded-full bg-sun px-2 py-0.5 text-[0.7rem] font-extrabold whitespace-nowrap text-navy shadow">
                    Lagi musim
                  </span>
                ) : null}
              </label>
            );
          })}
        </div>
      </fieldset>
    </div>
  );
}
