---
name: anim
description: Bikin video animasi pendek 9:16 berbahasa Indonesia — terutama horor, tapi juga genre lain (misteri, komedi, romansa, drama, motivasi, fakta, sejarah, fantasi) dengan latar dan karakter dari aset gambar user — (±90 detik, mengikuti VO) bergaya ilustrasi sinematik — karakter berwarna dengan wajah jelas (sopir truk, kakek, nenek, ibu, bayi, anjing), latar malam (hutan, rumah tua, kuburan, lorong, kamar, jalan, sungai Kalimantan, rumah panggung, kabin truk, gang kampung, sawah, kebun bambu, sumur tua), color grade horor, kabut, petir, hantu (kuntilanak, pocong, kuyang, palasik, leak, wewe gombel, begu ganjang, welthok, sosok bayangan, mata menyala), teks narasi muncul per kata, jumpscare, dan suara horor sintetis — lalu di-render jadi MP4 siap upload Reels/TikTok/Shorts. Use when the user asks for a horror / creepy / misteri / urban legend / cerita seram / kisah hantu animated video, short, reel, or TikTok, or wants to turn a horror story into an animation; also for 9:16 animated videos in other genres (komedi, romansa, storytime, fakta, motivasi, sejarah) when the user has or will generate image assets.
---

# anim (kontenkit)

Mengubah ide cerita (horor secara bawaan, genre lain lewat aset gambar) menjadi video MP4 9:16 lewat tiga tahap: **naskah → file story → render**.
Engine menggambar semuanya dengan kode (canvas di Chrome headless), jadi tidak perlu aset gambar.
Kalau user punya aset gambar sendiri, engine juga bisa memakai **karakter gambar (puppet)** yang dipotong dari sheet green screen dan **latar gambar** (PNG/JPG 9:16) — lihat `references/puppets.md` — serta **benda close-up (props)** seperti HP dengan layar chat, kamera dengan foto di layarnya, atau laptop — lihat bagian "Props" di `references/story-schema.md` (potong sheet-nya dengan `scripts/prop-cut.mjs`).

Base directory skill ini (tempat SKILL.md berada) berisi:
- `scripts/render.mjs` — renderer (butuh `npm install` sekali di `scripts/`)
- `scripts/puppet-cut.mjs` — memotong sheet karakter green screen jadi puppet (`rig.json` + PNG)
- `engine/engine.js` — engine gambar; jangan diubah untuk satu video, cukup tulis file story
- `references/story-schema.md` — **semua** opsi scene, latar, karakter, efek, dan suara. Baca sebelum menulis story.
- `references/puppets.md` — aset karakter gambar: format sheet, spec potong, cek hasil, cara pakai di story, dan kalibrasi skala latar gambar (`bg.json`) supaya ukuran karakter cocok dengan pintu/perabot. Baca sebelum memakai atau membuat puppet.
- `references/horror-writing.md` — struktur cerita horor, hook, dan aturan teks. Baca sebelum menulis naskah horor. Genre lain: struktur dari skill `script` (`references/genre/<genre>.md`).
- `../gambar/SKILL.md` — generate latar dan puppet sendiri di komputer user (ComfyUI lokal, tanpa API key) kalau user tidak punya aset. Karakter otomatis: `scripts/gen-puppet.mjs`.
- `references/genre-visual.md` — setelan story per genre (grade, dengung, vignette, aksen, efek, suara) dan syarat aset untuk genre non-horor. **Baca kalau genrenya bukan horor.**
- `examples/rumah-kosong.js` — contoh story lengkap yang sudah teruji

## Prasyarat (cek sekali per sesi)

```bash
node -v        # >= 18
ffmpeg -version
```
Chrome, Edge, atau Chromium harus terpasang (atau set `CHROME_PATH`).
Kalau `scripts/node_modules` belum ada: `cd <skill-dir>/scripts && npm install`.

## Alur kerja

1. **Pahami permintaan.** Genre (default horor), topik/legenda, durasi (ikut audio VO; standar naskah sekarang minimal 90 detik), handle untuk watermark, warna aksen. Kalau user hanya memberi tema ("bikin video horor tentang pocong"), langsung karang ceritanya — jangan bertanya berlebihan.
2. **Tulis naskah dulu** mengikuti `references/horror-writing.md` (horor) atau file genre dari skill `script` (genre lain): 7–10 scene, satu kalimat pendek per scene. Tampilkan naskahnya ke user secara ringkas (daftar scene + teks) lalu lanjut — tidak perlu menunggu persetujuan kecuali user minta.
3. **Tulis file story** `<folder-kerja>/<slug>.js` (bentuk `window.STORY = {...}`) sesuai `references/story-schema.md`. Pilih latar/karakter/efek yang mendukung tiap kalimat.
4. **Cek visual dengan stills** sebelum render penuh:
   ```bash
   node <skill-dir>/scripts/render.mjs <slug>.js --stills 2,8,15,22,30,40
   ```
   Pilih detik di tengah tiap scene (bukan di awal/akhir — ada fade hitam 0.35 dtk). Buka PNG-nya (Read) dan periksa: teks terbaca dan tidak menabrak karakter, karakter terlihat (tidak tertutup kabut/gelap), komposisi tidak kosong. Perbaiki story lalu ulangi bila perlu. Hapus PNG stills setelah selesai.
5. **Render penuh:**
   ```bash
   node <skill-dir>/scripts/render.mjs <slug>.js            # 1080x1920 30fps + audio
   node <skill-dir>/scripts/render.mjs <slug>.js --draft    # 540x960 24fps, cepat untuk cek alur
   ```
   Render penuh ±1–3 menit untuk 60 detik video. Jalankan di background bila tool mendukung.
   Opsi: `--voice narasi.mp3` (voice-over, ambience otomatis dikecilkan), `--music musik.mp3`, `--no-audio`, `--out nama.mp4`, `--subs narasi.srt`, `--no-subs`, `--keep-captions`.

   **Subtitle VO.** Kalau `--voice` dipakai dan ada file `.srt` bernama sama di sebelah audionya (skill `voice` membuatnya otomatis: `x.vo.wav` → `x.vo.srt`), subtitle yang sinkron dengan suara ikut di-burn ke video. Teks `caption` per scene otomatis disembunyikan supaya tidak dobel (`--keep-captions` untuk tetap menampilkannya, `--no-subs` untuk mematikan subtitle). `--subs file.srt` memakai SRT lain, termasuk yang diedit tangan; `*kata*` di SRT jadi warna aksen.
   Saat membuat video dari VO yang sudah ada, baca `.srt`-nya dulu dan atur `dur` tiap scene mengikuti waktu narasinya, dengan total durasi story ≥ akhir baris SRT terakhir + ±1,5 dtk. Renderer memberi peringatan kalau narasi lebih panjang dari story.
6. **Verifikasi hasil:** cek durasi dengan `ffprobe -v error -show_entries format=duration -of csv=p=0 <file>.mp4`, lalu ambil 1–2 frame (`ffmpeg -ss 20 -i <file>.mp4 -frames:v 1 cek.png`) untuk memastikan render tidak rusak. Kalau pakai subtitle, ambil frame di tengah salah satu baris SRT dan pastikan teksnya muncul.
7. **Lapisan 3D (opsional).** `remotion/render3d.mjs` menaruh lapisan three.js (lewat Remotion) di atas MP4 yang sudah jadi:
   - intro 3D menggantikan scene kartu judul (lorong, hutan, kuburan, atau jalan malam dengan kamera maju dan hantu berkedip di kejauhan), judul dan subjudul diambil dari scene pertama story;
   - debu melayang dengan kedalaman sepanjang cerita, dijauhkan dari pita subtitle;
   - end card 3D berisi handle setelah video selesai (default 2,5 dtk).
   ```bash
   cd <skill-dir>/remotion && npm install      # sekali
   node <skill-dir>/remotion/render3d.mjs <slug>.mp4 --story <slug>.js --out <slug>-3d.mp4
   node <skill-dir>/remotion/render3d.mjs <slug>.mp4 --story <slug>.js --stills 1,4,7.5,40   # cek dulu
   ```
   Latar 3D dan hantunya dipilih otomatis dari `bg` dan `chars` di story (`--env corridor|forest|graveyard|road`, `--ghost kunti|pocong|shadow` untuk memaksa). Render ±6–7 menit per video 90 detik. Pakai Chrome yang terpasang dengan WebGL lewat ANGLE. Lisensi Remotion gratis untuk perorangan dan tim kecil; perusahaan besar perlu lisensi berbayar (remotion.pro).
8. **Laporkan** path MP4, durasi, dan naskah final. Sarankan voice-over (rekam sendiri / TTS) bila user ingin narasi suara — renderer hanya membuat ambience dan efek suara, bukan suara manusia.

## Aturan penting

- Semua teks di layar berbahasa Indonesia santai; maksimal ±14 kata per scene. Tandai 1–3 kata kunci dengan `*bintang*` (jadi warna aksen).
- Durasi scene ≥ (jumlah kata ÷ 3.2) + 1.5 detik supaya teks sempat terbaca.
- Maksimal **satu** jumpscare (atau kejutan besar lain: punchline zoom, twist) per video, letakkan di puncak (±70–85% durasi), bukan di detik awal. `scare` hanya untuk horor.
- Genre non-horor: `grade: false`, `drone: false`, `vignette` sesuai `references/genre-visual.md`, latar dan karakter dari aset gambar.
- Variasikan latar dan kamera: jangan lebih dari 2 scene berturut-turut dengan latar + zoom yang sama.
- Jaga konten: seram/menegangkan, bukan sadis. Tanpa darah/gore eksplisit, tanpa bunuh diri, tanpa nama orang nyata sebagai korban, dan jangan klaim kejadian fiktif sebagai berita nyata.
- Kalau engine melempar error (`unknown bg`, `unknown character type`, `unknown sfx`), perbaiki story — jangan ubah engine untuk mengakalinya. Ubah engine hanya kalau user minta elemen visual baru, dan uji dengan stills setelahnya.
