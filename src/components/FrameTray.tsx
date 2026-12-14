import type { Shot } from '../utils/image';

interface Props {
  shots: (Shot | null)[];
  /** Rasio frame (lebar/tinggi). */
  aspect: number;
  mirror: boolean;
  /** Frame yang sedang dipotret (diberi sorotan). */
  activeIndex?: number | null;
  /** Mode pilih (editor): klik thumbnail untuk memilih frame yang mau diulang. */
  selectedIndex?: number | null;
  onSelect?: (index: number) => void;
  className?: string;
}

/** Deretan thumbnail hasil foto, sesuai urutan frame di strip. */
export default function FrameTray({ shots, aspect, mirror, activeIndex = null, selectedIndex = null, onSelect, className = '' }: Props) {
  const filled = shots.filter(Boolean).length;
  // Sampai 5 foto: satu baris. Lebih dari itu (mis. grid 2x3): dua baris supaya thumbnail tidak terlalu kecil.
  const cols = shots.length <= 5 ? shots.length : Math.ceil(shots.length / 2);
  return (
    <div className={className}>
      <p className="sr-only" aria-live="polite">
        {filled} dari {shots.length} foto sudah diambil
      </p>
      <ol className="grid gap-2 sm:gap-3" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {shots.map((shot, i) => {
          const active = activeIndex === i;
          const selected = selectedIndex === i;
          const flip = shot && shot.origin === 'camera' && mirror;
          const inner = (
            <span
              className={`relative block w-full overflow-hidden rounded-2xl border-2 transition ${
                active ? 'border-pink ring-4 ring-pink/30' : selected ? 'border-navy ring-4 ring-sun' : shot ? 'border-navy/10' : 'border-dashed border-navy/25'
              } ${shot ? 'bg-navy' : 'bg-cloud'}`}
              style={{ aspectRatio: aspect }}
            >
              {shot ? (
                <img src={shot.thumb} alt="" className={`absolute inset-0 size-full object-cover ${flip ? '-scale-x-100' : ''}`} draggable={false} />
              ) : (
                <span className="absolute inset-0 grid place-items-center text-lg font-extrabold text-navy/40">{i + 1}</span>
              )}
              {shot ? (
                <span className="absolute top-1 left-1 grid size-6 place-items-center rounded-full bg-white text-xs font-extrabold text-navy">{i + 1}</span>
              ) : null}
            </span>
          );
          return (
            <li key={i}>
              {onSelect ? (
                <button
                  type="button"
                  onClick={() => onSelect(i)}
                  aria-pressed={selected}
                  aria-label={`Foto ${i + 1}${shot ? '' : ' (kosong)'}${selected ? ', dipilih' : ''}`}
                  className="block w-full rounded-2xl"
                >
                  {inner}
                </button>
              ) : (
                <span aria-label={`Foto ${i + 1}${shot ? ' sudah diambil' : ' belum diambil'}`} role="img">
                  {inner}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
