import { COUNTDOWN_OPTIONS, type CountdownSeconds } from '../config/booth';

export default function CountdownPicker({
  value,
  onChange,
  disabled,
}: {
  value: CountdownSeconds;
  onChange: (v: CountdownSeconds) => void;
  disabled?: boolean;
}) {
  return (
    <fieldset disabled={disabled} className="disabled:opacity-50">
      <legend className="font-extrabold">Hitung mundur</legend>
      <div className="mt-3 grid grid-cols-3 gap-1 rounded-full bg-cloud p-1">
        {COUNTDOWN_OPTIONS.map((s) => {
          const active = s === value;
          return (
            <label
              key={s}
              className={`choice flex min-h-11 cursor-pointer items-center justify-center rounded-full text-sm font-bold transition ${
                active ? 'bg-navy text-white' : 'hover:bg-white'
              }`}
            >
              <input type="radio" name="countdown" value={s} checked={active} onChange={() => onChange(s)} className="sr-only" />
              {s} detik
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
