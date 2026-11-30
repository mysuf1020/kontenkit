#!/usr/bin/env node
// Render a horror-anim story file to a 9:16 MP4 (or preview stills).
//
//   node render.mjs <story.js> [--out video.mp4] [--draft] [--stills 1.5,8,20]
//                   [--voice narasi.mp3] [--music musik.mp3] [--no-audio]
//                   [--subs narasi.srt] [--no-subs] [--keep-captions]
//
// With --voice, a .srt of the same name next to the audio (written by the voice skill)
// is burned in as subtitles automatically; scene captions are then hidden unless
// --keep-captions is given.
//
// Needs: Node 18+, ffmpeg on PATH, and Chrome/Chromium/Edge (or CHROME_PATH).
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ENGINE = path.join(HERE, '..', 'engine', 'engine.js');

function parseArgs(argv) {
  const a = { story: null, out: null, draft: false, stills: null, voice: null, music: null, audio: true, subs: null, noSubs: false, keepCaptions: false };
  for (let i = 0; i < argv.length; i++) {
    const v = argv[i];
    if (v === '--out') a.out = argv[++i];
    else if (v === '--subs') a.subs = argv[++i];
    else if (v === '--no-subs') a.noSubs = true;
    else if (v === '--keep-captions') a.keepCaptions = true;
    else if (v === '--draft') a.draft = true;
    else if (v === '--stills') a.stills = argv[++i].split(',').map(Number).filter((n) => !Number.isNaN(n));
    else if (v === '--voice') a.voice = argv[++i];
    else if (v === '--music') a.music = argv[++i];
    else if (v === '--no-audio') a.audio = false;
    else if (!v.startsWith('--') && !a.story) a.story = v;
    else throw new Error('Unknown argument: ' + v);
  }
  if (!a.story) throw new Error('Usage: node render.mjs <story.js> [--out file.mp4] [--draft] [--stills 1,5] [--voice f] [--music f] [--no-audio] [--subs f.srt] [--no-subs] [--keep-captions]');
  return a;
}

export function parseSrt(text) {
  const t = (s) => { const [h, m, rest] = s.trim().replace('.', ',').split(':'); const [sec, ms] = rest.split(','); return +h * 3600 + +m * 60 + +sec + +(ms || 0) / 1000; };
  return text.replace(/\r/g, '').split(/\n\s*\n/).map((block) => {
    const lines = block.trim().split('\n');
    const i = lines.findIndex((l) => l.includes('-->'));
    if (i < 0) return null;
    const [a, b] = lines[i].split('-->');
    const txt = lines.slice(i + 1).join(' ').replace(/<[^>]*>/g, '').trim();
    return txt ? { start: t(a), end: t(b), text: txt } : null;
  }).filter(Boolean);
}

function resolveSubs(opts) {
  if (opts.noSubs) return null;
  if (opts.subs) {
    if (!fs.existsSync(opts.subs)) throw new Error('Subtitle file not found: ' + opts.subs);
    return opts.subs;
  }
  if (opts.voice) {
    const guess = opts.voice.replace(/\.[^./\\]+$/, '') + '.srt';
    if (fs.existsSync(guess)) return guess;
  }
  return null;
}

function findChrome() {
  const env = process.env.CHROME_PATH;
  const candidates = [
    env,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Google/Chrome/Application/chrome.exe'),
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  ].filter(Boolean);
  const hit = candidates.find((p) => fs.existsSync(p));
  if (!hit) throw new Error('Chrome/Edge not found. Set CHROME_PATH to a Chromium-based browser executable.');
  return hit;
}

function loadStory(file, draft) {
  const code = fs.readFileSync(file, 'utf8');
  const win = {};
  new Function('window', code)(win);
  if (!win.STORY) throw new Error(file + ' must assign window.STORY = {...}');
  const S = win.STORY;
  if (draft) { S.width = 540; S.height = 960; S.fps = 24; }
  return S;
}

// Image-part characters ("puppets"): the story's `puppets` field names folders (relative to the
// story file) whose subfolders each hold a rig.json plus PNG parts. Image files are not inlined
// (a big cast runs to hundreds of MB and crashes the page): each gets a URL on a fake origin that
// the page itself is served from, and request interception answers it from disk (same origin, so
// the canvas is not tainted).
const MIME = { '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg' };
const ORIGIN = 'https://kontenkit.local/';
const ASSETS = [];
function assetUrl(p) {
  if (!MIME[path.extname(p).toLowerCase()]) throw new Error('Unsupported image type: ' + p);
  if (!fs.existsSync(p)) throw new Error('Image not found: ' + p);
  ASSETS.push(p);
  return ORIGIN + 'a/' + (ASSETS.length - 1) + path.extname(p).toLowerCase();
}
// Scenes plus the shots shown on prop screens (`screen: {type:'scene', bg, chars}`), so their
// puppets and backgrounds get loaded too.
function subScenes(S) {
  return S.scenes.flatMap((sc) => [sc, ...(sc.props || []).map((p) => p.screen).filter((s) => s && s.type === 'scene')]);
}

// Props: the story's `props` field names folders of transparent object images (PNG). A
// `props.json` there gives each image's size and screen rect ({ w, h, screen:[x,y,w,h] }).
// Only the props the scenes use are loaded.
function loadProps(S, storyPath) {
  const out = {};
  const want = new Set(S.scenes.flatMap((sc) => (sc.props || []).map((p) => p.name)));
  if (!want.size) return out;
  for (const dir of [].concat(S.props || []).map((d) => path.resolve(path.dirname(storyPath), d))) {
    if (!fs.existsSync(dir)) throw new Error('Prop folder not found: ' + dir);
    const metaFile = path.join(dir, 'props.json');
    const meta = fs.existsSync(metaFile) ? JSON.parse(fs.readFileSync(metaFile, 'utf8')) : {};
    for (const name of want) {
      const file = path.join(dir, name + '.png');
      if (out[name] || !fs.existsSync(file)) continue;
      if (!meta[name]) throw new Error(`Prop "${name}" has no entry in ${metaFile}`);
      out[name] = { ...meta[name], src: assetUrl(file) };
    }
  }
  const missing = [...want].filter((n) => !out[n]);
  if (missing.length) throw new Error('Prop not found: ' + missing.join(', '));
  return out;
}

function loadPuppets(S, storyPath) {
  const dirs = [].concat(S.puppets || []).map((d) => path.resolve(path.dirname(storyPath), d));
  const out = {};
  const inline = (dir, file) => assetUrl(path.join(dir, file));
  // only the puppets the scenes use, so a big cast doesn't bloat every page
  const used = new Set(subScenes(S).flatMap((sc) => (sc.chars || []).filter((c) => c.type === 'puppet').map((c) => c.name)));
  for (const dir of dirs) {
    if (!fs.existsSync(dir)) throw new Error('Puppet folder not found: ' + dir);
    for (const name of fs.readdirSync(dir)) {
      if (!used.has(name)) continue;
      const rigFile = path.join(dir, name, 'rig.json');
      if (!fs.existsSync(rigFile)) continue;
      const rig = JSON.parse(fs.readFileSync(rigFile, 'utf8'));
      const base = path.join(dir, name);
      for (const p of rig.parts) p.src = inline(base, p.src);
      for (const f of Object.values(rig.faces || {})) f.src = inline(base, f.src);
      for (const a of Object.values(rig.anims || {})) for (const fr of a.frames) fr.src = inline(base, fr.src);
      out[name] = rig;
    }
  }
  return out;
}

// Image backgrounds: the story's `backgrounds` field names folders (relative to the story file).
// A scene `bg` that matches an image file name (without extension) anywhere under them is drawn
// from that image instead of a built-in background. Only the images the scenes use are loaded.
// A `bg.json` anywhere under those folders maps image names to their perspective scale
// ({ horizon, person }), used by the engine to size puppets (see references/puppets.md).
function loadBackgrounds(S, storyPath) {
  const dirs = [].concat(S.backgrounds || []).map((d) => path.resolve(path.dirname(storyPath), d));
  const files = {}, meta = {};
  const walk = (d) => {
    if (!fs.existsSync(d)) throw new Error('Background folder not found: ' + d);
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name === 'bg.json') Object.assign(meta, JSON.parse(fs.readFileSync(p, 'utf8')));
      else if (MIME[path.extname(e.name).toLowerCase()]) files[path.parse(e.name).name] = p;
    }
  };
  dirs.forEach(walk);
  const images = {}, scale = {};
  for (const sc of subScenes(S)) {
    if (!sc.bg || images[sc.bg] || !files[sc.bg]) continue;
    images[sc.bg] = assetUrl(files[sc.bg]);
    if (meta[sc.bg]) scale[sc.bg] = meta[sc.bg];
  }
  return { images, scale };
}

function run(cmd, args, opts = {}) {
  return new Promise((resolve, reject) => {
    const p = spawn(cmd, args, { stdio: ['pipe', 'ignore', 'pipe'], ...opts });
    let err = '';
    p.stderr.on('data', (d) => { err += d; if (err.length > 20000) err = err.slice(-20000); });
    p.on('error', reject);
    p.on('close', (code) => (code === 0 ? resolve() : reject(new Error(cmd + ' exited ' + code + '\n' + err.slice(-3000)))));
    if (opts.onSpawn) opts.onSpawn(p);
  });
}

// ---- audio: synthesized ambience + cues timed from the story ----
const SFX = {
  hit: { d: 1.6, src: ["aevalsrc='0.9*sin(2*PI*(70*t-12*t*t))*exp(-2.5*t)':s=44100:d=1.6", 'anoisesrc=color=white:amplitude=0.45:d=0.6,highpass=f=900,afade=t=out:st=0:d=0.6'] },
  sting: { d: 2.5, src: ["aevalsrc='0.22*(sin(2*PI*1180*t)+sin(2*PI*1243*t)+sin(2*PI*1667*t))*(1-exp(-12*t))*exp(-1.2*t)':s=44100:d=2.5"] },
  thunder: { d: 3, src: ['anoisesrc=color=brown:amplitude=0.95:d=3,lowpass=f=180,afade=t=in:d=0.05,afade=t=out:st=0.3:d=2.7'] },
  knock: { d: 1.2, src: ["aevalsrc='0.9*sin(2*PI*90*t)*(exp(-40*t)+exp(-40*(t-0.35))*gte(t,0.35)+exp(-40*(t-0.7))*gte(t,0.7))':s=44100:d=1.2"] },
  whisper: { d: 2.5, src: ['anoisesrc=color=pink:amplitude=0.3:d=2.5,bandpass=f=2500:width_type=h:w=1500,tremolo=f=7:d=0.8,afade=t=in:d=0.5,afade=t=out:st=1.5:d=1'] },
  creak: { d: 1.8, src: ["aevalsrc='0.35*sin(2*PI*(180*t+40*sin(2*PI*3*t)))*sin(2*PI*23*t)*(1-exp(-8*t))*exp(-1.5*t)':s=44100:d=1.8"] },
};
const heartbeat = (d) => `aevalsrc='0.9*sin(2*PI*48*t)*(exp(-25*mod(t,0.85))+0.7*exp(-25*mod(t+0.63,0.85)))':s=44100:d=${d.toFixed(3)}`;

// Sound files: the story's `sounds` field names folders (relative to the story file) of audio
// files; a sound is named by its file name without extension.
const SOUND_EXT = ['.mp3', '.wav', '.m4a', '.ogg', '.flac'];
function soundFinder(S, storyDir) {
  const dirs = [].concat(S.sounds || []).map((d) => path.resolve(storyDir, d));
  for (const d of dirs) if (!fs.existsSync(d)) throw new Error('Sound folder not found: ' + d);
  return (name) => {
    for (const d of dirs) for (const e of SOUND_EXT) { const f = path.join(d, name + e); if (fs.existsSync(f)) return f; }
    return null;
  };
}
const soundSpec = (v) => (v == null || v === false ? null : typeof v === 'string' ? { name: v } : v);

// One-shot cues (built-in synthesized sounds and sound files) in story time.
function audioCues(S, findSound) {
  const cues = [];
  let t0 = 0;
  for (const sc of S.scenes) {
    if (sc.scare) cues.push({ type: 'hit', at: t0 + sc.scare.at });
    for (const at of sc.lightning || []) cues.push({ type: 'thunder', at: t0 + at + 0.15 });
    if ((sc.fx || []).includes('heartbeat')) cues.push({ type: 'heartbeat', at: t0, dur: sc.dur });
    for (const s of sc.sfx || []) {
      const file = s.type !== 'heartbeat' && !SFX[s.type] ? findSound(s.type) : null;
      if (s.type !== 'heartbeat' && !SFX[s.type] && !file) throw new Error('Unknown sfx "' + s.type + '": not a built-in (' + Object.keys(SFX).join(', ') + ', heartbeat) and no such file in the story\'s `sounds` folders');
      cues.push({ type: s.type, file, at: t0 + (s.at || 0), dur: s.dur, vol: s.vol });
    }
    t0 += sc.dur;
  }
  return cues;
}

// Looped beds: consecutive scenes with the same sound (story default `field`, scene override,
// `false` = silence) become one looped stretch with fades at both ends.
function loopSpans(S, field, findSound) {
  const spans = [];
  let t0 = 0;
  for (const sc of S.scenes) {
    const spec = soundSpec(sc[field] !== undefined ? sc[field] : S[field]);
    const last = spans[spans.length - 1];
    if (spec && last && last.name === spec.name && (last.vol ?? 1) === (spec.vol ?? 1) && Math.abs(last.end - t0) < 1e-6) last.end = t0 + sc.dur;
    else if (spec) {
      const file = findSound(spec.name);
      if (!file) throw new Error(`Unknown ${field} sound "${spec.name}": no such file in the story's \`sounds\` folders`);
      spans.push({ ...spec, file, start: t0, end: t0 + sc.dur });
    }
    t0 += sc.dur;
  }
  return spans;
}

async function mux(video, out, S, total, opts) {
  const args = ['-y', '-i', video];
  const parts = [], fg = [], bg = [];
  let n = 1;
  const fmt = 'aformat=channel_layouts=stereo:sample_rates=44100';
  const add = (src, delayMs, vol) => {
    args.push('-f', 'lavfi', '-i', src);
    parts.push(`[${n}:a]${fmt},adelay=${Math.max(0, Math.round(delayMs))}:all=1,volume=${vol}[a${n}]`);
    fg.push(`[a${n}]`);
    n++;
  };
  const findSound = soundFinder(S, opts.storyDir);
  // The synthesized horror drone suits horror only; other genres set `drone: false` in the story.
  if (S.drone !== false) {
    const droneVol = opts.voice ? 0.55 : 1;
    add(`aevalsrc='0.16*sin(2*PI*55*t)*(0.65+0.35*sin(2*PI*0.11*t))+0.10*sin(2*PI*58.27*t)+0.05*sin(2*PI*110.9*t)*(0.5+0.5*sin(2*PI*0.05*t))':s=44100:d=${total.toFixed(3)}`, 0, droneVol);
    add(`anoisesrc=color=brown:amplitude=0.07:d=${total.toFixed(3)},lowpass=f=300`, 0, droneVol);
  }
  for (const c of audioCues(S, findSound)) {
    if (c.file) {
      args.push('-i', c.file);
      const cut = c.dur ? `,atrim=0:${c.dur},afade=t=out:st=${Math.max(0, c.dur - 0.3)}:d=0.3` : '';
      parts.push(`[${n}:a]${fmt}${cut},adelay=${Math.round(c.at * 1000)}:all=1,volume=${c.vol ?? 1}[a${n}]`);
      fg.push(`[a${n}]`);
      n++;
    } else if (c.type === 'heartbeat') add(heartbeat(c.dur || 3), c.at * 1000, 0.9);
    else for (const src of SFX[c.type].src) add(src, c.at * 1000, c.type === 'hit' ? 1 : 0.8);
  }
  // music beds and scene ambience: looped files, ducked under the voice
  for (const [field, fade, base] of [['bed', 1.5, 1], ['amb', 0.5, 1]]) {
    for (const sp of loopSpans(S, field, findSound)) {
      const d = Math.min(sp.end, total) - sp.start;
      if (d <= 0.05) continue;
      const f = Math.min(fade, d / 3);
      args.push('-stream_loop', '-1', '-i', sp.file);
      parts.push(`[${n}:a]${fmt},atrim=0:${d.toFixed(3)},afade=t=in:d=${f.toFixed(2)},afade=t=out:st=${(d - f).toFixed(3)}:d=${f.toFixed(2)},adelay=${Math.round(sp.start * 1000)}:all=1,volume=${(sp.vol ?? 1) * base}[a${n}]`);
      bg.push(`[a${n}]`);
      n++;
    }
  }
  let voiceLabel = null;
  for (const [file, vol, isVoice] of [[opts.music, 0.35, false], [opts.voice, 1.6, true]]) {
    if (!file) continue;
    if (!fs.existsSync(file)) throw new Error('Audio file not found: ' + file);
    args.push('-i', file);
    parts.push(`[${n}:a]${fmt},volume=${vol}[a${n}]`);
    if (isVoice) voiceLabel = `[a${n}]`; else fg.push(`[a${n}]`);
    n++;
  }
  if (bg.length) {
    parts.push(`${bg.join('')}amix=inputs=${bg.length}:normalize=0:duration=longest[bgmix]`);
    if (voiceLabel) {
      // the beds dip while someone speaks so the words stay clear
      parts.push(`${voiceLabel}asplit=2[vo][vkey]`, `[bgmix][vkey]sidechaincompress=threshold=0.02:ratio=5:attack=40:release=500:makeup=1[bgduck]`);
      fg.push('[vo]', '[bgduck]');
    } else fg.push('[bgmix]');
  } else if (voiceLabel) fg.push(voiceLabel);
  if (!fg.length) add(`anullsrc=r=44100:cl=stereo:d=${total.toFixed(3)}`, 0, 1); // drone off and nothing else to play
  const fadeSt = Math.max(0, total - 1.2).toFixed(3);
  parts.push(`${fg.join('')}amix=inputs=${fg.length}:normalize=0:duration=first,alimiter=limit=0.8,afade=t=out:st=${fadeSt}:d=1.2[aout]`);
  args.push('-filter_complex', parts.join(';'), '-map', '0:v', '-map', '[aout]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-t', total.toFixed(3), '-movflags', '+faststart', out);
  await run('ffmpeg', args);
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const storyPath = path.resolve(opts.story);
  const S = loadStory(storyPath, opts.draft);
  opts.storyDir = path.dirname(storyPath);
  if (opts.audio !== false) {
    // check every sound name now, not after minutes of frame rendering
    const findSound = soundFinder(S, opts.storyDir);
    audioCues(S, findSound); loopSpans(S, 'bed', findSound); loopSpans(S, 'amb', findSound);
  }
  const base = storyPath.replace(/\.js$/i, '');
  const out = path.resolve(opts.out || base + (opts.draft ? '_draft' : '') + '.mp4');
  const subsFile = resolveSubs(opts);
  if (subsFile) {
    S.subs = parseSrt(fs.readFileSync(subsFile, 'utf8'));
    if (!opts.keepCaptions) S.hideCaptions = true;
    console.log(`Subtitles: ${subsFile} (${S.subs.length} cues${S.hideCaptions ? ', scene captions hidden' : ''})`);
  }

  const engine = fs.readFileSync(ENGINE, 'utf8');
  const puppets = loadPuppets(S, storyPath);
  if (Object.keys(puppets).length) console.log('Puppets: ' + Object.keys(puppets).join(', '));
  const { images: bgImages, scale: bgScale } = loadBackgrounds(S, storyPath);
  if (Object.keys(bgImages).length) console.log('Background images: ' + Object.keys(bgImages).join(', '));
  const unscaled = Object.keys(bgImages).filter((n) => !bgScale[n]);
  if (unscaled.length) console.warn('WARNING: no bg.json scale for ' + unscaled.join(', ') + ' — puppets there keep their story size.');
  const props = loadProps(S, storyPath);
  if (Object.keys(props).length) console.log('Props: ' + Object.keys(props).join(', '));
  const html = `<!doctype html><html><head><meta charset="utf-8"></head><body style="margin:0;background:#000">
<canvas id="c"></canvas><script>window.STORY=${JSON.stringify(S)};window.PUPPETS=${JSON.stringify(puppets)};window.BGIMG=${JSON.stringify(bgImages)};window.BGSCALE=${JSON.stringify(bgScale)};window.PROPS=${JSON.stringify(props)};</script><script>${engine}</script></body></html>`;

  const browser = await puppeteer.launch({ executablePath: findChrome(), headless: true, args: ['--no-first-run', '--disable-extensions'] });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.setRequestInterception(true);
    page.on('request', (req) => {
      const u = req.url();
      if (!u.startsWith(ORIGIN)) return req.continue();
      if (u === ORIGIN) return req.respond({ status: 200, contentType: 'text/html; charset=utf-8', body: html });
      const m = u.slice(ORIGIN.length).match(/^a\/(\d+)\./);
      const file = m && ASSETS[+m[1]];
      if (!file) return req.respond({ status: 404, body: '' });
      req.respond({ status: 200, contentType: MIME[path.extname(file).toLowerCase()], body: fs.readFileSync(file) });
    });
    await page.goto(ORIGIN, { waitUntil: 'load', timeout: 0 });
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => window.__ready);
    if (errors.length) throw new Error('Engine error: ' + errors.join('\n'));
    const info = await page.evaluate(() => window.__info);
    console.log(`Story: ${S.scenes.length} scenes, ${info.TOTAL.toFixed(1)}s, ${info.W}x${info.H} @ ${info.FPS}fps (${info.frames} frames)`);
    const lastSub = S.subs && S.subs.length ? S.subs[S.subs.length - 1].end : 0;
    if (lastSub > info.TOTAL) console.warn(`WARNING: narration/subtitles run to ${lastSub.toFixed(1)}s but the story is ${info.TOTAL.toFixed(1)}s — lengthen scene durations or the ending gets cut.`);

    if (opts.stills) {
      for (const sec of opts.stills) {
        const f = Math.min(info.frames - 1, Math.max(0, Math.round(sec * info.FPS)));
        const url = await page.evaluate((fr) => window.__frame(fr, 'png'), f);
        const file = `${base}_still_${String(sec).replace('.', '_')}s.png`;
        fs.writeFileSync(file, Buffer.from(url.split(',')[1], 'base64'));
        console.log('still', file);
      }
      if (errors.length) throw new Error('Engine error: ' + errors.join('\n'));
      return;
    }

    const tmpVideo = out.replace(/\.mp4$/i, '') + '.video-only.mp4';
    let ff;
    const ffDone = run('ffmpeg', ['-y', '-f', 'image2pipe', '-framerate', String(info.FPS), '-c:v', 'mjpeg', '-i', '-',
      '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-preset', opts.draft ? 'veryfast' : 'medium', '-crf', opts.draft ? '30' : '20', tmpVideo],
    { onSpawn: (p) => { ff = p; } });
    const started = Date.now();
    let lastPct = -1;
    for (let f = 0; f < info.frames; f++) {
      const url = await page.evaluate((fr) => window.__frame(fr), f);
      if (errors.length) throw new Error('Engine error at frame ' + f + ': ' + errors.join('\n'));
      const buf = Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
      if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
      const pct = Math.floor((f / info.frames) * 20) * 5;
      if (pct !== lastPct) { lastPct = pct; console.log(`render ${pct}%  (${((Date.now() - started) / 1000).toFixed(0)}s)`); }
    }
    ff.stdin.end();
    await ffDone;

    if (opts.audio) {
      await mux(tmpVideo, out, S, info.TOTAL, opts);
      fs.unlinkSync(tmpVideo);
    } else {
      fs.renameSync(tmpVideo, out);
    }
    console.log(`done ${out}  (${((Date.now() - started) / 1000).toFixed(0)}s)`);
  } finally {
    await browser.close();
  }
}

// realpath both sides: the skill is often installed as a symlink, and argv[1] keeps the
// link path while import.meta.url points at the real file.
const isMain = process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url));
if (isMain) main().catch((e) => { console.error(e.message || e); process.exit(1); });
