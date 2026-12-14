import { useReducedMotion } from '../hooks/useReducedMotion';

/** Angka hitung mundur besar di atas preview. */
export default function Countdown({ value }: { value: number | null }) {
  const reduced = useReducedMotion();
  if (value === null) return null;
  return (
    <div className="pointer-events-none absolute inset-0 grid place-items-center bg-navy/15" aria-hidden="true">
      <span
        key={value}
        className={`text-[clamp(6rem,28vw,13rem)] leading-none font-extrabold text-white [-webkit-text-stroke:6px_var(--color-navy)] [paint-order:stroke_fill] drop-shadow-[0_8px_0_var(--color-pink)] ${reduced ? '' : 'animate-pop'}`}
      >
        {value}
      </span>
    </div>
  );
}
