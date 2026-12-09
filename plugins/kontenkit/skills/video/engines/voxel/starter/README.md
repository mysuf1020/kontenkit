# Starter gaya video pendek (voxel)

Mesin voxel cuma ngasih tokoh, set, dan kamera. Yang bikin video kelihatan rapi dan konsisten itu **cara pakainya**: setelan bawaan yang sama tiap video, shot pendek, dan subtitle yang waktunya diambil dari file suara. Folder ini isinya cara pakai itu, siap disalin ke proyek.

Tokoh, handle, dan warna di sini cuma contoh. Ganti dengan punya channel kamu sendiri.

## Isi

- `video/lib.mjs`: pembangun cerita. Nilai bawaan gaya (`format`, `look`, aksen, volume musik), set "rumah" `HOME`, tokoh contoh `TOKOH`, kartu penutup `END_CARD`.
- `video/06-kondangan.build.mjs`: contoh jadi, 83 shot untuk 165 detik. Jadi patokan panjang shot, cara nulis subtitle, dan cara ngatur kamera.
- `script/`: naskah dan storyboard contoh yang sama.
- `video/sheet.sh`: bikin lembar kontak (satu frame per shot) dari video yang sudah dirender. Butuh bash dan ffmpeg.
- `video/pauses.mjs`: nyelipin jeda ke file suara.

Contoh ini tidak membawa file suara dan musik, jadi dirender bisu dengan subtitle.

## Cara pakai

1. Salin isi folder ini ke folder proyek kamu (jadi ada `video/`, `script/`, `voice/`).
2. Di `video/lib.mjs`: ganti `TOKOH`, `WARNA_RUMAH`, `handle`, `sign`, dan judul `END_CARD`.
3. Tes contohnya dulu:

```bash
cd video
node 06-kondangan.build.mjs
node <skill-dir>/renderer/render.mjs 06-ujian-kondangan.js --subs ../voice/06-kondangan.vo.srt --out 06-ujian-kondangan-9x16.mp4 --stills 7,13,45,164
```

`<skill-dir>` = folder mesin voxel ini. Lihat still-nya sebelum bikin video sendiri.

## Aturan gaya

- Jangan nulis file story `.js` langsung. Bikin `<slug>.build.mjs` yang manggil `build()` dari `lib.mjs`; file `.js` dan `.srt` dihasilkan dari situ.
- Jangan ubah nilai bawaan di `build()` per video: `format 'short'`, `look 'halus'`, `musicVolume 0.4`. Tokoh utama dan warna channel ditetapkan sekali di `lib.mjs`, lalu dipakai terus.
- Adegan narator ngomong ke kamera pakai `HOME` (set kosong berwarna, `time: 'sore'`). Video ditutup dengan `END_CARD`.
- Butuh benda yang belum ada: susun dari benda yang ada, jangan ubah kode mesin.

## Urutan kerja tiap video

1. Naskah (format seperti `script/06-ujian-kondangan.md`).
2. File suara. Jangan mulai storyboard sebelum suaranya ada.
3. Ukur waktu tiap kalimat dari file suara (whisper), jangan menebak. Hasilnya daftar `SUBS`: `[mulai, selesai, 'teks']`, satu potong pendek per baris (maks ±6 kata), kata kunci ditandai `*bintang*`.
4. Storyboard: satu shot 1 sampai 3 detik, rata-rata sekitar 2 detik. Ukuran shot selang-seling (wide, medium, close, insert benda). Tiap shot ada satu perubahan: akting, benda, atau kamera. Isi shot menunjukkan apa yang sedang diucapkan.
5. Tulis `<slug>.build.mjs`: `SUBS` + daftar shot `[detik_mulai, adegan]`. Durasi shot dihitung otomatis.
6. Render dengan `--voice`, `--subs`, dan `--music`, lalu `bash sheet.sh <slug> <folder_keluaran>` dan lihat semua lembarnya.

## Aturan bingkai

- Tokoh di tengah dan mengisi bingkai. Jangan ada ruang kosong lebar di atas atau di bawah tokoh.
- Muka tidak terpotong tepi layar, subtitle tidak menutupi mulut atau muka.
- Dua tokoh yang ngobrol saling hadap. Yang ngomong `talk: true`, yang dengerin `talk: false`.
- Shot yang melanggar dibenerin di build file, lalu dirender ulang.
