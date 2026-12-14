import { UPLOAD_MAX_SIDE } from '../config/booth';

/** Satu foto dalam sesi. `image` menyimpan piksel asli (belum di-crop, belum di-mirror). */
export interface Shot {
  id: string;
  image: HTMLCanvasElement;
  width: number;
  height: number;
  /** Foto kamera bisa di-mirror di hasil akhir; foto upload tidak pernah di-mirror. */
  origin: 'camera' | 'upload';
  /** Thumbnail kecil (data URL) untuk ditampilkan di UI. */
  thumb: string;
}

const uid = () => Math.random().toString(36).slice(2, 10);

function makeThumb(source: HTMLCanvasElement, maxSide = 360) {
  const scale = Math.min(1, maxSide / Math.max(source.width, source.height));
  const c = document.createElement('canvas');
  c.width = Math.round(source.width * scale);
  c.height = Math.round(source.height * scale);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.8);
}

/**
 * Ambil satu frame dari <video> pada resolusi asli kamera.
 * Gambar disimpan apa adanya (tanpa mirror); mirror & crop diatur saat menyusun strip.
 */
export function captureFromVideo(video: HTMLVideoElement): Shot {
  const w = video.videoWidth;
  const h = video.videoHeight;
  if (!w || !h) throw new Error('Video belum siap');
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  canvas.getContext('2d')!.drawImage(video, 0, 0, w, h);
  return { id: uid(), image: canvas, width: w, height: h, origin: 'camera', thumb: makeThumb(canvas) };
}

/**
 * Baca file gambar dari perangkat (tanpa upload ke mana pun).
 * <img> otomatis menerapkan orientasi EXIF; gambar besar diperkecil supaya hemat memori di HP.
 */
export async function loadImageFile(file: File): Promise<Shot> {
  if (!file.type.startsWith('image/')) throw new Error('Bukan file gambar');
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
    await img.decode();
    const scale = Math.min(1, UPLOAD_MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.max(1, Math.round(img.naturalWidth * scale));
    const h = Math.max(1, Math.round(img.naturalHeight * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d')!;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, w, h);
    return { id: uid(), image: canvas, width: w, height: h, origin: 'upload', thumb: makeThumb(canvas) };
  } finally {
    URL.revokeObjectURL(url);
  }
}
