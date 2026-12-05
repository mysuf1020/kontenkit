#!/usr/bin/env node
// Applio (RVC) voice conversion on the user's own PC: turns any VO take into the voice of a model
// the user trained in Applio. No API key, no quota. Runs Applio's own CLI (core.py) from its install.
//
//   node applio.mjs list [--applio D:\Applio]
//   node applio.mjs convert <take.wav|.mp3> --model <nama> [--epoch 250] [--pitch 0] [--index-rate 0.5]
//                   [--protect 0.33] [--f0 rmvpe] [--out take-<nama>.wav] [--applio D:\Applio]
//
// Applio folder: --applio, env APPLIO_DIR, or the first of D:\Applio, C:\Applio, ~/Applio that exists.
// A model is a folder logs/<nama>/ with an exported <nama>_<E>e_<S>s.pth and a .index file.

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, resolve, dirname, basename, extname } from 'node:path';
import { homedir } from 'node:os';

const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const die = (m) => { console.error(m); process.exit(1); };

const findApplio = () => {
  const c = [opt('--applio'), process.env.APPLIO_DIR, 'D:\\Applio', 'C:\\Applio', join(homedir(), 'Applio')].filter(Boolean);
  const dir = c.find((d) => existsSync(join(d, 'core.py')));
  if (!dir) die(`Applio tidak ketemu (dicari: ${c.join(', ')}). Pakai --applio <folder> atau set APPLIO_DIR.`);
  const py = join(dir, 'env', 'python.exe');
  return { dir, py: existsSync(py) ? py : 'python' };
};

// Exported weights look like <nama>_<epoch>e_<step>s.pth; D_*/G_* are training checkpoints, not usable.
const models = (dir) => {
  const logs = join(dir, 'logs');
  if (!existsSync(logs)) return [];
  return readdirSync(logs, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => {
    const p = join(logs, d.name), files = readdirSync(p);
    const pths = files.map((f) => ({ f, m: f.match(/_(\d+)e_(\d+)s\.pth$/) })).filter((x) => x.m)
      .map((x) => ({ path: join(p, x.f), epoch: +x.m[1] })).sort((a, b) => a.epoch - b.epoch);
    const index = files.find((f) => f.endsWith('.index'));
    let embedder = 'contentvec';
    try { embedder = JSON.parse(readFileSync(join(p, 'model_info.json'), 'utf8')).embedder_model || embedder; } catch { /* older models have no model_info.json: contentvec is Applio's default */ }
    return { name: d.name, pths, index: index && join(p, index), embedder };
  }).filter((m) => m.pths.length);
};

const { dir, py } = findApplio();
const cmd = argv[0];

if (cmd === 'list') {
  const ms = models(dir);
  if (!ms.length) die(`Belum ada model jadi di ${join(dir, 'logs')} (yang ada cuma checkpoint training?).`);
  for (const m of ms) console.log(`${m.name.padEnd(16)} epoch ${m.pths.map((p) => p.epoch).join(', ')}  index: ${m.index ? 'ada' : 'TIDAK ADA'}  embedder: ${m.embedder}`);
} else if (cmd === 'convert') {
  const input = argv[1] && !argv[1].startsWith('--') ? resolve(argv[1]) : null;
  if (!input || !existsSync(input)) die('Usage: node applio.mjs convert <take.wav> --model <nama> [--pitch 0] [--out x.wav]');
  const name = opt('--model') || die('Wajib --model <nama> (lihat: node applio.mjs list)');
  const m = models(dir).find((x) => x.name === name) || die(`Model "${name}" tidak ada. Lihat: node applio.mjs list`);
  if (!m.index) die(`Model "${name}" belum punya file .index. Buat dulu di Applio (tab Train → Generate Index).`);
  const ep = opt('--epoch');
  const pth = ep ? m.pths.find((p) => p.epoch === +ep) : m.pths[m.pths.length - 1];
  if (!pth) die(`Epoch ${ep} tidak ada untuk "${name}" (ada: ${m.pths.map((p) => p.epoch).join(', ')})`);
  const out = resolve(opt('--out', join(dirname(input), `${basename(input, extname(input))}-${name}.wav`)));
  const args = ['core.py', 'infer', '--input-path', input, '--output-path', out, '--pth-path', pth.path, '--index-path', m.index,
    '--pitch', opt('--pitch', '0'), '--index-rate', opt('--index-rate', '0.5'), '--protect', opt('--protect', '0.33'),
    '--volume-envelope', '1', '--f0-method', opt('--f0', 'rmvpe'), '--embedder-model', m.embedder, '--export-format', 'WAV'];
  // Applio always uses the GPU when CUDA exists (hiding it crashes its config), so there is no CPU switch
  console.log(`applio: ${name} epoch ${pth.epoch}, pitch ${opt('--pitch', '0')}`);
  const r = spawnSync(py, args, { cwd: dir, stdio: 'inherit' });
  if (r.status !== 0 || !existsSync(out)) die(`Konversi gagal (exit ${r.status}).`);
  console.log(`done ${out}`);
} else {
  die('Usage: node applio.mjs list | convert <take.wav> --model <nama> [--pitch 0] [--out x.wav]');
}
