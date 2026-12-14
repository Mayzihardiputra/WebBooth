/**
 * Ikon logo WebBooth (strip 3 frame + kursor + garis klik) digambar langsung di canvas.
 * Geometri sama dengan public/brand/logo-icon.svg (grid 64x64). Digambar dengan path,
 * bukan file SVG, supaya canvas tidak "tainted" dan hasil bisa di-download di semua browser.
 */
export interface MarkColors {
  strip: string;
  frame: string;
  cursor: string;
  outline: string;
  burst: string;
}

const CURSOR = 'M35 32 L35 54.95 L40.67 49.82 L44.72 59 L49.04 57.11 L45.13 48.2 L52.55 48.2 Z';
const BURST = 'M39.7 30.3 L44.4 28.6 M37.5 27.7 L40 23.3 M33.7 27.2 L32.4 22.3';

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawLogoMark(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, c: MarkColors) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 64, size / 64);

  // Strip miring -8°
  ctx.save();
  ctx.translate(27, 31);
  ctx.rotate((-8 * Math.PI) / 180);
  ctx.translate(-27, -31);
  ctx.fillStyle = c.strip;
  roundRect(ctx, 14, 5, 26, 52, 6);
  ctx.fill();
  ctx.fillStyle = c.frame;
  for (const fy of [9, 25, 41]) {
    roundRect(ctx, 18, fy, 18, 12, 2.5);
    ctx.fill();
  }
  ctx.restore();

  // Garis "klik"
  ctx.strokeStyle = c.burst;
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.stroke(new Path2D(BURST));

  // Kursor dengan outline
  const cursor = new Path2D(CURSOR);
  ctx.lineJoin = 'round';
  ctx.lineWidth = 5;
  ctx.strokeStyle = c.outline;
  ctx.fillStyle = c.outline;
  ctx.stroke(cursor);
  ctx.fill(cursor);
  ctx.fillStyle = c.cursor;
  ctx.fill(cursor);

  ctx.restore();
}

export { roundRect };
