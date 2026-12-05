# Storyboard (semua mesin)

Video terasa "hidup" kalau tiap beberapa detik ada yang berubah: ukuran shot, arah kamera, aksi tokoh, atau benda yang dipindah. Storyboard memaksa itu dirancang dulu, bukan ditebak saat menulis story. **Tulis storyboard sebelum file story**, simpan di `script/<slug>-storyboard.md`, dan tunjukkan ringkasannya ke user kalau ceritanya baru.

Storyboard ditulis oleh sutradara, bukan juru catat shot: tulis **rencana sutradara** di atas tabel (rasa satu kata, shot ikonik, alat maestro, bentuk suara) dan rancang shot ikoniknya lebih dulu. Lihat `sutradara.md` di folder ini.

## Format

```markdown
# Storyboard — <judul> (<durasi> dtk)

<sumber waktu: baris .srt VO, atau tempo lagu: BPM, 1 bar = 4 × 60/BPM dtk>
<premis satu kalimat>
Rasa: <satu kata> · Shot ikonik: #<n> · Alat maestro: <1–3 + shot> · Suara: <hening di #.., hentakan di #..>

| # | Durasi | Set | Shot | Isi / akting | Benda |
|---|---|---|---|---|---|
| 1 | 1 bar | kamar malam | medium, push | Yusuf duduk melipat kertas, lalu lihat hasilnya. Label nama | kertas → burung |
| 2 | ½ bar | kamar | insert | burung kertas di tangan | burung |
| 3 | 1 bar | kamar | close | lihat burung → senyum malu ke kamera | burung |
```

## Aturan

- **Panjang shot 1–3 detik.** Lebih dari 4 detik hanya untuk pembuka/penutup wide. Video VO: satu baris `.srt` boleh dipecah jadi 2–3 shot.
- **Ukuran shot selang-seling:** wide → close → OTS (dari balik bahu) → insert benda → medium. Jangan tiga shot sama berturut-turut.
- **Satu perubahan kecil per shot:** aksi berganti, ekspresi berubah, kepala menoleh, atau benda pindah tangan. Tokoh yang diam total terlihat seperti patung.
- **Cerita lewat benda dan reaksi:** insert benda → close wajah yang bereaksi. Ini yang membuat penonton paham tanpa dialog.
- **Label nama** di shot pertama tiap tokoh (kalau mesinnya mendukung).
- **Satu puncak.** Kejutan, punchline, atau momen manis terbesar ditaruh sekali, dengan jeda/shot tenang sebelumnya.
- Tokoh orisinal: ambil gaya dan cara bercerita dari video referensi, jangan menyalin tokoh, plot, atau adegan khas kreator lain.

## Video gaya MV dengan lagu

1. **Potong bagian lagu** yang dipakai (biasanya reff) dengan ffmpeg, mulai tepat di ketukan pertama, lalu simpan di `video/<slug>-reff.wav`.
2. **Tempo:** cari BPM lagu (sumber BPM lagu, atau hitung ketukan dalam 15 dtk × 4), lalu hitung 1 bar = 4 × 60/BPM dtk. Cek dengan merender cut pertama dan mendengarkan apakah potongannya jatuh di ketukan.
3. **Durasi shot = ½ atau 1 bar** (sesekali 2 bar untuk wide). Shot terakhir mengisi sisa sampai ujung lagu.
4. Cahaya `kilat` / `move: 'zoom'` di shot yang jatuh di hentakan besar lagu.
5. Lirik lagu **jangan** ditulis di layar atau di naskah. Ingatkan user bahwa lagu berhak cipta yang ditempel sendiri bisa di-mute TikTok; cara amannya video diupload tanpa suara lalu lagunya dipasang lewat **Add sound**.

## Setelah storyboard

Terjemahkan tiap baris jadi satu scene di story mesin yang dipakai (voxel: `shot`, `do`, `lihat`, `pegang`, `benda`, `nama` di `engines/voxel/references/story-voxel.md`). Cek stills di tengah tiap shot, terutama shot OTS (kepala tokoh depan cuma di pinggir frame) dan close-up (tangan tidak menembus kepala, efek tidak menutupi wajah).
