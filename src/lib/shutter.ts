/**
 * Bunyi shutter disintesis dengan Web Audio (tanpa file audio).
 * primeAudio() harus dipanggil dari aksi pengguna (klik/tombol) supaya diizinkan browser, terutama iOS.
 */
let ctx: AudioContext | null = null;

export function primeAudio() {
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    ctx ??= new AC();
    if (ctx.state === 'suspended') void ctx.resume();
  } catch {
    ctx = null;
  }
}

export function playShutter() {
  if (!ctx) return;
  const t = ctx.currentTime;

  // "Klik" mekanis: dua letupan noise pendek yang difilter.
  const burst = (start: number, dur: number, freq: number, gain: number) => {
    const len = Math.ceil(ctx!.sampleRate * dur);
    const buf = ctx!.createBuffer(1, len, ctx!.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    const src = ctx!.createBufferSource();
    src.buffer = buf;
    const filter = ctx!.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    filter.Q.value = 0.8;
    const g = ctx!.createGain();
    g.gain.value = gain;
    src.connect(filter).connect(g).connect(ctx!.destination);
    src.start(start);
  };
  burst(t, 0.05, 3200, 0.9);
  burst(t + 0.07, 0.09, 1800, 0.6);
}
