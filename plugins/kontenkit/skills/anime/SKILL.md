---
name: anime
description: Bikin video animasi bergaya anime Jepang untuk genre apa pun (horor, misteri, komedi, romansa, drama, motivasi, fakta, sejarah & legenda, fantasi/aksi) (karakter cel-shading, latar lukisan anime, kamera bergerak, parallax, speed lines, impact frame, kelopak/daun/hujan, bloom, sinar cahaya) dari aset gambar yang user generate sendiri di Gemini — untuk YouTube 16:9 (episode panjang) maupun Shorts/Reels/TikTok 9:16 — lengkap dengan VO, subtitle, musik, dan watermark, di-render jadi MP4 lewat Remotion. Skill ini juga menyiapkan semua prompt aset Gemini (sheet karakter, latar, lapisan parallax, ilustrasi momen) sesuai cerita. Use when the user wants an anime-style video, "gaya anime", animasi anime, anime horor, video anime buat YouTube, or wants to turn a story into anime-looking animation with their own generated assets.
---

# anime (kontenkit)

Mengubah cerita jadi video bergaya anime: **naskah → daftar shot → prompt aset → user generate → potong → story → render**. Gambarnya dibuat user di Gemini; skill ini yang menyiapkan prompt-nya, memotong hasilnya, mengatur shot, efek, dan me-render. Kalau user ingin semua aset dibuat otomatis (tanpa Gemini) dan komputernya punya GPU NVIDIA ≥6 GB, generate dengan skill `gambar` (`--model anime`, lihat `../gambar/SKILL.md`); kualitas dan konsistensi wajahnya di bawah Gemini.

Rasa "anime" datang dari: latar lukisan detail, karakter cel-shading, ilustrasi momen (close-up, POV), kamera yang selalu bergerak pelan, parallax, gerak karakter 12 gambar/dtk (on twos), dan efek khas (speed lines, impact frame, kelopak, sinar). Baca `references/gaya-anime.md` sebelum menyusun shot.

Base directory skill ini berisi:
- `renderer/render.mjs` — renderer Remotion (16:9 atau 9:16). Butuh `npm install` sekali di `renderer/`.
- `scripts/layer-cut.mjs` — membuang green screen dari lapisan parallax / lapisan depan.
- `references/gaya-anime.md` — bahasa visual anime: jenis shot, ritme potongan, grade, efek kejut, horor anime, dan setelan per genre. **Baca sebelum menyusun shot.**
- `references/prompt-gemini.md` — kunci gaya + template prompt untuk sheet karakter, latar, lapisan parallax, dan momen, beserta cek hasil dan kalimat perbaikan. **Baca sebelum menulis prompt.**
- `references/story-anime.md` — semua field story, grade, efek, parallax, `bg-anime.json`, dan opsi CLI. **Baca sebelum menulis story.**
- `examples/contoh-anime.js` — contoh story lengkap.

Karakter memakai format puppet yang sama dengan skill `anim`: sheet hijau dipotong dengan `../anim/scripts/puppet-cut.mjs` (lihat `../anim/references/puppets.md` untuk `rig-spec.json`, cek hasil, dan `pose-sheet.mjs`). Puppet lama (mis. GEDUNG C) juga bisa langsung dipakai.

## Prasyarat (cek sekali per sesi)

```bash
node -v          # >= 18
ffmpeg -version
cd <skill-dir>/renderer && npm install   # kalau node_modules belum ada
```
Chrome/Edge terpasang (atau set `CHROME_PATH`); kalau tidak ada, Remotion mengunduh headless shell sendiri.

## Alur kerja

1. **Pahami permintaan.** Cerita/tema, format (`yt` 16:9 untuk YouTube, `short` 9:16 untuk Reels/TikTok/Shorts), durasi, tokoh. Kalau cuma diberi tema, langsung karang ceritanya.
2. **Naskah + VO.** Pakai skill `script` (Shorts) atau tulis naskah episode (YouTube: per adegan, dialog per tokoh), lalu skill `voice` untuk audio + `.srt`. Kalau VO sudah ada, mulai dari `.srt`-nya.
3. **Daftar shot** (`<slug>-shot.md`): satu baris per scene dengan waktu (dari `.srt`), kalimat VO, jenis shot, dan aset yang dibutuhkan (`bg:` / `puppet:` / `momen:`). Ikuti porsi dan ritme di `gaya-anime.md`. Pakai ulang latar dan momen sebisa mungkin; tiap aset baru = kerja generate untuk user.
4. **Prompt aset** (`<slug>-prompt.md`): dari `prompt-gemini.md`, tulis prompt yang sudah terisi lengkap (deskripsi tokoh, tempat, cahaya, shot) untuk semua aset yang **belum ada**, dikelompokkan: karakter, latar, momen. Sertakan nama file dan folder tujuan tiap gambar, cek hasil, dan kalimat perbaikan. Lalu **berhenti dan serahkan ke user** — user yang generate. Jangan generate gambar sendiri.
5. **Rakit aset** setelah user selesai:
   - Rename file dari HP (`IMG_xxxx`) sesuai daftar.
   - Karakter: tulis `rig-spec.json`, potong dengan `puppet-cut.mjs`, cek `_debug.png` dan katalog pose (`pose-sheet.mjs`).
   - Lapisan parallax / depan: `node <skill-dir>/scripts/layer-cut.mjs <folder-mentah> --out <folder-bg>`.
   - Kalibrasi `bg-anime.json` untuk latar yang dipakai puppet (lihat `story-anime.md`).
6. **Story** `<slug>.js` sesuai `story-anime.md`: `dur` tiap scene mengikuti waktu `.srt`, total ≥ akhir baris terakhir + ±1,5 dtk.
7. **Cek stills** di tengah tiap jenis scene:
   ```bash
   node <skill-dir>/renderer/render.mjs <slug>.js --stills 2,8,15,22
   ```
   Buka PNG-nya dan periksa: karakter napak lantai dan ukurannya wajar terhadap pintu/perabot, menghadap lawan bicara, tidak tertutup subtitle; latar tidak kelihatan tepinya saat pan; grade sesuai suasana. Hapus folder stills setelah selesai.
8. **Render:**
   ```bash
   node <skill-dir>/renderer/render.mjs <slug>.js --voice <slug>.vo.wav --music bgm.mp3 --out <slug>.mp4
   ```
   Kecepatan terukur ±3× durasi video di 1080p (16 dtk video ≈ 50 dtk render). Video YouTube 10 menit ≈ 30 menit: jalankan di background. `--draft` = setengah resolusi untuk cek alur.
9. **Verifikasi:** `ffprobe` durasi + ada stream audio, ambil 2–3 frame (`ffmpeg -ss <t> -i <file> -frames:v 1 cek.png`) termasuk satu di tengah baris subtitle.
10. **Laporkan** path MP4, durasi, dan daftar aset yang masih kurang (kalau ada scene yang sementara memakai aset pengganti).

## Aturan penting

- Gaya harus konsisten: satu blok STYLE yang sama untuk semua aset satu seri. Kalau aset hasil generate melenceng gayanya, minta user perbaiki pakai kalimat perbaikan, jangan dipakai.
- Grade ikut genre (lihat "Per genre" di `references/gaya-anime.md`). Grade `horror` hanya untuk scene yang ada hantu atau sedang mencekam; adegan normal pakai `day` / `dusk` / `night`. Kontras ini yang membuat horornya terasa.
- Maksimal satu–dua `impact` per video, di klimaks.
- Jangan lebih dari 2 scene berturut-turut dengan ukuran shot yang sama.
- Isi adegan harus sesuai kalimat VO yang sedang diucapkan (siapa yang bicara, apa yang dilakukan).
- Konten: seram/menegangkan, bukan sadis. Tanpa gore eksplisit, tanpa bunuh diri, tanpa nama orang nyata sebagai korban, tanpa meniru karakter atau franchise anime yang sudah ada.
- Kalau renderer error (`unknown puppet`, `unknown image`), perbaiki story atau folder aset; ubah renderer hanya kalau user minta efek/fitur baru, lalu uji dengan stills.
