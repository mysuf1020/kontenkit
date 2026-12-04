# Pasang Wan 2.2 lokal (sekali saja)

Butuh ComfyUI dari skill `gambar` (`../../../../gambar/references/setup.md`) sudah terpasang, GPU NVIDIA ≥6 GB, RAM ≥16 GB, ±10 GB ruang disk.

**Minta izin user sebelum download** (sebutkan nama file, sumber, ukuran):

| File | Sumber | Ukuran | Folder (di `models/`) |
|---|---|---|---|
| `Wan2.2-TI2V-5B-Q4_K_M.gguf` | Hugging Face `QuantStack/Wan2.2-TI2V-5B-GGUF` | 3,4 GB | `diffusion_models` |
| `umt5-xxl-encoder-Q5_K_M.gguf` | Hugging Face `city96/umt5-xxl-encoder-gguf` | 4,1 GB | `text_encoders` |
| `wan2.2_vae.safetensors` | Hugging Face `Comfy-Org/Wan-2.2` (`split_files/vae/`) | 1,4 GB | `vae` |
| custom node `ComfyUI-GGUF` | GitHub `city96/ComfyUI-GGUF` | kecil (+ pip `gguf`) | `ComfyUI/custom_nodes` |

Lisensi: Wan 2.2 = Apache 2.0; umt5 = Apache 2.0; ComfyUI-GGUF = Apache 2.0.

Versi GGUF dipakai karena model fp16 (10 GB) + encoder fp8 (6,7 GB) terlalu berat untuk RAM 16 GB. VRAM 8 GB ke atas boleh pakai `Q5_K_M`/`Q6_K` (lewat `--unet`).

## Langkah (Git Bash)

```bash
DIR=/d/kontenkit-ai; M=$DIR/models; HF=https://huggingface.co
mkdir -p $M/diffusion_models $M/text_encoders $M/vae
curl -fL -C - -o $M/diffusion_models/Wan2.2-TI2V-5B-Q4_K_M.gguf $HF/QuantStack/Wan2.2-TI2V-5B-GGUF/resolve/main/Wan2.2-TI2V-5B-Q4_K_M.gguf
curl -fL -C - -o $M/text_encoders/umt5-xxl-encoder-Q5_K_M.gguf $HF/city96/umt5-xxl-encoder-gguf/resolve/main/umt5-xxl-encoder-Q5_K_M.gguf
curl -fL -C - -o $M/vae/wan2.2_vae.safetensors $HF/Comfy-Org/Wan-2.2/resolve/main/split_files/vae/wan2.2_vae.safetensors
cd $DIR/ComfyUI_windows_portable
git clone --depth 1 https://github.com/city96/ComfyUI-GGUF ComfyUI/custom_nodes/ComfyUI-GGUF
./python_embeded/python.exe -m pip install -r ComfyUI/custom_nodes/ComfyUI-GGUF/requirements.txt
```

Tambahkan tiga folder ke `ComfyUI/extra_model_paths.yaml` (di bawah blok `kontenkit:` yang sudah ada):

```yaml
    diffusion_models: diffusion_models/
    text_encoders: text_encoders/
    vae: vae/
```

**Restart ComfyUI** (matikan proses yang mendengarkan port 8188, lalu jalankan `vid.mjs` atau `gen.mjs`, yang menyalakannya lagi). Cek: `curl -s http://127.0.0.1:8188/object_info/UnetLoaderGGUF` harus menyebut file `.gguf`.

## Catatan performa (RTX 3050 6 GB, RAM 16 GB)

- 480×864, 81 frame, 20 langkah: ±17 dtk/langkah, total ±7–8,5 menit per klip.
- Klip pertama setelah ComfyUI menyala lebih lama (memuat model). Ganti ke SDXL (`gen.mjs`) lalu balik ke Wan memuat ulang; kelompokkan kerja per model.
- Kehabisan memori → turunkan ke `--w 416 --h 736` atau `--frames 49`.
