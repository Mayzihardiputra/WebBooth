import { FRAMES, type FrameId } from '../config/frames';
import Icon from './Icon';

/** Pilihan warna/pola latar strip. */
export default function FramePicker({ value, onChange }: { value: FrameId; onChange: (id: FrameId) => void }) {
  return (
    <fieldset>
      <legend className="text-lg font-extrabold">Warna frame</legend>
      <div className="mt-3 flex flex-wrap gap-3">
        {FRAMES.map((f) => {
          const active = f.id === value;
          return (
            <label key={f.id} className="choice flex cursor-pointer flex-col items-center gap-1.5 rounded-2xl p-1">
              <input type="radio" name="frame" value={f.id} checked={active} onChange={() => onChange(f.id)} className="sr-only" />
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
  );
}
