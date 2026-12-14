/** Nama bulan singkat Indonesia (ditulis manual supaya hasilnya sama di semua browser). */
const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

/** "15 Des 2026" */
export function formatTanggal(d: Date): string {
  return `${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}`;
}

const pad = (n: number) => String(n).padStart(2, '0');

/** Nama file download: webbooth-YYYYMMDD-HHMMSS.png (waktu lokal). */
export function stripFileName(d: Date, ext: 'png' | 'jpg'): string {
  const date = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
  const time = `${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
  return `webbooth-${date}-${time}.${ext}`;
}
