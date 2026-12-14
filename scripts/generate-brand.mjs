/**
 * Generator aset brand WebBooth.
 *
 *   npm run brand
 *
 * Menghasilkan:
 *   public/brand/logo-icon.svg, logo-primary.svg, logo-primary-dark-bg.svg
 *   public/favicon.ico (16/32/48), favicon-32.png, apple-touch-icon-180.png
 *   public/pwa-192.png, pwa-512.png, pwa-maskable-512.png
 *   public/og-image.png (1200x630, untuk Open Graph & Twitter Card)
 *
 * Konsep logo: strip foto 3 frame yang diklik kursor.
 * Semua teks diubah menjadi path (font Plus Jakarta Sans 800/500), supaya SVG/PNG tampil sama
 * di mana pun tanpa bergantung pada font yang terpasang.
 *
 * Punya file logo resmi sendiri? Timpa file di public/brand/ lalu set SKIP_LOGO=1 saat menjalankan
 * script ini, supaya hanya ikon PNG/ICO dan OG image yang dibuat ulang dari file tersebut.
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import sharp from 'sharp';
import opentype from 'opentype.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pub = (...p) => path.join(root, 'public', ...p);

const C = { navy: '#1E1B3A', pink: '#FF4F79', yellow: '#FFC83D', white: '#FFFFFF' };

async function loadFont(weight) {
  const file = path.join(
    root,
    'node_modules/@fontsource/plus-jakarta-sans/files',
    `plus-jakarta-sans-latin-${weight}-normal.woff`,
  );
  const buf = await readFile(file);
  return opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
}

const [font800, font500] = await Promise.all([loadFont(800), loadFont(500)]);

/** Path SVG untuk teks, plus lebar advance-nya. */
function textPath(font, text, x, baseline, size, fill) {
  const p = font.getPath(text, x, baseline, size, { kerning: true });
  return { d: `<path d="${p.toPathData(2)}" fill="${fill}"/>`, width: font.getAdvanceWidth(text, size, { kerning: true }) };
}

/* ------------------------------------------------------------------ */
/* Ikon: strip 3 frame (miring) + kursor + garis "klik" kuning (64x64)  */
/* ------------------------------------------------------------------ */
const CURSOR = [
  [0, 0], [0, 17], [4.2, 13.2], [7.2, 20], [10.4, 18.6], [7.5, 12], [13, 12],
];

function cursorPath(tipX, tipY, scale) {
  return (
    'M' +
    CURSOR.map(([x, y]) => `${(tipX + x * scale).toFixed(2)} ${(tipY + y * scale).toFixed(2)}`).join(' L') +
    ' Z'
  );
}

/**
 * @param {{strip:string, frame:string, cursor:string, cursorOutline:string, burst:string}} c
 */
function iconGroup(c) {
  const cursor = cursorPath(35, 32, 1.35);
  return `
  <g transform="rotate(-8 27 31)">
    <rect x="14" y="5" width="26" height="52" rx="6" fill="${c.strip}"/>
    <rect x="18" y="9" width="18" height="12" rx="2.5" fill="${c.frame}"/>
    <rect x="18" y="25" width="18" height="12" rx="2.5" fill="${c.frame}"/>
    <rect x="18" y="41" width="18" height="12" rx="2.5" fill="${c.frame}"/>
  </g>
  <g stroke="${c.burst}" stroke-width="3.2" stroke-linecap="round">
    <line x1="39.7" y1="30.3" x2="44.4" y2="28.6"/>
    <line x1="37.5" y1="27.7" x2="40" y2="23.3"/>
    <line x1="33.7" y1="27.2" x2="32.4" y2="22.3"/>
  </g>
  <path d="${cursor}" fill="${c.cursorOutline}" stroke="${c.cursorOutline}" stroke-width="5" stroke-linejoin="round"/>
  <path d="${cursor}" fill="${c.cursor}"/>`;
}

const ICON_LIGHT = { strip: C.pink, frame: C.white, cursor: C.navy, cursorOutline: C.white, burst: C.yellow };
const ICON_DARK = { strip: C.pink, frame: C.white, cursor: C.white, cursorOutline: C.navy, burst: C.yellow };

const svgDoc = (w, h, body, extra = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"${extra}>${body}\n</svg>\n`;

/* ------------------------------------------------------------------ */
/* Logo utama: ikon + wordmark "WebBooth" ("Web" + "Booth" pink)        */
/* ------------------------------------------------------------------ */
function wordmark(colors) {
  const size = 40;
  const capH = (font800.tables.os2.sCapHeight / font800.unitsPerEm) * size;
  const baseline = 32 + capH / 2;
  const x0 = 66;
  const web = textPath(font800, 'Web', x0, baseline, size, colors.web);
  const booth = textPath(font800, 'Booth', x0 + web.width, baseline, size, colors.booth);
  const width = Math.ceil(x0 + web.width + booth.width + 2);
  return { body: web.d + booth.d, width };
}

function logoPrimary(dark) {
  const wm = wordmark(dark ? { web: C.white, booth: C.pink } : { web: C.navy, booth: C.pink });
  const title = '<title>WebBooth</title>';
  return { svg: svgDoc(wm.width, 64, title + iconGroup(dark ? ICON_DARK : ICON_LIGHT) + wm.body, ' role="img" aria-label="WebBooth"'), width: wm.width };
}

/* ------------------------------------------------------------------ */
/* Ikon aplikasi (latar navy)                                          */
/* ------------------------------------------------------------------ */
function appIcon(size, { rounded, iconScale }) {
  const r = rounded ? size * 0.22 : 0;
  const s = (size * iconScale) / 64;
  const off = (size - 64 * s) / 2;
  return svgDoc(
    size,
    size,
    `<rect width="${size}" height="${size}" rx="${r}" fill="${C.navy}"/>
  <g transform="translate(${off} ${off}) scale(${s})">${iconGroup(ICON_DARK)}</g>`,
  );
}

/* ------------------------------------------------------------------ */
/* Open Graph 1200x630                                                 */
/* ------------------------------------------------------------------ */
function miniPerson(x, y, w, h, bg, fg) {
  // Ilustrasi sederhana: latar warna + siluet kepala & bahu.
  const cx = x + w / 2;
  return `
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${bg}"/>
    <circle cx="${cx}" cy="${y + h * 0.42}" r="${h * 0.2}" fill="${fg}"/>
    <path d="M${cx - w * 0.3} ${y + h} C${cx - w * 0.3} ${y + h * 0.7} ${cx + w * 0.3} ${y + h * 0.7} ${cx + w * 0.3} ${y + h} Z" fill="${fg}"/>`;
}

function ogStrip(x, y, angle, stripColor, frames) {
  const w = 190;
  const fw = 158;
  const fh = 118;
  const pad = 16;
  const h = pad + frames.length * (fh + 12) - 12 + 54;
  const inner = frames
    .map(([bg, fg], i) => miniPerson(x + pad, y + pad + i * (fh + 12), fw, fh, bg, fg))
    .join('');
  return `<g transform="rotate(${angle} ${x + w / 2} ${y + h / 2})">
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" fill="${stripColor}"/>
    <clipPath id="clip${x}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18"/></clipPath>
    <g clip-path="url(#clip${x})">${inner}</g>
  </g>`;
}

function ogImage(logoDarkSvg) {
  const W = 1200;
  const H = 630;
  const logoScale = 1.5;
  const logoInner = logoDarkSvg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace('<title>WebBooth</title>', '');
  const l1 = textPath(font800, 'Pose. Klik.', 80, 300, 84, C.white);
  const l2 = textPath(font800, 'Download.', 80, 392, 84, C.yellow);
  const sub = textPath(font500, 'Photobooth online, langsung di browser.', 80, 458, 30, '#D9D6F0');
  const pillW = Math.ceil(font800.getAdvanceWidth('Foto tidak pernah diunggah', 24) + 56);
  const pill = `<g transform="translate(80 500)">
    <rect width="${pillW}" height="52" rx="26" fill="${C.pink}"/>
    ${textPath(font800, 'Foto tidak pernah diunggah', 28, 35, 24, C.white).d}
  </g>`;

  const dots = Array.from({ length: 8 }, (_, r) =>
    Array.from({ length: 6 }, (_, c) => `<circle cx="${700 + c * 34}" cy="${40 + r * 34}" r="3" fill="${C.yellow}" opacity="0.18"/>`).join(''),
  ).join('');

  const stripA = ogStrip(760, 70, -9, C.white, [
    [C.yellow, C.navy],
    [C.pink, C.white],
    ['#BFE3FF', C.navy],
  ]);
  const stripB = ogStrip(960, 110, 7, C.pink, [
    ['#FFE3EA', C.navy],
    [C.yellow, C.navy],
    [C.white, C.pink],
  ]);
  const cursor = cursorPath(1080, 380, 6);

  return svgDoc(
    W,
    H,
    `<rect width="${W}" height="${H}" fill="${C.navy}"/>
  ${dots}
  <g transform="translate(80 70) scale(${logoScale})">${logoInner}</g>
  ${l1.d}${l2.d}${sub.d}${pill}
  ${stripA}${stripB}
  ${burstLines(1080, 380, 6, C.yellow, C.navy)}
  <path d="${cursor}" fill="${C.navy}" stroke="${C.navy}" stroke-width="22" stroke-linejoin="round"/>
  <path d="${cursor}" fill="${C.white}"/>`,
  );
}

/** Tiga garis "klik" di sekitar ujung kursor, dengan outline supaya terbaca di atas warna apa pun. */
function burstLines(tipX, tipY, s, color, outline) {
  const lines = [-20, -60, -105].map((deg) => {
    const a = (deg * Math.PI) / 180;
    const p = (r) => `${(tipX + Math.cos(a) * r * s).toFixed(1)} ${(tipY + Math.sin(a) * r * s).toFixed(1)}`;
    return `M${p(5)} L${p(10)}`;
  });
  const d = lines.join(' ');
  return `<path d="${d}" stroke="${outline}" stroke-width="${2 * s + 8}" stroke-linecap="round"/>
  <path d="${d}" stroke="${color}" stroke-width="${2 * s}" stroke-linecap="round"/>`;
}

/* ------------------------------------------------------------------ */
/* favicon.ico: kontainer ICO berisi beberapa PNG                     */
/* ------------------------------------------------------------------ */
function buildIco(pngs) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(pngs.length, 4);
  const entries = [];
  let offset = 6 + 16 * pngs.length;
  for (const { size, data } of pngs) {
    const e = Buffer.alloc(16);
    e.writeUInt8(size >= 256 ? 0 : size, 0);
    e.writeUInt8(size >= 256 ? 0 : size, 1);
    e.writeUInt8(0, 2);
    e.writeUInt8(0, 3);
    e.writeUInt16LE(1, 4);
    e.writeUInt16LE(32, 6);
    e.writeUInt32LE(data.length, 8);
    e.writeUInt32LE(offset, 12);
    offset += data.length;
    entries.push(e);
  }
  return Buffer.concat([header, ...entries, ...pngs.map((p) => p.data)]);
}

const png = (svg, size) =>
  sharp(Buffer.from(svg), { density: 72 * (size / 64) * 2 })
    .resize(size, size)
    .png({ compressionLevel: 9, palette: false })
    .toBuffer();

/* ------------------------------------------------------------------ */
await mkdir(pub('brand'), { recursive: true });

let primaryDarkSvg;
let primaryWidth;
if (process.env.SKIP_LOGO) {
  primaryDarkSvg = await readFile(pub('brand/logo-primary-dark-bg.svg'), 'utf8');
  primaryWidth = Number(/viewBox="0 0 ([\d.]+)/.exec(primaryDarkSvg)?.[1] ?? 0);
} else {
  const iconSvg = svgDoc(64, 64, '<title>WebBooth</title>' + iconGroup(ICON_LIGHT), ' role="img" aria-label="WebBooth"');
  const light = logoPrimary(false);
  const dark = logoPrimary(true);
  primaryDarkSvg = dark.svg;
  primaryWidth = light.width;
  await writeFile(pub('brand/logo-icon.svg'), iconSvg);
  await writeFile(pub('brand/logo-primary.svg'), light.svg);
  await writeFile(pub('brand/logo-primary-dark-bg.svg'), dark.svg);
}
const iconFile = await readFile(pub('brand/logo-icon.svg'), 'utf8');

// Favicon (latar transparan; strip pink terlihat di tab terang maupun gelap).
const fav = await Promise.all([16, 32, 48].map(async (size) => ({ size, data: await png(iconFile, size) })));
await writeFile(pub('favicon.ico'), buildIco(fav));
await writeFile(pub('favicon-32.png'), fav[1].data);

// Ikon aplikasi.
await writeFile(pub('apple-touch-icon-180.png'), await png(appIcon(180, { rounded: false, iconScale: 0.74 }), 180));
await writeFile(pub('pwa-192.png'), await png(appIcon(192, { rounded: true, iconScale: 0.72 }), 192));
await writeFile(pub('pwa-512.png'), await png(appIcon(512, { rounded: true, iconScale: 0.72 }), 512));
// Maskable: ikon di dalam zona aman (lingkaran 80%), latar penuh.
await writeFile(pub('pwa-maskable-512.png'), await png(appIcon(512, { rounded: false, iconScale: 0.56 }), 512));

// Open Graph.
await writeFile(
  pub('og-image.png'),
  await sharp(Buffer.from(ogImage(primaryDarkSvg))).png({ compressionLevel: 9 }).toBuffer(),
);

console.log(`Aset brand dibuat. logo-primary.svg: ${primaryWidth}x64`);
