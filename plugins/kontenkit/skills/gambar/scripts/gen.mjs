#!/usr/bin/env node
// Generate images with a local ComfyUI server (SDXL + Lightning LoRA). No API key, no cost.
// Usage:
//   node gen.mjs --prompt "..." --out bg/kafe.png [--model sdxl|anime] [--size 9:16|16:9|1:1|WxH]
//                [--seed N] [--count N] [--neg "..."] [--steps 8] [--cfg 1.5]
//                [--init image.png --denoise 0.5]          img2img from an existing image
//                [--init image.png --mask mask.png --denoise 0.8]   repaint only the white part of mask
//                [--cut]            remove the background (BiRefNet) and put the subject on pure green #00FF00
//                [--cut alpha]      same, but save a transparent PNG
//                [--url http://127.0.0.1:8188]
//                [--comfy-dir D:/kontenkit-ai/ComfyUI_windows_portable]   (or env COMFY_DIR)
//
// If the server is not running on this machine, the script starts ComfyUI itself (Windows portable
// build) and leaves it running, so the next call does not pay the start-up and model-load time.
//   node gen.mjs --cut-only in.png --out out.png [--cut alpha]   only remove the background of an existing PNG
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';

const MODELS = {
  // Lightning LoRA is trained on SDXL base; on Animagine it gives muddy images, so anime uses normal sampling.
  sdxl: { ckpt: 'sd_xl_base_1.0.safetensors', lightning: true, steps: 8, cfg: 1.5, sampler: 'euler', scheduler: 'sgm_uniform' },
  anime: { ckpt: 'animagine-xl-4.0.safetensors', lightning: false, steps: 25, cfg: 5, sampler: 'euler_ancestral', scheduler: 'normal' },
};
const LORA = 'sdxl_lightning_8step_lora.safetensors';
const SIZES = { '9:16': [832, 1216], '16:9': [1344, 768], '1:1': [1024, 1024], '3:4': [896, 1152], '4:3': [1152, 896] };
const DEFAULT_NEG = 'text, watermark, signature, logo, letters, blurry, lowres, jpeg artifacts, deformed, extra fingers, extra limbs, bad anatomy, cropped';

function parseArgs(argv) {
  const o = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) continue;
    const k = a.slice(2);
    const v = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true;
    o[k] = v;
  }
  return o;
}

const args = parseArgs(process.argv.slice(2));
if ((!args.prompt && !args['cut-only']) || !args.out) {
  console.error('Need --prompt (or --cut-only <image>) and --out. See the header of this file for options.');
  process.exit(1);
}
const url = (args.url || process.env.COMFY_URL || 'http://127.0.0.1:8188').replace(/\/$/, '');
const model = MODELS[args.model || 'sdxl'];
if (!model) { console.error(`Unknown --model ${args.model}. Use: ${Object.keys(MODELS).join(', ')}`); process.exit(1); }
let [W, H] = SIZES[args.size || '9:16'] || String(args.size).split('x').map(Number);
const cutOnly = args['cut-only'];
if (cutOnly) {
  const b = fs.readFileSync(cutOnly);
  if (b.toString('ascii', 1, 4) !== 'PNG') { console.error('--cut-only needs a PNG file'); process.exit(1); }
  W = b.readUInt32BE(16); H = b.readUInt32BE(20);
}
const cut = cutOnly ? (args.cut === 'alpha' ? 'alpha' : 'green') : args.cut ? (args.cut === 'alpha' ? 'alpha' : 'green') : null;
if (!W || !H) { console.error(`Bad --size ${args.size}`); process.exit(1); }
const count = Math.max(1, Number(args.count) || 1);
const steps = Number(args.steps) || model.steps;
const cfg = Number(args.cfg) || model.cfg;
const baseSeed = args.seed !== undefined ? Number(args.seed) : Math.floor(Math.random() * 2 ** 31);

async function api(p, init) {
  let r;
  try { r = await fetch(url + p, init); }
  catch (e) {
    throw new Error(`ComfyUI not reachable at ${url} (${e.cause?.code || e.message}). Start it first or pass --comfy-dir: see references/setup.md`);
  }
  if (!r.ok) throw new Error(`${p} -> HTTP ${r.status}: ${(await r.text()).slice(0, 500)}`);
  return r;
}

// Start a local ComfyUI portable build when nothing answers on a localhost URL.
async function ensureServer() {
  const alive = async () => { try { return (await fetch(url + '/system_stats')).ok; } catch { return false; } };
  if (await alive()) return;
  const u = new URL(url);
  if (!['127.0.0.1', 'localhost', '[::1]'].includes(u.hostname)) return;
  const dirs = [args['comfy-dir'], process.env.COMFY_DIR, 'D:/kontenkit-ai/ComfyUI_windows_portable', 'C:/kontenkit-ai/ComfyUI_windows_portable',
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

async function upload(file) {
  const fd = new FormData();
  fd.append('image', new Blob([fs.readFileSync(file)]), path.basename(file));
  fd.append('overwrite', 'true');
  const j = await (await api('/upload/image', { method: 'POST', body: fd })).json();
  return j.subfolder ? `${j.subfolder}/${j.name}` : j.name;
}

function graph({ seed, initName, maskName }) {
  const base = model.lightning ? 'lora' : 'ckpt';
  const g = {
    ckpt: { class_type: 'CheckpointLoaderSimple', inputs: { ckpt_name: model.ckpt } },
    pos: { class_type: 'CLIPTextEncode', inputs: { clip: [base, 1], text: args.prompt } },
    neg: { class_type: 'CLIPTextEncode', inputs: { clip: [base, 1], text: args.neg || DEFAULT_NEG } },
    dec: { class_type: 'VAEDecode', inputs: { samples: ['ks', 0], vae: ['ckpt', 2] } },
    save: { class_type: 'SaveImage', inputs: { images: ['dec', 0], filename_prefix: 'kontenkit' } },
  };
  if (model.lightning) g.lora = { class_type: 'LoraLoader', inputs: { model: ['ckpt', 0], clip: ['ckpt', 1], lora_name: LORA, strength_model: 1, strength_clip: 1 } };
  let latent;
  let denoise = 1;
  if (initName) {
    g.img = { class_type: 'LoadImage', inputs: { image: initName } };
    g.scale = { class_type: 'ImageScale', inputs: { image: ['img', 0], upscale_method: 'lanczos', width: W, height: H, crop: 'center' } };
    g.enc = { class_type: 'VAEEncode', inputs: { pixels: ['scale', 0], vae: ['ckpt', 2] } };
    latent = ['enc', 0];
    denoise = Number(args.denoise) || 0.5;
    if (maskName) {
      g.mimg = { class_type: 'LoadImage', inputs: { image: maskName } };
      g.mscale = { class_type: 'ImageScale', inputs: { image: ['mimg', 0], upscale_method: 'nearest-exact', width: W, height: H, crop: 'center' } };
      g.mask = { class_type: 'ImageToMask', inputs: { image: ['mscale', 0], channel: 'red' } };
      g.setmask = { class_type: 'SetLatentNoiseMask', inputs: { samples: ['enc', 0], mask: ['mask', 0] } };
      latent = ['setmask', 0];
    }
  } else {
    g.empty = { class_type: 'EmptyLatentImage', inputs: { width: W, height: H, batch_size: 1 } };
    latent = ['empty', 0];
  }
  g.ks = { class_type: 'KSampler', inputs: {
    model: [base, 0], positive: ['pos', 0], negative: ['neg', 0], latent_image: latent,
    seed, steps, cfg, sampler_name: model.sampler, scheduler: model.scheduler, denoise,
  } };
  if (cut) addCut(g, ['dec', 0]);
  return g;
}

// Background removal with ComfyUI's built-in BiRefNet node. Output goes to the 'save' node.
function addCut(g, image) {
  g.bgm = { class_type: 'LoadBackgroundRemovalModel', inputs: { bg_removal_name: 'birefnet.safetensors' } };
  g.rmbg = { class_type: 'RemoveBackground', inputs: { bg_removal_model: ['bgm', 0], image } };
  if (cut === 'alpha') {
    g.inv = { class_type: 'InvertMask', inputs: { mask: ['rmbg', 0] } };
    g.rgba = { class_type: 'JoinImageWithAlpha', inputs: { image, alpha: ['inv', 0] } };
    g.save.inputs.images = ['rgba', 0];
  } else {
    g.green = { class_type: 'EmptyImage', inputs: { width: W, height: H, batch_size: 1, color: 0x00ff00 } };
    g.comp = { class_type: 'ImageCompositeMasked', inputs: { destination: ['green', 0], source: image, x: 0, y: 0, resize_source: false, mask: ['rmbg', 0] } };
    g.save.inputs.images = ['comp', 0];
  }
}

function cutGraph(imageName) {
  const g = {
    img: { class_type: 'LoadImage', inputs: { image: imageName } },
    save: { class_type: 'SaveImage', inputs: { images: ['img', 0], filename_prefix: 'kontenkit' } },
  };
  addCut(g, ['img', 0]);
  return g;
}

async function waitFor(id) {
  for (;;) {
    const h = await (await api(`/history/${id}`)).json();
    const item = h[id];
    if (item) {
      if (item.status?.status_str === 'error') {
        const msg = (item.status.messages || []).find((m) => m[0] === 'execution_error');
        throw new Error('ComfyUI error: ' + (msg ? msg[1].exception_message : 'unknown'));
      }
      const imgs = Object.values(item.outputs || {}).flatMap((o) => o.images || []);
      if (imgs.length) return imgs[0];
    }
    await new Promise((r) => setTimeout(r, 700));
  }
}

await ensureServer();
const cutName = cutOnly ? await upload(cutOnly) : null;
const initName = args.init ? await upload(args.init) : null;
const maskName = args.mask ? await upload(args.mask) : null;
const ext = path.extname(args.out) || '.png';
const stem = args.out.slice(0, args.out.length - path.extname(args.out).length);
fs.mkdirSync(path.dirname(path.resolve(args.out)), { recursive: true });

for (let i = 0; i < count; i++) {
  const seed = baseSeed + i;
  const t0 = Date.now();
  const { prompt_id } = await (await api('/prompt', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt: cutName ? cutGraph(cutName) : graph({ seed, initName, maskName }) }),
  })).json();
  const img = await waitFor(prompt_id);
  const q = new URLSearchParams({ filename: img.filename, subfolder: img.subfolder || '', type: img.type || 'output' });
  const buf = Buffer.from(await (await api('/view?' + q)).arrayBuffer());
  const out = count > 1 ? `${stem}-${i + 1}${ext}` : stem + ext;
  fs.writeFileSync(out, buf);
  console.log(`${out}  ${cutName ? "cut" : "seed=" + seed}  ${W}x${H}  ${((Date.now() - t0) / 1000).toFixed(1)}s`);
}
