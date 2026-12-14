import { useMemo } from 'react';
import { FILTERS, type FilterId } from '../config/filters';
import { renderPhoto, type StripPhoto } from '../utils/composeStrip';

/** Pilihan filter dengan thumbnail asli (foto pertama yang sudah difilter). */
export default function FilterPicker({
  value,
  onChange,
  sample,
  mirror,
}: {
  value: FilterId;
  onChange: (id: FilterId) => void;
  sample: StripPhoto | undefined;
  mirror: boolean;
}) {
  const thumbs = useMemo(() => {
    if (!sample) return {} as Record<string, string>;
    return Object.fromEntries(FILTERS.map((f) => [f.id, renderPhoto(sample, 160, 120, f, mirror).toDataURL('image/jpeg', 0.8)]));
  }, [sample, mirror]);

  return (
    <fieldset>
      <legend className="text-lg font-extrabold">Filter</legend>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {FILTERS.map((f) => {
          const active = f.id === value;
          return (
            <label
              key={f.id}
              className={`choice flex cursor-pointer flex-col gap-1.5 rounded-2xl border-2 p-1.5 transition ${
                active ? 'border-navy bg-pink-soft' : 'border-navy/10 hover:border-navy/40'
              }`}
            >
              <input type="radio" name="filter" value={f.id} checked={active} onChange={() => onChange(f.id)} className="sr-only" />
              <span className="block aspect-[4/3] overflow-hidden rounded-xl bg-cloud">
                {thumbs[f.id] ? <img src={thumbs[f.id]} alt="" className="size-full object-cover" /> : null}
              </span>
              <span className="text-center text-sm leading-tight font-bold">{f.label}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
