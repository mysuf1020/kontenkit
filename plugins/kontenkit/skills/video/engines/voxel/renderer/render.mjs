// node render.mjs <story.js> [--out video.mp4] [--stills 1.5,8,20] [--draft]
//                 [--voice narasi.wav] [--subs narasi.srt | --no-subs] [--music musik.mp3] [--chrome path]
//
// Renders a voxel (blocky 3D) story file (window.STORY = {...}, see ../references/story-voxel.md)
// to MP4 with Remotion + three.js: 1080x1920 for `format: 'short'` (default), 1920x1080 for 'yt'.
// The voice's loudness per frame is measured here and drives the talking characters' mouths.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { buatMusik, hashStr } from './musik.mjs';
import { VALID_BEKAS_JENIS, VALID_KAMERA, VALID_LIRIK, VALID_MOODS, VALID_MOVES, VALID_PECAH_JENIS, VALID_REAKSI, VALID_SHOTS } from './src/registry.js';
import { bundle } from '@remotion/bundler';
import { renderMedia, renderStill, selectComposition } from '@remotion/renderer';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const flag = (k) => argv.includes(k);
const storyFile = argv[0];
if (!storyFile || storyFile.startsWith('--') || !fs.existsSync(storyFile)) {
  console.error('Usage: node render.mjs <story.js> [--out video.mp4] [--stills 1,5] [--draft] [--voice f] [--subs f.srt | --no-subs] [--music f]');
  process.exit(1);
}
const storyDir = path.dirname(path.resolve(storyFile));
const win = {};
new Function('window', fs.readFileSync(storyFile, 'utf8'))(win);
const S = win.STORY;
if (!S || !Array.isArray(S.scenes) || !S.scenes.length) throw new Error(storyFile + ' must assign window.STORY = { scenes: [...] }');
S.format = S.format || 'short';
if (!['yt', 'short'].includes(S.format)) throw new Error(`format must be 'yt' or 'short', got "${S.format}"`);
S.cast = S.cast || {};
const setsFiles = [path.join(HERE, 'src/Sets.jsx')];
const setsSubdir = path.join(HERE, 'src/sets');
if (fs.existsSync(setsSubdir)) {
  for (const f of fs.readdirSync(setsSubdir)) if (f.endsWith('.jsx')) setsFiles.push(path.join(setsSubdir, f));
}
const setsSrc = setsFiles.map((f) => fs.readFileSync(f, 'utf8')).join('\n');
const knownSets = new Set([
  ...[...setsSrc.matchAll(/^(?:\s{2}([a-z0-9_]+):\s*\{|const\s+([a-z0-9_]+)\s*=\s*\{)/gm)].map((m) => m[1] || m[2]),
  ...[...setsSrc.matchAll(/Object\.assign\(SETS,\s*\{([^}]+)\}\)/g)].flatMap((m) => m[1].split(',').map((s) => s.trim()).filter(Boolean)),
]);
S.scenes.forEach((sc, i) => {
  if (!(sc.dur > 0)) throw new Error(`scene ${i + 1}: dur is required`);
  if (sc.shot && !VALID_SHOTS.has(sc.shot)) throw new Error(`scene ${i + 1}: unknown shot "${sc.shot}" (valid: ${[...VALID_SHOTS].join(', ')})`);
  if (sc.move && !VALID_MOVES.has(sc.move)) throw new Error(`scene ${i + 1}: unknown move "${sc.move}" (valid: ${[...VALID_MOVES].join(', ')})`);
  if (sc.kamera && !VALID_KAMERA.has(sc.kamera)) throw new Error(`scene ${i + 1}: unknown kamera "${sc.kamera}" (valid: ${[...VALID_KAMERA].join(', ')})`);
  if (sc.set && knownSets.size && !knownSets.has(sc.set)) console.warn(`WARNING scene ${i + 1}: set "${sc.set}" not found in Sets.jsx`);
  const grade = sc.grade || S.grade;
  for (const b of sc.pecah || []) if (b.jenis && !VALID_PECAH_JENIS.has(b.jenis)) throw new Error(`scene ${i + 1}: unknown pecah jenis "${b.jenis}"`);
  for (const b of sc.bekas || []) if (b.jenis && !VALID_BEKAS_JENIS.has(b.jenis)) throw new Error(`scene ${i + 1}: unknown bekas jenis "${b.jenis}"`);
  for (const c of sc.chars || []) {
    if (!S.cast[c.name]) throw new Error(`scene ${i + 1}: unknown character "${c.name}" (add it to cast)`);
    if (c.mood && !VALID_MOODS.has(c.mood)) throw new Error(`scene ${i + 1} (${c.name}): unknown mood "${c.mood}"`);
    if (c.lirik && !VALID_LIRIK.has(c.lirik)) throw new Error(`scene ${i + 1} (${c.name}): unknown lirik "${c.lirik}"`);
    if (c.reaksi && !VALID_REAKSI.has(c.reaksi)) throw new Error(`scene ${i + 1} (${c.name}): unknown reaksi "${c.reaksi}"`);
    if (c.reaksi && (grade === 'horor' || grade === 'aksi')) console.warn(`WARNING scene ${i + 1} (${c.name}): comic reaksi "${c.reaksi}" used in grade "${grade}"`);
    for (const d of c.do || []) {
      const m = Array.isArray(d) ? d[2] : d.mood;
      if (m && !VALID_MOODS.has(m)) throw new Error(`scene ${i + 1} (${c.name}): unknown do mood "${m}"`);
      if (!Array.isArray(d) && d.lirik && !VALID_LIRIK.has(d.lirik)) throw new Error(`scene ${i + 1} (${c.name}): unknown do lirik "${d.lirik}"`);
      if (!Array.isArray(d) && d.reaksi && !VALID_REAKSI.has(d.reaksi)) throw new Error(`scene ${i + 1} (${c.name}): unknown do reaksi "${d.reaksi}"`);
    }
  }
});
const out = path.resolve(opt('--out', storyFile.replace(/\.js$/i, '') + '.mp4'));
const rel = (p) => path.resolve(storyDir, p);

const pub = fs.mkdtempSync(path.join(os.tmpdir(), 'kvoxel-'));
const put = (src, dest) => {
  const to = path.join(pub, dest);
  fs.mkdirSync(path.dirname(to), { recursive: true });
  try { fs.linkSync(src, to); } catch { fs.copyFileSync(src, to); }
  return dest.split(path.sep).join('/');
};

const parseSrt = (txt) => txt.replace(/\r/g, '').split(/\n\n+/).map((blk) => {
  const L = blk.trim().split('\n');
  const i = L.findIndex((l) => l.includes('-->'));
  if (i < 0) return null;
  const tm = (s) => { const [h, m, r] = s.trim().split(':'); return +h * 3600 + +m * 60 + parseFloat(r.replace(',', '.')); };
  const [a, b] = L[i].split('-->');
  return { s: tm(a), e: tm(b), text: L.slice(i + 1).join(' ') };
}).filter(Boolean);

// Loudness per video frame, 0..1 (95th percentile = 1), for mouth shapes.
const envelope = (file, fps) => {
  const rate = 16000;
  const pcm = execFileSync('ffmpeg', ['-v', 'error', '-i', file, '-ac', '1', '-ar', String(rate), '-f', 's16le', '-'], { maxBuffer: 1 << 30 });
  const per = rate / fps, len = Math.floor(per), n = Math.floor(pcm.length / 2 / per), rms = new Array(n);
  for (let f = 0; f < n; f++) {
    const at = Math.floor(f * per);
    let sum = 0;
    for (let i = 0; i < len; i++) { const v = pcm.readInt16LE((at + i) * 2) / 32768; sum += v * v; }
    rms[f] = Math.sqrt(sum / len);
  }
  const ref = [...rms].sort((a, b) => a - b)[Math.floor(n * 0.95)] || 1;
  return rms.map((v) => Math.round(Math.min(1, v / ref) * 100) / 100);
};

const audio = {};
const fps = S.fps || 30;
const voice = opt('--voice') || (S.voice && rel(S.voice));
if (voice) {
  audio.voice = put(path.resolve(voice), path.join('a', 'voice' + path.extname(voice)));
  audio.env = envelope(voice, fps);
  const srt = opt('--subs') || voice.replace(/\.[^.]+$/, '.srt');
  if (!flag('--no-subs') && fs.existsSync(srt)) audio.subs = parseSrt(fs.readFileSync(srt, 'utf8'));
  const vs = audio.env.length / fps;
  const total = S.scenes.reduce((a, s) => a + s.dur, 0);
  if (vs > total) console.warn(`WARNING: voice is ${vs.toFixed(1)} s but the story is only ${total.toFixed(1)} s`);
} else if (opt('--subs')) audio.subs = parseSrt(fs.readFileSync(opt('--subs'), 'utf8'));
const music = opt('--music') || (S.music && rel(S.music));
if (music) audio.music = put(path.resolve(music), path.join('a', 'music' + path.extname(music)));
// `musik: 'ceria'` (or santai, sedih, romantis, tegang, horor): the engine composes and plays its own
// background music for the whole video (musik.mjs), unless a music file is given
else if (S.musik) {
  const total = Math.max(S.scenes.reduce((a, s) => a + s.dur, 0), audio.env ? audio.env.length / fps : 0) + 0.5;
  const seed = S.musikSeed ?? hashStr(S.title || S.scenes.map((s) => s.caption || s.title || s.set).join('|'));
  fs.mkdirSync(path.join(pub, 'a'), { recursive: true });
  fs.writeFileSync(path.join(pub, 'a', 'musik.wav'), buatMusik(S.musik, total, seed));
  audio.music = 'a/musik.wav';
}

// Built-in sound cues (phone shots, the opening hook), synthesised here so no sound files ship
// with the engine: short sine tones with a decay, written as 16-bit mono WAV.
const tone = (dur, fn) => {
  const rate = 44100, n = Math.floor(dur * rate), buf = Buffer.alloc(44 + n * 2);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22); buf.writeUInt32LE(rate, 24); buf.writeUInt32LE(rate * 2, 28);
  buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, fn(i / rate))) * 32767 * Math.min(1, i / 200, (n - i) / 400)), 44 + i * 2);
  return buf;
};
const sin = (f, t) => Math.sin(2 * Math.PI * f * t);
// a tone whose pitch moves (fq(t) in Hz): the phase is summed sample by sample
const sweep = (fq, shape) => { let ph = 0; return (t) => { ph += 2 * Math.PI * fq(t) / 44100; return shape(ph, t); }; };
let rs = 99991; const rnd = () => ((rs = (rs * 1103515245 + 12345) >>> 0) / 2147483648 - 1);
// noise through a one-pole low-pass (k: 1 = raw hiss, small = deep rumble), shaped by amp(t);
// fades over 0.6 s at both ends of a `dur`-long loop. Called once per sample, in order.
const noise = (amp, k, dur) => { let y = 0; return (t) => { y += k * ((Math.random() * 2 - 1) - y); const f = Math.min(1, t / 0.6, (dur - t) / 0.6); return y * amp(t) * f * (1 / Math.sqrt(k)) * 0.35; }; };
const SFX = {
  pop: tone(0.12, (t) => sin(760 + 5200 * t, t) * Math.exp(-t * 30) * 0.7), // a message arrives
  kirim: tone(0.16, (t) => sin(520 + 3000 * t, t) * Math.exp(-t * 22) * 0.45), // our own message is sent
  ting: tone(0.7, (t) => (sin(1568, t) * Math.exp(-t * 7) + sin(2093, Math.max(0, t - 0.09)) * (t > 0.09 ? Math.exp(-(t - 0.09) * 6) : 0)) * 0.4), // notification
  dering: tone(1.0, (t) => sin(Math.floor(t * 18) % 2 ? 1180 : 960, t) * (0.6 + 0.4 * sin(9, t)) * 0.4), // one ring; repeated every 2 s
  dug: tone(0.32, (t) => (sin(70 + 110 * Math.exp(-t * 26), t) * Math.exp(-t * 11) + (Math.random() - 0.5) * Math.exp(-t * 60) * 0.5) * 0.9), // hook slam
  // weather loops: filtered noise, 0.6 s fade at both ends so copies laid 3.4 s / 4.2 s apart overlap seamlessly
  hujan: tone(4.0, noise((t) => 0.32, 0.55, 4.0)), // steady rain hiss
  angin: tone(5.0, noise((t) => 0.25 + 0.75 * Math.pow(Math.sin(Math.PI * t / 5) * (0.6 + 0.4 * Math.sin(t * 2.1)), 2), 0.06, 5.0)), // gusts rising and falling
  // character sounds (cues come from the actions, see cuesOf in Voxel.jsx)
  boing: tone(0.55, sweep((t) => 150 + 320 * Math.exp(-t * 5) * (1 + 0.25 * Math.sin(t * 60)), (p, t) => Math.sin(p) * Math.exp(-t * 4) * 0.6)), // jump
  kaget: tone(0.8, (t) => ([50, 53, 56, 59].reduce((a, m) => a + Math.sin(2 * Math.PI * 440 * 2 ** ((m + 12 - 69) / 12) * t) + 0.3 * Math.sin(4 * Math.PI * 440 * 2 ** ((m + 12 - 69) / 12) * t), 0) / 4 * Math.exp(-t * 4) + rnd() * Math.exp(-t * 40) * 0.4) * 0.7), // shock stinger
  yey: tone(0.9, (t) => [72, 76, 79, 84].reduce((a, m, i) => a + (t > i * 0.07 ? Math.sin(2 * Math.PI * 440 * 2 ** ((m - 69) / 12) * (t - i * 0.07)) * Math.exp(-(t - i * 0.07) * 5) : 0), 0) * 0.3), // cheer sparkle
  plak: tone(0.14, (() => { let y = 0; return (t) => { const x = rnd(); const hp = x - y; y = x; return hp * Math.exp(-t * 45) * 0.8; }; })()), // facepalm slap
  bug: tone(0.3, (t) => (sin(58 + 150 * Math.exp(-t * 34), t) * Math.exp(-t * 13) * 1.0 + rnd() * Math.exp(-t * 70) * 0.75 + sin(210, t) * Math.exp(-t * 40) * 0.3) * 0.95), // a punch landing: low thud + a short crack
  langkah: tone(0.1, (t) => (Math.sin(2 * Math.PI * (80 + 60 * Math.exp(-t * 60)) * t) * 0.8 + rnd() * 0.25) * Math.exp(-t * 45) * 0.7), // one footstep
  wus: tone(0.5, (() => { let y = 0; return (t) => { const k = 0.05 + 0.5 * (t / 0.5); y += k * (rnd() - y); return y * Math.sin(Math.PI * t / 0.5) * 1.4; }; })()), // whoosh
  patah: tone(0.18, (t) => (rnd() * Math.exp(-t * 48) * 0.9 + sin(140 * Math.exp(-t * 18), t) * Math.exp(-t * 28) * 0.65) * 0.9), // wood/prop snap
  kaca: tone(0.38, (t) => ((sin(2450, t) * 0.35 + sin(3680, t) * 0.3 + sin(5120, t) * 0.25) * Math.exp(-t * 14) + rnd() * Math.exp(-t * 24) * 0.55) * 0.8), // glass shatter
  retak: tone(0.32, (t) => (sin(55 + 90 * Math.exp(-t * 24), t) * Math.exp(-t * 12) + rnd() * Math.exp(-t * 36) * 0.5) * 0.9), // floor/wall crack
  hantamBerat: tone(0.38, (t) => (sin(48 + 130 * Math.exp(-t * 30), t) * Math.exp(-t * 10) + rnd() * Math.exp(-t * 55) * 0.8 + sin(185, t) * Math.exp(-t * 35) * 0.35) * 0.95), // heavy impact
  tetas: tone(0.65, (t) => (rnd() * (t < 0.14 ? Math.exp(-t * 35) : 0) * 0.7 + (t > 0.12 ? (sin(880, t - 0.12) * 0.4 + sin(1318.5, t - 0.12) * 0.35) * Math.exp(-(t - 0.12) * 7) : 0)) * 0.75), // egg hatch
  panggil: tone(0.8, sweep((t) => 110 + 260 * Math.min(1, t / 0.65), (p, t) => Math.sin(p) * Math.sin(Math.PI * t / 0.8) * 0.55)), // summon hum
  evolusi: tone(0.95, (t) => [523.25, 659.25, 783.99, 1046.5].reduce((a, f, i) => a + (t > i * 0.11 ? sin(f, t - i * 0.11) * Math.exp(-(t - i * 0.11) * 4.5) : 0), 0) * 0.32), // evolution shimmer
  detak: tone(0.45, (t) => ((t < 0.04 ? rnd() * 0.8 : 0) + sin(1046.5, t) * Math.exp(-t * 10) * 0.45 + sin(110, t) * Math.exp(-t * 9) * 0.4) * 0.8), // time-freeze tick
  // place ambiences, laid every 4 s (fade in/out) - birds by day, crickets by night, the city's hum
  kicau: tone(4.0, (() => { const calls = [0.3, 0.42, 0.54, 1.7, 1.8, 2.9, 3.0, 3.1, 3.22]; return (t) => calls.reduce((a, c, i) => { const d = t - c; return d > 0 && d < 0.07 ? a + Math.sin(2 * Math.PI * ((i % 2 ? 3200 : 2600) + 14000 * d) * d) * Math.sin(Math.PI * d / 0.07) : a; }, 0) * 0.35 * Math.min(1, t / 0.4, (4 - t) / 0.4); })()),
  jangkrik: tone(4.0, (t) => { const tr = t % 0.62, on = tr < 0.2 ? Math.abs(Math.sin(2 * Math.PI * 32 * tr)) : 0; const tr2 = (t + 0.27) % 0.83, on2 = tr2 < 0.16 ? Math.abs(Math.sin(2 * Math.PI * 28 * tr2)) : 0; return (Math.sin(2 * Math.PI * 4400 * t) * on * 0.18 + Math.sin(2 * Math.PI * 3900 * t) * on2 * 0.12) * Math.min(1, t / 0.4, (4 - t) / 0.4); }),
  riuh: tone(4.2, (() => { const a = noise((t) => 0.75 + 0.25 * Math.sin(t * 2.3) + 0.15 * Math.sin(t * 6.1), 0.2, 4.2), b = noise((t) => 0.5 + 0.3 * Math.sin(t * 3.7 + 1), 0.06, 4.2); return (t) => a(t) * 0.8 + b(t) * 0.7; })()), // a crowd roaring
  kota: tone(4.2, noise((t) => 0.55 + 0.15 * Math.sin(t * 1.7), 0.04, 4.2)),
  klakson: tone(0.4, (t) => (Math.sign(sin(420, t)) * 0.5 + Math.sign(sin(505, t)) * 0.5) * Math.min(1, t * 60, (0.4 - t) * 30) * 0.18),
  guntur: tone(2.6, (() => { const lo = noise(() => 1, 0.02, 99); return (t) => (lo(t) * 2.2 * Math.exp(-t * 1.6) * (0.7 + 0.3 * Math.sin(t * 9)) + (t < 0.12 ? (Math.random() - 0.5) * (1 - t / 0.12) * 0.8 : 0)) * 0.9; })()), // crack, then a rolling rumble
};
const sdir = path.join(pub, 'a', 'sfx');
fs.mkdirSync(sdir, { recursive: true });
audio.sfx = {};
for (const [name, buf] of Object.entries(SFX)) { fs.writeFileSync(path.join(sdir, name + '.wav'), buf); audio.sfx[name] = `a/sfx/${name}.wav`; }

const props = { story: S, audio };
const findChrome = () => {
  const c = opt('--chrome') || process.env.CHROME_PATH;
  if (c) return c;
  const list = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome'];
  return list.find((p) => fs.existsSync(p)) || null; // null: Remotion fetches its own headless shell
};
const browserExecutable = findChrome();
const chromiumOptions = { gl: 'angle' }; // WebGL through ANGLE; software GL is very slow for three.js
const scale = flag('--draft') ? 0.5 : 1;
// page errors (a WebGL or shader failure shows up as a black frame otherwise)
const onBrowserLog = ({ type, text }) => { if (type === 'error' || type === 'warning') console.warn('[browser]', text.slice(0, 400)); };

// bundle() copies publicDir into a new temp folder on every run; it is removed in finally
let serveUrl;
try {
  serveUrl = await bundle({ entryPoint: path.join(HERE, 'src/index.jsx'), publicDir: pub });
  const composition = await selectComposition({ serveUrl, id: 'Voxel', inputProps: props, browserExecutable, chromiumOptions });
  console.log(`voxel: ${composition.width}x${composition.height} ${(composition.durationInFrames / composition.fps).toFixed(1)} s, ${Object.keys(S.cast).length} tokoh${audio.voice ? ', voice' : ''}${audio.subs ? ` + ${audio.subs.length} subs` : ''}`);
  const stills = opt('--stills');
  if (stills) {
    const dir = path.join(path.dirname(out), path.basename(out, '.mp4') + '_stills');
    fs.mkdirSync(dir, { recursive: true });
    for (const s of stills.split(',').map(Number)) {
      const f = path.join(dir, `t${s}.png`);
      await renderStill({ serveUrl, composition, inputProps: props, frame: Math.min(composition.durationInFrames - 1, Math.round(s * composition.fps)), output: f, browserExecutable, chromiumOptions, scale, onBrowserLog });
      console.log('still', f);
    }
  } else {
    let last = -1;
    await renderMedia({
      serveUrl, composition, inputProps: props, codec: 'h264', crf: 18, audioCodec: 'aac', outputLocation: out,
      browserExecutable, chromiumOptions, scale, onBrowserLog,
      onProgress: ({ progress }) => { const p = Math.floor(progress * 10); if (p !== last) { last = p; process.stdout.write(`${p * 10}% `); } },
    });
    console.log('\ndone', out);
  }
} finally {
  fs.rmSync(pub, { recursive: true, force: true });
  if (serveUrl) fs.rmSync(serveUrl, { recursive: true, force: true });
}
