/**
 * Ikon logo resmi WebBooth (brand/logo-icon.svg, grid 512x512) digambar langsung di canvas:
 * kotak navy membulat, strip putih miring berisi 3 frame pink, dan kursor kuning ber-outline navy.
 * Digambar dengan Path2D (bukan file SVG) supaya canvas tidak "tainted" dan bisa di-download di semua browser.
 */
const TILE = 'M116 0H396A116 116 0 0 1 512 116V396A116 116 0 0 1 396 512H116A116 116 0 0 1 0 396V116A116 116 0 0 1 116 0Z';
const STRIP = 'M146 62H302A22 22 0 0 1 324 84V428A22 22 0 0 1 302 450H146A22 22 0 0 1 124 428V84A22 22 0 0 1 146 62Z';
const FRAMES = [
  'M160 84H288A16 16 0 0 1 304 100V172A16 16 0 0 1 288 188H160A16 16 0 0 1 144 172V100A16 16 0 0 1 160 84Z',
  'M160 204H288A16 16 0 0 1 304 220V292A16 16 0 0 1 288 308H160A16 16 0 0 1 144 292V220A16 16 0 0 1 160 204Z',
  'M160 324H288A16 16 0 0 1 304 340V412A16 16 0 0 1 288 428H160A16 16 0 0 1 144 412V340A16 16 0 0 1 160 324Z',
];
const CURSOR = 'M0 0V150L38 116L64 172L92 159L66 104H118Z';

const NAVY = '#1E1B3A';
const PINK = '#FF4F79';
const SUN = '#FFC83D';
const WHITE = '#FFFFFF';

export function drawLogoMark(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 512, size / 512);

  ctx.fillStyle = NAVY;
  ctx.fill(new Path2D(TILE));

  // Strip miring -9° di sekitar titik (236, 256), seperti di SVG.
  ctx.save();
  ctx.translate(236, 256);
  ctx.rotate((-9 * Math.PI) / 180);
  ctx.translate(-236, -256);
  ctx.fillStyle = WHITE;
  ctx.fill(new Path2D(STRIP));
  ctx.fillStyle = PINK;
  for (const d of FRAMES) ctx.fill(new Path2D(d));
  ctx.restore();

  // Kursor: fill kuning lalu stroke navy (urutan sama dengan SVG).
  ctx.translate(282, 232);
  ctx.scale(1.3, 1.3);
  const cursor = new Path2D(CURSOR);
  ctx.fillStyle = SUN;
  ctx.fill(cursor);
  ctx.strokeStyle = NAVY;
  ctx.lineWidth = 11;
  ctx.lineJoin = 'round';
  ctx.stroke(cursor);

  ctx.restore();
}

/** Path persegi panjang bersudut membulat (dipakai juga untuk frame foto di strip). */
export function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
