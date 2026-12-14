// node render3d.mjs <video.mp4> --out <out.mp4> [--story story.js] [--title "Judul"]
//                   [--env auto|corridor|forest|graveyard|road] [--ghost auto|kunti|pocong|shadow]
//                   [--subtitle "Daerah"] [--intro 3.2] [--end 2.5] [--accent #c4161c] [--handle @akunmu] [--seed 1]
//                   [--stills 1,2.5,40] [--chrome path]
// Puts a three.js layer over a finished kontenkit MP4 (render.mjs output, subtitles burned in):
// a 3D cold open with the title over the first seconds, drifting depth dust during the story
// (kept out of the subtitle band), and a 3D end card with the handle after the video.
// With --story, the title, 3D set and ghost are picked from the story file.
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
const input = argv[0];
if (!input || input.startsWith('--') || !fs.existsSync(input)) {
  console.error('Usage: node render3d.mjs <video.mp4> --out <out.mp4> [--story story.js] [--title ...] [--env ...] [--ghost ...] [--stills 1,2.5]');
  process.exit(1);
}
const stills = opt('--stills');
const out = path.resolve(opt('--out', input.replace(/\.mp4$/i, '') + '-3d.mp4'));

// set and ghost from the story's backgrounds and characters
const BG_ENV = { road: 'road', truck: 'road', busfront: 'road', bus: 'road', angkot: 'road', forest: 'forest', bambu: 'forest', sawah: 'forest', river: 'forest', bedeng: 'forest', sumur: 'forest', graveyard: 'graveyard', corridor: 'corridor', room: 'corridor', house: 'corridor', gang: 'corridor', bedengroom: 'corridor' };
let title = opt('--title'), env = opt('--env', 'auto'), ghost = opt('--ghost', 'auto');
let subtitle = opt('--subtitle', ''), introDefault = 3.2;
let handle = opt('--handle');
const storyFile = opt('--story');
if (storyFile) {
  const src = fs.readFileSync(storyFile, 'utf8');
  // end card handle: --handle wins, else the story's watermark; no handle means a title-only end card
  if (handle === undefined) handle = (src.match(/watermark:\s*['"]([^'"]+)['"]/) || [])[1];
  if (!title) title = (src.match(/title:\s*'([^']+)'/) || src.match(/title:\s*"([^"]+)"/) || [])[1];
  if (env === 'auto') {
    const n = {};
    for (const [, bg] of src.matchAll(/bg:\s*'([a-z]+)'/g)) if (BG_ENV[bg]) n[BG_ENV[bg]] = (n[BG_ENV[bg]] || 0) + 1;
    env = Object.entries(n).sort((a, b) => b[1] - a[1])[0]?.[0] || 'corridor';
  }
  if (ghost === 'auto') {
    const types = [...src.matchAll(/type:\s*'([a-z]+)'/g)].map((m) => m[1]);
    ghost = types.includes('pocong') ? 'pocong' : types.some((t) => ['ghost', 'ngesot', 'hair'].includes(t)) ? 'kunti'
      : types.some((t) => ['shadow', 'begu', 'genderuwo', 'eyes', 'tuyul', 'leak', 'wewe'].includes(t)) ? 'shadow' : 'kunti';
  }
  // The 3D cold open replaces the story's title card scene, so it lasts as long as that scene.
  const first = src.match(/scenes:\s*\[[\s\S]*?\{([^{}]*)/);
  if (first && /title:/.test(first[1])) {
    // +0.5 s so the fade-out happens over the next scene, not over the 2D title card
    if (argv.indexOf('--intro') < 0) introDefault = (+(first[1].match(/dur:\s*([\d.]+)/) || [])[1] || introDefault - 0.5) + 0.5;
    subtitle = (first[1].match(/subtitle:\s*'([^']+)'/) || [])[1] || '';
  }
}
if (env === 'auto') env = 'corridor';
if (ghost === 'auto') ghost = 'kunti';
if (!title) title = path.basename(input, '.mp4').replace(/[-_]/g, ' ');

const videoSec = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', input]).toString().trim();
const pub = fs.mkdtempSync(path.join(os.tmpdir(), 'k3d-'));
fs.copyFileSync(input, path.join(pub, 'in.mp4'));
const props = {
  video: 'in.mp4', videoSec, title, subtitle, env, ghost,
  accent: opt('--accent', '#c4161c'), handle: handle || '',
  introSec: Math.min(8, Math.max(2.5, +opt('--intro', introDefault))), endSec: +opt('--end', 2.5), seed: +opt('--seed', 1),
};
console.log(`3D: "${title}" set=${env} ghost=${ghost} video=${videoSec.toFixed(1)}s`);

const findChrome = () => {
  const c = opt('--chrome') || process.env.CHROME_PATH;
  if (c) return c;
  const list = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome'];
  return list.find((p) => fs.existsSync(p)) || null; // null: Remotion fetches its own headless shell
};
const browserExecutable = findChrome();
const chromiumOptions = { gl: 'angle' }; // WebGL through ANGLE; the default software GL is very slow for three.js

// bundle() copies publicDir into a new temp folder on every run; it is removed in finally
let serveUrl;
try {
  serveUrl = await bundle({ entryPoint: path.join(HERE, 'src/index.jsx'), publicDir: pub });
  const composition = await selectComposition({ serveUrl, id: 'Horror3D', inputProps: props, browserExecutable, chromiumOptions });
  if (stills) {
    const dir = path.join(path.dirname(out), path.basename(out, '.mp4') + '_stills');
    fs.mkdirSync(dir, { recursive: true });
    for (const s of stills.split(',').map(Number)) {
      const f = path.join(dir, `t${s}.png`);
      await renderStill({ serveUrl, composition, inputProps: props, frame: Math.min(composition.durationInFrames - 1, Math.round(s * composition.fps)), output: f, browserExecutable, chromiumOptions });
      console.log('still', f);
    }
  } else {
    let last = -1;
    await renderMedia({
      serveUrl, composition, inputProps: props, codec: 'h264', crf: 18, audioCodec: 'aac', outputLocation: out,
      browserExecutable, chromiumOptions,
      onProgress: ({ progress }) => { const p = Math.floor(progress * 10); if (p !== last) { last = p; process.stdout.write(`${p * 10}% `); } },
    });
    console.log('\ndone', out);
  }
} finally {
  fs.rmSync(pub, { recursive: true, force: true });
  if (serveUrl) fs.rmSync(serveUrl, { recursive: true, force: true });
}
