/**
 * Daftar filter. Tiap filter adalah urutan fungsi filter CSS (dipakai lewat ctx.filter)
 * plus "tint" opsional (lapisan warna soft-light). Filter baru cukup ditambah di sini.
 *
 * Fungsi yang didukung juga punya implementasi piksel di utils/canvasFilters.ts,
 * dipakai otomatis di browser yang belum mendukung ctx.filter (mis. Safari).
 */
export type FilterFn = 'grayscale' | 'sepia' | 'saturate' | 'contrast' | 'brightness' | 'hue-rotate';

export interface FilterOp {
  fn: FilterFn;
  /** Rasio (1 = 100%) atau derajat untuk hue-rotate. */
  value: number;
}

export interface FilterConfig {
  id: string;
  label: string;
  ops: FilterOp[];
  tint?: { color: string; alpha: number };
}

export const FILTERS = [
  { id: 'normal', label: 'Normal', ops: [] },
  {
    id: 'bw',
    label: 'Hitam Putih',
    ops: [
      { fn: 'grayscale', value: 1 },
      { fn: 'contrast', value: 1.12 },
    ],
  },
  {
    id: 'vintage',
    label: 'Vintage',
    ops: [
      { fn: 'sepia', value: 0.45 },
      { fn: 'contrast', value: 0.92 },
      { fn: 'saturate', value: 0.85 },
      { fn: 'brightness', value: 1.05 },
    ],
    tint: { color: '#F2C98B', alpha: 0.25 },
  },
  {
    id: 'hangat',
    label: 'Hangat',
    ops: [
      { fn: 'sepia', value: 0.18 },
      { fn: 'saturate', value: 1.25 },
      { fn: 'brightness', value: 1.03 },
    ],
    tint: { color: '#FF8A3D', alpha: 0.2 },
  },
  {
    id: 'dingin',
    label: 'Dingin',
    ops: [
      { fn: 'saturate', value: 0.92 },
      { fn: 'contrast', value: 1.05 },
      { fn: 'brightness', value: 1.03 },
    ],
    tint: { color: '#3D8BFF', alpha: 0.24 },
  },
  {
    id: 'cerah',
    label: 'Cerah',
    ops: [
      { fn: 'brightness', value: 1.14 },
      { fn: 'contrast', value: 1.08 },
      { fn: 'saturate', value: 1.3 },
    ],
  },
] as const satisfies readonly FilterConfig[];

export type FilterId = (typeof FILTERS)[number]['id'];
export const DEFAULT_FILTER_ID: FilterId = 'normal';

export function getFilter(id: string): FilterConfig {
  return FILTERS.find((f) => f.id === id) ?? FILTERS[0];
}
export const isFilterId = (v: unknown): v is FilterId => FILTERS.some((f) => f.id === v);

/** Ubah ops menjadi string filter CSS/canvas, mis. "grayscale(1) contrast(1.12)". */
export function toCssFilter(ops: readonly FilterOp[]): string {
  if (ops.length === 0) return 'none';
  return ops.map((o) => (o.fn === 'hue-rotate' ? `hue-rotate(${o.value}deg)` : `${o.fn}(${o.value})`)).join(' ');
}
