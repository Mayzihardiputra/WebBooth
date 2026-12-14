/**
 * Gaya frame/latar strip: warna dasar dan edisi musiman.
 * Frame baru cukup ditambah di sini; dekorasinya digambar oleh utils/stripDecor.ts
 * berdasarkan data `decor`, jadi tidak perlu mengubah logika canvas.
 */

/** Ornamen kecil yang ditebar di area kosong strip (margin, celah antar foto, footer). */
export type ScatterItem = 'snow' | 'confetti' | 'heart' | 'star' | 'sparkle' | 'dot';

/** Dekorasi yang bisa dipakai tema. Ukuran dalam satuan "u" (1u = 1px pada strip 960px). */
export type DecorSpec =
  | { kind: 'scatter'; item: ScatterItem; colors: readonly string[]; /** jumlah kira-kira untuk strip 3 */ count: number; size: readonly [number, number] }
  /** Lampu hias berjuntai di pita atas (Natal). */
  | { kind: 'lights'; wire: string; colors: readonly string[] }
  /** Kembang api di pita atas (Tahun Baru). */
  | { kind: 'fireworks'; colors: readonly string[] }
  /** Lampion bergantung di pita atas (Imlek). */
  | { kind: 'lanterns'; body: string; trim: string }
  /** Bulan sabit + ketupat bergantung di pita atas (Lebaran). */
  | { kind: 'crescent'; color: string; ketupat: string; weave: string }
  /** Bendera segitiga berjuntai di pita atas (17 Agustus). */
  | { kind: 'bunting'; colors: readonly string[]; outline: string }
  /** Balon bertali di pita atas (Ulang Tahun). */
  | { kind: 'balloons'; colors: readonly string[]; string: string }
  /** Lubang sprocket + cetakan tepi film (nama stok & nomor frame) di margin kiri-kanan. */
  | { kind: 'film'; hole: string; print: string; label: string };

export interface FrameStyle {
  id: string;
  label: string;
  /** 'basic' = warna polos/pola; 'style' = gaya khusus sepanjang tahun; 'seasonal' = edisi musiman/perayaan. */
  kind: 'basic' | 'style' | 'seasonal';
  /** Warna latar strip. */
  background: string;
  /** Pola opsional di atas latar. */
  pattern?: { kind: 'dots'; color: string; opacity: number; /** relatif lebar frame */ radius: number; spacing: number };
  /** Warna teks utama di bagian bawah strip. */
  text: string;
  /** Warna teks sekunder (tanggal). */
  muted: string;
  /** Warna contoh di tombol pilihan (boleh gradient/pola CSS). */
  swatch: string;
  /** Margin sekeliling foto dalam u (default 48). Tema musiman memberi ruang lebih untuk ornamen. */
  padding?: number;
  /** Radius sudut foto dalam u (default 18). */
  radius?: number;
  /** Tinggi pita dekorasi di atas foto dalam u (default 0). */
  header?: number;
  decor?: readonly DecorSpec[];
  /** Ucapan otomatis di bawah strip, dipakai kalau pengguna tidak menulis teks sendiri. */
  headline?: (date: Date) => string;
  /**
   * Rentang "lagi musim" [bulan, tanggal] (bulan 1–12, boleh melewati akhir tahun).
   * Hanya untuk perayaan bertanggal tetap; Imlek & Lebaran mengikuti kalender bulan
   * sehingga tidak diberi rentang otomatis.
   */
  season?: { from: readonly [number, number]; to: readonly [number, number] };
}

const NAVY = '#1E1B3A';
const PINK = '#FF4F79';
const SUN = '#FFC83D';
const WHITE = '#FFFFFF';
const SKY = '#7FD1FF';

export const FRAMES = [
  /* ---------------- Warna dasar ---------------- */
  { id: 'putih', label: 'Putih', kind: 'basic', background: WHITE, text: NAVY, muted: '#4B4868', swatch: WHITE },
  { id: 'navy', label: 'Navy', kind: 'basic', background: NAVY, text: WHITE, muted: '#D9D6F0', swatch: NAVY },
  { id: 'pink', label: 'Pink', kind: 'basic', background: PINK, text: WHITE, muted: '#FFF0F4', swatch: PINK },
  { id: 'kuning', label: 'Kuning', kind: 'basic', background: SUN, text: NAVY, muted: '#3A3560', swatch: SUN },
  {
    id: 'titik',
    label: 'Titik-titik',
    kind: 'basic',
    background: NAVY,
    pattern: { kind: 'dots', color: SUN, opacity: 0.35, radius: 0.007, spacing: 0.045 },
    text: WHITE,
    muted: '#D9D6F0',
    swatch: `radial-gradient(circle, ${SUN} 22%, transparent 24%) 0 0 / 10px 10px, ${NAVY}`,
  },

  /* ---------------- Gaya khusus ---------------- */
  {
    id: 'film',
    label: 'Film Retro',
    kind: 'style',
    background: '#161412',
    text: '#F4EFE6',
    muted: '#A8A196',
    swatch: '#161412',
    padding: 92,
    radius: 4,
    decor: [{ kind: 'film', hole: '#EFE8DA', print: '#F2A33A', label: 'WEBBOOTH 400' }],
  },

  /* ---------------- Edisi musiman & perayaan ---------------- */
  {
    // Tanpa `season`: ulang tahun bisa kapan saja.
    id: 'ulang-tahun',
    label: 'Ulang Tahun',
    kind: 'seasonal',
    background: SUN,
    text: NAVY,
    muted: '#3A3560',
    swatch: SUN,
    padding: 72,
    header: 170,
    decor: [
      { kind: 'scatter', item: 'confetti', colors: [PINK, NAVY, WHITE, SKY], count: 70, size: [11, 18] },
      { kind: 'scatter', item: 'sparkle', colors: [WHITE], count: 20, size: [9, 15] },
      { kind: 'balloons', colors: [PINK, NAVY, WHITE, SKY], string: NAVY },
    ],
    headline: () => 'Selamat Ulang Tahun',
  },
  {
    id: 'natal',
    label: 'Natal',
    kind: 'seasonal',
    background: '#17533D',
    text: WHITE,
    muted: '#CFE8DA',
    swatch: '#17533D',
    padding: 72,
    header: 110,
    decor: [
      { kind: 'scatter', item: 'snow', colors: [WHITE], count: 52, size: [12, 24] },
      { kind: 'scatter', item: 'dot', colors: [WHITE], count: 80, size: [3, 6] },
      { kind: 'lights', wire: '#0B2C20', colors: [PINK, SUN, WHITE, SKY] },
    ],
    headline: () => 'Selamat Natal',
    season: { from: [12, 1], to: [12, 27] },
  },
  {
    id: 'tahun-baru',
    label: 'Tahun Baru',
    kind: 'seasonal',
    background: NAVY,
    text: WHITE,
    muted: '#D9D6F0',
    swatch: NAVY,
    padding: 72,
    header: 120,
    decor: [
      { kind: 'scatter', item: 'confetti', colors: [PINK, SUN, WHITE, SKY], count: 88, size: [12, 20] },
      { kind: 'fireworks', colors: [SUN, PINK, WHITE, SKY] },
    ],
    // Di bulan Desember, ucapan memakai tahun berikutnya (mis. 15 Des 2026 → "2027").
    headline: (d) => `Selamat Tahun Baru ${d.getMonth() === 11 ? d.getFullYear() + 1 : d.getFullYear()}`,
    season: { from: [12, 1], to: [1, 10] },
  },
  {
    id: 'imlek',
    label: 'Imlek',
    kind: 'seasonal',
    background: '#9E1B2B',
    text: SUN,
    muted: '#FFE3B3',
    swatch: '#9E1B2B',
    padding: 72,
    header: 140,
    decor: [
      { kind: 'scatter', item: 'sparkle', colors: [SUN], count: 40, size: [10, 18] },
      { kind: 'lanterns', body: '#E3283F', trim: SUN },
    ],
    headline: () => 'Selamat Tahun Baru Imlek',
  },
  {
    id: 'valentine',
    label: 'Valentine',
    kind: 'seasonal',
    background: PINK,
    text: WHITE,
    muted: '#FFF0F4',
    swatch: PINK,
    padding: 72,
    decor: [{ kind: 'scatter', item: 'heart', colors: [WHITE, '#FFC2D1', '#C9184A'], count: 68, size: [14, 26] }],
    headline: () => 'Selamat Hari Kasih Sayang',
    season: { from: [2, 1], to: [2, 15] },
  },
  {
    id: 'lebaran',
    label: 'Lebaran',
    kind: 'seasonal',
    background: '#0F5E46',
    text: WHITE,
    muted: '#D4EEDF',
    swatch: '#0F5E46',
    padding: 72,
    header: 140,
    decor: [
      { kind: 'scatter', item: 'star', colors: [SUN], count: 36, size: [8, 14] },
      { kind: 'crescent', color: SUN, ketupat: '#D8C35A', weave: '#8A7A1F' },
    ],
    headline: () => 'Selamat Idul Fitri',
  },
  {
    id: 'merdeka',
    label: '17 Agustus',
    kind: 'seasonal',
    background: WHITE,
    text: '#C8102E',
    muted: '#4B4868',
    swatch: WHITE,
    padding: 72,
    header: 110,
    decor: [
      { kind: 'scatter', item: 'confetti', colors: ['#D7263D', '#F2B8C0'], count: 48, size: [10, 16] },
      { kind: 'bunting', colors: ['#D7263D', WHITE], outline: '#D7263D' },
    ],
    headline: (d) => `Dirgahayu RI ke-${d.getFullYear() - 1945}`,
    season: { from: [8, 1], to: [8, 31] },
  },
] as const satisfies readonly FrameStyle[];

export type FrameId = (typeof FRAMES)[number]['id'];
export const DEFAULT_FRAME_ID: FrameId = 'putih';

export function getFrame(id: string): FrameStyle {
  return FRAMES.find((f) => f.id === id) ?? FRAMES[0];
}
export const isFrameId = (v: unknown): v is FrameId => FRAMES.some((f) => f.id === v);

export const BASIC_FRAMES: readonly FrameStyle[] = FRAMES.filter((f) => f.kind === 'basic');
export const STYLE_FRAMES: readonly FrameStyle[] = FRAMES.filter((f) => f.kind === 'style');
export const SEASONAL_FRAMES: readonly FrameStyle[] = FRAMES.filter((f) => f.kind === 'seasonal');
/** Semua tema berdekorasi (gaya khusus + musiman), untuk pemilih berpratinjau. */
export const THEME_FRAMES: readonly FrameStyle[] = [...STYLE_FRAMES, ...SEASONAL_FRAMES];

/** true kalau `date` berada dalam rentang musim frame (rentang boleh melewati akhir tahun). */
export function isInSeason(frame: FrameStyle, date: Date): boolean {
  if (!frame.season) return false;
  const key = (m: number, d: number) => m * 100 + d;
  const now = key(date.getMonth() + 1, date.getDate());
  const from = key(...frame.season.from);
  const to = key(...frame.season.to);
  return from <= to ? now >= from && now <= to : now >= from || now <= to;
}
