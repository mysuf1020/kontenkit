// Cut green-screen prop sheets into transparent object images for the anim engine.
//
//   node prop-cut.mjs <sheets-dir> --out <props-dir>
//
// Every PNG in <sheets-dir> is split into objects wherever a band of >= 40 pure-green columns
// separates them (a sheet with two objects side by side gives <name>-1.png and <name>-2.png).
// Each object is cropped, keyed to transparency and written to <props-dir>, and
// <props-dir>/props.json gets { "<name>": { "w", "h", "screen"?: [x, y, w, h] } }. `screen` is the
// bounding box of the magenta (#FF00FF) area, if any: the engine draws chats, photos or text there.
// Needs ffmpeg/ffprobe on PATH.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const args = process.argv.slice(2);
const src = args.find((a) => !a.startsWith('--'));
const outIdx = args.indexOf('--out');
if (!src || outIdx < 0 || !args[outIdx + 1]) {
  console.error('Usage: node prop-cut.mjs <sheets-dir> --out <props-dir>');
  process.exit(1);
}
const OUT = path.resolve(args[outIdx + 1]);
fs.mkdirSync(OUT, { recursive: true });
const metaFile = path.join(OUT, 'props.json');
const meta = fs.existsSync(metaFile) ? JSON.parse(fs.readFileSync(metaFile, 'utf8')) : {};
const isGreen = (r, g, b) => g > 120 && g > r * 1.35 && g > b * 1.35;
const isMagenta = (r, g, b) => r > 180 && b > 180 && g < 110;
const MIN_GAP = 40, MIN_WIDTH = 60, PAD = 6;

for (const f of fs.readdirSync(src).filter((x) => /\.png$/i.test(x))) {
  const file = path.join(src, f), name = path.parse(f).name;
  const [w, h] = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', file]).toString().trim().split(',').map(Number);
  const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', file, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { maxBuffer: w * h * 3 + 1024 });
  const px = (x, y) => { const i = (y * w + x) * 3; return [raw[i], raw[i + 1], raw[i + 2]]; };
  const used = new Uint8Array(w);
  for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x++) if (!isGreen(...px(x, y))) used[x] = 1;
  const runs = [];
  let start = -1, gap = 0;
  for (let x = 0; x < w; x++) {
    if (used[x]) { if (start < 0) start = x; gap = 0; } else if (start >= 0 && ++gap >= MIN_GAP) { runs.push([start, x - gap]); start = -1; gap = 0; }
  }
  if (start >= 0) runs.push([start, w - 1]);
  const pieces = runs.filter(([a, b]) => b - a > MIN_WIDTH);
  pieces.forEach(([a, b], k) => {
    let y0 = h, y1 = 0, mx0 = w, my0 = h, mx1 = -1, my1 = -1;
    for (let y = 0; y < h; y++) for (let x = a; x <= b; x++) {
      const c = px(x, y);
      if (!isGreen(...c)) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      if (isMagenta(...c)) { mx0 = Math.min(mx0, x); mx1 = Math.max(mx1, x); my0 = Math.min(my0, y); my1 = Math.max(my1, y); }
    }
    const cx = Math.max(0, a - PAD), cy = Math.max(0, y0 - PAD);
    const cw = Math.min(w, b + PAD + 1) - cx, ch = Math.min(h, y1 + PAD + 1) - cy;
    const id = pieces.length > 1 ? `${name}-${k + 1}` : name;
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', file, '-vf', `crop=${cw}:${ch}:${cx}:${cy},colorkey=0x00FF00:0.32:0.08,despill=type=green`, '-pix_fmt', 'rgba', path.join(OUT, id + '.png')]);
    meta[id] = { w: cw, h: ch, ...(mx1 >= 0 ? { screen: [mx0 - cx, my0 - cy, mx1 - mx0 + 1, my1 - my0 + 1] } : {}) };
    console.log(id, `${cw}x${ch}`, meta[id].screen ? 'screen ' + meta[id].screen.join(',') : '');
  });
}
fs.writeFileSync(metaFile, JSON.stringify(meta, null, 1));
console.log('wrote', metaFile);
