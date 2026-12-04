---
name: klip
description: Bikin video pendek 9:16 dari klip AI image-to-video — gambar awal tiap shot (generate lokal atau Gemini) dihidupkan jadi klip bergerak (Wan 2.2 lokal di GPU user, atau Veo/Kling/Flow yang user jalankan sendiri), lalu dirakit jadi MP4 siap upload dengan transisi whip, gaya grading (tinta = kartun cel hangat ala channel sejarah/cerita AI, horor = dingin, kedip lentera, jumpscare), teks per potongan kalimat, watermark, SFX sintetis, dan VO opsional. Use when the user wants an AI-animated short where characters actually move (walking, hair in the wind, turning heads), "video AI", "image to video", "pakai Veo/Wan/Kling", "animasi kayak channel AI di TikTok", cerita murim/sejarah/legenda/horor gaya kartun dengan gerak halus, or wants to assemble clips they generated elsewhere.
---

# klip (kontenkit)

Video pendek dari **klip AI image-to-video**: tiap shot dimulai dari satu gambar diam, model video membuatnya bergerak 3–8 detik, lalu `rakit.mjs` menyatukan semua klip jadi short 1080×1920 yang sudah di-grading, diberi teks, SFX, dan watermark.

Bedanya dengan skill lain: `anim` menggerakkan puppet 2D dengan kode (murah, konsisten, tapi kaku); `anime` menggerakkan lapisan gambar (parallax). `klip` memakai model video sungguhan, jadi gerak tubuh, rambut, kain, dan kamera terlihat halus, tapi tiap klip pendek dan kadang "berubah bentuk" di akhir.

Isi base directory: `scripts/vid.mjs` (Wan 2.2 lokal lewat ComfyUI), `scripts/rakit.mjs` (rakit dari file cerita JSON), `references/` (setup, prompt, format cerita), `examples/` (murim, murim-horor).

## Alur

1. **Konsep 3–6 shot** (10–20 detik tanpa VO; ikuti panjang VO kalau ada). Satu shot = satu aksi sederhana. Naskah/VO dari skill `script` dan `voice` kalau user mau narasi.
2. **Gambar awal per shot.** Lokal: skill `gambar` (`gen.mjs --model sdxl --size 9:16 --count 3`) dengan blok gaya dari `references/prompt.md`. Atau user generate di Gemini. Buat 3 kandidat per shot, susun lembar kontak (`ffmpeg ... hstack`), lihat, pilih satu, generate ulang yang jelek.
3. **Gerakkan jadi klip.** Pilih mesin (lihat tabel). Prompt gerak per shot dari `references/prompt.md`.
4. **Cek klip**: ambil 6 frame per klip (`select='not(mod(n\,16))',tile=6x1`), lihat. Catat detik mulai berubah bentuk → potong lewat `dur` di file cerita.
5. **Rakit**: tulis `cerita.json` (format di `references/story.md`, contoh di `examples/`), lalu
   ```bash
   node <skill-dir>/scripts/rakit.mjs <proyek>/cerita.json --hp
   ```
   `--hp` juga membuat salinan 720p kecil untuk dikirim ke HP.
6. **Cek hasil**: ambil frame di tiap teks dan transisi, cek `volumedetect` (puncak ≤ 0 dB), baru kirim ke user.

## Mesin video

| Mesin | Siapa yang jalankan | Kualitas | Waktu |
|---|---|---|---|
| **Wan 2.2 TI2V-5B lokal** (`vid.mjs`) | Claude, di GPU user | gerak satu subjek bagus (jalan, nengok, rambut, push kamera); tidak bisa memunculkan tokoh baru; 480×864 | RTX 3050 6 GB: ±7–8,5 menit per klip 3,4 dtk |
| **Veo (Gemini / Flow)** | user, manual | paling halus, bisa kejadian rumit (prajurit muncul dari balik pilar) | ±1–2 menit, kuota akun user |
| Kling / Hailuo / lainnya | user, manual | di antaranya | tergantung layanan |

Default: tanya user mau lokal (gratis, lambat, gerak sederhana) atau Veo (halus, user yang klik). Untuk mesin manual, siapkan paket: gambar awal + `PROMPT-VEO.md` (cara pakai: upload gambar sebagai frame awal, tempel prompt, rasio 9:16, audio boleh mati, download ke `klip/shot1.mp4` dst.), taruh di folder yang bisa dibuka user di HP (iCloud), lalu kirim.

### Wan lokal

```bash
node <skill-dir>/scripts/vid.mjs --image <proyek>/gen/s1.png --out <proyek>/klip/shot1.mp4 --seed 7 \
  --prompt "2D cel-shaded animation, flat colors, clean ink outlines. <aksi>. <kamera>. <suasana>."
```

- Default 480×864, 81 frame (3,4 dtk @24 fps), 20 langkah. `--frames 121` = 5 dtk (±1,5× lebih lama). Jangan naikkan resolusi di GPU 6 GB.
- Draft cepat untuk cek gerak dulu: `--frames 49 --steps 12` (±2 dtk klip, ±3,7 menit di RTX 3050). Klip final pakai default.
- Jalankan di background; satu klip menahan GPU. Render beberapa shot berurutan dalam satu perintah (`&&`).
- Belum terpasang → `references/setup-wan.md` (±9 GB; **minta izin user dulu**, sebut file/sumber/ukuran).
- ComfyUI dinyalakan otomatis (helper bersama dari skill `gambar`).

## Gaya rakit

| `style` | Untuk | Isi |
|---|---|---|
| `tinta` | murim, sejarah, legenda, fakta, cerita umum | grading hangat (hitam cokelat terangkat), bloom tipis, grain ringan, teks kuning outline gelap, angin + nada latar, whoosh tiap transisi |
| `lembut` | hewan lucu, cerita sehari-hari, anak-anak | cerah, warna lebih kaya, bloom lembut, grain tipis, teks putih outline cokelat, kotak musik (`bed: ["sedih"]` untuk adegan sedih) |
| `horor` | hantu, misteri malam | dingin & pudar, kedip lentera, kilat gelap→putih di tiap `hit`, grain lebih tebal, teks putih, dengung yang hilang sesaat sebelum jumpscare |

Gaya horor hanya untuk cerita yang memang horor/hantu.

## Aturan

- Cek setiap klip sebelum dirakit; jangan pakai bagian yang wajah/tangannya berubah bentuk.
- Shot yang hampir diam: beri `push` (zoom pelan) daripada dibuang.
- Watermark default `@seremdikit`; `"watermark": null` untuk mematikan.
- Tanpa wajah orang sungguhan, tanpa gore eksplisit, tanpa logo/merek, tanpa meniru karakter/franchise yang ada.
- Laporkan ke user: mesin, waktu render per klip, bagian yang dipotong dan alasannya, path hasil, dan apa yang belum dicek (mis. audio belum didengar langsung).
