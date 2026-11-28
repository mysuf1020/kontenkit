// node pose-sheet.mjs <puppets-dir> [name ...] [--out <dir>]
// Writes <out>/<name>.png (every pose of a puppet on a green tile, 8 per row, in order) and
// <out>/<name>.txt (row/column -> pose name), so story writers pick poses by what they show.
// A pose's name often doesn't say enough: "crouch" may be a frightened huddle, not kneeling to
// plug something in. Default out: <puppets-dir>/_sheets. Needs ffmpeg on PATH.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
const args = process.argv.slice(2);
const oi = args.indexOf('--out');
const out = oi >= 0 ? path.resolve(args[oi + 1]) : null;
const rest = args.filter((a, i) => i !== oi && i !== oi + 1);
const dir = rest[0];
if (!dir) { console.error('Usage: node pose-sheet.mjs <puppets-dir> [name ...] [--out dir]'); process.exit(1); }
const OUT = out || path.join(dir, '_sheets');
fs.mkdirSync(OUT, { recursive: true });
const names = rest.length > 1 ? rest.slice(1) : fs.readdirSync(dir).filter((n) => fs.existsSync(path.join(dir, n, 'rig.json')));
for (const n of names) {
  const rig = JSON.parse(fs.readFileSync(path.join(dir, n, 'rig.json'), 'utf8'));
  const items = [];
  for (const [g, a] of Object.entries(rig.anims || {})) {
    if (a.names) a.names.forEach((p, i) => { if (!p.startsWith('_')) items.push([p, a.frames[i].src]); });
    else items.push([g + ' (moving)', a.frames[0].src]);
  }
  const cols = 8, rows = Math.ceil(items.length / cols), W = 240, H = 380;
  const inputs = [], fc = [];
  items.forEach(([, src], i) => {
    inputs.push('-i', path.join(dir, n, src));
    fc.push(`[${i}]format=rgba,scale=${W - 10}:${H - 10}:force_original_aspect_ratio=decrease[s${i}]`, `color=c=0x2b5d3a:s=${W}x${H}:d=1[b${i}]`, `[b${i}][s${i}]overlay=(W-w)/2:(H-h)/2:format=auto[v${i}]`);
  });
  for (let i = items.length; i < rows * cols; i++) fc.push(`color=c=0x111111:s=${W}x${H}:d=1[v${i}]`);
  fc.push(Array.from({ length: rows * cols }, (_, i) => `[v${i}]`).join('') + `xstack=inputs=${rows * cols}:layout=` + Array.from({ length: rows * cols }, (_, i) => `${(i % cols) * W}_${Math.floor(i / cols) * H}`).join('|'));
  execFileSync('ffmpeg', ['-y', '-v', 'error', ...inputs, '-filter_complex', fc.join(';'), '-frames:v', '1', path.join(OUT, n + '.png')]);
  fs.writeFileSync(path.join(OUT, n + '.txt'), items.map(([l], i) => `row ${Math.floor(i / cols) + 1}, col ${(i % cols) + 1}: ${l}`).join('\n') + '\n');
  console.log(n, items.length, 'poses ->', path.join(OUT, n + '.png'));
}
