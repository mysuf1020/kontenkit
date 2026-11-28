// node pose-strip.mjs <puppet-dir> <pose> <newPose> x,y [x,y ...]
// Makes a copy of a still pose with the furniture drawn in the sprite (e.g. the stone bench in
// "sit") removed, so the character can sit on furniture that is in the background picture.
// Stone-grey pixels (low saturation, mid brightness) connected to the seed points are
// cleared, then the dark outline left around the cleared area is cleared too. The new frame is
// registered in rig.json as pose <newPose> (anim group "free-<newPose>"), same anchor and size.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
const [dir, pose, newPose, ...seedArgs] = process.argv.slice(2);
if (!dir || !pose || !newPose || !seedArgs.length) { console.error('Usage: node pose-strip.mjs <puppet-dir> <pose> <newPose> x,y ...'); process.exit(1); }
const rigFile = path.join(dir, 'rig.json');
const rig = JSON.parse(fs.readFileSync(rigFile, 'utf8'));
const [group, A] = Object.entries(rig.anims).find(([, a]) => a.names && a.names.includes(pose)) || [];
if (!A) throw new Error(`pose ${pose} not found`);
const fr = A.frames[A.names.indexOf(pose)];
const src = path.join(dir, fr.src);
const [w, h] = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', src]).toString().trim().split(',').map(Number);
const px = Buffer.from(execFileSync('ffmpeg', ['-v', 'error', '-i', src, '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'], { maxBuffer: w * h * 4 + 1024 }));
const at = (x, y) => (y * w + x) * 4;
const sat = (i) => Math.max(px[i], px[i + 1], px[i + 2]) - Math.min(px[i], px[i + 1], px[i + 2]);
const lum = (i) => (px[i] + px[i + 1] + px[i + 2]) / 3;
const kill = new Uint8Array(w * h);
for (const s of seedArgs) {
  const [sx, sy] = s.split(',').map(Number);
  const si = at(sx, sy);
  const ref = [px[si], px[si + 1], px[si + 2]];
  // any stone shade (low saturation, mid brightness) connected to the seed: the bench's faces differ in light
  const like = (i) => px[i + 3] > 0 && sat(i) < 28 && lum(i) > 70 && lum(i) < 232 && Math.hypot(px[i] - ref[0], px[i + 1] - ref[1], px[i + 2] - ref[2]) < 95;
  if (!like(si)) { console.warn(`seed ${s} is not bench-coloured, skipped`); continue; }
  const stack = [[sx, sy]];
  while (stack.length) {
    const [x, y] = stack.pop();
    if (x < 0 || y < 0 || x >= w || y >= h || kill[y * w + x]) continue;
    if (!like(at(x, y))) continue;
    kill[y * w + x] = 1;
    stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
  }
}
// the bench's dark outline: dark, grey pixels touching the cleared area, a few passes
for (let pass = 0; pass < 4; pass++) {
  const add = [];
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const k = y * w + x;
    if (kill[k]) continue;
    const i = k * 4;
    if (px[i + 3] === 0 || lum(i) > 120 || sat(i) > 45) continue;
    if (kill[k - 1] || kill[k + 1] || kill[k - w] || kill[k + w]) add.push(k);
  }
  add.forEach((k) => { kill[k] = 1; });
}
let n = 0;
for (let k = 0; k < w * h; k++) if (kill[k]) { px[k * 4 + 3] = 0; n++; }
// keep only the biggest connected piece (the character); bench crumbs that came loose go too
const comp = new Int32Array(w * h).fill(-1);
const sizes = [];
for (let k0 = 0; k0 < w * h; k0++) {
  if (comp[k0] >= 0 || px[k0 * 4 + 3] < 24) continue;
  const id = sizes.length; let size = 0; const st = [k0]; comp[k0] = id;
  while (st.length) {
    const k = st.pop(); size++;
    const x = k % w, y = (k - x) / w;
    for (const q of [x > 0 ? k - 1 : -1, x < w - 1 ? k + 1 : -1, y > 0 ? k - w : -1, y < h - 1 ? k + w : -1]) {
      if (q >= 0 && comp[q] < 0 && px[q * 4 + 3] >= 24) { comp[q] = id; st.push(q); }
    }
  }
  sizes.push(size);
}
const big = sizes.indexOf(Math.max(...sizes));
for (let k = 0; k < w * h; k++) if (px[k * 4 + 3] > 0 && comp[k] !== big) { px[k * 4 + 3] = 0; n++; }
const out = `anim-free-${newPose}.png`;
execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${w}x${h}`, '-i', '-', path.join(dir, out)], { input: px });
// The engine sizes a pose group by its median frame height, so a one-frame group gets a scale
// that reproduces the source group's size exactly.
const hs = A.frames.map((f) => f.h).sort((a, b) => a - b);
const med = hs[Math.floor(hs.length / 2)];
delete rig.anims.free;   // older layout of this tool
rig.anims[`free-${newPose}`] = { fps: A.fps, scale: (A.scale || 1) * fr.h / med, names: [newPose], frames: [{ ...fr, src: out }], loop: true };
fs.writeFileSync(rigFile, JSON.stringify(rig));
console.log(`${dir}: ${pose} -> ${newPose} (${out}), cleared ${n} px; from group ${group}`);
