/**
 * Daftar layout strip. Tambah layout baru cukup dengan menambah entri di sini:
 * composeStrip & UI membaca jumlah foto, kolom, dan ukuran frame dari data ini.
 */
export interface LayoutConfig {
  id: string;
  label: string;
  description: string;
  /** Jumlah foto yang diambil. */
  shots: number;
  /** Jumlah kolom; baris dihitung otomatis. */
  columns: number;
  /**
   * Ukuran tiap frame di hasil akhir (px). 960x720 = crop 4:3 penuh dari kamera 1280x720,
   * jadi foto tidak di-upscale dan tetap tajam.
   */
  frame: { width: number; height: number };
}

export const LAYOUTS = [
  {
    id: 'strip-3',
    label: 'Strip 3',
    description: '3 foto vertikal, klasik',
    shots: 3,
    columns: 1,
    frame: { width: 960, height: 720 },
  },
  {
    id: 'strip-4',
    label: 'Strip 4',
    description: '4 foto vertikal',
    shots: 4,
    columns: 1,
    frame: { width: 960, height: 720 },
  },
  {
    id: 'grid-2x2',
    label: 'Grid 2x2',
    description: '4 foto kotak',
    shots: 4,
    columns: 2,
    frame: { width: 720, height: 720 },
  },
  {
    // 640px per kotak: crop persegi dari kamera 720p (720x720) sedikit diperkecil, jadi tetap tajam,
    // dan hasil akhirnya ~2,1k x 2,4k px, masih ringan untuk di-download dan dibagikan.
    id: 'grid-3x3',
    label: 'Grid 3x3',
    description: '9 foto kotak',
    shots: 9,
    columns: 3,
    frame: { width: 640, height: 640 },
  },
] as const satisfies readonly LayoutConfig[];

export type LayoutId = (typeof LAYOUTS)[number]['id'];
export const DEFAULT_LAYOUT_ID: LayoutId = 'strip-3';

export function getLayout(id: string): LayoutConfig {
  return LAYOUTS.find((l) => l.id === id) ?? LAYOUTS[0];
}
export const isLayoutId = (v: unknown): v is LayoutId => LAYOUTS.some((l) => l.id === v);
