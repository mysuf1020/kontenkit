---
name: gambar
description: Menyiapkan aset gambar untuk video kontenkit — latar 9:16 / 16:9, karakter (puppet dengan ekspresi dan gerak mulut), benda close-up (props), ilustrasi momen, lapisan parallax, dan gambar awal shot klip AI — dengan cara yang user pilih — pakai gambar/foto milik user sendiri (dipotong, latar dihapus), prompt siap tempel untuk Gemini / Nano Banana / Flow yang user generate sendiri, atau generate lokal di komputer user lewat ComfyUI + SDXL (tanpa API key, GPU NVIDIA ≥6 GB). Use when the user needs images, backgrounds, characters, props, or "aset" for a video, asks for "bikinin latar", "bikin karakter", "prompt Gemini buat aset", "generate gambar", "hapus background", "potong karakter", or when the video skill needs assets the user does not have yet.
---

# gambar (kontenkit)

> **Folder skill ini hanya untuk dibaca.** Jangan mengubah, menambah, atau menghapus file di dalam folder skill/plugin kontenkit (kode mesin, renderer, referensi, SKILL.md), dan jangan commit ke repo kontenkit, kecuali user **secara eksplisit** meminta mengubah kontenkit itu sendiri ("tambahin fitur X ke kontenkit", "update skill-nya"). Permintaan konten (video, maskot, logo, branding, banner, foto profil) **bukan** izin mengubah skill, walaupun hasilnya butuh tampilan yang belum ada. Kalau fitur yang ada tidak cukup: kerjakan dengan pilihan yang ada, atau salin bagian yang perlu ke folder kerja proyek user lalu ubah salinannya, dan tawarkan fiturnya ke user sebagai usulan untuk kontenkit.

Tahap aset dalam alur kontenkit (**script → voice → gambar → video**). Skill ini mengubah daftar aset yang dibutuhkan cerita (latar, karakter, props, momen) jadi file yang siap dipakai skill `video`.

## Pilih sumber aset

Kalau user belum menyebut caranya, **tanya** dengan pilihan (pakai tool pertanyaan pilihan ganda kalau tersedia). Boleh dicampur per aset (mis. latar dari Gemini, props dari foto sendiri).

| Pilihan | Cocok kalau | Kualitas | Kerja user |
|---|---|---|---|
| **Aset sendiri** | user sudah punya gambar/foto/karakter dari proyek lain | sesuai asetnya | kirim file |
| **Prompt Gemini** (Nano Banana / Flow) | mau hasil paling bagus dan tokoh paling konsisten | terbaik, bisa sheet pose lengkap (jalan, lari, duduk) | generate + download tiap gambar |
| **Generate lokal** (ComfyUI + SDXL) | punya GPU NVIDIA ≥6 GB, mau otomatis tanpa biaya | di bawah Gemini, wajah kurang konsisten, tanpa sheet pose | hampir nol setelah terpasang |

Dari daftar aset, tandai yang **sudah ada** (cari dulu di folder kerja user) supaya user tidak membuat ulang.

## Aset sendiri

- Latar: PNG/JPG; skill `video` menskalakan dan memotongnya sendiri. Untuk 9:16 pilih gambar tegak.
- Karakter / props yang latarnya tidak polos: hapus latarnya (lihat "Hapus latar" di bawah), lalu ikuti format puppet di `../video/engines/puppet/references/puppets.md` (karakter) atau bagian "Props" di `../video/engines/puppet/references/story-schema.md` (benda).
- Jangan pakai gambar yang jelas milik orang lain (karakter franchise, foto artis, logo merek) kecuali user menyatakan punya haknya.

## Prompt Gemini

`references/prompt-gemini.md` berisi kunci gaya, template prompt sheet karakter (green screen, figur terpisah, satu baris), latar, lapisan parallax, dan momen, beserta cek hasil dan kalimat perbaikan.

1. Tanyakan gaya visual kalau belum jelas (ilustrasi sinematik, anime, kartun 2D, 3D lucu, semi-realis) dan pakai **satu blok STYLE yang sama** untuk semua aset satu video/seri.
2. Tulis `<slug>-prompt.md`: prompt yang sudah terisi lengkap untuk tiap aset yang belum ada, dikelompokkan (karakter, latar, props, momen), dengan nama file dan folder tujuan tiap gambar.
3. **Berhenti dan serahkan ke user.** User mungkin membuka sesi dari HP: tampilkan prompt-nya di chat dalam blok kode, jangan hanya menyebut path file.
4. Setelah user selesai: rename file dari HP (`IMG_xxxx`) sesuai daftar, potong sheet karakter (`puppet-cut.mjs`), props (`prop-cut.mjs`), dan lapisan (`layer-cut.mjs`) — semuanya di folder mesin skill `video` — lalu cek `_debug.png`.

## Generate lokal (ComfyUI + SDXL)

Server lokal di `http://127.0.0.1:8188`, tanpa API key dan tanpa biaya per gambar. Base directory skill ini berisi `scripts/gen.mjs` (generate, img2img, inpaint, hapus latar) dan `references/setup.md` (pasang ComfyUI + model). Script puppet otomatis ada di mesin puppet: `../video/engines/puppet/scripts/gen-puppet.mjs`.

### Sebelum mulai

1. Server tidak perlu dinyalakan manual: `gen.mjs` (dan `gen-puppet.mjs`) menyalakan ComfyUI portable sendiri kalau belum jalan (±10–20 dtk), lalu membiarkannya jalan untuk panggilan berikutnya. Folder dicari dari `--comfy-dir`, env `COMFY_DIR`, lalu `D:/kontenkit-ai`, `C:/kontenkit-ai`, `~/kontenkit-ai`. Server memakai memori GPU; matikan kalau user butuh GPU-nya untuk hal lain.
2. Kalau ComfyUI atau modelnya belum terpasang, ikuti `references/setup.md`. Download ±16 GB: **minta izin user dulu** (sebut nama file, sumber, ukuran).
3. Tidak punya GPU NVIDIA ≥6 GB → jangan pasang; tawarkan pilihan Prompt Gemini.

### Model

| `--model` | Isi | Cocok untuk | Waktu/gambar (RTX 3050 6 GB) |
|---|---|---|---|
| `sdxl` (default) | SDXL base + LoRA Lightning 8 langkah | latar ilustrasi/semi-realis, benda, gambar awal klip | ±25–55 dtk |
| `anime` | Animagine XL 4.0, 25 langkah | aset gaya anime; karakter (lebih patuh "badan utuh") | ±40–60 dtk |

Model anime membaca **tag** (`1girl, solo, full body, hijab, white background, masterpiece, high score, great score, absurdres`); SDXL membaca **kalimat** bahasa Inggris. Jangan tulis nama tokoh/franchise atau gaya seniman sungguhan.

### Latar

```bash
node <skill-dir>/scripts/gen.mjs --model sdxl --size 9:16 --out <folder-aset>/bg/kafe-siang.png \
  --prompt "digital illustration of a cozy small Indonesian coffee shop interior in the afternoon, wooden tables and chairs, warm sunlight through the window, plants, empty, no people, detailed background art, vertical composition"
```

- `--size 9:16` (832×1216) untuk Shorts/Reels/TikTok, `16:9` (1344×768) untuk YouTube. Skill `video` menskalakan sendiri.
- Selalu tulis `empty, no people` (SDXL) atau `no humans, scenery` (anime): latar dengan orang tidak bisa dipakai.
- Satu latar per lokasi + waktu (`kafe-siang`, `kafe-malam`). Untuk varian dari latar yang sama (malam, hujan), pakai img2img: `--init kafe-siang.png --denoise 0.45 --prompt "... at night, lamps on"`.
- `--count 3` membuat 3 versi (seed berurutan); pilih yang paling bersih, buang sisanya.
- Latar untuk mesin puppet perlu kalibrasi `bg.json` (horizon, person): jalankan `../video/engines/puppet/scripts/bg-calib.mjs <folder-latar>` dan sesuaikan angkanya sampai siluet 1,70 m cocok dengan perabot (`../video/engines/puppet/references/puppets.md` bagian 5).

### Karakter (puppet)

```bash
node <video-dir>/engines/puppet/scripts/gen-puppet.mjs --name sari --model anime --tall 0.9 \
  --desc "1girl, indonesian young woman, light blue hijab, light brown skin, cream long sleeve blouse, long dark green skirt, white shoes" \
  --out <folder-proyek>/puppets
```

Alurnya otomatis: badan utuh di latar putih → latar dihapus (BiRefNet) jadi hijau → leher dan kepala dicari dari siluet → ekspresi `blink, talk, scared, shout, laugh` digambar ulang hanya di area kepala gambar yang sama → `rig-spec.json` → `puppet-cut.mjs`. Sumbernya disimpan di `<folder-proyek>/aset-gen/<nama>/`. Satu karakter ±6 menit.

- `--desc` sama persis untuk karakter yang muncul di beberapa video; simpan `--seed`-nya (tercetak di output) di catatan proyek supaya bisa dibuat ulang.
- `--faces` untuk mengganti daftar ekspresi (`sad`, `smile`, atau deskripsi bebas seperti `surprised-wide-eyes`).
- `--base gambar.png` kalau user sudah punya gambar badan utuh (latar polos terang).
- Cek `_debug.png` dan render `--stills` sebelum dipakai: wajah tiap ekspresi harus menempel di leher tanpa celah, dan karakter tidak terpotong (kalau terpotong, ganti `--seed`).

**Batasan:** puppet ini satu badan dengan ekspresi, gerak mulut, napas, dan gerak geser saat `walk`. Tidak ada frame jalan/lari/pose gambar tangan; SDXL lokal tidak bisa menggambar sheet multi-figur yang konsisten. Kalau cerita butuh pose khusus (menunjuk, jongkok), generate gambar badan baru dengan pose itu lewat `gen-puppet.mjs` dengan nama lain (mis. `sari-jongkok`) dan `--desc` + `--seed` yang sama, lalu pakai sebagai karakter terpisah di scene itu. Wajahnya bisa sedikit beda; cek sebelum dipakai. Butuh pose lengkap → pilihan Prompt Gemini.

### Gaya anime dan lapisan parallax

Pakai `--model anime`. Latar 16:9 dengan tag `no humans, scenery, ... anime background art`. Lapisan parallax: generate latar, lalu objek depan (pohon, pagar) terpisah dengan `white background` dan potong pakai `--cut alpha`. MOOD per genre dari `references/prompt-gemini.md` diterjemahkan jadi tag (mis. romansa: `soft lighting, pastel colors, warm`).

## Hapus latar

```bash
node <skill-dir>/scripts/gen.mjs --cut-only foto.png --out foto-hijau.png        # di atas hijau #00FF00
node <skill-dir>/scripts/gen.mjs --cut-only foto.png --out foto.png --cut alpha  # PNG transparan
```

Berguna untuk props, karakter yang latarnya tidak hijau polos, atau lapisan parallax (`--cut alpha`). Hanya PNG. Butuh ComfyUI lokal; tanpa itu, minta user menghapus latarnya di Gemini ("same image, on one flat solid pure green #00FF00 background").

## Aturan

- Jangan generate wajah orang sungguhan (user, artis, tokoh publik) dari nama; untuk tokoh mirip user, pakai alur Gemini dengan foto milik user sendiri.
- Tanpa gore eksplisit, tanpa konten seksual, tanpa logo/merek (tambahkan `logo` di `--neg` kalau muncul).
- Laporkan ke user: file yang dibuat atau masih ditunggu, sumbernya (sendiri / Gemini / lokal + model + seed), dan berapa lama.
