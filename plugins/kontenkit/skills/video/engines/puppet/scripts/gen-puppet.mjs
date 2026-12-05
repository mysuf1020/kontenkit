#!/usr/bin/env node
// Make a puppet from nothing but a text description, with the local image generator (skill gambar,
// ComfyUI). Steps: full-body figure -> background removed to green -> head found -> expressions
// repainted on the same image (only the head changes) -> rig-spec.json -> puppet-cut.mjs.
//
//   node gen-puppet.mjs --name rani --desc "1girl, indonesian young woman, black hijab, ..." --out <puppets-dir>
//        [--model anime|sdxl] [--seed N] [--tall 0.92] [--ghost] [--faces blink,talk,scared,shout,laugh]
//        [--base existing.png]   start from an image you already have (plain light background)
//        [--work <dir>]          where the generated source images go (default <puppets-dir>/../aset-gen/<name>)
//
// The puppet has one body with expressions and mouth movement (talk), plus the engine's breathing and
// walking slide. It has no drawn walk/run/pose frames: those need consistent multi-figure sheets,
// which local SDXL can't draw reliably (use Gemini sheets, puppets.md, when you need them).
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const GEN = path.resolve(HERE, '../../../../gambar/scripts/gen.mjs');
const CUT = path.join(HERE, 'puppet-cut.mjs');

const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf('--' + k); return i < 0 ? d : (argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : true); };
const name = opt('name'), desc = opt('desc'), outDir = opt('out');
if (!name || !outDir || (!desc && !opt('base'))) {
  console.error('Usage: node gen-puppet.mjs --name <id> --desc "<character>" --out <puppets-dir> [--model anime|sdxl] [--seed N] [--tall 1] [--ghost] [--base img.png]');
  process.exit(1);
}
const model = opt('model', 'anime');
const seed = Number(opt('seed', Math.floor(Math.random() * 2 ** 31)));
const work = path.resolve(opt('work', path.join(outDir, '..', 'aset-gen', name)));
const faces = String(opt('faces', 'blink,talk,scared,shout,laugh')).split(',').map((s) => s.trim()).filter(Boolean);
fs.mkdirSync(work, { recursive: true });

// Prompts per model. Anime (Animagine) reads danbooru tags; SDXL base reads sentences.
const P = model === 'anime' ? {
  base: `solo, full body, standing, three quarter view, looking to the side, arms at sides, ${desc}, neutral expression, white background, simple background, masterpiece, high score, great score, absurdres`,
  neg: 'lowres, bad quality, worst quality, blurry, text, watermark, signature, logo, cropped, out of frame, multiple views, bad hands, profile',
  face: (e) => `solo, portrait, three quarter view, looking to the side, ${desc}, ${e}, white background, masterpiece, high score, great score`,
  faceNeg: 'lowres, bad quality, worst quality, blurry, text, watermark, front view, looking at viewer, emoji, symbol, speech bubble',
} : {
  base: `full body shot of a single ${desc} standing, head to toe, shoes visible, small figure centered with empty space around, three-quarter view, arms at sides, 2d digital illustration, clean line art, flat colors, plain white background`,
  neg: 'text, watermark, cropped, close-up, portrait, out of frame, floor, multiple people, deformed, extra limbs, bad hands',
  face: (e) => `close-up of the face of ${desc}, three-quarter view, ${e}, 2d digital illustration, clean line art, flat colors, plain white background`,
  faceNeg: 'text, watermark, deformed, extra eyes, front view, emoji, symbol',
};
const EXPR = model === 'anime' ? {
  blink: 'closed eyes, calm, closed mouth', talk: 'talking, open mouth, calm', scared: 'scared, wide eyes, open mouth, sweat',
  shout: 'shouting, angry, open mouth, v-shaped eyebrows', laugh: 'laughing, closed eyes, open mouth, happy', sad: 'sad, frown, teary eyes',
  smile: 'smile, closed mouth, happy',
} : {
  blink: 'eyes closed, calm, mouth closed', talk: 'talking, mouth half open, calm', scared: 'terrified, wide eyes, mouth open',
  shout: 'shouting angrily, mouth wide open, frowning', laugh: 'laughing, eyes closed, mouth wide open', sad: 'sad, frowning, teary eyes',
  smile: 'gentle smile, mouth closed',
};

function gen(args) {
  const r = spawnSync(process.execPath, [GEN, '--model', model, ...args], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error((r.stderr || r.stdout || 'gen.mjs failed').trim());
  process.stdout.write(r.stdout);
}

function findChrome() {
  const c = [process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Google/Chrome/Application/chrome.exe'),
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].filter(Boolean);
  const hit = c.find((p) => fs.existsSync(p));
  if (!hit) throw new Error('Chrome/Edge not found. Set CHROME_PATH.');
  return hit;
}

// Silhouette of the green-screen figure -> foot point, neck line, head box; also writes the head mask.
async function analyze(greenFile, maskFile) {
  const browser = await puppeteer.launch({ executablePath: findChrome(), headless: true });
  try {
    const page = await browser.newPage();
    const src = 'data:image/png;base64,' + fs.readFileSync(greenFile).toString('base64');
    const res = await page.evaluate(async (src) => {
      const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
      const W = img.width, H = img.height;
      const c = document.createElement('canvas'); c.width = W; c.height = H;
      const x = c.getContext('2d'); x.drawImage(img, 0, 0);
      const d = x.getImageData(0, 0, W, H).data;
      const on = (i) => { const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2]; return g - Math.max(r, b) < 60; };
      const L = new Int32Array(H).fill(-1), R = new Int32Array(H).fill(-1);
      let top = -1, bot = -1;
      for (let y = 0; y < H; y++) {
        let cnt = 0;
        for (let xx = 0; xx < W; xx++) if (on(y * W + xx)) { cnt++; if (L[y] < 0) L[y] = xx; R[y] = xx; }
        if (cnt > 2) { if (top < 0) top = y; bot = y; } else { L[y] = R[y] = -1; }
      }
      if (top < 0) return { error: 'no figure found' };
      const h = bot - top;
      // feet: centre of the opaque pixels in the bottom 3% of the figure
      let sx = 0, n = 0;
      for (let y = bot - Math.round(h * 0.03); y <= bot; y++) for (let xx = 0; xx < W; xx++) if (on(y * W + xx)) { sx += xx; n++; }
      // neck: the narrowest row between 9% and 22% of the height, below the widest row of the head
      const w = (y) => (L[y] < 0 ? 1e9 : R[y] - L[y]);
      let headWide = top, neck = top + Math.round(h * 0.15);
      for (let y = top; y < top + h * 0.12; y++) if (w(y) < 1e9 && w(y) > w(headWide)) headWide = y;
      let best = 1e9;
      for (let y = Math.max(headWide, top + Math.round(h * 0.09)); y < top + h * 0.22; y++) if (w(y) < best) { best = w(y); neck = y; }
      let hx0 = W, hx1 = 0;
      for (let y = top; y <= neck; y++) if (L[y] >= 0) { hx0 = Math.min(hx0, L[y]); hx1 = Math.max(hx1, R[y]); }
      const pad = Math.round(h * 0.02);
      const box = [Math.max(0, hx0 - pad), Math.max(0, top - pad), Math.min(W - 1, hx1 + pad), neck];
      const m = document.createElement('canvas'); m.width = W; m.height = H;
      const mx = m.getContext('2d'); mx.fillStyle = '#000'; mx.fillRect(0, 0, W, H);
      mx.fillStyle = '#fff'; mx.fillRect(box[0], box[1], box[2] - box[0], box[3] - box[1] - Math.round(h * 0.01));
      return { W, H, top, bot, foot: [Math.round(sx / n), bot], neck, box, mask: m.toDataURL('image/png'), touches: top <= 1 || bot >= H - 2 };
    }, src);
    if (res.error) throw new Error(res.error);
    fs.writeFileSync(maskFile, Buffer.from(res.mask.split(',')[1], 'base64'));
    return res;
  } finally {
    await browser.close();
  }
}

const base = path.join(work, 'base.png');
const green = path.join(work, 'base-hijau.png');
const mask = path.join(work, 'head-mask.png');

if (opt('base')) fs.copyFileSync(opt('base'), base);
else { console.log('1/4 body'); gen(['--size', '9:16', '--seed', String(seed), '--prompt', P.base, '--neg', P.neg, '--out', base]); }
gen(['--cut-only', base, '--out', green]);

console.log('2/4 analyse');
const A = await analyze(green, mask);
if (A.touches) console.warn('Warning: the figure touches the image edge (cropped?). Try another --seed.');
const figH = A.bot - A.top;
console.log(`  figure ${figH}px tall, foot ${A.foot}, neck y ${A.neck}, head box ${A.box}`);

console.log('3/4 faces');
const aligned = {};
for (const f of faces) {
  const raw = path.join(work, `face-${f}-raw.png`), out = path.join(work, `face-${f}.png`);
  const e = EXPR[f] || f.replace(/-/g, ' ');
  gen(['--size', `${A.W}x${A.H}`, '--seed', String(seed), '--init', base, '--mask', mask, '--denoise', '0.85',
    '--prompt', P.face(e), '--neg', P.faceNeg, '--out', raw]);
  gen(['--cut-only', raw, '--out', out]);
  aligned[f] = path.basename(out);
}

const [x0, y0, x1, y1] = A.box;
const keep = Math.round(figH * 0.025);
const spec = {
  name, ghost: !!opt('ghost', false), tall: Number(opt('tall', 1)),
  image: path.basename(green), foot: A.foot, torsoZ: 3,
  parts: { head: { poly: [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], pivot: [Math.round((x0 + x1) / 2), y1], z: 5, joint: 0, keep } },
  facesAligned: aligned,
};
const specFile = path.join(work, 'rig-spec.json');
fs.writeFileSync(specFile, JSON.stringify(spec, null, 2));

console.log('4/4 puppet');
const r = spawnSync(process.execPath, [CUT, specFile, '--out', path.resolve(outDir)], { stdio: 'inherit' });
process.exit(r.status ?? 1);
