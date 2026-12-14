import { toCssFilter, type FilterConfig, type FilterOp } from '../config/filters';

/**
 * Filter gambar untuk canvas.
 *
 * Jalur utama memakai ctx.filter (cepat, diproses browser). Safari belum mendukung ctx.filter,
 * jadi di sana dipakai implementasi piksel di bawah ini. Rumusnya mengikuti spesifikasi
 * W3C Filter Effects (matriks yang sama dengan fungsi filter CSS), jadi hasilnya setara.
 */

let filterSupport: boolean | undefined;

/** Uji fungsional: gambar piksel merah dengan grayscale(1), cek apakah hasilnya abu-abu. */
export function supportsCanvasFilter(): boolean {
  if (filterSupport !== undefined) return filterSupport;
  try {
    const c = document.createElement('canvas');
    c.width = c.height = 1;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    if (!ctx || !('filter' in ctx)) return (filterSupport = false);
    ctx.filter = 'grayscale(1)';
    ctx.fillStyle = '#ff0000';
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
    filterSupport = Math.abs(r - g) < 8 && Math.abs(g - b) < 8;
  } catch {
    filterSupport = false;
  }
  return filterSupport;
}

/** Matriks 3x4 (RGB + offset) dalam skala 0..255. */
type Affine = [number, number, number, number, number, number, number, number, number, number, number, number];

function opToAffine({ fn, value }: FilterOp): Affine {
  const a = Math.min(Math.max(value, 0), fn === 'grayscale' || fn === 'sepia' ? 1 : Infinity);
  switch (fn) {
    case 'grayscale': {
      const i = 1 - a;
      return [
        0.2126 + 0.7874 * i, 0.7152 - 0.7152 * i, 0.0722 - 0.0722 * i, 0,
        0.2126 - 0.2126 * i, 0.7152 + 0.2848 * i, 0.0722 - 0.0722 * i, 0,
        0.2126 - 0.2126 * i, 0.7152 - 0.7152 * i, 0.0722 + 0.9278 * i, 0,
      ];
    }
    case 'sepia': {
      const i = 1 - a;
      return [
        0.393 + 0.607 * i, 0.769 - 0.769 * i, 0.189 - 0.189 * i, 0,
        0.349 - 0.349 * i, 0.686 + 0.314 * i, 0.168 - 0.168 * i, 0,
        0.272 - 0.272 * i, 0.534 - 0.534 * i, 0.131 + 0.869 * i, 0,
      ];
    }
    case 'saturate':
      return [
        0.213 + 0.787 * a, 0.715 - 0.715 * a, 0.072 - 0.072 * a, 0,
        0.213 - 0.213 * a, 0.715 + 0.285 * a, 0.072 - 0.072 * a, 0,
        0.213 - 0.213 * a, 0.715 - 0.715 * a, 0.072 + 0.928 * a, 0,
      ];
    case 'hue-rotate': {
      const r = (value * Math.PI) / 180;
      const c = Math.cos(r);
      const s = Math.sin(r);
      return [
        0.213 + c * 0.787 - s * 0.213, 0.715 - c * 0.715 - s * 0.715, 0.072 - c * 0.072 + s * 0.928, 0,
        0.213 - c * 0.213 + s * 0.143, 0.715 + c * 0.285 + s * 0.14, 0.072 - c * 0.072 - s * 0.283, 0,
        0.213 - c * 0.213 - s * 0.787, 0.715 - c * 0.715 + s * 0.715, 0.072 + c * 0.928 + s * 0.072, 0,
      ];
    }
    case 'brightness':
      return [a, 0, 0, 0, 0, a, 0, 0, 0, 0, a, 0];
    case 'contrast': {
      const o = 255 * 0.5 * (1 - a);
      return [a, 0, 0, o, 0, a, 0, o, 0, 0, a, o];
    }
  }
}

const clamp = (v: number) => (v < 0 ? 0 : v > 255 ? 255 : v);

/** Terapkan rangkaian filter ke ImageData (in place). Tiap langkah di-clamp seperti CSS. */
export function applyFilterOps(data: ImageData, ops: readonly FilterOp[]) {
  if (ops.length === 0) return;
  const mats = ops.map(opToAffine);
  const px = data.data;
  for (let p = 0; p < px.length; p += 4) {
    let r = px[p];
    let g = px[p + 1];
    let b = px[p + 2];
    for (const m of mats) {
      const nr = clamp(m[0] * r + m[1] * g + m[2] * b + m[3]);
      const ng = clamp(m[4] * r + m[5] * g + m[6] * b + m[7]);
      const nb = clamp(m[8] * r + m[9] * g + m[10] * b + m[11]);
      r = nr;
      g = ng;
      b = nb;
    }
    px[p] = r;
    px[p + 1] = g;
    px[p + 2] = b;
  }
}

/**
 * Gambar `source` ke ctx pada area (0,0,w,h) dengan filter.
 * `draw` dipanggil untuk menggambar sumber (sudah termasuk crop & mirror).
 */
export function drawFiltered(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  filter: FilterConfig,
  draw: (ctx: CanvasRenderingContext2D) => void,
) {
  if (filter.ops.length > 0 && supportsCanvasFilter()) {
    ctx.filter = toCssFilter(filter.ops);
    draw(ctx);
    ctx.filter = 'none';
  } else {
    draw(ctx);
    if (filter.ops.length > 0) {
      const img = ctx.getImageData(0, 0, w, h);
      applyFilterOps(img, filter.ops);
      ctx.putImageData(img, 0, 0);
    }
  }
  // Tint warna (soft-light) untuk nuansa hangat/dingin/vintage. Didukung semua browser modern.
  if (filter.tint) {
    ctx.save();
    ctx.globalCompositeOperation = 'soft-light';
    ctx.globalAlpha = filter.tint.alpha;
    ctx.fillStyle = filter.tint.color;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }
}
