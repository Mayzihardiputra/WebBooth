import type { LayoutConfig } from '../config/layouts';
import type { FilterConfig } from '../config/filters';
import type { FrameStyle } from '../config/frames';
import { drawFiltered, supportsCanvasFilter } from './canvasFilters';
import { drawLogoMark, roundRect } from './drawLogo';
import { drawDecor } from './stripDecor';

/**
 * Penyusun strip foto di canvas.
 *
 * Fungsi di sini murni terhadap input: tidak membaca state aplikasi, tidak menyentuh DOM selain
 * canvas yang diberikan/dibuat. Dipakai untuk pratinjau (scale kecil) maupun download (scale 1).
 */

export const STRIP_FONT = '"Plus Jakarta Sans Variable", "Plus Jakarta Sans", system-ui, sans-serif';

/** Sumber foto minimal yang dibutuhkan penyusun strip. */
export interface StripPhoto {
  image: CanvasImageSource;
  width: number;
  height: number;
  origin: 'camera' | 'upload';
}

export interface ComposeOptions {
  photos: StripPhoto[];
  layout: LayoutConfig;
  filter: FilterConfig;
  frame: FrameStyle;
  /** Cerminkan foto kamera di hasil akhir. */
  mirror: boolean;
  /** Teks tanggal, mis. "15 Des 2026". */
  dateText: string;
  /** Teks tambahan (maks. 30 karakter, dipotong di UI). */
  customText?: string;
  /** 1 = resolusi penuh (download), <1 untuk pratinjau. */
  scale?: number;
}

/** Ukuran & posisi semua elemen strip, dalam piksel canvas. */
export function stripGeometry(
  layout: LayoutConfig,
  hasCustomText: boolean,
  scale = 1,
  frame?: Pick<FrameStyle, 'padding' | 'header' | 'radius'>,
) {
  const cols = layout.columns;
  const rows = Math.ceil(layout.shots / cols);
  // Satuan dasar: 1 untuk strip 1 kolom 960px. Grid lebih lebar → elemen ikut membesar.
  const u = ((layout.frame.width * cols) / 960) * scale;
  const fw = Math.round(layout.frame.width * scale);
  const fh = Math.round(layout.frame.height * scale);
  // Tema musiman bisa memberi margin lebih lebar dan pita dekorasi di atas foto.
  const pad = Math.round((frame?.padding ?? 48) * u);
  const top = pad + Math.round((frame?.header ?? 0) * u);
  const gap = Math.round(24 * u);
  const footer = Math.round((hasCustomText ? 214 : 150) * u);
  const width = pad * 2 + cols * fw + (cols - 1) * gap;
  const footerTop = top + rows * fh + (rows - 1) * gap;
  const height = footerTop + footer;
  const slots = Array.from({ length: layout.shots }, (_, i) => ({
    x: pad + (i % cols) * (fw + gap),
    y: top + Math.floor(i / cols) * (fh + gap),
    w: fw,
    h: fh,
  }));
  return { u, width, height, pad, top, gap, footerTop, footer, slots, radius: Math.round((frame?.radius ?? 18) * u) };
}

/**
 * Crop "cover" di tengah: ambil bagian sumber terbesar yang rasionya sama dengan tujuan,
 * jadi foto tidak pernah gepeng.
 */
export function coverCrop(srcW: number, srcH: number, dstW: number, dstH: number) {
  const srcRatio = srcW / srcH;
  const dstRatio = dstW / dstH;
  if (srcRatio > dstRatio) {
    const sw = srcH * dstRatio;
    return { sx: (srcW - sw) / 2, sy: 0, sw, sh: srcH };
  }
  const sh = srcW / dstRatio;
  return { sx: 0, sy: (srcH - sh) / 2, sw: srcW, sh };
}

/**
 * Render satu foto (crop cover + mirror + filter) ke canvas baru berukuran w×h.
 * Dipakai untuk tiap frame strip dan untuk thumbnail pilihan filter.
 */
export function renderPhoto(photo: StripPhoto, w: number, h: number, filter: FilterConfig, mirror: boolean): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  // Canvas CPU hanya dibutuhkan untuk fallback filter piksel (getImageData); selain itu biarkan GPU.
  const ctx = c.getContext('2d', { willReadFrequently: filter.ops.length > 0 && !supportsCanvasFilter() })!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  const { sx, sy, sw, sh } = coverCrop(photo.width, photo.height, w, h);
  drawFiltered(ctx, w, h, filter, (g) => {
    g.save();
    if (mirror && photo.origin === 'camera') {
      // Cermin horizontal: crop tetap di tengah, jadi cukup membalik area tujuan.
      g.translate(w, 0);
      g.scale(-1, 1);
    }
    g.drawImage(photo.image, sx, sy, sw, sh, 0, 0, w, h);
    g.restore();
  });
  return c;
}

function drawBackground(ctx: CanvasRenderingContext2D, frame: FrameStyle, width: number, height: number) {
  ctx.fillStyle = frame.background;
  ctx.fillRect(0, 0, width, height);
  if (frame.pattern?.kind === 'dots') {
    const spacing = Math.max(6, frame.pattern.spacing * width);
    const r = Math.max(1, frame.pattern.radius * width);
    ctx.save();
    ctx.globalAlpha = frame.pattern.opacity;
    ctx.fillStyle = frame.pattern.color;
    ctx.beginPath();
    for (let y = spacing / 2; y < height; y += spacing) {
      for (let x = spacing / 2; x < width; x += spacing) {
        ctx.moveTo(x + r, y);
        ctx.arc(x, y, r, 0, Math.PI * 2);
      }
    }
    ctx.fill();
    ctx.restore();
  }
}

/** Perkecil ukuran font sampai teks muat di lebar yang tersedia. */
function fitFont(ctx: CanvasRenderingContext2D, text: string, weight: number, size: number, maxWidth: number) {
  let s = size;
  ctx.font = `${weight} ${s}px ${STRIP_FONT}`;
  while (s > 8 && ctx.measureText(text).width > maxWidth) {
    s -= 1;
    ctx.font = `${weight} ${s}px ${STRIP_FONT}`;
  }
  return s;
}

function drawFooter(ctx: CanvasRenderingContext2D, g: ReturnType<typeof stripGeometry>, o: ComposeOptions) {
  const { u, width, pad, footerTop, footer } = g;
  const { frame } = o;
  const custom = o.customText?.trim();
  const maxW = width - pad * 2;
  // Area isi footer: dari bawah foto sampai sebelum padding bawah.
  const areaTop = footerTop;
  const areaH = footer - pad * 0.6;
  ctx.textBaseline = 'middle';

  // Baris brand: [ikon] WebBooth · tanggal
  const brandSize = Math.round(38 * u);
  const dateSize = Math.round(30 * u);
  const markSize = Math.round(52 * u);
  const space = Math.round(12 * u);
  const sep = '  ·  ';
  ctx.font = `800 ${brandSize}px ${STRIP_FONT}`;
  const brandW = ctx.measureText('WebBooth').width;
  ctx.font = `600 ${dateSize}px ${STRIP_FONT}`;
  const dateW = ctx.measureText(sep + o.dateText).width;
  const rowW = markSize + space + brandW + dateW;

  const brandY = custom ? areaTop + areaH * 0.7 : areaTop + areaH / 2;
  let x = (width - rowW) / 2;
  drawLogoMark(ctx, x, brandY - markSize / 2, markSize);
  x += markSize + space;
  ctx.textAlign = 'left';
  ctx.fillStyle = frame.text;
  ctx.font = `800 ${brandSize}px ${STRIP_FONT}`;
  ctx.fillText('WebBooth', x, brandY);
  x += brandW;
  ctx.fillStyle = frame.muted;
  ctx.font = `600 ${dateSize}px ${STRIP_FONT}`;
  ctx.fillText(sep + o.dateText, x, brandY);

  if (custom) {
    const size = fitFont(ctx, custom, 800, Math.round(54 * u), maxW);
    ctx.textAlign = 'center';
    ctx.fillStyle = frame.text;
    ctx.font = `800 ${size}px ${STRIP_FONT}`;
    ctx.fillText(custom, width / 2, areaTop + areaH * 0.3);
  }
}

/** Susun strip lengkap ke `canvas` (ukurannya diatur ulang di sini). */
export function composeStrip(canvas: HTMLCanvasElement, o: ComposeOptions) {
  const scale = o.scale ?? 1;
  const g = stripGeometry(o.layout, Boolean(o.customText?.trim()), scale, o.frame);
  canvas.width = g.width;
  canvas.height = g.height;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  drawBackground(ctx, o.frame, g.width, g.height);
  // Seed sama untuk pratinjau & download → ornamen berada di posisi yang sama persis.
  if (o.frame.decor) drawDecor(ctx, g, o.frame.decor, `${o.frame.id}:${o.layout.id}`, o.frame.background, STRIP_FONT);

  g.slots.forEach((slot, i) => {
    const photo = o.photos[i];
    ctx.save();
    roundRect(ctx, slot.x, slot.y, slot.w, slot.h, g.radius);
    ctx.clip();
    if (photo) {
      // Tiap frame dirender terpisah (filter diterapkan ke foto saja, bukan ke latar strip).
      ctx.drawImage(renderPhoto(photo, slot.w, slot.h, o.filter, o.mirror), slot.x, slot.y);
    } else {
      ctx.fillStyle = 'rgba(30,27,58,0.12)';
      ctx.fillRect(slot.x, slot.y, slot.w, slot.h);
    }
    ctx.restore();
  });

  drawFooter(ctx, g, o);
  return canvas;
}

/** Pastikan font brand sudah dimuat sebelum menggambar teks di canvas. */
export async function ensureStripFonts() {
  if (!('fonts' in document)) return;
  try {
    await Promise.all([
      document.fonts.load(`800 40px ${STRIP_FONT}`, 'WebBooth'),
      document.fonts.load(`600 30px ${STRIP_FONT}`, '0123456789 Des'),
    ]);
  } catch {
    /* fallback ke font sistem */
  }
}

/** Render strip resolusi penuh menjadi Blob PNG/JPG. */
export async function exportStrip(o: ComposeOptions, type: 'image/png' | 'image/jpeg'): Promise<Blob> {
  await ensureStripFonts();
  const canvas = composeStrip(document.createElement('canvas'), { ...o, scale: 1 });
  return new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Gagal membuat gambar'))), type, type === 'image/jpeg' ? 0.92 : undefined);
  });
}
