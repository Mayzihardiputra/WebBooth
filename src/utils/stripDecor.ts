import type { DecorSpec, ScatterItem } from '../config/frames';

/**
 * Penggambar dekorasi tema musiman (salju, konfeti, lampu, kembang api, lampion, ketupat, bendera).
 *
 * Semua posisi dihitung dari ukuran strip dan bilangan acak ber-seed (id tema + ukuran layout),
 * jadi pratinjau dan file download selalu identik, dan hasilnya sama setiap kali dirender.
 * Ornamen tebar hanya ditempatkan di area kosong: tidak menutupi foto maupun teks footer.
 */

export interface DecorGeometry {
  u: number;
  width: number;
  height: number;
  /** y awal foto (di atasnya ada margin + pita dekorasi). */
  top: number;
  pad: number;
  footerTop: number;
  footer: number;
  slots: { x: number; y: number; w: number; h: number }[];
}

/** PRNG kecil (mulberry32) supaya hasil acak bisa diulang persis. */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/* ------------------------------------------------------------------ */
/* Ornamen kecil                                                       */
/* ------------------------------------------------------------------ */

function star(ctx: CanvasRenderingContext2D, r: number, points = 5, inner = 0.45) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const rad = i % 2 === 0 ? r : r * inner;
    const a = (Math.PI * i) / points - Math.PI / 2;
    ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fill();
}

function heart(ctx: CanvasRenderingContext2D, r: number) {
  ctx.beginPath();
  ctx.moveTo(0, r * 0.75);
  ctx.bezierCurveTo(-r * 1.6, -r * 0.3, -r * 0.6, -r * 1.5, 0, -r * 0.55);
  ctx.bezierCurveTo(r * 0.6, -r * 1.5, r * 1.6, -r * 0.3, 0, r * 0.75);
  ctx.fill();
}

function sparkle(ctx: CanvasRenderingContext2D, r: number) {
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(0, 0, r, 0);
  ctx.quadraticCurveTo(0, 0, 0, r);
  ctx.quadraticCurveTo(0, 0, -r, 0);
  ctx.quadraticCurveTo(0, 0, 0, -r);
  ctx.fill();
}

function snowflake(ctx: CanvasRenderingContext2D, r: number) {
  ctx.lineWidth = Math.max(1, r * 0.16);
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    ctx.save();
    ctx.rotate((Math.PI / 3) * i);
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(0, r);
    // cabang kecil di kedua ujung
    for (const s of [-1, 1]) {
      ctx.moveTo(0, s * r * 0.55);
      ctx.lineTo(r * 0.28, s * r * 0.8);
      ctx.moveTo(0, s * r * 0.55);
      ctx.lineTo(-r * 0.28, s * r * 0.8);
    }
    ctx.stroke();
    ctx.restore();
  }
}

function drawItem(ctx: CanvasRenderingContext2D, item: ScatterItem, r: number, color: string, rot: number) {
  ctx.save();
  ctx.rotate(rot);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  switch (item) {
    case 'snow':
      snowflake(ctx, r);
      break;
    case 'confetti':
      ctx.beginPath();
      ctx.roundRect?.(-r, -r * 0.4, r * 2, r * 0.8, r * 0.2);
      if (!ctx.roundRect) ctx.rect(-r, -r * 0.4, r * 2, r * 0.8);
      ctx.fill();
      break;
    case 'heart':
      heart(ctx, r);
      break;
    case 'star':
      star(ctx, r);
      break;
    case 'sparkle':
      sparkle(ctx, r);
      break;
    case 'dot':
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      break;
  }
  ctx.restore();
}

/**
 * Tebar ornamen di area kosong. Titik pusat ornamen tidak boleh di atas foto, jadi ornamen paling
 * banyak "mengintip" dari balik tepi foto (foto digambar setelahnya). Baris teks footer dibiarkan bersih.
 */
function scatter(ctx: CanvasRenderingContext2D, g: DecorGeometry, spec: Extract<DecorSpec, { kind: 'scatter' }>, rand: () => number) {
  const { u, width, height } = g;
  // Jumlah disesuaikan dengan luas strip (patokan: strip 3 ≈ 1100u x 2600u).
  const target = Math.round((spec.count * ((width / u) * (height / u))) / 2.9e6);
  const textBand = { x0: width * 0.1, x1: width * 0.9, y0: g.footerTop, y1: g.footerTop + g.footer * 0.9 };
  let placed = 0;
  for (let attempt = 0; attempt < target * 40 && placed < target; attempt++) {
    const x = rand() * width;
    const y = rand() * height;
    const r = (spec.size[0] + rand() * (spec.size[1] - spec.size[0])) * u;
    const rot = (rand() - 0.5) * Math.PI;
    const color = spec.colors[Math.floor(rand() * spec.colors.length)];
    if (x < r * 0.6 || y < r * 0.6 || x > width - r * 0.6 || y > height - r * 0.6) continue;
    const near = r * 0.2;
    if (g.slots.some((s) => x > s.x + near && x < s.x + s.w - near && y > s.y + near && y < s.y + s.h - near)) continue;
    // Di pita dekorasi atas, jangan menumpuk lampu/lampion; cukup ornamen kecil di sela-selanya.
    if (y < g.top - g.pad && r > 10 * u) continue;
    if (x > textBand.x0 - r && x < textBand.x1 + r && y > textBand.y0 - r && y < textBand.y1) continue;
    ctx.save();
    ctx.translate(x, y);
    drawItem(ctx, spec.item, r, color, rot);
    ctx.restore();
    placed++;
  }
}

/* ------------------------------------------------------------------ */
/* Dekorasi pita atas                                                  */
/* ------------------------------------------------------------------ */

/** Jumlah elemen pita atas, menyesuaikan lebar strip (lebih banyak di grid). */
const bandCount = (g: DecorGeometry, every: number, min: number) => Math.max(min, Math.round(g.width / (every * g.u)));

/** Titik pada kurva kuadrat. */
const quad = (p0: number, c: number, p1: number, t: number) => (1 - t) * (1 - t) * p0 + 2 * (1 - t) * t * c + t * t * p1;

function lights(ctx: CanvasRenderingContext2D, g: DecorGeometry, spec: Extract<DecorSpec, { kind: 'lights' }>) {
  const { u, width } = g;
  const swags = bandCount(g, 380, 3);
  const y0 = g.top * 0.1;
  const sag = g.top * 0.3;
  const seg = width / swags;
  let n = 0;
  for (let i = 0; i < swags; i++) {
    const x0 = i * seg;
    const x1 = x0 + seg;
    ctx.strokeStyle = spec.wire;
    ctx.lineWidth = 5 * u;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo((x0 + x1) / 2, y0 + sag * 2, x1, y0);
    ctx.stroke();
    for (let k = 1; k <= 4; k++) {
      const t = k / 5;
      const x = quad(x0, (x0 + x1) / 2, x1, t);
      const y = quad(y0, y0 + sag * 2, y0, t);
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = spec.wire;
      ctx.fillRect(-8 * u, 0, 16 * u, 13 * u);
      ctx.fillStyle = spec.colors[n++ % spec.colors.length];
      ctx.beginPath();
      ctx.ellipse(0, 32 * u, 15 * u, 23 * u, 0, 0, Math.PI * 2);
      ctx.fill();
      // kilau kecil
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath();
      ctx.ellipse(-5 * u, 24 * u, 4 * u, 8 * u, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}

function fireworks(ctx: CanvasRenderingContext2D, g: DecorGeometry, spec: Extract<DecorSpec, { kind: 'fireworks' }>, rand: () => number) {
  const { u, width } = g;
  const count = bandCount(g, 300, 3);
  const band = g.top - g.pad * 0.4;
  for (let i = 0; i < count; i++) {
    const cx = (width / count) * (i + 0.5) + (rand() - 0.5) * 40 * u;
    const cy = band * (0.42 + (i % 2) * 0.14);
    const r = band * (0.34 + rand() * 0.08);
    const color = spec.colors[i % spec.colors.length];
    const rays = 14;
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineCap = 'round';
    ctx.lineWidth = 4.5 * u;
    for (let k = 0; k < rays; k++) {
      const a = (Math.PI * 2 * k) / rays + i;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r * 0.3, cy + Math.sin(a) * r * 0.3);
      ctx.lineTo(cx + Math.cos(a) * r * 0.82, cy + Math.sin(a) * r * 0.82);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 4.5 * u, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(cx, cy, 7 * u, 0, Math.PI * 2);
    ctx.fill();
  }
}

function lanterns(ctx: CanvasRenderingContext2D, g: DecorGeometry, spec: Extract<DecorSpec, { kind: 'lanterns' }>) {
  const { u, width } = g;
  const count = bandCount(g, 260, 3);
  for (let i = 0; i < count; i++) {
    const cx = (width / count) * (i + 0.5);
    const cy = g.top * (i % 2 ? 0.5 : 0.42);
    const w = 84 * u;
    const h = 72 * u;
    ctx.strokeStyle = spec.trim;
    ctx.lineWidth = 3 * u;
    ctx.beginPath();
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, cy - h / 2);
    ctx.stroke();
    // badan lampion
    ctx.fillStyle = spec.body;
    ctx.beginPath();
    ctx.ellipse(cx, cy, w / 2, h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    // rusuk
    ctx.strokeStyle = spec.trim;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 2.5 * u;
    for (const k of [-0.5, 0, 0.5]) {
      ctx.beginPath();
      ctx.ellipse(cx, cy, Math.abs(k) * w * 0.5 || 0.5, h / 2, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // tutup atas & bawah
    ctx.fillStyle = spec.trim;
    ctx.fillRect(cx - w * 0.22, cy - h / 2 - 6 * u, w * 0.44, 10 * u);
    ctx.fillRect(cx - w * 0.22, cy + h / 2 - 4 * u, w * 0.44, 10 * u);
    // rumbai
    ctx.lineWidth = 3 * u;
    ctx.beginPath();
    ctx.moveTo(cx, cy + h / 2 + 6 * u);
    ctx.lineTo(cx, cy + h / 2 + 28 * u);
    ctx.stroke();
  }
}

function ketupat(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, fill: string, weave: string, u: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = fill;
  ctx.fillRect(-s / 2, -s / 2, s, s);
  ctx.strokeStyle = weave;
  ctx.lineWidth = 2.5 * u;
  for (const k of [-1 / 6, 1 / 6]) {
    ctx.beginPath();
    ctx.moveTo(-s / 2, k * s);
    ctx.lineTo(s / 2, k * s);
    ctx.moveTo(k * s, -s / 2);
    ctx.lineTo(k * s, s / 2);
    ctx.stroke();
  }
  ctx.strokeRect(-s / 2, -s / 2, s, s);
  ctx.restore();
  // pita di bawah
  ctx.strokeStyle = fill;
  ctx.lineWidth = 4 * u;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.7);
  ctx.lineTo(x - 8 * u, y + s * 1.1);
  ctx.moveTo(x, y + s * 0.7);
  ctx.lineTo(x + 10 * u, y + s * 1.05);
  ctx.stroke();
}

function crescent(ctx: CanvasRenderingContext2D, g: DecorGeometry, spec: Extract<DecorSpec, { kind: 'crescent' }>, bg: string) {
  const { u, width } = g;
  // Bulan sabit di kiri
  const r = g.top * 0.28;
  const mx = g.pad + r * 1.2;
  const my = g.top * 0.48;
  ctx.fillStyle = spec.color;
  ctx.beginPath();
  ctx.arc(mx, my, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(mx + r * 0.42, my - r * 0.18, r * 0.86, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = spec.color;
  ctx.save();
  ctx.translate(mx + r * 1.15, my - r * 0.35);
  star(ctx, r * 0.32);
  ctx.restore();
  // Ketupat bergantung di sisi kanan
  const count = Math.max(2, Math.round(width / (420 * u)));
  for (let i = 0; i < count; i++) {
    const x = width - g.pad - 40 * u - i * 120 * u;
    const y = g.top * (i % 2 ? 0.48 : 0.38);
    ctx.strokeStyle = spec.color;
    ctx.lineWidth = 3 * u;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, y - 34 * u);
    ctx.stroke();
    ketupat(ctx, x, y, 48 * u, spec.ketupat, spec.weave, u);
  }
}

function bunting(ctx: CanvasRenderingContext2D, g: DecorGeometry, spec: Extract<DecorSpec, { kind: 'bunting' }>) {
  const { u, width } = g;
  const swags = bandCount(g, 360, 3);
  const y0 = g.top * 0.12;
  const sag = g.top * 0.2;
  const seg = width / swags;
  let n = 0;
  for (let i = 0; i < swags; i++) {
    const x0 = i * seg;
    const x1 = x0 + seg;
    const cx = (x0 + x1) / 2;
    ctx.strokeStyle = spec.outline;
    ctx.lineWidth = 3 * u;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(cx, y0 + sag * 2, x1, y0);
    ctx.stroke();
    const flags = 6;
    for (let k = 0; k < flags; k++) {
      const t0 = (k + 0.15) / flags;
      const t1 = (k + 0.85) / flags;
      const ax = quad(x0, cx, x1, t0);
      const ay = quad(y0, y0 + sag * 2, y0, t0);
      const bx = quad(x0, cx, x1, t1);
      const by = quad(y0, y0 + sag * 2, y0, t1);
      ctx.fillStyle = spec.colors[n++ % spec.colors.length];
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.lineTo((ax + bx) / 2, (ay + by) / 2 + 52 * u);
      ctx.closePath();
      ctx.fill();
      ctx.lineWidth = 2 * u;
      ctx.stroke();
    }
  }
}

function balloons(ctx: CanvasRenderingContext2D, g: DecorGeometry, spec: Extract<DecorSpec, { kind: 'balloons' }>, rand: () => number) {
  const { u, width } = g;
  const count = bandCount(g, 150, 6);
  const rx = 40 * u;
  const ry = 50 * u;
  const step = width / count;
  for (let i = 0; i < count; i++) {
    const cx = step * (i + 0.5) + (rand() - 0.5) * step * 0.3;
    // Tinggi selang-seling supaya terlihat melayang, bukan berbaris.
    const cy = g.top * (i % 2 ? 0.36 : 0.5) + (rand() - 0.5) * 12 * u;
    const tilt = (rand() - 0.5) * 0.35;
    const color = spec.colors[i % spec.colors.length];
    const knotY = cy + ry;

    // Tali bergelombang sampai ke tepi foto.
    ctx.strokeStyle = spec.string;
    ctx.lineWidth = 2.5 * u;
    ctx.beginPath();
    ctx.moveTo(cx, knotY + 6 * u);
    const end = g.top - 4 * u;
    const wave = 10 * u;
    const mid = (knotY + end) / 2;
    ctx.bezierCurveTo(cx + wave, (knotY + mid) / 2, cx - wave, (mid + end) / 2, cx + (rand() - 0.5) * 8 * u, end);
    ctx.stroke();

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(tilt);
    // Badan balon: elips sedikit meruncing ke bawah.
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -ry);
    ctx.bezierCurveTo(rx * 1.35, -ry, rx * 1.1, ry * 0.75, 0, ry);
    ctx.bezierCurveTo(-rx * 1.1, ry * 0.75, -rx * 1.35, -ry, 0, -ry);
    ctx.fill();
    // Garis tepi tipis supaya balon putih tetap terlihat di latar terang.
    ctx.strokeStyle = 'rgba(30,27,58,0.18)';
    ctx.lineWidth = 2 * u;
    ctx.stroke();
    // Simpul
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, ry - 2 * u);
    ctx.lineTo(-7 * u, ry + 9 * u);
    ctx.lineTo(7 * u, ry + 9 * u);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Kilau
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath();
    ctx.ellipse(-rx * 0.4, -ry * 0.38, rx * 0.16, ry * 0.26, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

/** Teks kecil diputar 90° (seperti cetakan di tepi film). dir 1 = dibaca atas→bawah, -1 = bawah→atas. */
function edgeText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, dir: 1 | -1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((dir * Math.PI) / 2);
  ctx.fillText(text, 0, 0);
  ctx.restore();
}

function film(ctx: CanvasRenderingContext2D, g: DecorGeometry, spec: Extract<DecorSpec, { kind: 'film' }>, font: string) {
  const { u, width, height, pad } = g;

  // Lubang sprocket di kedua sisi, sepanjang strip, diratakan ke tengah.
  const hw = 30 * u;
  const hh = 21 * u;
  const step = 46 * u;
  const n = Math.floor((height - 12 * u) / step);
  const y0 = (height - (n - 1) * step) / 2;
  const holeX = pad * 0.36;
  ctx.fillStyle = spec.hole;
  for (let i = 0; i < n; i++) {
    const y = y0 + i * step - hh / 2;
    for (const cx of [holeX, width - holeX]) {
      ctx.beginPath();
      ctx.roundRect?.(cx - hw / 2, y, hw, hh, 5 * u);
      if (!ctx.roundRect) ctx.rect(cx - hw / 2, y, hw, hh);
      ctx.fill();
    }
  }

  // Cetakan tepi: nama stok di kiri, nomor frame di kanan (hanya di kolom terluar).
  const left = Math.min(...g.slots.map((s) => s.x));
  const right = Math.max(...g.slots.map((s) => s.x + s.w));
  const size = 17 * u;
  const printX = pad * 0.79;
  ctx.fillStyle = spec.print;
  ctx.font = `800 ${size}px ${font}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  g.slots.forEach((s, i) => {
    if (s.x === left) edgeText(ctx, spec.label, printX, s.y + s.h / 2, -1);
    if (s.x + s.w === right) {
      const x = width - printX;
      edgeText(ctx, String(i + 1), x, s.y + s.h * 0.16, 1);
      edgeText(ctx, `${i + 1}A`, x, s.y + s.h * 0.62, 1);
      // Segitiga penanda frame (menunjuk ke bawah, arah film berjalan).
      const ty = s.y + s.h * 0.4;
      const t = 7 * u;
      ctx.beginPath();
      ctx.moveTo(x - t, ty - t);
      ctx.lineTo(x + t, ty - t);
      ctx.lineTo(x, ty + t);
      ctx.closePath();
      ctx.fill();
    }
  });
}

/* ------------------------------------------------------------------ */

/** Gambar semua dekorasi tema (dipanggil setelah latar, sebelum foto & teks). */
export function drawDecor(
  ctx: CanvasRenderingContext2D,
  g: DecorGeometry,
  specs: readonly DecorSpec[],
  seed: string,
  background: string,
  font: string,
) {
  const rand = rng(hash(seed));
  for (const spec of specs) {
    ctx.save();
    switch (spec.kind) {
      case 'scatter':
        scatter(ctx, g, spec, rand);
        break;
      case 'lights':
        lights(ctx, g, spec);
        break;
      case 'fireworks':
        fireworks(ctx, g, spec, rand);
        break;
      case 'lanterns':
        lanterns(ctx, g, spec);
        break;
      case 'crescent':
        crescent(ctx, g, spec, background);
        break;
      case 'bunting':
        bunting(ctx, g, spec);
        break;
      case 'balloons':
        balloons(ctx, g, spec, rand);
        break;
      case 'film':
        film(ctx, g, spec, font);
        break;
    }
    ctx.restore();
  }
}
