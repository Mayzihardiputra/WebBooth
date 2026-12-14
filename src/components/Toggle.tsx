import type { ReactNode } from 'react';

/** Switch on/off yang aksesibel (role="switch"). */
export default function Toggle({
  checked,
  onChange,
  label,
  description,
  disabled,
  icon,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
  icon?: ReactNode;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="flex min-h-12 w-full items-center gap-3 rounded-2xl px-1 py-2 text-left disabled:opacity-50"
    >
      {icon ? <span className="grid size-10 shrink-0 place-items-center rounded-full bg-cloud">{icon}</span> : null}
      <span className="flex-1">
        <span className="block font-bold">{label}</span>
        {description ? <span className="block text-sm text-ink-muted">{description}</span> : null}
      </span>
      <span
        aria-hidden="true"
        className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full border-2 border-navy transition-colors ${checked ? 'bg-pink' : 'bg-white'}`}
      >
        <span className={`absolute size-5 rounded-full border-2 border-navy bg-white transition-transform ${checked ? 'translate-x-7' : 'translate-x-1'}`} />
      </span>
    </button>
  );
}
