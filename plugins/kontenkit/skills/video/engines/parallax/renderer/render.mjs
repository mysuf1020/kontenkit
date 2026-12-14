// node render.mjs <story.js> [--out video.mp4] [--stills 1.5,8,20] [--draft]
//                 [--voice narasi.wav] [--subs narasi.srt | --no-subs] [--music musik.mp3] [--chrome path]
//
// Renders an anime-style story file (window.STORY = {...}, see ../references/story-anime.md) to MP4
// with Remotion: 1920x1080 for `format: 'yt'`, 1080x1920 for `format: 'short'`.
// Only the puppets, backgrounds, images and audio the story uses are copied into a temporary
// public folder for the bundle.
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
S.format = S.format || 'yt';
if (!['yt', 'short'].includes(S.format)) throw new Error(`format must be 'yt' or 'short', got "${S.format}"`);
S.scenes.forEach((sc, i) => { if (!(sc.dur > 0)) throw new Error(`scene ${i + 1}: dur is required`); });
const out = path.resolve(opt('--out', storyFile.replace(/\.js$/i, '') + '.mp4'));
const rel = (p) => path.resolve(storyDir, p);
const dirs = (v) => (v ? (Array.isArray(v) ? v : [v]) : []).map(rel);

// image size from the file header (PNG IHDR, JPEG SOFn, WebP VP8/VP8L/VP8X)
function imgSize(f) {
  const b = fs.readFileSync(f);
  if (b.readUInt32BE(0) === 0x89504e47) return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
  if (b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    while (i < b.length) {
      if (b[i] !== 0xff) { i++; continue; }
      const m = b[i + 1], len = b.readUInt16BE(i + 2);
      if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return { w: b.readUInt16BE(i + 7), h: b.readUInt16BE(i + 5) };
      i += 2 + len;
    }
  }
  if (b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') {
    const k = b.toString('ascii', 12, 16);
    if (k === 'VP8X') return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) };
    if (k === 'VP8L') { const v = b.readUInt32LE(21); return { w: 1 + (v & 0x3fff), h: 1 + ((v >> 14) & 0x3fff) }; }
    if (k === 'VP8 ') return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
  }
  throw new Error('cannot read image size: ' + f);
}

const pub = fs.mkdtempSync(path.join(os.tmpdir(), 'kanime-'));
const put = (src, dest) => {
  const to = path.join(pub, dest);
  fs.mkdirSync(path.dirname(to), { recursive: true });
  try { fs.linkSync(src, to); } catch { fs.copyFileSync(src, to); }
  return dest.split(path.sep).join('/');
};

// puppets used by the story
const used = new Set(S.scenes.flatMap((sc) => (sc.chars || []).map((c) => c.name)));
const rigs = {};
for (const name of used) {
  const dir = dirs(S.puppets).map((d) => path.join(d, name)).find((d) => fs.existsSync(path.join(d, 'rig.json')));
  if (!dir) throw new Error(`unknown puppet "${name}": no ${name}/rig.json in the story's \`puppets\` folders`);
  const P = JSON.parse(fs.readFileSync(path.join(dir, 'rig.json'), 'utf8'));
  const take = (o, hKey = 'h') => { const sz = imgSize(path.join(dir, o.src)); o.w = sz.w; o[hKey] = sz.h; o.src = put(path.join(dir, o.src), path.join('p', name, o.src)); };
  P.parts.forEach((p) => take(p));
  Object.values(P.faces || {}).forEach((f) => take(f));
  // anim frames keep `h` (figure height used for scaling); the PNG's own height goes to `h0`
  Object.values(P.anims || {}).forEach((a) => a.frames.forEach((fr) => take(fr, 'h0')));
  rigs[name] = P;
}

// backgrounds and full-frame images: every name used in bg / fg / image, looked up in the folders
const names = (v) => (v == null ? [] : (Array.isArray(v) ? v : [v]).map((l) => (typeof l === 'string' ? l : l.name)));
const wanted = new Set(S.scenes.flatMap((sc) => [...names(sc.bg), ...names(sc.fg), ...names(sc.image)]));
const EXT = ['.png', '.jpg', '.jpeg', '.webp'];
const bgs = {};
// Folders are searched recursively, like the puppet engine, so one asset folder with sub-folders works
// for both engines. Scale data: bg-anime.json (fractions of this frame) wins; otherwise the puppet
// engine's bg.json (px in its 1080x1920 frame) is converted, so a latar is calibrated only once.
const found = {}, metaOf = {}, puppetMeta = {};
const walk = (d) => {
  if (!fs.existsSync(d)) throw new Error('folder not found: ' + d);
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) { if (e.name !== '_calib') walk(p); }
    else if (e.name === 'bg-anime.json') Object.assign(metaOf, JSON.parse(fs.readFileSync(p, 'utf8')));
    else if (e.name === 'bg.json') Object.assign(puppetMeta, JSON.parse(fs.readFileSync(p, 'utf8')));
    else if (EXT.includes(path.extname(e.name).toLowerCase())) {
      const n = path.parse(e.name).name;
      if (!found[n]) found[n] = p;
    }
  }
};
[...dirs(S.backgrounds), ...dirs(S.images)].forEach(walk);
// Puppet engine: 1080x1920 frame, image cover-fit and bottom-aligned, feet line at y 1350, person =
// adult height there in px. Map those through image space into this frame (cover-fit, centred).
const fromPuppet = (m, w, h) => {
  const s1 = Math.max(1080 / w, 1920 / h), ih1 = h * s1, top1 = 1920 - ih1;
  const short = S.format === 'short';
  const W = short ? 1080 : 1920, H = short ? 1920 : 1080;
  const k = Math.max(W / w, H / h), ih2 = h * k, top2 = (H - ih2) / 2;
  const toY = (y) => (top2 + ((y - top1) / ih1) * ih2) / H;
  return { base: toY(1350), horizon: toY(m.horizon), person: (m.person / ih1) * ih2 / H };
};
const unscaled = [];
for (const name of wanted) {
  const file = found[name];
  if (!file) throw new Error(`unknown image "${name}": not found in the story's \`backgrounds\` or \`images\` folders`);
  const size = imgSize(file);
  const meta = metaOf[name] || (puppetMeta[name] ? fromPuppet(puppetMeta[name], size.w, size.h) : {});
  bgs[name] = { ...size, ...meta, src: put(file, path.join('bg', name + path.extname(file))) };
}
for (const sc of S.scenes) {
  const main = names(sc.bg).slice(-1)[0];
  if (sc.chars?.length && main && !bgs[main]?.person && !unscaled.includes(main)) unscaled.push(main);
}
if (unscaled.length) console.warn('WARNING: no bg.json / bg-anime.json scale for ' + unscaled.join(', ') + ' — characters there use the default size; calibrate with puppet/scripts/bg-calib.mjs');

// audio and subtitles
const parseSrt = (txt) => txt.replace(/\r/g, '').split(/\n\n+/).map((blk) => {
  const L = blk.trim().split('\n');
  const i = L.findIndex((l) => l.includes('-->'));
  if (i < 0) return null;
  const tm = (s) => { const [h, m, r] = s.trim().split(':'); return +h * 3600 + +m * 60 + parseFloat(r.replace(',', '.')); };
  const [a, b] = L[i].split('-->');
  return { s: tm(a), e: tm(b), text: L.slice(i + 1).join(' ') };
}).filter(Boolean);
const audio = {};
const voice = opt('--voice') || (S.voice && rel(S.voice));
if (voice) {
  audio.voice = put(path.resolve(voice), path.join('a', 'voice' + path.extname(voice)));
  const srt = opt('--subs') || voice.replace(/\.[^.]+$/, '.srt');
  if (!flag('--no-subs') && fs.existsSync(srt)) audio.subs = parseSrt(fs.readFileSync(srt, 'utf8'));
  const vs = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', voice]).toString().trim();
  const total = S.scenes.reduce((a, s) => a + s.dur, 0);
  if (vs > total) console.warn(`WARNING: voice is ${vs.toFixed(1)} s but the story is only ${total.toFixed(1)} s`);
} else if (opt('--subs')) audio.subs = parseSrt(fs.readFileSync(opt('--subs'), 'utf8'));
const music = opt('--music') || (S.music && rel(S.music));
if (music) audio.music = put(path.resolve(music), path.join('a', 'music' + path.extname(music)));

const props = { story: S, rigs, bgs, images: {}, audio };
const findChrome = () => {
  const c = opt('--chrome') || process.env.CHROME_PATH;
  if (c) return c;
  const list = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome'];
  return list.find((p) => fs.existsSync(p)) || null;   // null: Remotion fetches its own headless shell
};
const browserExecutable = findChrome();
const scale = flag('--draft') ? 0.5 : 1;

// bundle() copies publicDir into a new temp folder on every run; it is removed in finally
let serveUrl;
try {
  serveUrl = await bundle({ entryPoint: path.join(HERE, 'src/index.jsx'), publicDir: pub });
  const composition = await selectComposition({ serveUrl, id: 'Anime', inputProps: props, browserExecutable });
  console.log(`anime: ${composition.width}x${composition.height} ${(composition.durationInFrames / composition.fps).toFixed(1)} s, ${Object.keys(rigs).length} puppets, ${Object.keys(bgs).length} images${audio.voice ? ', voice' : ''}${audio.subs ? ` + ${audio.subs.length} subs` : ''}`);
  const stills = opt('--stills');
  if (stills) {
    const dir = path.join(path.dirname(out), path.basename(out, '.mp4') + '_stills');
    fs.mkdirSync(dir, { recursive: true });
    for (const s of stills.split(',').map(Number)) {
      const f = path.join(dir, `t${s}.png`);
      await renderStill({ serveUrl, composition, inputProps: props, frame: Math.min(composition.durationInFrames - 1, Math.round(s * composition.fps)), output: f, browserExecutable, scale });
      console.log('still', f);
    }
  } else {
    let last = -1;
    await renderMedia({
      serveUrl, composition, inputProps: props, codec: 'h264', crf: 18, audioCodec: 'aac', outputLocation: out, browserExecutable, scale,
      onProgress: ({ progress }) => { const p = Math.floor(progress * 10); if (p !== last) { last = p; process.stdout.write(`${p * 10}% `); } },
    });
    console.log('\ndone', out);
  }
} finally {
  fs.rmSync(pub, { recursive: true, force: true });
  if (serveUrl) fs.rmSync(serveUrl, { recursive: true, force: true });
}
