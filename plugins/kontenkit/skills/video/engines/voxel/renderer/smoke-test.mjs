// Quick smoke test across voxel-engine genres, camera shots, facial moods, and visual regression baseline.
// Usage: node smoke-test.mjs [--full] [--save-baseline | --check-baseline]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const full = process.argv.includes('--full');
const saveBaseline = process.argv.includes('--save-baseline');
const checkBaseline = process.argv.includes('--check-baseline');
const baselineDir = path.join(HERE, '.smoke-baseline');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'voxel-smoke-'));
const storyPath = path.join(dir, 'smoke-story.js');

const story = `window.STORY = {
  format: 'short',
  fps: 30,
  look: 'halus',
  tema: 'mysuf',
  musik: 'ceria',
  handle: '@mysuf.animation',
  cast: {
    yusuf: { skin: 'sawo', hair: 'ikal', hairColor: '#231c18', shirt: '#2f6df6', sleeve: 'panjang', pants: '#232630', extra: ['kacamata'] },
    apip:  { skin: 'sawo', hair: 'pendek', hairColor: '#1e1b18', shirt: '#1b3f9c', pattern: 'kemeja', pants: '#2c2f3a', extra: ['kacamata'] },
  },
  scenes: [
    // 1. ECU + datar & curiga
    {
      dur: 2.5, set: 'kamar', time: 'siang', shot: 'ecu', on: 'yusuf',
      caption: 'Tes *ecu* mood datar',
      chars: [
        { name: 'yusuf', at: 'tengah', mood: 'datar', do: [{ t: 1.3, mood: 'curiga' }] },
      ],
    },
    // 2. Rendah + nyengir & nangis + snap
    {
      dur: 2.5, set: 'teras', time: 'sore', shot: 'rendah', move: 'snap', snapAt: 1.0,
      caption: 'Tes *rendah* nyengir & nangis',
      chars: [
        { name: 'yusuf', at: 'kursi1', mood: 'nyengir', action: 'sit-talk' },
        { name: 'apip', at: 'kursi2', mood: 'nangis', action: 'sit' },
      ],
    },
    // 3. Atas + whip + sakuKanan
    {
      dur: 2.5, set: 'atapparkir', time: 'malam', shot: 'atas', move: 'whip',
      caption: 'Tes *atas* whip + sakuKanan',
      chars: [
        { name: 'yusuf', at: 'kiri', action: 'sakuKanan', face: 'kamera' },
        { name: 'apip', at: 'kanan', action: 'wave', face: 'kamera' },
      ],
    },
    // 4. Menetas: makhluk + zonaAbu
    {
      dur: 2.5, set: 'dermagapijar', time: 'malam', shot: 'wide',
      caption: 'Tes *Menetas* makhluk + HUD',
      zonaAbu: { pinjaman: ['kakiKanan'], hangus: ['lenganKiri'] },
      chars: [
        { name: 'yusuf', at: [-1.2, 0.4], abu: ['kakiKanan'], hangus: ['lenganKiri'] },
      ],
      makhluk: [{ jenis: 'pijar2', p: [1.1, 0, -1.5], r: -25 }],
    },
    // 5. Lirik + reaksi + musikJeda
    {
      dur: 2.5, set: 'kamar', time: 'siang', shot: 'close', musikJeda: [0.5, 1.5],
      caption: 'Tes *lirik* & reaksi',
      chars: [
        { name: 'yusuf', at: [-0.7, -1], lirik: 'kanan', reaksi: 'keringat', face: 'kamera' },
        { name: 'apip', at: [0.7, -1], lirik: 'kiri', mood: 'marah', reaksi: 'marah', face: 'kamera' },
      ],
    },
  ],
};
`;

fs.writeFileSync(storyPath, story, 'utf8');
const stillsList = '0.8,1.8,3.8,6.2,8.8,11.2';
const args = [path.join(HERE, 'render.mjs'), storyPath, '--stills', stillsList];
if (!full && !saveBaseline && !checkBaseline) args.push('--draft');

console.log('Running voxel-engine smoke test...', (full || saveBaseline || checkBaseline) ? '(full 1080x1920)' : '(draft)');
execFileSync('node', args, { stdio: 'inherit' });
const outDir = path.join(dir, 'smoke-story_stills');
const files = fs.readdirSync(outDir).filter((f) => f.endsWith('.png'));

if (saveBaseline) {
  fs.mkdirSync(baselineDir, { recursive: true });
  for (const f of files) fs.copyFileSync(path.join(outDir, f), path.join(baselineDir, f));
  console.log(`Saved ${files.length} baseline stills to ${baselineDir}`);
} else if (checkBaseline) {
  if (!fs.existsSync(baselineDir)) throw new Error(`Baseline folder missing: ${baselineDir} (run with --save-baseline first)`);
  for (const f of files) {
    const base = path.join(baselineDir, f);
    if (!fs.existsSync(base)) throw new Error(`Missing baseline file: ${base}`);
    const res = spawnSync('ffmpeg', ['-i', base, '-i', path.join(outDir, f), '-lavfi', 'ssim', '-f', 'null', '-'], { encoding: 'utf8' });
    const m = (res.stderr || '').match(/All:([0-9.]+)/);
    const ssim = m ? parseFloat(m[1]) : 0;
    console.log(`SSIM ${f}: ${ssim.toFixed(4)}`);
    if (ssim < 0.995) throw new Error(`Visual regression detected in ${f} (SSIM ${ssim.toFixed(4)} < 0.995)`);
  }
  console.log('All visual regression checks passed (SSIM >= 0.995).');
} else {
  console.log('Smoke test stills saved in:', outDir);
}
