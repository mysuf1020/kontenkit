# Pasang ComfyUI + model (sekali saja)

Butuh: Windows dengan GPU NVIDIA VRAM ≥6 GB (driver terbaru), RAM ≥16 GB, ±20 GB ruang disk, `curl`, dan 7-Zip (`7z`). Mac/Linux: pasang ComfyUI dari https://github.com/comfyanonymous/ComfyUI (bagian Installing), lalu langkah model sama.

**Minta izin user sebelum download** (sebutkan nama file, sumber, ukuran). Semua dari sumber resmi:

| File | Sumber | Ukuran | Folder |
|---|---|---|---|
| `ComfyUI_windows_portable_nvidia.7z` | GitHub `comfyanonymous/ComfyUI` (rilis terbaru) | ±2 GB | diekstrak ke `<dir>` |
| `sd_xl_base_1.0.safetensors` | Hugging Face `stabilityai/stable-diffusion-xl-base-1.0` | 6,6 GB | `models/checkpoints` |
| `animagine-xl-4.0.safetensors` | Hugging Face `cagliostrolab/animagine-xl-4.0` | 6,6 GB | `models/checkpoints` |
| `sdxl_lightning_8step_lora.safetensors` | Hugging Face `ByteDance/SDXL-Lightning` | 0,4 GB | `models/loras` |
| `birefnet.safetensors` | Hugging Face `Comfy-Org/BiRefNet` (`background_removal/`) | 0,4 GB | `models/background_removal` |

Lisensi: SDXL, Animagine, Lightning = OpenRAIL++ (boleh komersial, dengan batasan penggunaan); BiRefNet = MIT.

## Langkah (Git Bash)

```bash
DIR=/d/kontenkit-ai            # bebas, asal disk-nya lega
mkdir -p $DIR/models/{checkpoints,loras,background_removal} && cd $DIR
TAG=$(curl -s https://api.github.com/repos/comfyanonymous/ComfyUI/releases/latest | grep -o '"tag_name": *"[^"]*"' | cut -d'"' -f4)
curl -fL -C - -o comfy.7z https://github.com/comfyanonymous/ComfyUI/releases/download/$TAG/ComfyUI_windows_portable_nvidia.7z
7z x -y comfy.7z
HF=https://huggingface.co
curl -fL -C - -o models/checkpoints/sd_xl_base_1.0.safetensors $HF/stabilityai/stable-diffusion-xl-base-1.0/resolve/main/sd_xl_base_1.0.safetensors
curl -fL -C - -o models/checkpoints/animagine-xl-4.0.safetensors $HF/cagliostrolab/animagine-xl-4.0/resolve/main/animagine-xl-4.0.safetensors
curl -fL -C - -o models/loras/sdxl_lightning_8step_lora.safetensors $HF/ByteDance/SDXL-Lightning/resolve/main/sdxl_lightning_8step_lora.safetensors
curl -fL -C - -o models/background_removal/birefnet.safetensors $HF/Comfy-Org/BiRefNet/resolve/main/background_removal/birefnet.safetensors
```

Download besar dari Hugging Face kadang putus (`schannel: server closed abruptly`): ulangi perintah yang sama, `-C -` melanjutkan dari titik terakhir. Cek utuh dengan membandingkan `sha256sum` ke `lfs.sha256` dari `https://huggingface.co/api/models/<repo>?blobs=true`.

Model ditaruh di luar folder ComfyUI supaya tidak ikut hilang saat ComfyUI diganti versi. Beri tahu ComfyUI lewat `ComfyUI_windows_portable/ComfyUI/extra_model_paths.yaml`:

```yaml
kontenkit:
    base_path: D:/kontenkit-ai/models/
    checkpoints: checkpoints/
    loras: loras/
    background_removal: background_removal/
```

## Menyalakan server

`gen.mjs` menyalakan server sendiri kalau belum jalan (mencari folder di `--comfy-dir`, env `COMFY_DIR`, `D:/kontenkit-ai`, `C:/kontenkit-ai`, `~/kontenkit-ai`) dan membiarkannya jalan. Menyalakan manual:

```bash
cd /d/kontenkit-ai/ComfyUI_windows_portable
./python_embeded/python.exe -s ComfyUI/main.py --windows-standalone-build --listen 127.0.0.1 --port 8188 --disable-auto-launch > ../comfy.log 2>&1
```

Jalankan di background, lalu tunggu `curl -s http://127.0.0.1:8188/system_stats` menjawab (±20 dtk). `--listen 127.0.0.1` membuat server hanya bisa diakses dari komputer ini. Server lain/port lain: set `COMFY_URL` atau `--url` di `gen.mjs`.

Gambar pertama setelah server menyala lebih lambat (model dimuat ke GPU). Ganti model (`sdxl` ↔ `anime`) juga memuat ulang; kelompokkan pekerjaan per model.
