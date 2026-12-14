/** Simpan Blob sebagai file lewat <a download> (berjalan di desktop, Android, dan iOS 13+). */
export function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
  // Safari butuh jeda sebelum URL dicabut.
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/** true kalau Web Share API bisa membagikan file gambar (bukan cuma link). */
export function canShareImageFiles(): boolean {
  try {
    if (typeof navigator.share !== 'function' || typeof navigator.canShare !== 'function') return false;
    const probe = new File([new Blob(['x'], { type: 'image/png' })], 'webbooth.png', { type: 'image/png' });
    return navigator.canShare({ files: [probe] });
  } catch {
    return false;
  }
}

/** Bagikan gambar lewat menu share bawaan. 'cancelled' kalau pengguna menutup menu. */
export async function shareImage(blob: Blob, fileName: string): Promise<'shared' | 'cancelled'> {
  const file = new File([blob], fileName, { type: blob.type });
  try {
    await navigator.share({ files: [file], title: 'Strip foto WebBooth', text: 'Dibuat di WebBooth. Pose. Klik. Download.' });
    return 'shared';
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') return 'cancelled';
    throw err;
  }
}
