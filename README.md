# WebBooth

**Pose. Klik. Download.**

Live: https://webbooth-ten.vercel.app

WebBooth adalah photobooth online yang berjalan sepenuhnya di browser. Pengguna membuka kamera, berpose saat hitung mundur, lalu WebBooth mengambil beberapa foto otomatis dan menyusunnya menjadi strip foto ala photobooth yang bisa langsung di-download.

> Foto kamu tidak pernah meninggalkan perangkatmu.
> Tidak ada backend, tidak ada upload, tidak ada API berbayar. Semua pemrosesan foto memakai Canvas API di sisi klien.

## Fitur

- **Kamera depan** lewat `getUserMedia` (ideal 1280x720), dengan pesan error yang jelas untuk izin ditolak, kamera tidak ditemukan, kamera dipakai aplikasi lain, browser tidak mendukung, halaman bukan HTTPS, dan kamera terputus.
- **Fallback upload foto** dari perangkat kalau kamera tidak bisa dipakai (EXIF orientasi dihormati, foto besar diperkecil).
- **Layout**: strip 3 frame (default), strip 4 frame, grid 2x2, grid 2x3 (6 foto, 2 kolom × 3 baris).
- **Hitung mundur** 3/5/10 detik, efek flash, bunyi shutter (bisa dimatikan), thumbnail per frame.
- **Shortcut**: `Spasi` untuk mulai, `Esc` untuk batal.
- **Retake per frame** tanpa mengulang semuanya, atau ganti satu frame dari galeri.
- **Mirror**: preview selalu dicerminkan; hasil akhir mengikuti toggle.
- **Editor**: 6 filter (Normal, Hitam Putih, Vintage, Hangat, Dingin, Cerah), 5 warna frame (putih, navy, pink, kuning, titik-titik), logo kecil + tanggal otomatis ("15 Des 2026"), teks custom maks. 30 karakter.
- **Gaya Film Retro**: strip hitam ala negatif film 35mm, dengan lubang sprocket, cetakan tepi "WEBBOOTH 400", nomor frame, dan sudut foto hampir siku. Cocok dipadukan dengan filter Hitam Putih atau Vintage.
- **Edisi musiman & perayaan**: Ulang Tahun, Natal, Tahun Baru, Imlek, Valentine, Lebaran, dan 17 Agustus. Tiap tema punya ornamen yang digambar langsung di canvas (balon, salju, lampu hias, kembang api, lampion, ketupat, bendera, konfeti, hati) dan ucapan otomatis (mis. "Selamat Tahun Baru 2027", "Dirgahayu RI ke-81") yang bisa ditimpa teks custom. Tema yang sedang musim diberi badge "Lagi musim" dan muncul paling depan.
- **Download PNG/JPG** resolusi penuh (strip 3 = 1056×2406 px, frame 960×720 tanpa upscale), nama file `webbooth-YYYYMMDD-HHMMSS.png`.
- **Bagikan** gambar langsung via Web Share API (tombol disembunyikan kalau browser tidak bisa berbagi file).
- **PWA**: bisa di-"Add to Home Screen", tetap terbuka saat offline.
- **SEO & share**: meta per halaman (HTML terpisah per rute), Open Graph + Twitter Card dengan gambar 1200×630, `sitemap.xml`, `robots.txt`.
- **Aksesibilitas**: label tombol ikon, fokus terlihat, kontras cukup, pengumuman pembaca layar saat sesi foto, animasi dimatikan untuk `prefers-reduced-motion`.
- **Analytics opsional tanpa cookie** (Plausible, Umami, atau Vercel Analytics), nonaktif secara default, hanya event umum.

## Tech stack

React 19 + Vite + TypeScript + Tailwind CSS v4, `vite-plugin-pwa` untuk service worker. Router-nya mini (History API, tanpa dependensi). Font Plus Jakarta Sans di-host sendiri lewat `@fontsource` (font yang sama dari Google Fonts), jadi tidak ada request ke pihak ketiga, tetap jalan offline, dan bisa dipakai di canvas.

## Menjalankan secara lokal

Butuh Node.js 20 atau lebih baru.

```bash
npm install
npm run dev
```

Buka http://localhost:5173.

Script lain:

| Perintah | Fungsi |
| --- | --- |
| `npm run build` | Cek tipe (`tsc -b`) lalu build produksi ke `dist/` |
| `npm run preview` | Sajikan hasil build di http://localhost:4173 |
| `npm run typecheck` | Cek tipe TypeScript saja |
| `npm run brand` | Buat ulang ikon PWA dan `og-image.png` dari logo resmi di `brand/` |

### Penting: kamera hanya jalan di HTTPS atau localhost

Browser hanya mengizinkan akses kamera di **secure context**: `https://...` atau `http://localhost`. Membuka dev server lewat IP jaringan (mis. `http://192.168.1.10:5173` dari HP) akan memunculkan pesan "Kamera butuh koneksi aman".

Untuk mencoba di HP, pilih salah satu:
- Deploy preview ke Vercel/Netlify (otomatis HTTPS). Ini cara paling mudah.
- Pakai tunnel HTTPS (mis. `cloudflared tunnel --url http://localhost:5173`).
- Jalankan dev server dengan sertifikat lokal (mis. plugin `@vitejs/plugin-basic-ssl`) lalu `npm run dev -- --host`.

## Struktur folder

```
brand/                    Paket logo resmi (sumber, tidak diubah)
build/seoPlugin.ts        Plugin Vite: HTML per rute, sitemap.xml, robots.txt
scripts/generate-brand.mjs Generator ikon PWA & og-image dari logo resmi
public/brand/             Salinan SVG logo resmi yang dipakai situs
public/                   favicon.ico, favicon-32.png, apple-touch-icon-180.png, pwa-*.png, og-image.png
src/
  config/                 Data: layouts.ts, filters.ts, frames.ts, booth.ts, seo.ts, site.ts
  router/Router.tsx       Router mini (Link, navigate, usePathname)
  hooks/useCamera.ts      Start/stop kamera + pemetaan error
  utils/composeStrip.ts   Penyusun strip di canvas (fungsi murni)
  utils/canvasFilters.ts  Filter ctx.filter + fallback piksel untuk Safari
  utils/image.ts          Ambil frame video, baca file upload
  lib/                    analytics, download/share, bunyi shutter
  components/             Navbar, CameraView, Countdown, Flash, LayoutPicker, FilterPicker, StripPreview, Editor, ...
  pages/                  Landing, Booth (lazy), Privacy, Terms, NotFound
```

## Menambah layout, filter, atau warna frame

Cukup tambah entri data, tanpa mengubah logika:

- **Layout** → `src/config/layouts.ts` (`shots`, `columns`, ukuran `frame` dalam px).
- **Filter** → `src/config/filters.ts` (urutan fungsi `grayscale`, `sepia`, `saturate`, `contrast`, `brightness`, `hue-rotate`, plus `tint` opsional). Fungsi yang sama otomatis dipakai di fallback Safari.
- **Warna frame** → `src/config/frames.ts` (warna latar, pola titik opsional, warna teks & ikon logo).
- **Tema musiman / gaya khusus** → juga di `src/config/frames.ts` dengan `kind: 'seasonal'` atau `kind: 'style'` (sepanjang tahun, tampil paling depan). Opsi `radius` mengatur sudut foto. Isi `decor` (gabungan ornamen tebar `scatter` dan satu pita atas: `film`, `balloons`, `lights`, `fireworks`, `lanterns`, `crescent`, atau `bunting`), `headline` untuk ucapan otomatis, dan `season` (rentang tanggal) kalau perayaannya bertanggal tetap. Imlek & Lebaran mengikuti kalender bulan, jadi tidak diberi rentang otomatis. Penggambarnya ada di `src/utils/stripDecor.ts`; posisi ornamen memakai seed tetap supaya pratinjau dan file download identik.

## Brand

Logo resmi berasal dari paket `logo-webbooth.zip` dan disimpan utuh di folder `brand/` (termasuk `brand-preview.html`, varian mono, stacked, wordmark, dan PNG). Konsepnya strip foto 3 frame yang diklik kursor. Warna: navy `#1E1B3A`, pink `#FF4F79`, kuning `#FFC83D`, putih. Font Plus Jakarta Sans.

Yang dipakai situs:
- `public/brand/logo-primary.svg` di navbar, `logo-primary-dark-bg.svg` di latar gelap (footer), `logo-icon.svg` untuk ikon kecil. Semuanya salinan langsung dari `brand/`.
- `public/favicon.ico`, `favicon-32.png`, dan `apple-touch-icon-180.png`, juga langsung dari paket.
- Ikon kecil di bawah strip foto digambar ulang di canvas dari path `logo-icon.svg` ([src/utils/drawLogo.ts](src/utils/drawLogo.ts)), supaya file download tidak bergantung pada pemuatan SVG.

Aset turunan dibuat dari logo resmi dengan:

```bash
npm run brand
```

Perintah ini membuat `pwa-192.png`, `pwa-512.png`, `pwa-maskable-512.png` (ikon di zona aman, latar navy penuh), dan `og-image.png` (1200×630). File di `brand/` tidak pernah diubah. Kalau logo diperbarui, ganti file di `brand/`, salin ulang SVG/favicon ke `public/`, lalu jalankan `npm run brand`.

## Variabel environment

Salin `.env.example` menjadi `.env` (lokal) atau isi di dashboard hosting.

| Variabel | Keterangan |
| --- | --- |
| `SITE_URL` | URL publik tanpa `/` di akhir, mis. `https://webbooth.id`. Dipakai untuk canonical, Open Graph, sitemap, robots. Di Vercel, kalau kosong otomatis memakai domain produksi proyek. |
| `VITE_ANALYTICS` | `plausible`, `umami`, atau `vercel`. Kosong = analytics mati. |
| `VITE_PLAUSIBLE_DOMAIN`, `VITE_PLAUSIBLE_SRC` | Untuk Plausible. |
| `VITE_UMAMI_WEBSITE_ID`, `VITE_UMAMI_SRC` | Untuk Umami. |

Analytics hanya mengirim event `mulai_foto`, `foto_selesai`, `upload_foto`, `download`, dan `bagikan` dengan properti umum (layout, filter, frame, format). Data gambar dan teks custom tidak pernah dikirim. Untuk Vercel Analytics, aktifkan juga Web Analytics di dashboard proyek. Custom event di Vercel butuh paket Pro.

## Deploy ke Vercel

1. Push repo ini ke GitHub/GitLab/Bitbucket.
2. Di [vercel.com/new](https://vercel.com/new), impor repo. Framework terdeteksi sebagai **Vite**; pengaturan build sudah ada di `vercel.json` (`npm run build`, output `dist`).
3. (Opsional) Di **Settings → Environment Variables**, isi `SITE_URL` dan variabel analytics.
4. Klik **Deploy**.

`vercel.json` sudah berisi:
- `cleanUrls`, jadi `/booth`, `/privasi`, `/ketentuan` disajikan dari file HTML masing-masing (tidak 404 saat di-refresh). Alamat yang tidak ada disajikan dari `404.html` dengan status 404 asli, dan menampilkan halaman 404 aplikasi.
- Header keamanan: `Permissions-Policy: camera=(self), ...`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, `Strict-Transport-Security`.
- Cache 1 tahun untuk `/assets/*` (nama file ber-hash), dan tanpa cache untuk service worker.

### Menyambungkan domain custom

1. Di proyek Vercel, buka **Settings → Domains → Add**, masukkan domain (mis. `webbooth.id` dan `www.webbooth.id`).
2. Di pengelola DNS domain kamu, ikuti instruksi yang ditampilkan Vercel:
   - domain utama (apex): record **A** ke IP yang ditunjukkan Vercel, atau pindahkan nameserver ke Vercel;
   - subdomain `www`: record **CNAME** ke `cname.vercel-dns.com`.
3. Tunggu verifikasi DNS. Sertifikat HTTPS dibuat otomatis.
4. Set `SITE_URL=https://domain-kamu` di Environment Variables, lalu **Redeploy** supaya meta Open Graph, canonical, dan sitemap memakai domain baru.
5. Cek preview link di [opengraph.xyz](https://www.opengraph.xyz) atau Facebook Sharing Debugger. WhatsApp menyimpan cache preview, jadi link lama bisa butuh waktu untuk diperbarui.

## Deploy ke Netlify

`netlify.toml` sudah disiapkan (build, header yang sama; 404.html dipakai otomatis). Impor repo di Netlify, lalu isi `SITE_URL` di **Site configuration → Environment variables**. Netlify mengisi variabel `URL` otomatis, jadi `SITE_URL` boleh dikosongkan kalau memakai domain utama situs.

## Kompatibilitas browser

Ditargetkan untuk Chrome Android, Safari iOS 15+, dan Chrome/Edge/Firefox desktop.

- **Safari iOS**: elemen video memakai `playsInline`, `muted`, `autoPlay`; kamera dan audio hanya dimulai dari klik pengguna. Safari belum mendukung `ctx.filter`, jadi filter memakai implementasi piksel yang rumusnya setara spesifikasi CSS (selisih maksimum 3/255 dibanding `ctx.filter` di Chrome).
- **Web Share**: tombol "Bagikan" hanya muncul kalau `navigator.canShare({ files })` didukung (umumnya HP dan sebagian desktop).
- Firefox desktop tidak mendukung berbagi file, jadi tombol Bagikan disembunyikan dan Download tetap tersedia.

## Checklist sebelum go-live

- [ ] Isi `SITE_URL` dengan domain produksi, lalu redeploy.
- [ ] Isi `contactEmail` di `src/config/site.ts` supaya halaman Privasi & Ketentuan punya kontak.
- [ ] Uji langsung di iPhone (Safari) dan Android (Chrome): izin kamera, sesi foto, download, bagikan, Add to Home Screen.
- [ ] Cek preview link di WhatsApp, Instagram DM, dan X.

## Privasi

Foto diambil, difilter, dan disusun sepenuhnya di browser. Tidak ada foto yang dikirim ke server, termasuk server WebBooth. Yang disimpan di perangkat hanya preferensi (layout, durasi, mirror, bunyi, filter, frame) di `localStorage`. Detail ada di halaman `/privasi`.
