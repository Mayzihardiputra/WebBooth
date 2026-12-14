/** Pengaturan sesi foto. */
export const COUNTDOWN_OPTIONS = [3, 5, 10] as const;
export type CountdownSeconds = (typeof COUNTDOWN_OPTIONS)[number];
export const DEFAULT_COUNTDOWN: CountdownSeconds = 3;
export const isCountdown = (v: unknown): v is CountdownSeconds => COUNTDOWN_OPTIONS.includes(v as CountdownSeconds);

/** Jeda setelah tiap jepretan sebelum hitung mundur berikutnya (ms). */
export const PAUSE_BETWEEN_SHOTS_MS = 1200;

/** Batas teks custom di bawah strip. */
export const CUSTOM_TEXT_MAX = 30;

/** Permintaan kamera: kamera depan, resolusi ideal 1280x720. */
export const CAMERA_CONSTRAINTS: MediaStreamConstraints = {
  audio: false,
  video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
};

/** Sisi terpanjang maksimum untuk foto yang di-upload (hemat memori di HP). */
export const UPLOAD_MAX_SIDE = 2048;
