import SiteLayout from '../components/SiteLayout';
import Icon, { type IconName } from '../components/Icon';
import IllustratedStrip, { SCENES } from '../components/IllustratedStrip';
import PrivacyNote from '../components/PrivacyNote';
import { Link } from '../router/Router';
import { SITE } from '../config/site';
import { LAYOUTS } from '../config/layouts';
import { FILTERS, getFilter, toCssFilter } from '../config/filters';
import { BASIC_FRAMES, SEASONAL_FRAMES, THEME_FRAMES, getFrame, isInSeason } from '../config/frames';

/* ---------------------------------------------------------------- */

function HeroArt() {
  return (
    <div className="relative mx-auto aspect-[5/5] w-full max-w-md" aria-hidden="true">
      {/* Titik-titik dekoratif */}
      <div className="absolute inset-6 rounded-5xl bg-[radial-gradient(circle,var(--color-sun)_2px,transparent_2.5px)] [background-size:22px_22px] opacity-60" />
      <div className="absolute top-[6%] left-[8%] w-[44%] animate-float drop-shadow-[0_18px_0_rgba(30,27,58,0.12)] [--tilt:-8deg]">
        <IllustratedStrip scenes={[SCENES.sunny, SCENES.pinkWink, SCENES.skyWow]} frameColor="#FFFFFF" className="h-auto w-full rounded-[14px] ring-2 ring-navy/10" />
      </div>
      <div className="absolute top-[14%] right-[6%] w-[44%] animate-float drop-shadow-[0_18px_0_rgba(30,27,58,0.12)] [--tilt:7deg] [animation-delay:-3s]">
        <IllustratedStrip
          scenes={[SCENES.duo, SCENES.mintPeace, SCENES.navySmile]}
          frameColor="#FF4F79"
          textColor="#FFFFFF"
          className="h-auto w-full rounded-[14px]"
        />
      </div>
      {/* Kursor yang "mengklik" strip, seperti di logo */}
      <svg viewBox="-70 -70 200 250" className="absolute right-[22%] bottom-[8%] w-[20%] animate-click">
        {/* Garis "klik" kuning (efek kursor) */}
        <path d="M-14 -16 L-38 -40 M8 -22 L10 -54 M-22 6 L-54 6" stroke="#1E1B3A" strokeWidth="22" strokeLinecap="round" />
        <path d="M-14 -16 L-38 -40 M8 -22 L10 -54 M-22 6 L-54 6" stroke="#FFC83D" strokeWidth="12" strokeLinecap="round" />
        {/* Kursor resmi dari logo */}
        <path d="M0 0V150L38 116L64 172L92 159L66 104H118Z" fill="#FFC83D" stroke="#1E1B3A" strokeWidth="11" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

/** Badge "edisi musiman" yang hanya muncul saat ada tema yang sedang musim (mis. Natal & Tahun Baru). */
function SeasonBadge() {
  const hot = SEASONAL_FRAMES.filter((f) => isInSeason(f, new Date()));
  if (hot.length === 0) return null;
  return (
    <Link to="/booth" className="inline-flex items-center gap-2 rounded-full bg-navy px-4 py-1.5 text-sm font-bold text-white hover:bg-navy-soft">
      <Icon name="sparkles" size={18} className="text-sun" />
      Baru: edisi {hot.map((f) => f.label).join(' & ')}
    </Link>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pt-10 pb-16 sm:px-6 md:grid-cols-[1.1fr_1fr] md:pt-16 md:pb-24">
        <div>
          <div className="flex flex-wrap gap-2">
            <p className="eyebrow">
              <Icon name="camera" size={18} />
              Photobooth online, langsung di browser
            </p>
            <SeasonBadge />
          </div>
          <h1 className="mt-5 text-[2.6rem] leading-[1.05] sm:text-6xl">
            Bikin strip foto seru, <span className="text-pink">tanpa ribet.</span>
          </h1>
          <p className="mt-5 text-2xl font-extrabold sm:text-3xl">
            <span className="bg-[linear-gradient(transparent_62%,var(--color-sun)_62%)] px-1">{SITE.tagline}</span>
          </p>
          <p className="mt-4 max-w-lg text-lg text-ink-muted">
            Buka kamera, pose saat hitung mundur, lalu WebBooth menyusun fotomu jadi strip ala photobooth. Tinggal pilih filter dan frame, terus download.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link to="/booth" className="btn-primary px-8">
              Mulai Foto
              <Icon name="arrowRight" size={22} />
            </Link>
            <Link to="/#cara-pakai" className="btn-secondary">
              Lihat cara pakai
            </Link>
          </div>
          <PrivacyNote className="mt-6" />
        </div>
        <HeroArt />
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- */

const STEPS: { icon: IconName; title: string; body: string }[] = [
  { icon: 'camera', title: 'Izinkan kamera', body: 'Klik "Nyalakan kamera" dan izinkan akses. Nggak punya kamera? Upload foto dari galeri juga bisa.' },
  { icon: 'timer', title: 'Pose saat hitung mundur', body: 'Pilih layout dan durasi, tekan Mulai. Tiap foto diambil otomatis setelah hitungan selesai.' },
  { icon: 'download', title: 'Download strip', body: 'Pilih filter dan warna frame, tambah teks kalau mau, lalu simpan sebagai PNG atau JPG.' },
];

function HowItWorks() {
  return (
    <section id="cara-pakai" aria-labelledby="cara-pakai-judul" className="bg-cloud py-16 md:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <h2 id="cara-pakai-judul" className="text-3xl sm:text-4xl">
          Cara pakai, cuma 3 langkah
        </h2>
        <p className="mt-3 max-w-xl text-lg text-ink-muted">Nggak perlu daftar, nggak perlu install apa-apa.</p>
        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="card relative">
              <div className="flex items-center gap-3">
                <span className="grid size-12 place-items-center rounded-full bg-pink text-xl font-extrabold text-white" aria-hidden="true">
                  {i + 1}
                </span>
                <span className="grid size-12 place-items-center rounded-full bg-sun-soft text-navy">
                  <Icon name={s.icon} />
                </span>
              </div>
              <h3 className="mt-5 text-xl">
                <span className="sr-only">Langkah {i + 1}: </span>
                {s.title}
              </h3>
              <p className="mt-2 text-ink-muted">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- */

function Features() {
  return (
    <section aria-labelledby="fitur-judul" className="py-16 md:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <h2 id="fitur-judul" className="text-3xl sm:text-4xl">
          Semua yang kamu butuhkan buat foto seru
        </h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-2">
          <article className="card">
            <span className="grid size-12 place-items-center rounded-full bg-sun-soft"><Icon name="layout" /></span>
            <h3 className="mt-4 text-xl">Pilihan layout</h3>
            <p className="mt-2 text-ink-muted">Strip 3 frame yang klasik, strip 4 frame, grid 2x2, atau grid 3x3 untuk 9 foto.</p>
            <ul className="mt-4 flex flex-wrap gap-2" aria-label="Layout tersedia">
              {LAYOUTS.map((l) => (
                <li key={l.id} className="rounded-full bg-cloud px-3 py-1 text-sm font-semibold">{l.label}</li>
              ))}
            </ul>
          </article>
          <article className="card">
            <span className="grid size-12 place-items-center rounded-full bg-sun-soft"><Icon name="sparkles" /></span>
            <h3 className="mt-4 text-xl">Filter</h3>
            <p className="mt-2 text-ink-muted">Satu klik, semua frame ikut berubah gaya.</p>
            <ul className="mt-4 flex flex-wrap gap-2" aria-label="Filter tersedia">
              {FILTERS.map((f) => (
                <li key={f.id} className="rounded-full bg-cloud px-3 py-1 text-sm font-semibold">{f.label}</li>
              ))}
            </ul>
          </article>
          <article className="card">
            <span className="grid size-12 place-items-center rounded-full bg-sun-soft"><Icon name="palette" /></span>
            <h3 className="mt-4 text-xl">Frame warna &amp; edisi musiman</h3>
            <p className="mt-2 text-ink-muted">Putih, navy, pink, kuning, atau titik-titik. Plus tanggal otomatis dan teks custom.</p>
            <ul className="mt-4 flex flex-wrap gap-3" aria-label="Warna frame tersedia">
              {BASIC_FRAMES.map((f) => (
                <li key={f.id} className="flex items-center gap-2 text-sm font-semibold">
                  <span className="size-7 rounded-full ring-2 ring-navy/15" style={{ background: f.swatch }} aria-hidden="true" />
                  {f.label}
                </li>
              ))}
            </ul>
            <p className="mt-5 text-sm font-bold">Tema spesial, dari gaya film retro sampai edisi musiman:</p>
            <ul className="mt-2 flex flex-wrap gap-2" aria-label="Tema spesial tersedia">
              {THEME_FRAMES.map((f) => (
                <li key={f.id} className="rounded-full bg-cloud px-3 py-1 text-sm font-semibold">
                  {f.label}
                </li>
              ))}
            </ul>
          </article>
          <article className="card border-navy bg-navy text-white">
            <span className="grid size-12 place-items-center rounded-full bg-sun text-navy"><Icon name="shield" /></span>
            <h3 className="mt-4 text-xl">Privasi, tanpa upload</h3>
            <p className="mt-2 text-white/85">
              Semua foto diproses di perangkatmu dengan Canvas. Tidak ada yang dikirim ke server, tidak ada yang disimpan.
            </p>
            <p className="mt-4 font-bold text-sun">{SITE.privacyNote}</p>
          </article>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- */

const SAMPLES = [
  { scenes: [SCENES.sunny, SCENES.pinkWink, SCENES.skyWow], layout: 'strip', layoutLabel: 'Strip 3', filter: 'normal', frame: 'putih', tilt: '-4deg' },
  { scenes: [SCENES.duo, SCENES.mintPeace, SCENES.sunny, SCENES.pinkWink], layout: 'strip', layoutLabel: 'Strip 4', filter: 'vintage', frame: 'kuning', tilt: '3deg' },
  { scenes: [SCENES.skyWow, SCENES.duo, SCENES.navySmile, SCENES.mintPeace], layout: 'grid', layoutLabel: 'Grid 2x2', filter: 'cerah', frame: 'titik', tilt: '-2deg' },
  { scenes: [SCENES.mintPeace, SCENES.sunny, SCENES.duo], layout: 'strip', layoutLabel: 'Strip 3', filter: 'bw', frame: 'pink', tilt: '4deg' },
] as const;

function Gallery() {
  return (
    <section id="galeri" aria-labelledby="galeri-judul" className="bg-navy py-16 text-white md:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <h2 id="galeri-judul" className="text-3xl sm:text-4xl">
          Galeri contoh
        </h2>
        <p className="mt-3 max-w-xl text-lg text-white/80">
          Ilustrasi kombinasi layout, filter, dan frame yang bisa kamu buat. Semua gambar di sini adalah contoh, bukan foto pengguna.
        </p>
        <ul className="mt-12 grid grid-cols-2 items-start gap-x-5 gap-y-10 lg:grid-cols-4">
          {SAMPLES.map((s, i) => {
            const frame = getFrame(s.frame);
            const filter = getFilter(s.filter);
            const desc = `${s.layoutLabel}, filter ${filter.label}, frame ${frame.label}`;
            return (
              <li key={i} className="flex flex-col items-center">
                <figure className={`relative w-full ${s.layout === 'grid' ? 'max-w-[240px]' : 'max-w-[170px]'}`} style={{ transform: `rotate(${s.tilt})` }}>
                  <span className="absolute -top-3 -right-2 z-10 rounded-full bg-sun px-3 py-1 text-xs font-extrabold tracking-wide text-navy uppercase shadow">
                    Contoh
                  </span>
                  <IllustratedStrip
                    scenes={[...s.scenes]}
                    layout={s.layout}
                    frameColor={frame.background}
                    dotted={Boolean(frame.pattern)}
                    textColor={frame.text}
                    label={`Contoh ilustrasi strip foto: ${desc}`}
                    className="h-auto w-full rounded-[14px] shadow-[0_14px_0_rgba(0,0,0,0.25)]"
                    style={{ filter: toCssFilter(filter.ops) }}
                  />
                </figure>
                <p className="mt-5 text-center text-sm font-semibold text-white/85">{desc}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- */

function FinalCta() {
  return (
    <section aria-labelledby="cta-judul" className="py-16 md:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-5xl bg-sun px-6 py-12 text-center sm:px-12">
          <div className="absolute inset-0 bg-[radial-gradient(circle,rgba(255,255,255,0.55)_2px,transparent_2.5px)] [background-size:24px_24px]" aria-hidden="true" />
          <div className="relative">
            <h2 id="cta-judul" className="text-3xl sm:text-5xl">
              Siap bergaya di depan kamera?
            </h2>
            <p className="mx-auto mt-4 max-w-md text-lg font-semibold">{SITE.tagline} Gratis, langsung dari browser.</p>
            <Link to="/booth" className="btn-primary mt-8 px-10">
              Mulai Foto
              <Icon name="arrowRight" size={22} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Landing() {
  return (
    <SiteLayout>
      <Hero />
      <HowItWorks />
      <Features />
      <Gallery />
      <FinalCta />
    </SiteLayout>
  );
}
