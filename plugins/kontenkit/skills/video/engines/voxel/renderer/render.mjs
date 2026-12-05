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
S.scenes.forEach((sc, i) => {
  if (!(sc.dur > 0)) throw new Error(`scene ${i + 1}: dur is required`);
  for (const c of sc.chars || []) if (!S.cast[c.name]) throw new Error(`scene ${i + 1}: unknown character "${c.name}" (add it to cast)`);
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

try {
  const serveUrl = await bundle({ entryPoint: path.join(HERE, 'src/index.jsx'), publicDir: pub });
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
}
