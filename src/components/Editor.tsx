import { useEffect, useMemo, useRef, useState } from 'react';
import FrameTray from './FrameTray';
import Icon from './Icon';
import StripPreview from './StripPreview';
import FilterPicker from './FilterPicker';
import FramePicker from './FramePicker';
import Toggle from './Toggle';
import PrivacyNote from './PrivacyNote';
import type { LayoutConfig } from '../config/layouts';
import { DEFAULT_FILTER_ID, getFilter, isFilterId } from '../config/filters';
import { DEFAULT_FRAME_ID, getFrame, isFrameId } from '../config/frames';
import { CUSTOM_TEXT_MAX } from '../config/booth';
import { usePersistentState } from '../hooks/usePersistentState';
import { exportStrip, type ComposeOptions } from '../utils/composeStrip';
import { formatTanggal, stripFileName } from '../utils/date';
import { canShareImageFiles, downloadBlob, shareImage } from '../lib/download';
import { track } from '../lib/analytics';
import type { Shot } from '../utils/image';

export interface EditorProps {
  shots: Shot[];
  layout: LayoutConfig;
  mirror: boolean;
  onMirrorChange: (v: boolean) => void;
  /** false kalau browser/halaman tidak bisa memakai kamera sama sekali (retake hanya via upload). */
  cameraUsable: boolean;
  onRetake: (index: number) => void;
  onReplace: (index: number) => void;
  onRestart: () => void;
  busy: boolean;
  notice: string | null;
  /** Dipanggil saat status "sudah disimpan" berubah (untuk konfirmasi sebelum keluar). */
  onSavedChange?: (saved: boolean) => void;
}

type Job = 'png' | 'jpg' | 'share' | null;

export default function Editor({ shots, layout, mirror, onMirrorChange, cameraUsable, onRetake, onReplace, onRestart, busy, notice, onSavedChange }: EditorProps) {
  const [filterId, setFilterId] = usePersistentState('filter', DEFAULT_FILTER_ID, isFilterId);
  const [frameId, setFrameId] = usePersistentState('frame', DEFAULT_FRAME_ID, isFrameId);
  const [customText, setCustomText] = useState('');
  const [selected, setSelected] = useState<number | null>(null);
  const [date] = useState(() => new Date());
  const [job, setJob] = useState<Job>(null);
  const [status, setStatus] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null);
  const [saved, setSaved] = useState(false);
  const shareSupported = useMemo(canShareImageFiles, []);

  const filter = getFilter(filterId);
  const frame = getFrame(frameId);
  const dateText = formatTanggal(date);
  // Tema musiman punya ucapan otomatis; teks yang diketik pengguna selalu didahulukan.
  const themeText = frame.headline?.(date) ?? '';
  const footerText = customText.trim() || themeText;
  const aspect = layout.frame.width / layout.frame.height;

  const options = useMemo<ComposeOptions>(
    () => ({ photos: shots, layout, filter, frame, mirror, dateText, customText: footerText }),
    [shots, layout, filter, frame, mirror, dateText, footerText],
  );

  // Setiap perubahan berarti hasil terbaru belum disimpan.
  useEffect(() => setSaved(false), [options]);

  useEffect(() => onSavedChange?.(saved), [saved, onSavedChange]);

  // Ingatkan sebelum menutup tab kalau strip belum di-download (foto tidak disimpan di mana pun).
  useEffect(() => {
    if (saved) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [saved]);

  // Siapkan PNG di latar belakang supaya tombol Bagikan bisa langsung membuka menu share
  // (Safari mewajibkan share dipanggil segera setelah klik).
  const pngCache = useRef<{ options: ComposeOptions; blob: Blob } | null>(null);
  useEffect(() => {
    if (!shareSupported) return;
    let cancelled = false;
    const t = setTimeout(() => {
      exportStrip(options, 'image/png')
        .then((blob) => {
          if (!cancelled) pngCache.current = { options, blob };
        })
        .catch(() => {});
    }, 700);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [options, shareSupported]);

  const getBlob = async (kind: 'png' | 'jpg') => {
    if (kind === 'png' && pngCache.current?.options === options) return pngCache.current.blob;
    return exportStrip(options, kind === 'png' ? 'image/png' : 'image/jpeg');
  };

  const eventProps = { layout: layout.id, filter: filter.id, frame: frame.id };

  const download = async (kind: 'png' | 'jpg') => {
    setJob(kind);
    setStatus(null);
    try {
      const blob = await getBlob(kind);
      const name = stripFileName(new Date(), kind);
      downloadBlob(blob, name);
      setSaved(true);
      setStatus({ tone: 'ok', text: `Tersimpan: ${name}` });
      track('download', { format: kind, ...eventProps });
    } catch {
      setStatus({ tone: 'error', text: 'Gagal membuat gambar. Coba lagi ya.' });
    } finally {
      setJob(null);
    }
  };

  const share = async () => {
    setJob('share');
    setStatus(null);
    try {
      const blob = await getBlob('png');
      const result = await shareImage(blob, stripFileName(new Date(), 'png'));
      if (result === 'shared') {
        setSaved(true);
        track('bagikan', eventProps);
      }
    } catch {
      setStatus({ tone: 'error', text: 'Menu bagikan belum bisa dibuka. Coba tekan sekali lagi, atau download dulu fotonya.' });
    } finally {
      setJob(null);
    }
  };

  const restart = () => {
    if (!saved && !window.confirm('Strip ini belum di-download dan akan hilang. Yakin mau foto lagi?')) return;
    onRestart();
  };

  const previewLabel = `Pratinjau strip foto: ${shots.length} foto, ${layout.label}, filter ${filter.label}, frame ${frame.label}${
    footerText ? `, teks "${footerText}"` : ''
  }, tanggal ${dateText}`;

  const downloadButtons = (compact = false) => (
    <>
      <button type="button" className={`btn-primary ${compact ? 'flex-1 px-4' : 'w-full'}`} onClick={() => void download('png')} disabled={job !== null}>
        <Icon name="download" size={22} />
        {job === 'png' ? 'Menyiapkan…' : 'Download PNG'}
      </button>
      {shareSupported ? (
        <button
          type="button"
          className={`btn-dark ${compact ? 'min-h-12 px-4' : 'w-full'}`}
          onClick={() => void share()}
          disabled={job !== null}
          aria-label={compact ? 'Bagikan' : undefined}
        >
          <Icon name="share" size={20} />
          <span className={compact ? 'sr-only sm:not-sr-only' : ''}>{job === 'share' ? 'Membuka…' : 'Bagikan'}</span>
        </button>
      ) : null}
    </>
  );

  return (
    <div className="grid gap-8 pb-24 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start lg:pb-0">
      <section aria-labelledby="judul-hasil" className="min-w-0 lg:sticky lg:top-6">
        <h1 id="judul-hasil" className="text-2xl sm:text-3xl">
          Strip kamu sudah jadi!
        </h1>
        <p className="mt-1 text-ink-muted">Atur filter, frame, dan teks. Pratinjau di bawah sama persis dengan file yang di-download.</p>
        <div className="mt-5 flex justify-center rounded-4xl bg-cloud p-4 sm:p-6">
          <StripPreview
            options={options}
            label={previewLabel}
            className="h-auto max-h-[58vh] w-auto max-w-full rounded-2xl shadow-[0_10px_0_rgba(30,27,58,0.12)] lg:max-h-[78vh]"
          />
        </div>
      </section>

      <div className="space-y-5">
        <section className="card" aria-labelledby="judul-foto">
          <h2 id="judul-foto" className="text-lg">Foto</h2>
          <p className="mt-1 text-sm text-ink-muted">Kurang sreg? Pilih satu foto untuk diulang tanpa mengulang semuanya.</p>
          <FrameTray
            shots={shots}
            aspect={aspect}
            mirror={mirror}
            selectedIndex={selected}
            onSelect={(i) => setSelected((s) => (s === i ? null : i))}
            className="mt-4"
          />
          {selected !== null ? (
            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              {cameraUsable ? (
                <button type="button" className="btn-dark flex-1" onClick={() => onRetake(selected)} disabled={busy}>
                  <Icon name="retake" size={20} /> Ulang foto {selected + 1}
                </button>
              ) : null}
              <button type="button" className="btn-secondary flex-1" onClick={() => onReplace(selected)} disabled={busy}>
                <Icon name="upload" size={20} /> Ganti dari galeri
              </button>
            </div>
          ) : null}
          {busy ? <p role="status" className="mt-3 text-sm font-semibold">Membuka foto…</p> : null}
          {notice ? (
            <p role="alert" className="mt-3 rounded-2xl bg-pink-soft px-4 py-2 text-sm font-semibold">
              {notice}
            </p>
          ) : null}
        </section>

        <section className="card">
          <FilterPicker value={filterId} onChange={setFilterId} sample={shots[0]} mirror={mirror} />
        </section>

        <section className="card space-y-5">
          <FramePicker value={frameId} onChange={setFrameId} preview={{ photos: shots, layout, filter, mirror, date, dateText }} />
          <div>
            <label htmlFor="teks-custom" className="text-lg font-extrabold">
              Teks di bawah strip <span className="text-sm font-semibold text-ink-muted">(opsional)</span>
            </label>
            <input
              id="teks-custom"
              type="text"
              value={customText}
              maxLength={CUSTOM_TEXT_MAX}
              onChange={(e) => setCustomText(e.target.value.slice(0, CUSTOM_TEXT_MAX))}
              placeholder={themeText || 'Mis. Ulang tahun Sasa ke-20'}
              autoComplete="off"
              enterKeyHint="done"
              aria-describedby="teks-custom-info"
              className="mt-2 min-h-12 w-full rounded-2xl border-2 border-navy/15 bg-white px-4 text-base font-semibold placeholder:text-ink-muted/70 focus:border-navy"
            />
            <p id="teks-custom-info" className="mt-1.5 flex justify-between gap-3 text-sm text-ink-muted">
              <span>
                Tanggal otomatis: {dateText}
                {themeText ? <span className="block">Kosongkan untuk ucapan tema: “{themeText}”</span> : null}
              </span>
              <span aria-live="polite">
                {customText.length}/{CUSTOM_TEXT_MAX}
              </span>
            </p>
          </div>
          <div className="border-t-2 border-navy/5 pt-3">
            <Toggle
              checked={mirror}
              onChange={onMirrorChange}
              label="Hasil seperti cermin"
              description="Berlaku untuk foto dari kamera."
              icon={<Icon name="flip" size={20} />}
            />
          </div>
        </section>

        <section className="card space-y-3" aria-labelledby="judul-simpan">
          <h2 id="judul-simpan" className="text-lg">Simpan</h2>
          {downloadButtons()}
          <button type="button" className="btn-secondary w-full" onClick={() => void download('jpg')} disabled={job !== null}>
            <Icon name="image" size={20} />
            {job === 'jpg' ? 'Menyiapkan…' : 'Download JPG'}
          </button>
          <button type="button" className="btn w-full text-base underline decoration-pink decoration-2 underline-offset-4 hover:bg-cloud" onClick={restart}>
            <Icon name="camera" size={20} /> Foto Lagi
          </button>
          {status ? (
            <p role={status.tone === 'error' ? 'alert' : 'status'} className={`rounded-2xl px-4 py-2 text-sm font-semibold ${status.tone === 'error' ? 'bg-pink-soft' : 'bg-sun-soft'}`}>
              {status.text}
            </p>
          ) : null}
          <PrivacyNote className="w-full rounded-3xl" />
        </section>
      </div>

      {/* Bar aksi menempel di bawah layar HP supaya Download selalu terjangkau. */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-navy/10 bg-white/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-xl gap-2">{downloadButtons(true)}</div>
      </div>
    </div>
  );
}
