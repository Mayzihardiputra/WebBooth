import { useEffect, type ReactNode, type RefObject } from 'react';

interface Props {
  stream: MediaStream | null;
  videoRef: RefObject<HTMLVideoElement | null>;
  /** Rasio frame (lebar/tinggi). Preview di-crop "cover" sama persis seperti hasil akhir. */
  aspect: number;
  onReady?: (ready: boolean) => void;
  children?: ReactNode;
}

/**
 * Preview kamera. Selalu di-mirror seperti cermin (lebih natural untuk selfie).
 * Atribut playsInline + muted + autoPlay wajib supaya video jalan inline di Safari iOS.
 */
export default function CameraView({ stream, videoRef, aspect, onReady, children }: Props) {
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.srcObject = stream;
    if (!stream) {
      onReady?.(false);
      return;
    }
    const ready = () => onReady?.(video.videoWidth > 0);
    video.addEventListener('loadedmetadata', ready);
    video.addEventListener('resize', ready);
    // play() bisa ditolak kalau tidak ada interaksi; karena muted + dipicu klik, biasanya aman.
    video.play().catch(() => {});
    if (video.readyState >= 1) ready();
    return () => {
      video.removeEventListener('loadedmetadata', ready);
      video.removeEventListener('resize', ready);
    };
  }, [stream, videoRef, onReady]);

  return (
    <div className="relative w-full overflow-hidden rounded-4xl bg-navy" style={{ aspectRatio: aspect }}>
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        disablePictureInPicture
        aria-label="Preview kamera"
        className="absolute inset-0 size-full -scale-x-100 object-cover"
      />
      {children}
    </div>
  );
}
