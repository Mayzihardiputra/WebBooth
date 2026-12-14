import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Logo from '../components/Logo';
import Icon from '../components/Icon';
import PrivacyNote from '../components/PrivacyNote';
import CameraView from '../components/CameraView';
import CameraPanel from '../components/CameraPanel';
import Countdown from '../components/Countdown';
import Flash from '../components/Flash';
import FrameTray from '../components/FrameTray';
import LayoutPicker from '../components/LayoutPicker';
import CountdownPicker from '../components/CountdownPicker';
import Toggle from '../components/Toggle';
import Editor from '../components/Editor';
import { Link } from '../router/Router';
import { useCamera } from '../hooks/useCamera';
import { usePersistentState } from '../hooks/usePersistentState';
import { DEFAULT_LAYOUT_ID, getLayout, isLayoutId, type LayoutId } from '../config/layouts';
import { DEFAULT_COUNTDOWN, PAUSE_BETWEEN_SHOTS_MS, isCountdown } from '../config/booth';
import { captureFromVideo, loadImageFile, type Shot } from '../utils/image';
import { primeAudio, playShutter } from '../lib/shutter';
import { track } from '../lib/analytics';

type Phase = 'setup' | 'shooting' | 'editor';

const isBool = (v: unknown): v is boolean => typeof v === 'boolean';
const emptyShots = (n: number): (Shot | null)[] => Array.from({ length: n }, () => null);

/** setTimeout yang bisa dibatalkan lewat AbortSignal (dipakai untuk hitung mundur). */
function sleep(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    if (signal.aborted) return reject(new DOMException('Dibatalkan', 'AbortError'));
    const t = setTimeout(resolve, ms);
    signal.addEventListener(
      'abort',
      () => {
        clearTimeout(t);
        reject(new DOMException('Dibatalkan', 'AbortError'));
      },
      { once: true },
    );
  });
}

/** Elemen interaktif yang memakai tombol Spasi sendiri (jangan dibajak shortcut). */
function isInteractive(el: EventTarget | null) {
  return el instanceof HTMLElement && !!el.closest('button, a, input, textarea, select, label, [role="switch"], [contenteditable="true"]');
}

export default function Booth() {
  const camera = useCamera();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoReady, setVideoReady] = useState(false);

  // Preferensi (diingat di perangkat, bukan foto).
  const [layoutId, setLayoutId] = usePersistentState<LayoutId>('layout', DEFAULT_LAYOUT_ID, isLayoutId);
  const [countdown, setCountdown] = usePersistentState('countdown', DEFAULT_COUNTDOWN, isCountdown);
  const [mirror, setMirror] = usePersistentState('mirror', true, isBool);
  const [sound, setSound] = usePersistentState('sound', true, isBool);
  const layout = getLayout(layoutId);
  const aspect = layout.frame.width / layout.frame.height;

  // Sesi.
  const [phase, setPhase] = useState<Phase>('setup');
  const [shots, setShots] = useState<(Shot | null)[]>(() => emptyShots(layout.shots));
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [count, setCount] = useState<number | null>(null);
  const [flashKey, setFlashKey] = useState(0);
  const [retakeIndex, setRetakeIndex] = useState<number | null>(null);
  const [announce, setAnnounce] = useState('');
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const uploadTarget = useRef<number | null>(null);
  const savedRef = useRef(true);
  const onSavedChange = useCallback((v: boolean) => {
    savedRef.current = v;
  }, []);

  const shooting = phase === 'shooting';
  const cameraLive = camera.status === 'ready' && videoReady;
  const running = activeIndex !== null;

  // Hentikan sesi yang berjalan saat keluar dari halaman.
  useEffect(() => () => abortRef.current?.abort(), []);

  const changeLayout = (id: LayoutId) => {
    setLayoutId(id);
    setShots(emptyShots(getLayout(id).shots));
  };

  /**
   * Jalankan pengambilan foto berurutan untuk frame `indices`:
   * hitung mundur → ambil frame video → bunyi shutter + flash → thumbnail. Bisa dibatalkan (Esc).
   */
  const runSession = useCallback(
    async (indices: number[], mode: 'full' | 'retake') => {
      const video = videoRef.current;
      if (!video) return;
      abortRef.current?.abort();
      const ac = new AbortController();
      abortRef.current = ac;

      setPhase('shooting');
      setNotice(null);
      if (mode === 'full') setShots(emptyShots(layout.shots));
      track('mulai_foto', { layout: layout.id, mode });

      try {
        for (const [k, idx] of indices.entries()) {
          setActiveIndex(idx);
          setAnnounce(`Foto ${idx + 1} dari ${layout.shots}. Siap-siap pose!`);
          for (let n = countdown; n > 0; n--) {
            setCount(n);
            await sleep(1000, ac.signal);
          }
          setCount(null);
          const shot = captureFromVideo(video);
          if (sound) playShutter();
          setFlashKey((f) => f + 1);
          setShots((prev) => prev.map((s, i) => (i === idx ? shot : s)));
          setAnnounce(`Cekrek! Foto ${idx + 1} tersimpan.`);
          if (k < indices.length - 1) await sleep(PAUSE_BETWEEN_SHOTS_MS, ac.signal);
        }
        await sleep(700, ac.signal); // beri waktu melihat jepretan terakhir
        setActiveIndex(null);
        setRetakeIndex(null);
        camera.stop(); // kamera dimatikan selama mengedit (lampu kamera padam)
        setPhase('editor');
        setAnnounce('Semua foto selesai. Sekarang kamu bisa pilih filter dan frame.');
        track('foto_selesai', { layout: layout.id, mode });
      } catch {
        if (ac.signal.aborted) return; // dibatalkan pengguna: state diurus cancel()
        setActiveIndex(null);
        setNotice('Foto gagal diambil. Pastikan kamera menyala, lalu coba lagi ya.');
        setPhase(mode === 'retake' ? 'editor' : 'setup');
      } finally {
        setCount(null);
        if (abortRef.current === ac) abortRef.current = null;
      }
    },
    [camera, countdown, layout, sound],
  );

  const startFull = useCallback(() => {
    if (!cameraLive || running) return;
    primeAudio(); // harus dalam aksi pengguna supaya audio diizinkan (iOS)
    void runSession(
      Array.from({ length: layout.shots }, (_, i) => i),
      'full',
    );
  }, [cameraLive, running, layout.shots, runSession]);

  const cancel = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setCount(null);
    setActiveIndex(null);
    if (retakeIndex !== null) {
      camera.stop();
      setRetakeIndex(null);
      setPhase('editor');
    } else {
      setShots(emptyShots(layout.shots));
      setPhase('setup');
    }
    setAnnounce('Sesi dibatalkan.');
  }, [camera, layout.shots, retakeIndex]);

  // Retake satu frame dari editor: nyalakan kamera (dari klik), lalu jalankan saat preview siap.
  const startRetake = (index: number) => {
    primeAudio();
    setRetakeIndex(index);
    setNotice(null);
    setPhase('shooting');
    if (camera.status !== 'ready') void camera.start();
  };
  useEffect(() => {
    if (phase === 'shooting' && retakeIndex !== null && cameraLive && !running) {
      void runSession([retakeIndex], 'retake');
    }
    // runSession sengaja tidak di dependency supaya tidak terpicu ulang di tengah sesi.
  }, [phase, retakeIndex, cameraLive]);

  /* ---------------- Upload (fallback tanpa kamera & ganti per frame) ---------------- */
  const openUpload = (target: number | null = null) => {
    uploadTarget.current = target;
    fileRef.current?.click();
  };

  const onFiles = async (fileList: FileList | null) => {
    const files = Array.from(fileList ?? []).filter((f) => f.type.startsWith('image/'));
    if (fileRef.current) fileRef.current.value = '';
    const target = uploadTarget.current;
    uploadTarget.current = null;
    if (files.length === 0) {
      if (fileList?.length) setNotice('Pilih file gambar (JPG, PNG, HEIC, dll.) ya.');
      return;
    }
    setBusy(true);
    setNotice(null);
    try {
      const next = [...shots];
      if (target !== null) {
        next[target] = await loadImageFile(files[0]);
      } else {
        // Isi frame kosong dulu; kalau semua sudah terisi, ganti dari awal.
        let slots = next.flatMap((s, i) => (s ? [] : [i]));
        if (slots.length === 0) slots = next.map((_, i) => i);
        for (const [k, file] of files.slice(0, slots.length).entries()) next[slots[k]] = await loadImageFile(file);
      }
      setShots(next);
      track('upload_foto', { layout: layout.id, count: files.length });
      if (next.every(Boolean)) {
        camera.stop();
        setRetakeIndex(null);
        setPhase('editor');
        setAnnounce('Foto siap. Sekarang kamu bisa pilih filter dan frame.');
      } else {
        const left = next.filter((s) => !s).length;
        setAnnounce(`Foto ditambahkan. Butuh ${left} foto lagi.`);
      }
    } catch {
      setNotice('Ada foto yang tidak bisa dibuka. Coba pilih file gambar lain ya.');
    } finally {
      setBusy(false);
    }
  };

  const restart = () => {
    setShots(emptyShots(layout.shots));
    setRetakeIndex(null);
    setPhase('setup');
    setAnnounce('Mulai sesi baru.');
  };

  /* ---------------- Shortcut keyboard: Spasi = mulai, Esc = batal ---------------- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && shooting) {
        e.preventDefault();
        cancel();
      } else if ((e.key === ' ' || e.code === 'Space') && phase === 'setup' && !e.repeat && !isInteractive(e.target)) {
        if (!cameraLive) return;
        e.preventDefault();
        startFull();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [shooting, phase, cameraLive, cancel, startFull]);

  const doneShots = useMemo(() => shots.filter((s): s is Shot => s !== null), [shots]);
  const filled = doneShots.length;
  const missing = shots.length - filled;

  return (
    <div className="flex min-h-dvh flex-col bg-white">
      <header className="border-b-2 border-navy/5">
        <a href="#konten" className="sr-only z-50 rounded-full bg-navy px-4 py-2 font-bold text-white focus:not-sr-only focus:absolute focus:top-3 focus:left-3">
          Lewati ke konten
        </a>
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Logo className="-ml-2 h-13 w-auto" />
          <Link
            to="/"
            onClick={(e) => {
              if (phase === 'editor' && !savedRef.current && !window.confirm('Strip ini belum di-download dan akan hilang. Yakin keluar?')) {
                e.preventDefault();
              }
            }}
            className="inline-flex min-h-11 items-center gap-2 rounded-full px-4 font-bold hover:bg-cloud"
          >
            <Icon name="arrowLeft" size={20} />
            Keluar
          </Link>
        </div>
      </header>

      <main id="konten" tabIndex={-1} className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 focus-visible:shadow-none focus-visible:outline-none sm:px-6 sm:py-8">
        {phase === 'editor' ? (
          <Editor
            shots={doneShots}
            layout={layout}
            mirror={mirror}
            onMirrorChange={setMirror}
            cameraUsable={camera.error !== 'unsupported' && camera.error !== 'insecure'}
            onRetake={startRetake}
            onReplace={(i) => openUpload(i)}
            onRestart={restart}
            busy={busy}
            notice={notice}
            onSavedChange={onSavedChange}
          />
        ) : (
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start lg:gap-8">
            <section aria-labelledby="judul-booth" className="min-w-0">
              <h1 id="judul-booth" className="mb-4 text-2xl sm:text-3xl">
                {retakeIndex !== null ? `Ulang foto ${retakeIndex + 1}` : 'Booth foto'}
              </h1>

              <div className="mx-auto w-full" style={{ maxWidth: `calc(68vh * ${aspect})` }}>
                {camera.status === 'ready' ? (
                  <CameraView stream={camera.stream} videoRef={videoRef} aspect={aspect} onReady={setVideoReady}>
                    <Countdown value={count} />
                    <Flash trigger={flashKey} />
                    {activeIndex !== null ? (
                      <span className="absolute top-3 left-3 rounded-full bg-white/90 px-3 py-1 text-sm font-extrabold">
                        Foto {activeIndex + 1} dari {layout.shots}
                      </span>
                    ) : null}
                  </CameraView>
                ) : (
                  <CameraPanel status={camera.status} error={camera.error} aspect={aspect} onStart={() => void camera.start()} onUpload={() => openUpload()} />
                )}
              </div>

              {/* Kontrol utama tepat di bawah preview: mudah dijangkau jempol di HP. */}
              {shooting || camera.status === 'ready' ? (
              <div className="mt-4 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-center">
                {shooting ? (
                  <button type="button" className="btn-dark min-h-14 px-8 text-lg" onClick={cancel}>
                    <Icon name="stop" size={20} /> Batal
                    <kbd className="ml-1 hidden rounded-md bg-white/15 px-2 py-0.5 text-xs font-bold sm:inline">Esc</kbd>
                  </button>
                ) : (
                  <button type="button" className="btn-primary min-h-14 px-10" onClick={startFull} disabled={!cameraLive}>
                    <Icon name="play" size={22} /> Mulai
                    <kbd className="ml-1 hidden rounded-md bg-white/20 px-2 py-0.5 text-xs font-bold text-white sm:inline">Spasi</kbd>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSound(!sound)}
                  aria-pressed={sound}
                  aria-label="Bunyi shutter"
                  title={sound ? 'Bunyi shutter: nyala' : 'Bunyi shutter: mati'}
                  className="btn-secondary min-h-14 px-4 sm:w-14 sm:px-0"
                >
                  <Icon name={sound ? 'soundOn' : 'soundOff'} />
                  <span className="sm:sr-only">{sound ? 'Bunyi nyala' : 'Bunyi mati'}</span>
                </button>
              </div>
              ) : null}

              <FrameTray shots={shots} aspect={aspect} mirror={mirror} activeIndex={activeIndex} className="mx-auto mt-6 max-w-xl" />

              {missing > 0 && filled > 0 && !shooting ? (
                <p className="mt-3 text-center font-semibold">
                  {filled} foto siap. Tambah {missing} foto lagi, atau{' '}
                  <button type="button" className="font-bold underline decoration-pink decoration-2 underline-offset-4" onClick={() => openUpload()}>
                    upload sekarang
                  </button>
                  .
                </p>
              ) : null}
              {busy ? <p role="status" className="mt-3 text-center font-semibold">Membuka foto…</p> : null}
              {notice ? (
                <p role="alert" className="mx-auto mt-4 max-w-xl rounded-2xl bg-pink-soft px-4 py-3 text-center font-semibold">
                  {notice}
                </p>
              ) : null}
            </section>

            <aside aria-labelledby="judul-pengaturan" className="card space-y-6">
              <h2 id="judul-pengaturan" className="text-xl">Pengaturan</h2>
              <LayoutPicker value={layoutId} onChange={changeLayout} disabled={shooting} />
              <CountdownPicker value={countdown} onChange={setCountdown} disabled={shooting} />
              <div className="divide-y-2 divide-navy/5">
                <Toggle
                  checked={mirror}
                  onChange={setMirror}
                  disabled={shooting}
                  label="Hasil seperti cermin"
                  description="Preview selalu dicerminkan. Ini mengatur hasil akhirnya."
                  icon={<Icon name="flip" size={20} />}
                />
                <Toggle
                  checked={sound}
                  onChange={setSound}
                  label="Bunyi shutter"
                  description="Bunyi 'cekrek' tiap foto diambil."
                  icon={<Icon name={sound ? 'soundOn' : 'soundOff'} size={20} />}
                />
              </div>
              <button type="button" className="btn-secondary w-full" onClick={() => openUpload()} disabled={shooting || busy}>
                <Icon name="upload" size={20} /> Upload foto dari perangkat
              </button>
              <p className="hidden items-start gap-2 text-sm text-ink-muted sm:flex">
                <Icon name="keyboard" size={20} className="shrink-0" />
                <span>
                  Tekan <kbd className="rounded-md bg-cloud px-1.5 font-bold text-navy">Spasi</kbd> untuk mulai dan{' '}
                  <kbd className="rounded-md bg-cloud px-1.5 font-bold text-navy">Esc</kbd> untuk batal.
                </span>
              </p>
              <PrivacyNote className="w-full rounded-3xl" />
            </aside>
          </div>
        )}
      </main>

      <footer className="border-t-2 border-navy/5">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-5 text-sm sm:px-6">
          <p className="text-ink-muted">© {new Date().getFullYear()} WebBooth</p>
          <nav aria-label="Legal" className="flex gap-2">
            <Link to="/privasi" className="inline-flex min-h-11 items-center rounded-full px-3 font-semibold hover:bg-cloud">Privasi</Link>
            <Link to="/ketentuan" className="inline-flex min-h-11 items-center rounded-full px-3 font-semibold hover:bg-cloud">Ketentuan</Link>
          </nav>
        </div>
      </footer>

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => void onFiles(e.target.files)}
      />
      <p className="sr-only" aria-live="assertive" aria-atomic="true">
        {count !== null ? count : announce}
      </p>
    </div>
  );
}
