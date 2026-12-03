// Shared ComfyUI helpers for kontenkit scripts (gambar/gen.mjs, klip/vid.mjs).
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';

// Start a local ComfyUI portable build when nothing answers on a localhost URL,
// and leave it running so the next call skips start-up and model load.
export async function ensureServer(url, comfyDir) {
  const alive = async () => { try { return (await fetch(url + '/system_stats')).ok; } catch { return false; } };
  if (await alive()) return;
  const u = new URL(url);
  if (!['127.0.0.1', 'localhost', '[::1]'].includes(u.hostname)) return;
  const dirs = [comfyDir, process.env.COMFY_DIR, 'D:/kontenkit-ai/ComfyUI_windows_portable', 'C:/kontenkit-ai/ComfyUI_windows_portable',
    path.join(os.homedir(), 'kontenkit-ai/ComfyUI_windows_portable')].filter((d) => typeof d === 'string');
  const dir = dirs.find((d) => fs.existsSync(path.join(d, 'python_embeded/python.exe')) && fs.existsSync(path.join(d, 'ComfyUI/main.py')));
  if (!dir) return;
  const log = path.join(dir, '..', 'comfy.log');
  console.log(`Starting ComfyUI from ${dir} (log: ${log}) ...`);
  const out = fs.openSync(log, 'a');
  const host = u.hostname === '[::1]' ? '::1' : '127.0.0.1';
  const child = spawn(path.join(dir, 'python_embeded/python.exe'),
    ['-s', 'ComfyUI/main.py', '--windows-standalone-build', '--listen', host, '--port', u.port || '8188', '--disable-auto-launch'],
    { cwd: dir, detached: true, stdio: ['ignore', out, out], windowsHide: true });
  child.unref();
  for (let i = 0; i < 180; i++) {
    await new Promise((r) => setTimeout(r, 1000));
    if (await alive()) { console.log(`ComfyUI ready after ${i + 1}s (left running in the background)`); return; }
    if (child.exitCode !== null) break;
  }
  throw new Error('ComfyUI did not start; see ' + log);
}
