/**
 * Gaya frame/latar strip. Warna baru atau pola baru cukup ditambah di sini.
 */
export interface FrameStyle {
  id: string;
  label: string;
  /** Warna latar strip. */
  background: string;
  /** Pola opsional di atas latar. */
  pattern?: { kind: 'dots'; color: string; opacity: number; /** relatif lebar frame */ radius: number; spacing: number };
  /** Warna teks utama di bagian bawah strip. */
  text: string;
  /** Warna teks sekunder (tanggal). */
  muted: string;
  /** Warna ikon logo kecil di bawah strip. */
  mark: { strip: string; frame: string; cursor: string; outline: string; burst: string };
  /** Warna contoh di tombol pilihan (boleh gradient/pola CSS). */
  swatch: string;
}

const NAVY = '#1E1B3A';
const PINK = '#FF4F79';
const SUN = '#FFC83D';
const WHITE = '#FFFFFF';

export const FRAMES = [
  {
    id: 'putih',
    label: 'Putih',
    background: WHITE,
    text: NAVY,
    muted: '#4B4868',
    mark: { strip: PINK, frame: WHITE, cursor: NAVY, outline: WHITE, burst: SUN },
    swatch: WHITE,
  },
  {
    id: 'navy',
    label: 'Navy',
    background: NAVY,
    text: WHITE,
    muted: '#D9D6F0',
    mark: { strip: PINK, frame: WHITE, cursor: WHITE, outline: NAVY, burst: SUN },
    swatch: NAVY,
  },
  {
    id: 'pink',
    label: 'Pink',
    background: PINK,
    text: WHITE,
    muted: '#FFF0F4',
    mark: { strip: WHITE, frame: PINK, cursor: NAVY, outline: WHITE, burst: SUN },
    swatch: PINK,
  },
  {
    id: 'kuning',
    label: 'Kuning',
    background: SUN,
    text: NAVY,
    muted: '#3A3560',
    mark: { strip: PINK, frame: WHITE, cursor: NAVY, outline: WHITE, burst: WHITE },
    swatch: SUN,
  },
  {
    id: 'titik',
    label: 'Titik-titik',
    background: NAVY,
    pattern: { kind: 'dots', color: SUN, opacity: 0.35, radius: 0.007, spacing: 0.045 },
    text: WHITE,
    muted: '#D9D6F0',
    mark: { strip: PINK, frame: WHITE, cursor: WHITE, outline: NAVY, burst: SUN },
    swatch: `radial-gradient(circle, ${SUN} 22%, transparent 24%) 0 0 / 10px 10px, ${NAVY}`,
  },
] as const satisfies readonly FrameStyle[];

export type FrameId = (typeof FRAMES)[number]['id'];
export const DEFAULT_FRAME_ID: FrameId = 'putih';

export function getFrame(id: string): FrameStyle {
  return FRAMES.find((f) => f.id === id) ?? FRAMES[0];
}
export const isFrameId = (v: unknown): v is FrameId => FRAMES.some((f) => f.id === v);
