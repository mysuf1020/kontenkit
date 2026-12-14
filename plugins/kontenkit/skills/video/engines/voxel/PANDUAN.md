# Mesin voxel / 3D kotak-kotak (skill video)

Panduan mesin ini dibaca lewat skill `video` (kontenkit). Di sini `<skill-dir>` berarti folder mesin ini, `video/engines/voxel`. Pilihan yang ditanyakan ke user (format, subtitle, musik, watermark) ada di `../../SKILL.md`.

Mesin ini membuat video 3D bergaya kotak-kotak (voxel): tokoh berkepala kubus, set (kamar, kelas, taman, jalan, kota, hutan malam, kabin truk, studio podcast) yang semuanya tersusun dari balok, kamera yang bergerak pelan, dan subtitle besar yang muncul per kata. **Tidak butuh aset gambar sama sekali**: tokoh dan set dibangun dari kode, jadi tahap `gambar` dilewati. Cocok untuk komedi, storytime, edukasi/fakta, slice of life, konten anak, video gaya MV, dan horor (`grade: 'horor'`).

Ada dua tampilan (field `look` di story):
- `halus` (default): balok bersudut bulat seperti mainan (sekilas lebih mirip "karakter mainan blok" daripada voxel kubus, tapi user menyebutnya voxel; contoh hasilnya: mv-burung, alas-roban-3d), wajah kartun digambar halus (mata oval berkilau, alis tipis, pipi merona), permukaan resolusi tinggi, pewarnaan film (AgX), dan bayangan lembut. Pakai ini kalau user minta "HD", "nggak kayak Minecraft", atau gaya animasi kotak-kotak yang rapi.
- `piksel`: kubus tajam dengan tekstur 16×16 piksel dan wajah piksel, mirip game balok.

Di look `halus`, efek cahaya dibuat di lapisan Remotion di atas 3D (post-processing three.js menghasilkan frame hitam di Remotion, jadi jangan dipakai): glow, warna, vignette, dan blur fokus menyala otomatis; per scene bisa ditambah `cahaya: ['bocor', 'sinar', 'bokeh', 'kilat']`.

**Video gaya MV dengan lagu:** potong bagian lagu yang dipakai dengan ffmpeg, ukur tempo (BPM), lalu buat `dur` tiap scene kelipatan bar (1 bar = 4 × 60/BPM detik) supaya potongan jatuh di ketukan, dan pasang `music` + `musicVolume: 1`. Lirik lagu jangan ditulis di layar. Ingatkan user bahwa lagu berhak cipta yang ditempel sendiri bisa di-mute TikTok; cara amannya video diupload tanpa suara lalu lagunya dipasang lewat **Add sound**.

Isi folder:
- `renderer/render.mjs` — renderer Remotion + three.js (9:16 atau 16:9). Butuh `npm install` sekali di `renderer/`.
- `references/story-voxel.md` — semua field story: tokoh (`cast`), set dan titik (`spots`), aksi, ekspresi, kamera, efek, subtitle, CLI. **Baca sebelum menulis story.**
- `references/resep-story.md` — resep script & storyboard 2–3 menit (aturan anti-skip FYP, variasi shot `ecu`/`rendah`/`atas`, `musikJeda`, `dengar`, `lirik`, `reaksi`). **Baca sebelum membuat storyboard.**
- `examples/contoh-voxel.js` — contoh story lengkap (8 scene, 6 set).

## Prasyarat (cek sekali per sesi)

```bash
node -v          # >= 18
ffmpeg -version
cd <skill-dir>/renderer && npm install   # kalau node_modules belum ada
```
Chrome/Edge terpasang (atau set `CHROME_PATH`); kalau tidak ada, Remotion mengunduh headless shell sendiri. WebGL jalan lewat ANGLE, tidak perlu GPU NVIDIA.

## Alur kerja

1. **Pahami permintaan.** Cerita/tema, format (`short` 9:16 default, `yt` 16:9), durasi, tokoh.
2. **Naskah + VO.** Skill `script`, lalu skill `voice` untuk audio + `.srt`. Tanpa VO juga bisa: tulis `caption` per scene.
3. **Tokoh (`cast`).** Satu entri per tokoh: kulit, rambut/jilbab, warna baju, motif, celana, aksesori (lihat `story-voxel.md`). Tanyakan ke user ciri tokoh kalau penting (mis. pakai jilbab, berkacamata); selebihnya pilih warna yang kontras antar tokoh supaya mudah dibedakan.
4. **Storyboard dulu (wajib).** Sebelum menulis story, tulis daftar shot di `script/<slug>-storyboard.md`: nomor, durasi, set, jenis shot, akting di dalam shot, benda (format dan resep MV dengan lagu: `../../references/storyboard.md`). Aturannya:
   - satu shot 1–3 dtk (MV: ½ atau 1 bar lagu, potongan jatuh di ketukan); jarang yang lebih dari 4 dtk kecuali shot pembuka/penutup wide;
   - selang-seling ukuran shot: wide → close → OTS → insert benda → medium, jangan 3 shot sama berturut-turut;
   - tiap shot punya satu perubahan kecil (aksi atau ekspresi berganti lewat `do`, kepala nengok lewat `lihat`, benda dipindah) supaya tokoh tidak terlihat beku;
   - cerita digerakkan benda dan reaksi (insert benda → close reaksi), bukan tokoh berdiri diam;
   - label `nama` di shot pertama tiap tokoh.
5. **Story** `<slug>.js`: satu scene per potongan VO. `dur` mengikuti waktu `.srt`, total ≥ akhir baris terakhir + ±1,5 dtk. Pilih set dan titik (`at: 'kursi'`, `'pintu'`, ...) yang sesuai kalimat VO; tokoh yang sedang bicara diberi `talk` (mulut ikut keras-pelan suara VO) dan biasanya di-`close`.
6. **Cek stills** di tengah tiap scene:
   ```bash
   node <skill-dir>/renderer/render.mjs <slug>.js --stills 1.5,5,9,14
   ```
   Periksa: tokoh kelihatan dan tidak terpotong, ekspresi sesuai, subtitle tidak menutupi wajah, tidak ada area hitam kosong di tepi. Hapus folder stills setelah selesai.
7. **Render:**
   ```bash
   node <skill-dir>/renderer/render.mjs <slug>.js --voice <slug>.wav --music bgm.mp3 --out <slug>.mp4
   ```
   `--draft` = setengah resolusi untuk cek alur.
8. **Verifikasi** sesuai bagian 4 di `../../SKILL.md` (ffprobe, 2–3 frame termasuk satu di tengah subtitle, volume).

**Video horor:** `grade: 'horor'`, set `hutan` / `truk` (atau set lain di `time: 'malam'`), tokoh `hantu: true` dengan aksi `diam` / `lambai`, `kabut`, dan jumpscare sekali di puncak (`shot: 'close'` ke hantu + `move: 'zoom'` + `goyang: 'kuat'` + `cahaya: ['kilat']`). Tampilkan hantu samar dan jauh dulu, makin dekat tiap shot. Paling gampang pakai `musik: 'horor'` (dengung + angin + dentuman bikinan mesin) dan `cuaca`; efek suara gerakan dan suasana sudah otomatis (lihat `musik`, `bunyi`, `suasana` di references/story-voxel.md). Kalau butuh dentuman tepat di detik jumpscare, bisa juga bikin backsound sendiri dengan ffmpeg lalu pasang sebagai `music` (`musicVolume` ±0,7):
```bash
ffmpeg -f lavfi -i "anoisesrc=color=brown:amplitude=0.5:duration=<DUR>" -f lavfi -i "aevalsrc='0.10*sin(2*PI*55*t)*(0.6+0.4*sin(2*PI*0.13*t))+if(between(t,<JS>,<JS>+2),0.9*sin(2*PI*48*t)*exp(-(t-<JS>)*2.5),0):s=48000:d=<DUR>'" -filter_complex "[0]lowpass=f=180,volume=0.6[n];[n][1]amix=inputs=2:normalize=0,loudnorm=I=-26:TP=-2[a]" -map "[a]" -ac 2 <slug>-bed.wav
```
(`<DUR>` = durasi video, `<JS>` = detik jumpscare.)

## Wajib: cek close-up resolusi penuh sebelum render final

Tokoh harus kelihatan satu kesatuan, tanpa "pecah". Sebelum render final, **selalu**:

1. Render still **tanpa `--draft`** di detik shot `close` dan `medium` (minimal satu per tokoh): `--stills 11,25`.
2. Potong area wajah dan badan lalu lihat dalam ukuran asli (mis. `ffmpeg -i t25.png -vf crop=900:1100:90:350 zoom.png`). Contact sheet yang diperkecil menyembunyikan cacat kecil.
3. Periksa, dan perbaiki di mesin (bukan ditutupi di story) kalau ada:
   - garis tipis atau tekstur ketarik di lengkungan sudut kepala/badan;
   - garis gelap atau celah antara kepala dan badan, atau di siku;
   - rambut yang terlihat seperti lempeng terpisah, atau wajah seperti topeng tempel;
   - bayangan bergaris (shadow acne) di permukaan tokoh;
   - blur fokus, bokeh, atau efek (kupu, hati, confetti) yang menutupi wajah;
   - tangan menembus kepala, rambut, atau badan (lambai, mikir, tepok jidat), dan benda yang dipegang menembus tubuh;
   - shot `ots`: kepala tokoh depan cuma di pinggir frame, wajah target kelihatan;
   - tokoh terpotong frame, kaki tidak napak, atau ukuran tidak wajar terhadap pintu/meja.
4. Baru render final setelah semua lolos, lalu lihat lagi satu frame dari MP4 jadinya.

## Aturan penting

- Skala sudah benar dari kode: tokoh 2,7 unit (±1,7 m), daun pintu 3,3 unit (±2,1 m), meja ±1,1 unit, dudukan ±0,7 unit. **Jangan memperbesar/memperkecil tokoh** (`scale`) kecuali memang anak kecil (0,8) atau tokoh raksasa yang disengaja.
- Dua tokoh yang ngobrol otomatis saling hadap (tiga perempat ke kamera). Pakai `face` hanya untuk pengecualian.
- Jangan lebih dari 2 scene berturut-turut dengan `shot` yang sama.
- Gaya kotak-kotak ini umum (voxel); jangan meniru karakter, skin, atau logo game/franchise tertentu, maupun tokoh milik kreator lain. Kalau user memberi video referensi, ambil gaya umumnya (sudut bulat, cahaya lembut, label nama), tokohnya tetap dibuat baru.
- Kalau renderer error (`unknown character`, `unknown spot`, `unknown set`), perbaiki story-nya. Ubah renderer hanya kalau user minta set/aksi baru, lalu uji dengan stills.
