import Icon from './Icon';
import { CAMERA_ERROR_TEXT, type CameraErrorKind, type CameraStatus } from '../hooks/useCamera';

/**
 * Isi area preview saat kamera belum menyala: ajakan menyalakan kamera, status memuat,
 * atau pesan error yang jelas + fallback upload.
 */
export default function CameraPanel({
  status,
  error,
  aspect,
  onStart,
  onUpload,
}: {
  status: CameraStatus;
  error: CameraErrorKind | null;
  aspect: number;
  onStart: () => void;
  onUpload: () => void;
}) {
  const err = status === 'error' && error ? CAMERA_ERROR_TEXT[error] : null;

  return (
    <div
      className={`flex w-full flex-col items-center justify-center rounded-4xl px-5 py-8 text-center ${err ? 'bg-pink-soft' : 'bg-cloud'}`}
      style={{ aspectRatio: aspect, minHeight: '20rem' }}
    >
      {status === 'starting' ? (
        <div role="status" className="flex flex-col items-center gap-3">
          <span className="size-12 animate-spin rounded-full border-4 border-navy/15 border-t-pink" aria-hidden="true" />
          <p className="font-bold">Menyalakan kamera…</p>
          <p className="max-w-xs text-sm text-ink-muted">Kalau browser bertanya, pilih "Izinkan" ya.</p>
        </div>
      ) : err ? (
        <div role="alert" className="flex max-w-md flex-col items-center">
          <span className="grid size-14 place-items-center rounded-full bg-white text-pink">
            <Icon name="alert" size={28} />
          </span>
          <h2 className="mt-4 text-xl sm:text-2xl">{err.title}</h2>
          <p className="mt-2 text-ink-muted">{err.body}</p>
          <div className="mt-6 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            {err.canRetry ? (
              <button type="button" className="btn-dark" onClick={onStart}>
                <Icon name="retake" size={20} /> Coba lagi
              </button>
            ) : null}
            <button type="button" className="btn-secondary" onClick={onUpload}>
              <Icon name="upload" size={20} /> Upload foto
            </button>
          </div>
        </div>
      ) : (
        <div className="flex max-w-md flex-col items-center">
          <span className="grid size-16 place-items-center rounded-full bg-white text-pink">
            <Icon name="camera" size={32} />
          </span>
          <h2 className="mt-4 text-2xl">Nyalakan kamera dulu, yuk</h2>
          <p className="mt-2 text-ink-muted">Browser akan minta izin. Kamera cuma dipakai di halaman ini dan langsung dimatikan saat selesai.</p>
          <button type="button" className="btn-primary mt-6 px-8" onClick={onStart}>
            <Icon name="camera" size={22} /> Nyalakan kamera
          </button>
          <button type="button" className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-full px-4 font-bold underline decoration-pink decoration-2 underline-offset-4" onClick={onUpload}>
            atau upload foto dari perangkat
          </button>
        </div>
      )}
    </div>
  );
}
