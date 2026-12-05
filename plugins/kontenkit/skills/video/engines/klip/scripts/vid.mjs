#!/usr/bin/env node
// Image-to-video on the user's own GPU: Wan 2.2 TI2V-5B (GGUF) through a local ComfyUI server.
// Usage:
//   node vid.mjs --image shot1.png --prompt "..." --out klip/shot1.mp4
//                [--w 480] [--h 864] [--frames 81] [--steps 20] [--cfg 5] [--seed 7]
//                [--unet Wan2.2-TI2V-5B-Q4_K_M.gguf] [--clip umt5-xxl-encoder-Q5_K_M.gguf] [--vae wan2.2_vae.safetensors]
//                [--neg-style "photorealistic, morphing face, text"]
//                [--url http://127.0.0.1:8188] [--comfy-dir D:/kontenkit-ai/ComfyUI_windows_portable]
// Output is 24 fps; --frames must be 4n+1 (81 = 3.4 s, 121 = 5 s). The image is centre-cropped to --w x --h.
// Starts ComfyUI itself when it is not running (shared helper from the gambar skill).
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { ensureServer } from '../../../../gambar/scripts/comfy.mjs';

const argv = process.argv.slice(2);
const args = {};
for (let i = 0; i < argv.length; i++) {
  if (!argv[i].startsWith('--')) continue;
  args[argv[i].slice(2)] = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true;
}
if (!args.image || !args.prompt || !args.out) { console.error('Need --image, --prompt and --out. See the header of this file.'); process.exit(1); }

const url = (args.url || process.env.COMFY_URL || 'http://127.0.0.1:8188').replace(/\/$/, '');
const W = +(args.w || 480), H = +(args.h || 864), LEN = +(args.frames || 81);
const STEPS = +(args.steps || 20), CFG = +(args.cfg || 5), SEED = args.seed !== undefined ? +args.seed : Math.floor(Math.random() * 2 ** 31);
if (W % 32 || H % 32) { console.error('--w and --h must be multiples of 32'); process.exit(1); }
if ((LEN - 1) % 4) { console.error('--frames must be 4n+1 (e.g. 49, 81, 121)'); process.exit(1); }
const UNET = args.unet || 'Wan2.2-TI2V-5B-Q4_K_M.gguf';
const CLIP = args.clip || 'umt5-xxl-encoder-Q5_K_M.gguf';
const VAE = args.vae || 'wan2.2_vae.safetensors';
// Wan's stock negative prompt (the model was trained with the Chinese one) plus style-drift terms.
// --neg-style replaces the style-drift part (e.g. for a 3D cartoon look, drop '3d render').
const NEG = '色调艳丽，过曝，静态，细节模糊不清，字幕，风格，作品，画作，画面，静止，整体发灰，最差质量，低质量，JPEG压缩残留，丑陋的，残缺的，多余的手指，画得不好的手部，画得不好的脸部，畸形的，毁容的，形态畸形的肢体，手指融合，静止不动的画面，杂乱的背景，三条腿，背景人很多，倒着走, ' + (args['neg-style'] || 'photorealistic, 3d render, morphing face, text, watermark');

const api = async (p, init) => {
  let r;
  try { r = await fetch(url + p, init); } catch (e) { throw new Error(`ComfyUI not reachable at ${url} (${e.cause?.code || e.message}); see references/setup-wan.md`); }
  if (!r.ok) throw new Error(`${p} -> HTTP ${r.status}: ${(await r.text()).slice(0, 800)}`);
  return r;
};

await ensureServer(url, args['comfy-dir']);
const nodes = await (await api('/object_info/UnetLoaderGGUF')).json();
if (!nodes.UnetLoaderGGUF) throw new Error('ComfyUI-GGUF custom node is missing; see references/setup-wan.md');
if (!nodes.UnetLoaderGGUF.input.required.unet_name[0].includes(UNET)) throw new Error(`Model ${UNET} not found in ComfyUI; see references/setup-wan.md`);

const fd = new FormData();
fd.append('image', new Blob([fs.readFileSync(args.image)]), path.basename(args.image));
fd.append('overwrite', 'true');
const up = await (await api('/upload/image', { method: 'POST', body: fd })).json();
const upName = up.subfolder ? `${up.subfolder}/${up.name}` : up.name;

const prefix = 'klip/' + path.basename(args.out, path.extname(args.out)) + '-' + Date.now();
const g = {
  unet: { class_type: 'UnetLoaderGGUF', inputs: { unet_name: UNET } },
  clip: { class_type: 'CLIPLoaderGGUF', inputs: { clip_name: CLIP, type: 'wan' } },
  vae: { class_type: 'VAELoader', inputs: { vae_name: VAE } },
  ms: { class_type: 'ModelSamplingSD3', inputs: { model: ['unet', 0], shift: 8 } },
  pos: { class_type: 'CLIPTextEncode', inputs: { clip: ['clip', 0], text: args.prompt } },
  neg: { class_type: 'CLIPTextEncode', inputs: { clip: ['clip', 0], text: NEG } },
  img: { class_type: 'LoadImage', inputs: { image: upName } },
  lat: { class_type: 'Wan22ImageToVideoLatent', inputs: { vae: ['vae', 0], width: W, height: H, length: LEN, batch_size: 1, start_image: ['img', 0] } },
  ks: { class_type: 'KSampler', inputs: { model: ['ms', 0], positive: ['pos', 0], negative: ['neg', 0], latent_image: ['lat', 0], seed: SEED, steps: STEPS, cfg: CFG, sampler_name: 'uni_pc', scheduler: 'simple', denoise: 1 } },
  dec: { class_type: 'VAEDecode', inputs: { samples: ['ks', 0], vae: ['vae', 0] } },
  save: { class_type: 'SaveImage', inputs: { images: ['dec', 0], filename_prefix: prefix } },
};

const t0 = Date.now();
const { prompt_id } = await (await api('/prompt', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ prompt: g }) })).json();
console.log(`queued ${W}x${H} ${LEN} frames, ${STEPS} steps, seed=${SEED}`);
let frames;
for (;;) {
  await new Promise((r) => setTimeout(r, 5000));
  const h = (await (await api(`/history/${prompt_id}`)).json())[prompt_id];
  if (!h) continue;
  if (h.status?.status_str === 'error') throw new Error('ComfyUI error: ' + JSON.stringify(h.status.messages).slice(0, 2000));
  if (h.outputs?.save) { frames = h.outputs.save.images; break; }
}

const outPath = path.resolve(args.out);
fs.mkdirSync(path.dirname(outPath), { recursive: true });
const tmp = path.join(path.dirname(outPath), '_frames_' + path.basename(outPath, path.extname(outPath)));
fs.rmSync(tmp, { recursive: true, force: true });
fs.mkdirSync(tmp, { recursive: true });
for (const [i, im] of frames.entries()) {
  const q = new URLSearchParams({ filename: im.filename, subfolder: im.subfolder, type: im.type });
  fs.writeFileSync(path.join(tmp, String(i).padStart(4, '0') + '.png'), Buffer.from(await (await api('/view?' + q)).arrayBuffer()));
}
execFileSync('ffmpeg', ['-y', '-v', 'error', '-framerate', '24', '-i', path.join(tmp, '%04d.png'), '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', outPath], { stdio: 'inherit' });
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`${args.out}  seed=${SEED}  ${frames.length} frames  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
