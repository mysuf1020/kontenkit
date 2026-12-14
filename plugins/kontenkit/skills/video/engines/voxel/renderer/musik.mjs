// Background music made by the engine itself: every note is synthesised here from sine waves and
// noise (no samples, no loops from anywhere), and the melody is composed per video from a seed, so
// each video gets its own tune and there is nothing anyone else owns in it.
// Story: `musik: 'ceria' | 'santai' | 'sedih' | 'tegang' | 'horor' | 'romantis'`.
const SR = 44100, TAU = 2 * Math.PI;
const hz = (m) => 440 * 2 ** ((m - 69) / 12);

// small seeded random, so the same story always gets the same music
const acak = (seed) => { let s = seed >>> 0 || 1; return () => ((s = (s * 1103515245 + 12345) >>> 0) / 4294967296); };
export const hashStr = (str) => { let h = 2166136261; for (const c of String(str)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };

// ---------- instruments: fn(t) of the time since the note began ----------
const marimba = (f) => (t) => Math.exp(-t * 7) * (Math.sin(TAU * f * t) + 0.35 * Math.sin(TAU * f * 4 * t) * Math.exp(-t * 30));
const piano = (f) => (t) => Math.min(1, t * 200) * Math.exp(-t * 2.6) * (Math.sin(TAU * f * t) + 0.3 * Math.sin(TAU * 2 * f * t) * Math.exp(-t * 4) + 0.08 * Math.sin(TAU * 3 * f * t) * Math.exp(-t * 7));
const epiano = (f) => (t) => Math.min(1, t * 120) * Math.exp(-t * 1.8) * (Math.sin(TAU * f * t + 0.6 * Math.sin(TAU * f * t) * Math.exp(-t * 3)));
const bel = (f) => (t) => Math.min(1, t * 300) * Math.exp(-t * 3.2) * (Math.sin(TAU * f * t) + 0.4 * Math.sin(TAU * f * 2.76 * t) * Math.exp(-t * 6) + 0.2 * Math.sin(TAU * f * 5.4 * t) * Math.exp(-t * 10));
const bass = (f) => (t) => { const p = TAU * f * t; return Math.min(1, t * 80) * Math.exp(-t * 3.2) * (Math.sin(p) + 0.3 * Math.sin(2 * p) + 0.12 * Math.sin(3 * p)); };
const pad = (f, len) => (t) => Math.min(1, t / 1.0) * Math.min(1, Math.max(0, (len - t) / 1.0)) * (Math.sin(TAU * f * t) + 0.5 * Math.sin(TAU * f * 1.004 * t) + 0.25 * Math.sin(TAU * f * 2.002 * t));
const pluk = (f) => (t) => Math.min(1, t * 400) * Math.exp(-t * 14) * (Math.sin(TAU * f * t) + 0.5 * Math.sin(TAU * 2 * f * t));

// ---------- the styles: tempo, chords (midi), which instruments, how busy ----------
const GAYA = {
  ceria: { bpm: 116, prog: [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]], lead: marimba, leadGain: 0.16, bass: true, drum: 'pop', padGain: 0.018, rapat: 0.8, oktaf: 12 },
  santai: { bpm: 88, prog: [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [48, 52, 55, 59]], lead: epiano, leadGain: 0.1, bass: true, drum: 'lofi', padGain: 0.025, rapat: 0.5, oktaf: 12 },
  sedih: { bpm: 66, prog: [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]], lead: piano, leadGain: 0.13, bass: false, drum: null, padGain: 0.04, rapat: 0.45, arp: true, oktaf: 12 },
  romantis: { bpm: 76, prog: [[48, 52, 55], [57, 60, 64], [53, 57, 60], [55, 59, 62]], lead: bel, leadGain: 0.1, bass: false, drum: null, padGain: 0.035, rapat: 0.55, oktaf: 24 },
  tegang: { bpm: 100, prog: [[50, 53, 57], [50, 53, 57], [46, 50, 53], [49, 52, 56]], lead: pluk, leadGain: 0.07, bass: true, drum: 'detak', padGain: 0.03, rapat: 1, ostinato: true, oktaf: 0 },
  horor: { bpm: 60, prog: [[38, 45, 50], [38, 44, 50]], lead: null, bass: false, drum: null, padGain: 0.05, drone: true },
};
export const GAYA_MUSIK = Object.keys(GAYA);

export const buatMusik = (gaya, dur, seed = 1) => {
  const G = GAYA[gaya];
  if (!G) throw new Error(`musik "${gaya}" tidak ada (pilih: ${GAYA_MUSIK.join(', ')})`);
  const N = Math.round(SR * dur), L = new Float32Array(N), R = new Float32Array(N), r = acak(seed);
  const env = (t) => Math.min(1, t / 1.5) * Math.min(1, Math.max(0, (dur - t) / 2.5));
  const add = (t0, len, fn, gain, pan = 0) => {
    const s0 = Math.max(0, Math.round(t0 * SR)), s1 = Math.min(N, Math.round((t0 + len) * SR));
    for (let i = s0; i < s1; i++) { const v = fn((i - Math.round(t0 * SR)) / SR) * gain * env(i / SR); L[i] += v * (1 - pan * 0.6); R[i] += v * (1 + pan * 0.6); }
  };
  let ns = seed >>> 0 || 7;
  const noise = () => ((ns = (ns * 1103515245 + 12345) >>> 0) / 2147483648 - 1);
  const BEAT = 60 / G.bpm, BAR = BEAT * 4;
  // the seed also shuffles the order of the chords a little, so two videos in one style differ
  const prog = G.prog.slice();
  if (r() < 0.5 && prog.length === 4) [prog[1], prog[3]] = [prog[3], prog[1]];
  // a 2-bar motif composed once, then repeated with variation: that is what makes it sound like a tune
  const motif = [];
  for (let i = 0; i < 8; i++) motif.push({ on: r() < G.rapat || i % 4 === 0, deg: Math.floor(r() * 3), up: r() < 0.25 ? 12 : 0, len: r() < 0.3 ? 2 : 1 });

  for (let bar = 0; bar * BAR < dur; bar++) {
    const t0 = bar * BAR, ch = prog[bar % prog.length];
    // pad under everything
    ch.forEach((m, k) => add(t0 - 0.2, BAR + 0.6, pad(hz(m), BAR + 0.6), G.padGain, (k - 1) * 0.5));
    if (G.drone) {
      add(t0, BAR, (t) => Math.sin(TAU * hz(ch[0] - 12) * t) * (0.6 + 0.4 * Math.sin(TAU * 0.13 * (t0 + t))), 0.09);
      let y = 0;
      add(t0, BAR, () => { y += 0.02 * (noise() - y); return y * 6; }, 0.05);
      if (bar % 4 === 3) add(t0 + BEAT * 2, 2.5, (t) => Math.sin(TAU * (45 + 40 * Math.exp(-t * 4)) * t) * Math.exp(-t * 1.6), 0.22);
      continue;
    }
    if (G.bass) for (let b = 0; b < 4; b++) {
      const m = (b === 2 ? ch[2] : ch[0]) - 24 + (G.ostinato ? 12 : 0);
      if (G.ostinato) for (let h = 0; h < 2; h++) add(t0 + (b + h / 2) * BEAT, BEAT / 2, bass(hz(m)), 0.11);
      else add(t0 + b * BEAT, BEAT * 0.95, bass(hz(m)), 0.16);
    }
    if (G.lead) {
      const half = bar % 2, vary = Math.floor(bar / 4) % 2;
      if (G.arp) for (let s = 0; s < 8; s++) {
        const m = ch[[0, 1, 2, 1, 0, 2, 1, 2][s]] + 12;
        add(t0 + s * BEAT / 2, BEAT * 1.6, G.lead(hz(m)), G.leadGain * (s % 4 === 0 ? 1 : 0.7), Math.sin(s) * 0.3);
      }
      else for (let s = 0; s < 4; s++) {
        const n = motif[half * 4 + s];
        if (!n.on) continue;
        const deg = (n.deg + vary * (s === 3 ? 1 : 0)) % ch.length;
        add(t0 + s * BEAT, BEAT * n.len * 1.4, G.lead(hz(ch[deg] + G.oktaf + n.up)), G.leadGain, (s - 1.5) * 0.2);
        if (G.drum === 'pop' && s % 2 === 1 && r() < 0.5) add(t0 + (s + 0.5) * BEAT, BEAT, G.lead(hz(ch[(deg + 1) % 3] + G.oktaf)), G.leadGain * 0.6, 0.3);
      }
    }
    if (G.drum) for (let b = 0; b < 4; b++) {
      const tb = t0 + b * BEAT;
      if (G.drum === 'detak') { add(tb, 0.05, (t) => noise() * Math.exp(-t * 90), 0.05, 0.4); continue; }
      if (b % 2 === 0) add(tb, 0.25, (t) => Math.sin(TAU * (50 + 90 * Math.exp(-t * 30)) * t) * Math.exp(-t * 14), G.drum === 'lofi' ? 0.22 : 0.3);
      else { let y = 0; add(tb, 0.18, (t) => { y += 0.5 * (noise() - y); return y * Math.exp(-t * 22); }, G.drum === 'lofi' ? 0.08 : 0.12); }
      for (let h = 0; h < 2; h++) add(tb + h * BEAT / 2, 0.04, (t) => noise() * Math.exp(-t * 120), G.drum === 'lofi' ? 0.025 : 0.035, 0.3);
    }
  }
  // normalise to -3 dBFS peak and write 16-bit stereo WAV
  let peak = 1e-6;
  for (let i = 0; i < N; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  const g = 0.7 / peak, buf = Buffer.alloc(44 + N * 4);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28);
  buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
  for (let i = 0; i < N; i++) {
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i] * g)) * 32767), 44 + i * 4);
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i] * g)) * 32767), 46 + i * 4);
  }
  return buf;
};
