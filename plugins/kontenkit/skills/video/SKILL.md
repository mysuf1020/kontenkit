---
name: video
description: Merakit video pendek atau episode berbahasa Indonesia jadi MP4 siap upload (TikTok, Reels, Shorts 9:16 atau YouTube 16:9) untuk genre dan gaya apa pun (horor, misteri, komedi, romansa, drama, motivasi, fakta, sejarah & legenda, fantasi; ilustrasi sinematik, anime, kartun 2D, 3D lucu, claymation) dari naskah, voice-over, dan aset gambar — user memilih mesinnya (puppet 2D yang digerakkan kode, parallax/anime dengan kamera bergerak, 3D kotak-kotak/voxel tanpa aset gambar, atau klip AI image-to-video Wan 2.2 lokal / Veo / Kling) dan pilihan editnya (subtitle dari VO, musik, SFX, watermark, intro/outro 3D, versi HP), termasuk seri bersambung dengan tokoh yang sama tiap episode. Use when the user wants a video, animation, short, reel, TikTok, anime-style video, AI video, "jadiin video", "render", "rakit videonya", "bikin animasinya", "animasi 3D kotak-kotak", "voxel", "karakter mainan blok", "style kayak MV burung", "kayak MV", "pakai lagu ini", "storyboard", "episode berikutnya", or wants to turn a script/VO into an MP4.
---

# video (kontenkit)

> **Folder skill ini hanya untuk dibaca.** Jangan mengubah, menambah, atau menghapus file di dalam folder skill/plugin kontenkit (kode mesin, renderer, referensi, SKILL.md), dan jangan commit ke repo kontenkit, kecuali user **secara eksplisit** meminta mengubah kontenkit itu sendiri ("tambahin fitur X ke kontenkit", "update skill-nya"). Permintaan konten (video, maskot, logo, branding, banner, foto profil) **bukan** izin mengubah skill, walaupun hasilnya butuh tampilan yang belum ada. Kalau fitur yang ada tidak cukup: kerjakan dengan pilihan yang ada, atau salin bagian yang perlu ke folder kerja proyek user lalu ubah salinannya, dan tawarkan fiturnya ke user sebagai usulan untuk kontenkit.

Tahap terakhir alur kontenkit (**script → voice → gambar → video**): naskah, audio VO + `.srt`, dan aset gambar dirakit jadi MP4. Skill ini tidak punya gaya bawaan: mesin, gaya, dan pilihan edit **dipilih user**.

## 1. Kumpulkan bahan

Cari dulu di folder kerja user: naskah `.md` (skill `script`), audio VO + `.srt` (skill `voice`), folder aset (latar, puppet, props, momen), story/episode lama. Kalau yang belum ada adalah:
- naskah → tawarkan skill `script`;
- VO → tawarkan skill `voice`, atau lanjut tanpa VO (teks di layar saja);
- aset gambar → tawarkan skill `gambar` (aset sendiri, prompt Gemini, atau generate lokal). Mesin puppet dengan preset horor dan mesin voxel bisa jalan tanpa aset.

## 2. Tanyakan pilihan ke user

Tanyakan yang belum jelas dari permintaan dalam **satu** pertanyaan pilihan (pakai tool pertanyaan pilihan ganda kalau tersedia, maks. 4 pertanyaan sekaligus). Sertakan rekomendasi berdasarkan genre, aset yang ada, dan GPU user, lalu tandai sebagai saran, bukan bawaan. Jangan tanya ulang pilihan yang sudah disebut user atau tercatat di proyek (mis. file story/seri lama).

**Format:** 9:16 (TikTok/Reels/Shorts) atau 16:9 (YouTube).

**Mesin:**

| Mesin | Cara gerak | Cocok untuk | Butuh | Panduan |
|---|---|---|---|---|
| **Puppet 2D** | karakter potongan digerakkan kode (jalan, napas, ekspresi, gerak mulut), latar diam dengan kamera zoom/pan, efek (kabut, hujan, petir, kedip) | storytime, horor, drama, komedi dengan banyak dialog; produksi cepat dan murah | latar + puppet (atau preset horor bawaan), Chrome | `engines/puppet/PANDUAN.md` |
| **Parallax / anime** | lapisan latar bergerak beda kecepatan, kamera selalu bergerak, ilustrasi momen, speed lines, impact frame | romansa, fantasi/aksi, drama, legenda; gaya anime atau ilustrasi; episode YouTube 16:9 | latar (+ lapisan), puppet, momen | `engines/parallax/PANDUAN.md` |
| **3D kotak-kotak (voxel)** | (kalau user bilang "voxel", "mainan blok", atau gaya MV burung, maksudnya mesin ini — look `halus` memang lebih mirip mainan blok bulat ketimbang kubus Minecraft, tapi tetap mesin voxel kontenkit) tokoh kubus bersudut bulat dengan wajah kartun halus (atau gaya piksel ala game lewat `look: 'piksel'`) di set balok bawaan (kamar, kelas, taman, jalan komplek, kota, hutan malam, kabin truk, studio podcast), kamera 3D bergerak, mulut ikut suara VO, subtitle per kata | komedi, storytime, edukasi, konten anak, podcast animasi, MV, horor | tidak butuh aset gambar; Chrome | `engines/voxel/PANDUAN.md` |
| **Klip AI** | tiap shot = gambar awal yang dihidupkan model video (rambut, kain, tubuh, kamera bergerak halus) | sejarah, legenda, murim, cerita hewan, apa pun yang butuh gerak halus | gambar awal per shot + Wan 2.2 lokal (GPU NVIDIA ≥6 GB, ±8 menit/klip) atau Veo/Kling yang user jalankan sendiri | `engines/klip/PANDUAN.md` |

**Seri bersambung** (tokoh sama tiap episode) bisa di mesin mana pun. Untuk klip AI ada alat khusus `seri/PANDUAN.md`; puppet dan parallax cukup memakai ulang puppet yang sama.

**Gaya visual:** pilih dari yang tersedia di mesin yang dipilih.

| Mesin | Pilihan gaya |
|---|---|
| Puppet | `grade` + `vignette` + `accent` per genre (`engines/puppet/references/genre-visual.md`); preset horor = latar malam bawaan, hantu, dengung, jumpscare |
| Parallax | grade `day` / `dusk` / `night` / `horror` per scene, setelan per genre (`engines/parallax/references/gaya-anime.md`) |
| Voxel | tampilan `look`: `halus` (default, mainan 3D bersudut bulat) / `piksel`; warna tokoh (kulit, rambut/jilbab, baju, aksesori), `tema` (`netral` default / `biru` / `merah`), set, waktu `siang` / `sore` / `malam`, efek `confetti` / `hati` / `bintang` / `hujan` / `burung` / `kupu`, cahaya `bocor` / `sinar` / `bokeh` / `kilat`, akting berganti di dalam shot (`do`), ekspresi komedi/drama (`datar`, `curiga`, `nyengir`, `nangis`), `lirik` & `reaksi` ikon, `dengar: true`, `musikJeda`, benda di tangan/set, horor (`grade: 'horor'`, set `hutan` / `truk`, tokoh `hantu`, kabut), shot `ecu` / `rendah` / `atas` / `ots` / `insert`, gerak `whip` / `snap` / `kamera`, label nama; wajib baca `engines/voxel/references/story-voxel.md` dan `engines/voxel/references/resep-story.md` |
| Klip | `style`: `tinta` (kartun cel hangat), `lembut` (cerah, kotak musik), `horor` (dingin, kedip, jumpscare); gaya gambar awal `3d` / `2d` / `clay` / bebas |

Gaya horor (grade horror, hantu, jumpscare, dengung) hanya untuk cerita yang memang horor; genre lain jangan diberi grade gelap.

**Edit:**

| Pilihan | Isi | Mesin |
|---|---|---|
| Subtitle | dari `.srt` VO (sinkron suara), teks per potongan, atau tanpa; voxel: muncul per kata (default) atau per baris | semua |
| Musik latar | file user (`--music`), musik sintetis bawaan mesin, atau tanpa | semua (klip: `bed`) |
| SFX | efek suara di momen penting | semua |
| Watermark | handle user di pojok, atau tanpa. **Tanya handle-nya**, jangan mengarang. | semua |
| Warna aksen | warna kata kunci `*bintang*` | puppet, parallax, voxel |
| Intro/outro 3D | intro judul 3D + debu + end card berisi handle (`engines/puppet/remotion/render3d.mjs`), set dan hantunya bergaya horor | puppet, horor saja |
| Versi HP | salinan 720p kecil untuk dikirim ke HP | klip (`--hp`); mesin lain lewat ffmpeg |
| Draft dulu | render setengah resolusi untuk cek alur sebelum render penuh | semua |

## 3. Kerjakan dengan panduan mesinnya

Baca `PANDUAN.md` mesin yang dipilih **sebelum** menulis file story/cerita, lalu ikuti alurnya (prasyarat, story, cek stills, render). Di panduan mesin, `<skill-dir>` berarti folder mesin itu. Folder skrip yang butuh `npm install`: `engines/puppet/scripts`, `engines/puppet/remotion`, `engines/parallax/renderer`, `engines/voxel/renderer`.

Aturan yang berlaku di semua mesin:
- **Pikir sebagai sutradara kelas maestro.** Sebelum storyboard, baca `references/sutradara.md`: rencana sutradara (rasa satu kata, shot ikonik, alat maestro, bentuk suara), teknik visual Hitchcock sampai Bong Joon-ho dalam bahasa mesin kontenkit, ritme editing, desain suara, kemasan cover, dan cek sutradara sebelum render final.
- **Storyboard dulu** sebelum menulis story: daftar shot 1–3 dtk dengan ukuran shot selang-seling dan satu perubahan akting/benda per shot, disimpan di `script/<slug>-storyboard.md`. Format, aturan, dan resep video gaya MV dengan lagu (potongan di ketukan) ada di `references/storyboard.md`.
- Isi tiap adegan harus menunjukkan apa yang sedang diucapkan VO saat itu (siapa yang bicara, benda atau sosok yang disebut).
- Durasi scene mengikuti waktu `.srt`; total video ≥ akhir baris terakhir + ±1,5 dtk.
- Maksimal satu kejutan besar (jumpscare, impact, punchline zoom, twist) per video, di puncak.
- Sebelum render final, cek still close-up **resolusi penuh** (bukan `--draft`, bukan contact sheet kecil) dan perbaiki di mesin kalau tokoh terlihat "pecah": garis di sudut, celah sambungan, wajah seperti tempelan, atau efek yang menutupi wajah. Langkahnya ada di `PANDUAN.md` tiap mesin.
- Ukuran karakter wajar terhadap latar (mesin voxel sudah berskala benar dari kode) (orang ±80% tinggi pintu, lebih tinggi dari motor dan meja di dekatnya), kaki napak lantai, dua orang yang ngobrol saling hadap. Skala datang dari `bg.json` per latar, yang dibaca mesin puppet dan parallax: kalibrasi sekali dengan `engines/puppet/scripts/bg-calib.mjs`, **jangan menebak angka**, dan jangan render final selama renderer masih memberi peringatan "no bg.json scale".
- Kalau mesin error karena story salah (`unknown bg`, `unknown puppet`), perbaiki story-nya. Ubah kode mesin hanya kalau user secara eksplisit minta fitur baru untuk kontenkit (lihat aturan folder skill di atas), lalu uji dengan stills.
- Konten: tanpa gore eksplisit, tanpa bunuh diri, tanpa nama orang nyata sebagai korban, tanpa meniru karakter/franchise yang ada, jangan klaim fiksi sebagai berita nyata.

## 4. Cek sebelum bilang selesai

1. `ffprobe` durasi dan pastikan ada stream audio (kalau pakai VO/musik).
2. Ambil frame di tengah beberapa scene dan di tengah satu baris subtitle (`ffmpeg -ss <t> -i <file> -frames:v 1 cek.png`), lalu lihat gambarnya: karakter kelihatan, teks terbaca dan tidak menabrak karakter, watermark sesuai pilihan.
3. Puncak volume ≤ 0 dB (`volumedetect`).

4. Jalankan **cek sutradara** di `references/sutradara.md` bagian 7. Kalau ada detik yang membosankan, perbaiki sebelum melapor.

Laporkan ke user: path MP4, detik yang disarankan jadi cover, (dan versi HP), durasi, mesin dan pilihan yang dipakai, aset yang masih memakai pengganti, dan apa yang belum dicek (mis. audio belum didengar langsung).
