import { useCallback, useEffect, useRef, useState } from 'react';
import { CAMERA_CONSTRAINTS } from '../config/booth';

export type CameraStatus = 'idle' | 'starting' | 'ready' | 'error';
export type CameraErrorKind =
  | 'not-allowed' // izin ditolak (NotAllowedError / SecurityError)
  | 'not-found' // tidak ada kamera (NotFoundError / OverconstrainedError)
  | 'not-readable' // kamera dipakai aplikasi lain / gangguan hardware (NotReadableError / AbortError)
  | 'unsupported' // browser tidak punya getUserMedia
  | 'insecure' // halaman bukan HTTPS / localhost
  | 'disconnected' // kamera tiba-tiba terputus
  | 'unknown';

function mapError(err: unknown): CameraErrorKind {
  const name = err instanceof DOMException || err instanceof Error ? err.name : '';
  switch (name) {
    case 'NotAllowedError':
    case 'PermissionDeniedError': // nama lama di Chrome
    case 'SecurityError':
      return 'not-allowed';
    case 'NotFoundError':
    case 'DevicesNotFoundError':
    case 'OverconstrainedError':
    case 'ConstraintNotSatisfiedError':
      return 'not-found';
    case 'NotReadableError':
    case 'TrackStartError':
    case 'AbortError':
      return 'not-readable';
    case 'TypeError':
      return 'unsupported';
    default:
      return 'unknown';
  }
}

const stopStream = (s: MediaStream | null) => s?.getTracks().forEach((t) => t.stop());

/**
 * Mengelola kamera depan: start (wajib dipanggil dari aksi pengguna, penting untuk Safari iOS),
 * stop, dan pemetaan error ke pesan yang ramah.
 *
 * Track kamera selalu dimatikan saat komponen di-unmount (keluar dari /booth) dan saat halaman
 * disembunyikan/ditutup (pagehide), supaya lampu kamera tidak tetap menyala.
 */
export function useCamera() {
  const [status, setStatus] = useState<CameraStatus>('idle');
  const [error, setError] = useState<CameraErrorKind | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  // Penanda permintaan terakhir: kalau stop() dipanggil saat getUserMedia masih menunggu,
  // stream yang datang terlambat langsung dimatikan.
  const requestId = useRef(0);

  const stop = useCallback(() => {
    requestId.current++;
    stopStream(streamRef.current);
    streamRef.current = null;
    setStream(null);
    setStatus((s) => (s === 'error' ? s : 'idle'));
  }, []);

  const start = useCallback(async () => {
    if (!window.isSecureContext) {
      setError('insecure');
      setStatus('error');
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setError('unsupported');
      setStatus('error');
      return;
    }

    const id = ++requestId.current;
    setStatus('starting');
    setError(null);

    try {
      let s: MediaStream;
      try {
        s = await navigator.mediaDevices.getUserMedia(CAMERA_CONSTRAINTS);
      } catch (err) {
        // Beberapa perangkat menolak constraint resolusi/facingMode: coba lagi dengan kamera apa saja.
        if (err instanceof DOMException && err.name === 'OverconstrainedError') {
          s = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        } else {
          throw err;
        }
      }

      if (id !== requestId.current) {
        stopStream(s); // sudah dibatalkan/unmount
        return;
      }

      stopStream(streamRef.current);
      streamRef.current = s;
      s.getVideoTracks()[0]?.addEventListener('ended', () => {
        if (streamRef.current !== s) return;
        streamRef.current = null;
        setStream(null);
        setError('disconnected');
        setStatus('error');
      });
      setStream(s);
      setStatus('ready');
    } catch (err) {
      if (id !== requestId.current) return;
      setError(mapError(err));
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    window.addEventListener('pagehide', stop);
    return () => {
      window.removeEventListener('pagehide', stop);
      stop();
    };
  }, [stop]);

  return { status, error, stream, start, stop };
}

/** Teks ramah untuk tiap jenis error kamera. */
export const CAMERA_ERROR_TEXT: Record<CameraErrorKind, { title: string; body: string; canRetry: boolean }> = {
  'not-allowed': {
    title: 'Akses kamera ditolak',
    body: 'Izinkan kamera lewat ikon gembok atau kamera di address bar browser, lalu tekan "Coba lagi". Di HP, cek juga izin kamera untuk browser di Pengaturan.',
    canRetry: true,
  },
  'not-found': {
    title: 'Kamera tidak ditemukan',
    body: 'Sepertinya perangkat ini tidak punya kamera, atau kameranya belum tersambung. Sambungkan kamera lalu coba lagi, atau upload foto saja.',
    canRetry: true,
  },
  'not-readable': {
    title: 'Kamera sedang dipakai aplikasi lain',
    body: 'Tutup aplikasi atau tab lain yang memakai kamera (misalnya Zoom, Meet, atau WhatsApp), lalu tekan "Coba lagi".',
    canRetry: true,
  },
  unsupported: {
    title: 'Browser ini belum mendukung kamera',
    body: 'Buka WebBooth di Chrome, Safari, Edge, atau Firefox versi terbaru. Sementara itu, kamu tetap bisa upload foto dari perangkat.',
    canRetry: false,
  },
  insecure: {
    title: 'Kamera butuh koneksi aman',
    body: 'Browser hanya mengizinkan kamera di alamat HTTPS atau localhost. Buka WebBooth lewat https://, atau upload foto saja.',
    canRetry: false,
  },
  disconnected: {
    title: 'Kamera terputus',
    body: 'Sambungan ke kamera hilang. Pastikan kamera tersambung, lalu tekan "Coba lagi".',
    canRetry: true,
  },
  unknown: {
    title: 'Kamera belum bisa dibuka',
    body: 'Ada kendala saat membuka kamera. Coba lagi, atau upload foto dari perangkat.',
    canRetry: true,
  },
};
