#!/usr/bin/env node
// Serialized short series with recurring characters (people, animals, anything): one series file
// (characters, places, look) + one file per episode (shots).
// Wraps the gambar skill (keyframes) and the klip engine (Wan clips, assembly) so an episode is four commands:
//   node seri.mjs tokoh  seri.json [--id oren] [--count 4]        character candidates -> tokoh/<id>-N.png + contact sheet
//   node seri.mjs gambar ep01/ep01.json [--shot 2] [--count 3]   keyframe candidates  -> gen/sN-K.png + gen/sN-kontak.jpg
//   node seri.mjs klip   ep01/ep01.json [--shot 2] [--draft] [--ulang]   Wan clips    -> klip/sN.mp4 (+ PROMPT-VEO.md)
//   node seri.mjs rakit  ep01/ep01.json [--hp]                   writes <ep>-cerita.json and runs klip/rakit.mjs
// Formats: ../references/format.md
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const GEN = path.resolve(HERE, '../../../gambar/scripts/gen.mjs');
const VID = path.resolve(HERE, '../../engines/klip/scripts/vid.mjs');
const RAKIT = path.resolve(HERE, '../../engines/klip/scripts/rakit.mjs');

// Look presets: still-image block (SDXL), motion prefix (Wan), Wan style-drift negatives, Veo prefix.
const GAYA = {
  '3d': {
    img: 'stylized 3D animated movie still, soft global illumination, detailed textures, big expressive eyes, cinematic lighting, shallow depth of field, vertical composition',
    gerak: 'Stylized 3D animated movie, big expressive eyes, smooth cartoon animation.',
    negWan: 'photorealistic, real photo, 2d flat drawing, morphing face, extra legs, text, watermark',
    veo: 'Keep the exact stylized 3D animated movie look, character design and colors of the image.',
  },
  '2d': {
    img: '2D animated cartoon still, flat cel shading, clean dark outlines, bold soft colors, cute rounded character design, detailed painted background, vertical composition',
    gerak: '2D cel-shaded cartoon animation, flat colors, clean outlines.',
    negWan: 'photorealistic, 3d render, morphing face, extra legs, text, watermark',
    veo: 'Keep the exact 2D cel-shaded cartoon style, flat colors and clean outlines of the image.',
  },
  clay: {
    img: 'claymation stop-motion still, handmade plasticine characters with fingerprint texture, miniature set, soft studio lighting, tilt-shift, vertical composition',
    gerak: 'Claymation stop-motion animation, plasticine texture, miniature set.',
    negWan: 'photorealistic, real photo, smooth cgi, morphing face, extra legs, text, watermark',
    veo: 'Keep the exact claymation stop-motion look, plasticine texture and miniature set of the image.',
  },
};
// Cast-specific negatives (e.g. "human, person, extra tails" for an all-animal cast) come from seri.json "neg".
const NEG_BASE = 'text, watermark, logo, letters, signature, realistic photo, deformed, extra limbs, extra heads, blurry, lowres, bad anatomy';

const argv = process.argv.slice(2);
const [cmd, file] = argv;
const opt = (k, d) => { const i = argv.indexOf('--' + k); return i < 0 ? d : argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : true; };
const USAGE = 'Usage: node seri.mjs <tokoh|gambar|klip|rakit> <seri.json|epNN.json> [options]  (see the header of this file)';
if (!cmd || !file) { console.error(USAGE); process.exit(1); }

const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const run = (script, args) => execFileSync(process.execPath, [script, ...args], { stdio: 'inherit' });
const exists = (p) => fs.existsSync(p);
// gen.mjs numbers its files (<stem>-1.png ...) only when --count > 1; always ask for numbered names.
const numbered = (stem, count) => (count > 1 ? stem + '.png' : stem + '-1.png');

function loadSeri(p) {
  const S = readJson(p);
  const g = typeof S.gaya === 'string' && GAYA[S.gaya] ? GAYA[S.gaya] : { ...GAYA['3d'], ...(typeof S.gaya === 'object' ? S.gaya : {}) };
  const neg = S.neg ? `${NEG_BASE}, ${S.neg}` : NEG_BASE;
  return { S, dir: path.dirname(path.resolve(p)), g, neg };
}

function sheet(files, out) {
  // contact sheet: candidates side by side, 300 px wide each
  const ins = files.flatMap((f) => ['-i', f]);
  const fc = files.map((_, i) => `[${i}]scale=300:-2[c${i}]`).join(';') + ';' + files.map((_, i) => `[c${i}]`).join('') + `hstack=inputs=${files.length}`;
  execFileSync('ffmpeg', ['-y', '-v', 'error', ...ins, '-filter_complex', files.length > 1 ? fc : '[0]scale=300:-2', out]);
  console.log('lembar kontak: ' + out);
}

// ---------- tokoh: character design candidates on a plain background ----------
function cmdTokoh() {
  const { S, dir, g, neg } = loadSeri(file);
  const ids = opt('id') ? [opt('id')] : Object.keys(S.tokoh);
  const count = String(opt('count', 4));
  fs.mkdirSync(path.join(dir, 'tokoh'), { recursive: true });
  for (const id of ids) {
    const t = S.tokoh[id];
    if (!t) throw new Error(`Tokoh "${id}" tidak ada di ${file}`);
    const out = numbered(path.join(dir, 'tokoh', id), +count);
    run(GEN, ['--model', 'sdxl', '--size', '9:16', '--count', count, '--seed', String(t.seed ?? 500), '--neg', neg, '--out', out,
      '--prompt', `full body character design, ${t.prompt}, standing, facing the viewer, plain light background. ${g.img}`]);
    sheet(Array.from({ length: +count }, (_, i) => path.join(dir, 'tokoh', `${id}-${i + 1}.png`)), path.join(dir, 'tokoh', `${id}-kontak.jpg`));
  }
}

// ---------- shared episode loading ----------
function loadEp(p) {
  const E = readJson(p);
  const dir = path.dirname(path.resolve(p));
  const seriPath = path.resolve(dir, E.seri || '../seri.json');
  const { S, dir: sdir, g, neg } = loadSeri(seriPath);
  const name = path.basename(p, '.json');
  const only = opt('shot') ? String(opt('shot')).split(',').map(Number) : null;
  const shots = E.shots.map((s, i) => ({ ...s, n: i + 1 })).filter((s) => !only || only.includes(s.n));
  return { E, dir, S, sdir, g, neg, name, shots };
}

const tokohPrompt = (S, ids) => ids.map((id) => {
  if (!S.tokoh[id]) throw new Error(`Tokoh "${id}" tidak ada di seri.json`);
  return S.tokoh[id].prompt;
}).join(', ');
const lokasiPrompt = (S, l) => (l ? (S.lokasi?.[l] || l) : '');

// Alpha bounding box of an RGBA PNG (ffmpeg decodes the alpha plane; we scan it).
function alphaBox(png) {
  const [w, h] = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', png]).toString().trim().split(',').map(Number);
  const a = execFileSync('ffmpeg', ['-v', 'error', '-i', png, '-vf', 'alphaextract', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], { maxBuffer: 1 << 26 });
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (a[y * w + x] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) throw new Error('Gambar potongan kosong (tidak ada subjek): ' + png);
  return { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}

// Cut-out of a character, made once from the chosen design (tokoh/<id>-<pilih>.png).
function cutout(S, sdir, id) {
  const t = S.tokoh[id];
  const src = path.resolve(sdir, t.gambar || `tokoh/${id}-${t.pilih ?? 1}.png`);
  if (!exists(src)) throw new Error(`Desain tokoh ${id} belum ada (${src}). Jalankan: node seri.mjs tokoh seri.json --id ${id}`);
  const cut = src.replace(/\.png$/i, '-cut.png');
  if (!exists(cut) || fs.statSync(cut).mtimeMs < fs.statSync(src).mtimeMs) run(GEN, ['--cut-only', src, '--cut', 'alpha', '--out', cut]);
  return cut;
}

// Place cut-outs on a background: x = centre (0..1), y = feet line (0..1), tinggi = height (0..1 of frame), balik = mirror.
function compose(bg, layers, out) {
  const W = 832, H = 1216;
  const ins = ['-i', bg]; const fc = [`[0]scale=${W}:${H}[b0]`];
  layers.forEach((L, i) => {
    const box = alphaBox(L.cut);
    const hh = Math.round(H * (L.tinggi ?? 0.45) / 2) * 2;
    const ww = Math.round(box.w * hh / box.h / 2) * 2;
    const x = Math.round(W * (L.x ?? 0.5) - ww / 2), y = Math.round(H * (L.y ?? 0.85) - hh);
    ins.push('-i', L.cut);
    fc.push(`[${i + 1}]crop=${box.w}:${box.h}:${box.x}:${box.y},scale=${ww}:${hh}${L.balik ? ',hflip' : ''}[t${i}]`,
      `[b${i}][t${i}]overlay=${x}:${y}:format=auto[b${i + 1}]`);
  });
  execFileSync('ffmpeg', ['-y', '-v', 'error', ...ins, '-filter_complex', fc.join(';'), '-map', `[b${layers.length}]`, out]);
}

// ---------- gambar: keyframe candidates per shot ----------
function cmdGambar() {
  const { dir, S, sdir, g, neg, shots } = loadEp(file);
  const count = +opt('count', 3);
  fs.mkdirSync(path.join(dir, 'gen'), { recursive: true });
  for (const s of shots) {
    const ids = s.tokoh || [];
    const seed = String(s.seed ?? 1000 + s.n * 10);
    const out = numbered(path.join(dir, 'gen', `s${s.n}`), count);
    const lok = lokasiPrompt(S, s.lokasi);
    if (s.tempel) {
      // Composite: empty background, paste character cut-outs, then img2img at low denoise to blend light and shadow.
      // SDXL mixes up colours when two characters are prompted together, so they are pasted instead.
      const bg = numbered(path.join(dir, 'gen', `s${s.n}-latar`), count);
      run(GEN, ['--model', 'sdxl', '--size', '9:16', '--count', String(count), '--seed', seed, '--out', bg,
        '--neg', 'cat, dog, animal, person, people, text, watermark, logo', '--prompt', `${lok}, empty scene, no animals, no people. ${g.img}`]);
      for (let k = 1; k <= count; k++) {
        const raw = path.join(dir, 'gen', `s${s.n}-tempel-${k}.png`);
        compose(path.join(dir, 'gen', `s${s.n}-latar-${k}.png`), s.tempel.map((L) => ({ ...L, cut: cutout(S, sdir, L.tokoh) })), raw);
        run(GEN, ['--model', 'sdxl', '--size', '9:16', '--seed', String(+seed + k), '--init', raw, '--denoise', String(s.halus ?? 0.35), '--neg', neg,
          '--out', path.join(dir, 'gen', `s${s.n}-${k}.png`), '--prompt', `${s.adegan}, ${tokohPrompt(S, s.tempel.map((L) => L.tokoh))}, ${lok}. ${g.img}`]);
      }
    } else {
      // One character (or none): text-to-image. The action goes first, weighted, because SDXL tends to drop it.
      const who = ids.length ? tokohPrompt(S, ids) + ', ' : '';
      run(GEN, ['--model', 'sdxl', '--size', '9:16', '--count', String(count), '--seed', seed, '--neg', neg + (s.neg ? ', ' + s.neg : ''), '--out', out,
        '--prompt', `(${s.adegan}:1.2), ${who}${lok}. ${g.img}`]);
    }
    sheet(Array.from({ length: count }, (_, i) => path.join(dir, 'gen', `s${s.n}-${i + 1}.png`)), path.join(dir, 'gen', `s${s.n}-kontak.jpg`));
  }
}

const keyframe = (dir, s) => path.join(dir, 'gen', s.gambar || `s${s.n}-${s.pilih ?? 1}.png`);
const motion = (g, s) => [g.gerak, s.gerak, s.kamera, s.suasana].filter(Boolean).join(' ').replace(/\s+/g, ' ');

function writeVeo(dir, name, E, g, all) {
  const lines = [`# ${E.judul || name}: prompt Veo / Kling`, '',
    'Buka Gemini (Video) atau Flow, rasio **9:16**, upload gambar sebagai frame awal, tempel prompt, audio boleh mati.',
    `Simpan hasilnya ke folder \`klip/\` dengan nama di bawah (mis. \`klip/s1.mp4\`), lalu jalankan rakit.`, ''];
  for (const s of all) {
    lines.push(`## Shot ${s.n} → \`klip/s${s.n}.mp4\``, `Gambar: \`gen/${path.basename(keyframe(dir, s))}\``, '', '```',
      `${g.veo} ${s.veo || [s.gerak, s.kamera, s.suasana].filter(Boolean).join(' ')} No text, no style change.`, '```', '');
  }
  fs.writeFileSync(path.join(dir, 'PROMPT-VEO.md'), lines.join('\n'));
}

// ---------- klip: Wan image-to-video per shot ----------
function cmdKlip() {
  const { E, dir, g, name, shots } = loadEp(file);
  const all = E.shots.map((s, i) => ({ ...s, n: i + 1 }));
  writeVeo(dir, name, E, g, all);
  fs.mkdirSync(path.join(dir, 'klip'), { recursive: true });
  const draft = opt('draft');
  for (const s of shots) {
    const out = path.join(dir, 'klip', `s${s.n}.mp4`);
    if (exists(out) && !opt('ulang')) { console.log(`lewati s${s.n} (sudah ada; --ulang untuk render lagi)`); continue; }
    const img = keyframe(dir, s);
    if (!exists(img)) throw new Error(`Gambar awal shot ${s.n} belum ada: ${img}. Jalankan: node seri.mjs gambar ${file} --shot ${s.n}`);
    run(VID, ['--image', img, '--out', out, '--seed', String(s.seedKlip ?? 7), '--prompt', motion(g, s), '--neg-style', g.negWan,
      ...(draft ? ['--frames', '49', '--steps', '12'] : ['--frames', String(s.frames ?? 81)])]);
  }
}

// ---------- rakit: episode file -> cerita.json for klip/rakit.mjs ----------
function cmdRakit() {
  const { E, dir, S, name } = loadEp(file);
  const X = E.transition ?? 0.25;
  const probe = (f) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString().trim());
  const shots = [], caps = [], sfx = [...(E.sfx || [])];
  let t = 0;
  E.shots.forEach((s, i) => {
    const clip = s.klip || `klip/s${i + 1}.mp4`;
    const f = path.resolve(dir, clip);
    if (!exists(f)) throw new Error(`Klip shot ${i + 1} belum ada: ${f}`);
    const dur = s.dur ?? probe(f) - (s.from || 0);
    shots.push({ clip, from: s.from, dur, push: s.push, to: s.to || (i < E.shots.length - 1 ? 'fade' : undefined) });
    // captions: the shot's text chunks share its visible time, weighted by length
    const teks = s.teks || [];
    const a0 = t + (i ? X : 0) + 0.1, a1 = t + dur - 0.05;
    const total = teks.reduce((n, c) => n + c.length + 6, 0);
    let c0 = a0;
    for (const c of teks) { const c1 = c0 + (a1 - a0) * (c.length + 6) / total; caps.push([+c0.toFixed(2), +c1.toFixed(2), c]); c0 = c1; }
    for (const x of s.sfx || []) sfx.push({ ...x, at: +(t + (x.at || 0)).toFixed(2) });
    t += dur - X;
  });
  const story = {
    out: E.out || `${name}.mp4`, style: E.style || S.style || 'lembut', watermark: E.watermark !== undefined ? E.watermark : S.watermark,
    transition: X, shots, caps, sfx,
    ...(E.bed && { bed: E.bed }), ...(E.voice && { voice: E.voice }), ...(E.srt && { srt: E.srt, caps: undefined }),
    ...(E.styleOverride && { styleOverride: E.styleOverride }),
  };
  if (story.watermark === undefined) delete story.watermark;
  const out = path.join(dir, `${name}-cerita.json`);
  fs.writeFileSync(out, JSON.stringify(story, null, 2));
  console.log('file cerita: ' + out);
  run(RAKIT, [out, ...(opt('hp') ? ['--hp'] : [])]);
}

const CMDS = { tokoh: cmdTokoh, gambar: cmdGambar, klip: cmdKlip, rakit: cmdRakit };
if (!CMDS[cmd]) { console.error(USAGE); process.exit(1); }
CMDS[cmd]();
