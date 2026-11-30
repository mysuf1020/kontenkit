---
name: gambar
description: Generate gambar sendiri di komputer user (lokal, tanpa API key, tanpa biaya) untuk aset video kontenkit — latar 9:16 / 16:9 (kafe, kelas, kamar, jalan, hutan, dll.) gaya ilustrasi atau anime, karakter badan utuh yang latarnya dihapus jadi hijau/transparan, ekspresi wajah dari karakter yang sama, dan puppet siap pakai untuk skill anim — lewat ComfyUI + SDXL (GPU NVIDIA ≥6 GB). Use when the user wants Claude to make the images/backgrounds/characters itself instead of generating them in Gemini, asks for "generate gambar", "bikinin latar", "bikin karakter", "aset otomatis", "tanpa Gemini", or when an anim/anime video needs assets the user does not have.
---

# gambar (kontenkit)

Membuat aset gambar langsung di komputer user dengan ComfyUI (server lokal di `http://127.0.0.1:8188`) dan model SDXL. Tidak ada API key dan tidak ada biaya per gambar; yang dibutuhkan GPU NVIDIA dengan VRAM ≥6 GB dan ±20 GB ruang disk.

Hasilnya dipakai skill `anim` (latar + puppet) dan `anime` (latar, lapisan, karakter). Kualitasnya di bawah Gemini, terutama konsistensi wajah antar gambar; karena itu karakter dibuat dari **satu badan** dan semua ekspresinya digambar ulang hanya di area kepala gambar yang sama.

Base directory skill ini berisi `scripts/gen.mjs` (generate, img2img, inpaint, hapus latar) dan `references/setup.md` (pasang ComfyUI + model). Script puppet otomatis ada di skill anim: `../anim/scripts/gen-puppet.mjs`.

## Sebelum mulai

1. Server tidak perlu dinyalakan manual: `gen.mjs` (dan `gen-puppet.mjs`) menyalakan ComfyUI portable sendiri kalau belum jalan (±10–20 dtk), lalu membiarkannya jalan untuk panggilan berikutnya. Folder dicari dari `--comfy-dir`, env `COMFY_DIR`, lalu `D:/kontenkit-ai`, `C:/kontenkit-ai`, `~/kontenkit-ai`. Server memakai memori GPU; matikan kalau user butuh GPU-nya untuk hal lain.
2. Kalau ComfyUI atau modelnya belum terpasang, ikuti `references/setup.md`. Download ±16 GB: **minta izin user dulu** (sebut nama file, sumber, ukuran).
3. Tidak punya GPU NVIDIA ≥6 GB → jangan pasang; pakai alur prompt Gemini manual yang ada di skill anim/anime.

## Model

| `--model` | Isi | Cocok untuk | Waktu/gambar (RTX 3050 6 GB) |
|---|---|---|---|
| `sdxl` (default) | SDXL base + LoRA Lightning 8 langkah | latar ilustrasi/semi-realis skill anim, benda | ±25–55 dtk |
| `anime` | Animagine XL 4.0, 25 langkah | semua aset skill anime; karakter (lebih patuh "badan utuh") | ±40–60 dtk |

Model anime membaca **tag** (`1girl, solo, full body, hijab, white background, masterpiece, high score, great score, absurdres`); SDXL membaca **kalimat** bahasa Inggris. Jangan tulis nama tokoh/franchise atau gaya seniman sungguhan.

## Latar

```bash
node <skill-dir>/scripts/gen.mjs --model sdxl --size 9:16 --out <folder-aset>/bg/kafe-siang.png \
  --prompt "digital illustration of a cozy small Indonesian coffee shop interior in the afternoon, wooden tables and chairs, warm sunlight through the window, plants, empty, no people, detailed background art, vertical composition"
```

- `--size 9:16` (832×1216) untuk anim/Shorts, `16:9` (1344×768) untuk anime YouTube. Engine menskalakan sendiri.
- Selalu tulis `empty, no people` (SDXL) atau `no humans, scenery` (anime): latar dengan orang tidak bisa dipakai.
- Satu latar per lokasi + waktu (`kafe-siang`, `kafe-malam`). Untuk varian dari latar yang sama (malam, hujan), pakai img2img: `--init kafe-siang.png --denoise 0.45 --prompt "... at night, lamps on"`.
- `--count 3` membuat 3 versi (seed berurutan); pilih yang paling bersih, buang sisanya.
- Kalibrasi `bg.json` (horizon, person) tetap wajib untuk skill anim: jalankan `../anim/scripts/bg-calib.mjs <folder-latar>` dan sesuaikan angkanya sampai siluet 1,70 m cocok dengan perabot (`../anim/references/puppets.md` bagian 5).

## Karakter (puppet untuk skill anim)

```bash
node <anim-dir>/scripts/gen-puppet.mjs --name sari --model anime --tall 0.9 \
  --desc "1girl, indonesian young woman, light blue hijab, light brown skin, cream long sleeve blouse, long dark green skirt, white shoes" \
  --out <folder-proyek>/puppets
```

Alurnya otomatis: badan utuh di latar putih → latar dihapus (BiRefNet) jadi hijau → leher dan kepala dicari dari siluet → ekspresi `blink, talk, scared, shout, laugh` digambar ulang hanya di area kepala gambar yang sama → `rig-spec.json` → `puppet-cut.mjs`. Sumbernya disimpan di `<folder-proyek>/aset-gen/<nama>/`. Satu karakter ±6 menit.

- `--desc` sama persis untuk karakter yang muncul di beberapa video; simpan `--seed`-nya (tercetak di output) di catatan proyek supaya bisa dibuat ulang.
- `--faces` untuk mengganti daftar ekspresi (`sad`, `smile`, atau deskripsi bebas seperti `surprised-wide-eyes`).
- `--base gambar.png` kalau user sudah punya gambar badan utuh (latar polos terang).
- Cek `_debug.png` dan render `--stills` sebelum dipakai: wajah tiap ekspresi harus menempel di leher tanpa celah, dan karakter tidak terpotong (kalau terpotong, ganti `--seed`).

**Batasan:** puppet ini satu badan dengan ekspresi, gerak mulut, napas, dan gerak geser saat `walk`. Tidak ada frame jalan/lari/pose gambar tangan; SDXL lokal tidak bisa menggambar sheet multi-figur yang konsisten. Kalau cerita butuh pose khusus (menunjuk, jongkok), generate gambar badan baru dengan pose itu lewat `gen-puppet.mjs` dengan nama lain (mis. `sari-jongkok`) dan `--desc` + `--seed` yang sama, lalu pakai sebagai karakter terpisah di scene itu. Wajahnya bisa sedikit beda; cek sebelum dipakai.

## Hapus latar gambar apa pun

```bash
node <skill-dir>/scripts/gen.mjs --cut-only foto.png --out foto-hijau.png        # di atas hijau #00FF00
node <skill-dir>/scripts/gen.mjs --cut-only foto.png --out foto.png --cut alpha  # PNG transparan
```

Berguna untuk props, karakter hasil Gemini yang latarnya tidak hijau polos, atau lapisan parallax skill anime (`--cut alpha`). Hanya PNG.

## Untuk skill anime

Pakai `--model anime`. Latar 16:9 dengan tag `no humans, scenery, ... anime background art`. Lapisan parallax: generate latar, lalu objek depan (pohon, pagar) terpisah dengan `white background` dan potong pakai `--cut alpha`. Karakter: `gen-puppet.mjs --model anime`, hasilnya sama formatnya dengan puppet skill anim. MOOD per genre dari `../anime/references/prompt-gemini.md` diterjemahkan jadi tag (mis. romansa: `soft lighting, pastel colors, warm`).

## Aturan

- Jangan generate wajah orang sungguhan (user, artis, tokoh publik) dari nama; untuk tokoh mirip user, pakai alur Gemini dengan foto.
- Tanpa gore eksplisit, tanpa konten seksual, tanpa logo/merek (tambahkan `logo` di `--neg` kalau muncul).
- Laporkan ke user: file yang dibuat, model, seed, dan berapa lama.
