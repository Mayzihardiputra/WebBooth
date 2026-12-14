import { LAYOUTS, type LayoutConfig, type LayoutId } from '../config/layouts';

/** Diagram mini layout (digambar dari data config). */
function LayoutDiagram({ layout, active }: { layout: LayoutConfig; active: boolean }) {
  const rows = Math.ceil(layout.shots / layout.columns);
  // Lebar kotak mengecil sesuai jumlah kolom supaya semua diagram kira-kira sama besar.
  const fw = layout.columns === 1 ? 26 : layout.columns === 2 ? 16 : 11;
  const fh = (fw * layout.frame.height) / layout.frame.width;
  const pad = 4;
  const gap = 3;
  const W = pad * 2 + layout.columns * fw + (layout.columns - 1) * gap;
  const H = pad * 2 + rows * fh + (rows - 1) * gap + 5;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-16 w-auto" aria-hidden="true">
      <rect width={W} height={H} rx={4} className={active ? 'fill-pink' : 'fill-navy/15'} />
      {Array.from({ length: layout.shots }, (_, i) => (
        <rect
          key={i}
          x={pad + (i % layout.columns) * (fw + gap)}
          y={pad + Math.floor(i / layout.columns) * (fh + gap)}
          width={fw}
          height={fh}
          rx={2}
          className="fill-white"
        />
      ))}
    </svg>
  );
}

export default function LayoutPicker({
  value,
  onChange,
  disabled,
}: {
  value: string;
  onChange: (id: LayoutId) => void;
  disabled?: boolean;
}) {
  return (
    <fieldset disabled={disabled} className="disabled:opacity-50">
      <legend className="font-extrabold">Layout</legend>
      <div className="mt-3 grid grid-cols-2 gap-2 min-[420px]:grid-cols-4">
        {LAYOUTS.map((l) => {
          const active = l.id === value;
          return (
            <label
              key={l.id}
              className={`choice flex cursor-pointer flex-col items-center gap-2 rounded-3xl border-2 px-2 py-3 text-center transition ${
                active ? 'border-navy bg-pink-soft' : 'border-navy/10 bg-white hover:border-navy/40'
              }`}
            >
              <input type="radio" name="layout" value={l.id} checked={active} onChange={() => onChange(l.id)} className="sr-only" />
              <LayoutDiagram layout={l} active={active} />
              <span className="text-sm leading-tight font-bold">{l.label}</span>
              <span className="sr-only">{l.description}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
