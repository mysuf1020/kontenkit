// Key green-screen layer images to transparent PNGs, for foreground/parallax layers
// (bushes, railings, power lines, leaves in front of the cast) and other full-frame overlays.
//
//   node layer-cut.mjs <input.png | folder> --out <folder> [--similarity 0.32] [--blend 0.08]
//
// Every PNG/JPG in the input is keyed on pure green (#00FF00), green spill on edges is removed,
// and the result is written as <out>/<name>.png. Needs ffmpeg on PATH.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const args = process.argv.slice(2);
const src = args.find((a) => !a.startsWith('--') && !/^[\d.]+$/.test(a));
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const out = opt('--out');
if (!src || !out || !fs.existsSync(src)) {
  console.error('Usage: node layer-cut.mjs <input.png | folder> --out <folder> [--similarity 0.32] [--blend 0.08]');
  process.exit(1);
}
fs.mkdirSync(out, { recursive: true });
const files = fs.statSync(src).isDirectory()
  ? fs.readdirSync(src).filter((f) => /\.(png|jpe?g)$/i.test(f)).map((f) => path.join(src, f))
  : [src];
const vf = `colorkey=0x00FF00:${opt('--similarity', '0.32')}:${opt('--blend', '0.08')},despill=type=green:mix=0.6:expand=0.1,format=rgba`;
for (const f of files) {
  const to = path.join(out, path.basename(f).replace(/\.[^.]+$/, '.png'));
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', f, '-vf', vf, '-frames:v', '1', to]);
  console.log('layer', to);
}
