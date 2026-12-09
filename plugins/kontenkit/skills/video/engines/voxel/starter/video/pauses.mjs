// Put pauses back into an aligned VO: node pauses.mjs <in.wav> <out.wav> <at:dur,at:dur,...>
// (times on the INPUT timeline). Build files use the same list in T() to shift their times.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const [inp, out, list] = process.argv.slice(2);
const cuts = list.split(',').map((x) => x.split(':').map(Number));
let f = '', labs = '', p = 0;
cuts.forEach(([t, d], i) => {
  f += `[0:a]atrim=${p}:${t},asetpts=PTS-STARTPTS[a${i}];anullsrc=r=24000:cl=mono,atrim=0:${d}[s${i}];`;
  labs += `[a${i}][s${i}]`; p = t;
});
f += `[0:a]atrim=${p},asetpts=PTS-STARTPTS[z];${labs}[z]concat=n=${cuts.length * 2 + 1}:v=0:a=1[o]`;
const tmp = path.join(os.tmpdir(), `pauses-${process.pid}.txt`);
fs.writeFileSync(tmp, f);
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', inp, '-/filter_complex', tmp, '-map', '[o]', out]);
fs.unlinkSync(tmp);
console.log(`${out}: +${cuts.reduce((a, c) => a + c[1], 0).toFixed(1)} dtk jeda`);
