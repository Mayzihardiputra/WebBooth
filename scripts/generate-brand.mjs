/**
 * Generator aset turunan dari logo resmi WebBooth.
 *
 *   npm run brand
 *
 * Sumber (paket logo-webbooth.zip, disimpan utuh di brand/):
 *   brand/logo-icon.svg, brand/logo-primary-dark-bg.svg
 *
 * Menghasilkan (logo resmi di brand/ tidak pernah diubah):
 *   public/pwa-192.png, pwa-512.png      ikon aplikasi (dari logo-icon)
 *   public/pwa-maskable-512.png          ikon maskable Android (latar navy penuh, ikon di zona aman)
 *   public/og-image.png                  1200x630 untuk Open Graph & Twitter Card
 *
 * favicon.ico, favicon-32.png, apple-touch-icon-180.png, dan SVG logo di public/brand/
 * adalah salinan langsung dari paket logo.
 * Teks di og-image diubah menjadi path (font Plus Jakarta Sans), jadi tidak bergantung font sistem.
 */
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import sharp from 'sharp';
import opentype from 'opentype.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const brand = (f) => path.join(root, 'brand', f);
const pub = (f) => path.join(root, 'public', f);

const C = { navy: '#1E1B3A', pink: '#FF4F79', yellow: '#FFC83D', white: '#FFFFFF' };

/** Isi <svg> tanpa tag pembuka/penutup dan tanpa <title>, untuk disisipkan ke SVG lain. */
const innerSvg = (svg) =>
  svg
    .replace(/^[\s\S]*?<svg[^>]*>/, '')
    .replace(/<\/svg>\s*$/, '')
    .replace(/<title[^>]*>[\s\S]*?<\/title>/, '');

const iconSvg = await readFile(brand('logo-icon.svg'), 'utf8');
const logoDarkSvg = await readFile(brand('logo-primary-dark-bg.svg'), 'utf8');

async function loadFont(weight) {
  const buf = await readFile(
    path.join(root, 'node_modules/@fontsource/plus-jakarta-sans/files', `plus-jakarta-sans-latin-${weight}-normal.woff`),
  );
  return opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
}
const [font800, font500] = await Promise.all([loadFont(800), loadFont(500)]);

function text(font, str, x, baseline, size, fill) {
  return `<path d="${font.getPath(str, x, baseline, size, { kerning: true }).toPathData(2)}" fill="${fill}"/>`;
}

const svgDoc = (w, h, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>`;

const png = (svg, size) => sharp(Buffer.from(svg)).resize(size, size).png({ compressionLevel: 9 }).toBuffer();

/* ---------------- Ikon aplikasi ---------------- */
const iconInner = innerSvg(iconSvg);

// "any": ikon resmi apa adanya (kotak navy membulat).
await writeFile(pub('pwa-192.png'), await png(svgDoc(512, 512, iconInner), 192));
await writeFile(pub('pwa-512.png'), await png(svgDoc(512, 512, iconInner), 512));

// "maskable": latar navy penuh, ikon diperkecil supaya strip & kursor ada di lingkaran aman 80%.
const s = 0.78;
const off = (512 * (1 - s)) / 2;
await writeFile(
  pub('pwa-maskable-512.png'),
  await png(
    svgDoc(512, 512, `<rect width="512" height="512" fill="${C.navy}"/><g transform="translate(${off} ${off}) scale(${s})">${iconInner}</g>`),
    512,
  ),
);

/* ---------------- Open Graph 1200x630 ---------------- */
// Kursor resmi dari logo (kuning, outline navy).
const CURSOR = 'M0 0V150L38 116L64 172L92 159L66 104H118Z';

function person(x, y, w, h, bg, fg) {
  const cx = x + w / 2;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${bg}"/>
    <circle cx="${cx}" cy="${y + h * 0.42}" r="${h * 0.2}" fill="${fg}"/>
    <path d="M${cx - w * 0.3} ${y + h} C${cx - w * 0.3} ${y + h * 0.7} ${cx + w * 0.3} ${y + h * 0.7} ${cx + w * 0.3} ${y + h} Z" fill="${fg}"/>`;
}

function strip(id, x, y, angle, color, frames) {
  const w = 190;
  const fw = 158;
  const fh = 118;
  const pad = 16;
  const h = pad + frames.length * (fh + 12) - 12 + 54;
  const inner = frames.map(([bg, fg], i) => person(x + pad, y + pad + i * (fh + 12), fw, fh, bg, fg)).join('');
  return `<g transform="rotate(${angle} ${x + w / 2} ${y + h / 2})">
    <clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18"/></clipPath>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" fill="${color}"/>
    <g clip-path="url(#${id})">${inner}</g>
  </g>`;
}

const dots = Array.from({ length: 8 }, (_, r) =>
  Array.from({ length: 6 }, (_, c) => `<circle cx="${700 + c * 34}" cy="${40 + r * 34}" r="3" fill="${C.yellow}" opacity="0.18"/>`).join(''),
).join('');

const pillLabel = 'Foto tidak pernah diunggah';
const pillW = Math.ceil(font800.getAdvanceWidth(pillLabel, 24) + 56);

const og = svgDoc(
  1200,
  630,
  `<rect width="1200" height="630" fill="${C.navy}"/>
  ${dots}
  <svg x="48" y="34" width="480" height="140" viewBox="0 0 960 280">${innerSvg(logoDarkSvg)}</svg>
  ${text(font800, 'Pose. Klik.', 80, 300, 84, C.white)}
  ${text(font800, 'Download.', 80, 392, 84, C.yellow)}
  ${text(font500, 'Photobooth online, langsung di browser.', 80, 458, 30, '#D9D6F0')}
  <g transform="translate(80 500)">
    <rect width="${pillW}" height="52" rx="26" fill="${C.pink}"/>
    ${text(font800, pillLabel, 28, 35, 24, C.white)}
  </g>
  ${strip('a', 760, 70, -9, C.white, [[C.yellow, C.navy], [C.pink, C.white], ['#BFE3FF', C.navy]])}
  ${strip('b', 960, 110, 7, C.pink, [['#FFE3EA', C.navy], [C.yellow, C.navy], [C.white, C.pink]])}
  <path d="${CURSOR}" transform="translate(1065 365) scale(0.95)" fill="${C.yellow}" stroke="${C.navy}" stroke-width="11" stroke-linejoin="round"/>`,
);
await writeFile(pub('og-image.png'), await sharp(Buffer.from(og)).png({ compressionLevel: 9 }).toBuffer());

console.log('Ikon PWA dan og-image.png dibuat dari logo resmi di brand/.');
