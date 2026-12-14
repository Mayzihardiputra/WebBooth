/**
 * Meta per halaman. Satu sumber data untuk:
 *  - runtime (usePageMeta mengganti title/description saat navigasi di SPA), dan
 *  - build (build/seoPlugin.ts membuat file HTML per rute + sitemap.xml),
 * sehingga crawler & preview link (WhatsApp, X, dll.) yang tidak menjalankan JS tetap dapat meta yang benar.
 */
export interface RouteMeta {
  path: string;
  title: string;
  description: string;
  /** Masuk sitemap & boleh diindeks. */
  indexable: boolean;
  /** Prioritas sitemap (0–1). */
  priority?: number;
}

export const ROUTES_META: RouteMeta[] = [
  {
    path: '/',
    title: 'WebBooth: Photobooth Online di Browser | Pose. Klik. Download.',
    description:
      'Photobooth online gratis langsung dari browser. Pose saat hitung mundur, jadi strip foto lucu dengan filter dan frame warna, lalu download. Foto tidak pernah diunggah.',
    indexable: true,
    priority: 1,
  },
  {
    path: '/booth',
    title: 'Mulai Foto | WebBooth',
    description:
      'Buka kamera, pilih layout strip, dan ambil foto otomatis dengan hitung mundur. Semua diproses di perangkatmu, tanpa upload.',
    indexable: true,
    priority: 0.8,
  },
  {
    path: '/privasi',
    title: 'Kebijakan Privasi | WebBooth',
    description:
      'Foto di WebBooth diproses sepenuhnya di perangkatmu. Tidak diunggah, tidak disimpan, tidak dibagikan oleh WebBooth.',
    indexable: true,
    priority: 0.3,
  },
  {
    path: '/ketentuan',
    title: 'Syarat & Ketentuan | WebBooth',
    description: 'Syarat dan ketentuan singkat pemakaian WebBooth, photobooth online di browser.',
    indexable: true,
    priority: 0.3,
  },
];

export const NOT_FOUND_META: RouteMeta = {
  path: '*',
  title: 'Halaman tidak ditemukan | WebBooth',
  description: 'Halaman yang kamu cari tidak ada. Yuk kembali ke WebBooth dan mulai foto.',
  indexable: false,
};

export function getRouteMeta(path: string): RouteMeta {
  return ROUTES_META.find((r) => r.path === path) ?? NOT_FOUND_META;
}
