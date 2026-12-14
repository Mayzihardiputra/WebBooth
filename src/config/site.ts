/** Identitas situs. Dipakai di UI dan saat build (meta tag, sitemap). */
export const SITE = {
  name: 'WebBooth',
  tagline: 'Pose. Klik. Download.',
  privacyNote: 'Foto kamu tidak pernah meninggalkan perangkatmu.',
  themeColor: '#1E1B3A',
  /**
   * Email kontak untuk halaman Privasi & Ketentuan.
   * Kosongkan kalau belum ada: bagian kontak tidak ditampilkan.
   */
  contactEmail: '',
  /** Tanggal terakhir halaman legal diperbarui (tampil apa adanya). */
  legalUpdated: '15 Desember 2026',
} as const;
