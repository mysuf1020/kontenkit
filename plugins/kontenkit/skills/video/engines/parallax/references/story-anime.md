# Story anime

File story berbentuk `window.STORY = {...}` (sama dengan mesin puppet), di-render oleh `renderer/render.mjs`. Semua posisi dalam **pecahan layar** (0–1), jadi satu story bisa di-render ke 16:9 maupun 9:16 dengan sedikit penyesuaian.

## Level story

| Field | Isi |
|---|---|
| `format` | `'yt'` = 1920×1080 (YouTube, default) atau `'short'` = 1080×1920 (Reels/TikTok/Shorts). |
| `fps` | Default 30. |
| `onTwos` | Default `true`: gerak karakter dan partikel ditahan 2 frame (12 gambar/dtk) seperti anime TV. Kamera tetap halus. `false` = semua 30 fps. |
| `grade` | Look default semua scene (lihat tabel grade). Default `day`. |
| `accent` | Warna kata `*bertanda*` di subtitle dan garis judul. Default `#ffd84a`. |
| `handle` | Watermark kanan bawah, mis. `'@akunmu'`; kosongkan kalau user tidak mau watermark. |
| `puppets` | Folder berisi `<nama>/rig.json` hasil `puppet-cut.mjs` (mesin puppet). |
| `backgrounds` | Folder latar (PNG/JPG/WebP), dicari sampai ke subfolder. Boleh berisi `bg.json` (kalibrasi mesin puppet) dan/atau `bg-anime.json`. |
| `images` | Folder ilustrasi momen (key visual layar penuh). |
| `voice`, `music` | Path audio (atau lewat `--voice` / `--music` di CLI). |
| `scenes` | Daftar scene, diputar berurutan. |

Path relatif dihitung dari lokasi file story.

## Scene

| Field | Isi |
|---|---|
| `dur` | **Wajib**, detik. |
| `bg` | Latar: nama gambar (`'koridor'`), objek `{name, pos:[x,y], depth, over}`, atau array lapisan (lihat Parallax). |
| `image` | Ilustrasi momen layar penuh (dari folder `images`), pengganti `bg`. Dipakai untuk close-up wajah, tangan, POV, adegan yang tidak bisa dibangun dari puppet. |
| `fg` | Lapisan depan di atas karakter (PNG transparan): semak, pagar, daun, kabel. Default `depth` 1.35 sehingga bergeser lebih cepat dari latar. |
| `grade` | Look scene ini (menimpa story). |
| `camera` | `{ zoom:[a,b], pan:[a,b], tilt:[a,b], focus:[x,y] }`. `zoom` default `[1, 1.05]`. `pan` / `tilt` dalam pecahan lebar/tinggi (positif = kamera geser kanan/bawah). `focus` = titik yang tetap di tempat saat zoom. Semua bergerak ease-in-out. |
| `chars` | Karakter puppet (lihat bawah). |
| `fx` | Efek: string (`'petals'`) atau objek dengan opsi (`{type:'speedlines', in:1.2, out:2}`). Semua efek boleh punya `in` / `out` (detik dalam scene). |
| `impact` | Array detik. Tiap titik = impact frame anime: 2 frame negatif hitam-putih, kilat putih, layar bergetar 0,45 dtk. Maksimal satu–dua per video. |
| `flash` | Array detik. Kilat putih 0,35 dtk (kilat petir, kamera HP, transisi). |
| `shake` | `true` atau angka kekuatan (1 = sedang). Layar bergetar sepanjang scene. |
| `title`, `subtitle` | Kartu judul di tengah (garis aksen + teks meluncur masuk). |
| `caption` | Teks bawah ala subtitle (otomatis disembunyikan kalau render memakai `.srt`). `*kata*` = warna aksen. |
| `cut` | `true` = masuk tanpa fade dari hitam (potongan keras). |
| `fadeIn`, `fadeOut` | Default 0,3 dtk. Scene sebelum scene `cut` otomatis tanpa fade keluar. |

### Latar dan ukuran karakter (`bg.json` / `bg-anime.json`)

**Jangan tebak angka skala.** Karakter yang terlalu kecil (lebih kecil dari motor, pintu, atau bangku di dekat kakinya) langsung kelihatan janggal. Satu latar cukup dikalibrasi sekali, dan kalibrasinya dipakai dua mesin:

1. Kalau folder latar (atau subfoldernya) sudah punya `bg.json` dari mesin puppet, renderer ini otomatis mengonversinya (posisi kaki, horizon, dan tinggi orang ikut menyesuaikan format 9:16 / 16:9). Arahkan `backgrounds` ke folder induk yang berisi `bg.json`, bukan ke salinan gambarnya saja.
2. Kalau belum ada, kalibrasi dengan `../puppet/scripts/bg-calib.mjs <folder-latar>` (siluet 1,70 m + garis pintu 2,1 m dan meja 0,75 m) dan isi `bg.json`, lihat `../../puppet/references/puppets.md` bagian 5.
3. Renderer mencetak `WARNING: no bg.json / bg-anime.json scale for ...` untuk latar yang dipakai karakter tapi belum dikalibrasi. Jangan render final sebelum peringatan itu hilang.

Karakter tanpa `y` berdiri di garis kaki `base` latar. Close-up lewat `camera.focus` di sekitar kepala (`base − person`), bukan di kaki.

Tanpa data, karakter berdiri dengan kaki di `y` 0.94 (yt) / 0.72 (short) dan tingginya `size` × tinggi layar (default 0.72 / 0.30). `bg-anime.json` (pecahan layar format ini) menimpa `bg.json` untuk latar yang sama; pakai hanya kalau latarnya khusus mesin ini (mis. lapisan parallax):

```json
{ "koridor-malam": { "base": 0.93, "horizon": 0.42, "person": 0.62 },
  "kelas-sore":    { "base": 0.95, "horizon": 0.40, "person": 0.70 } }
```

- `base` — garis lantai default (pecahan tinggi) tempat kaki karakter.
- `person` — tinggi orang dewasa (pecahan tinggi layar) yang kakinya di `base`. Patokan: daun pintu ±2,1 m, orang 1,7 m ≈ 80% tinggi pintu.
- `horizon` — titik hilang lantai. Karakter dengan `y` lebih kecil (lebih jauh) mengecil linear menuju garis ini.

Angka ini berlaku untuk latar ukuran asli tanpa zoom/pan (lapisan `depth` 1). Cek akhir pakai `--stills`: dua orang di `base`, satu di `y` lebih kecil, bandingkan dengan pintu dan benda di dekat kakinya (motor ±1,1 m, bangku ±0,45 m dudukan).

### Parallax

```js
bg: [ { name: 'langit-senja', depth: 0.2, pos: [0.5, 0] },
      { name: 'kota-jauh', depth: 0.5 },
      { name: 'jalan-sekolah', depth: 1 } ],
fg: { name: 'tiang-listrik', depth: 1.4 },
camera: { pan: [-0.05, 0.05] },
```

`depth` 0 = diam (langit sangat jauh), 1 = bidang karakter, > 1 = di depan kamera. Lapisan selain yang paling belakang harus PNG transparan: generate di green screen, lalu potong dengan `scripts/layer-cut.mjs`. Kamera yang bergerak (pan/zoom) membuat lapisan bergeser beda kecepatan — ini yang membuat latar diam terasa hidup. Gambar otomatis diperbesar secukupnya supaya tepi tidak kelihatan saat pan.

`pos: [x, y]` menggeser potongan gambar yang terlihat (0 = kiri/atas, 1 = kanan/bawah). Penting saat memakai latar 9:16 di video 16:9 (atau sebaliknya): pilih bagian gambar yang berisi lantai dan objek penting.

## Karakter (`chars[]`)

Format puppet sama persis dengan mesin puppet (lihat `../../puppet/references/puppets.md`), sehingga aset dipotong dengan `../../puppet/scripts/puppet-cut.mjs`.

| Field | Isi |
|---|---|
| `name` | Nama folder puppet. |
| `x` | Posisi horizontal (pecahan lebar). |
| `to` | Posisi akhir; bergerak dari `x` ke `to` antara `in` dan `out`. Pakai bersama `action: 'walk'`/`'run'` (langkah kaki disinkronkan dengan jarak). |
| `y` | Garis kaki (pecahan tinggi). Default `base` latar. |
| `size` | Dengan `bg-anime.json`: pengali (biarkan 1). Tanpa: tinggi badan sebagai pecahan tinggi layar. |
| `in`, `out` | Kapan muncul/hilang (detik dalam scene). |
| `appear` | `fade` (default), `cut`, `flicker` (berkedip saat muncul, untuk hantu). |
| `action` | `walk`, `run`, siklus lain di sheet (`float`, `hop`), atau nama pose (`point`, `cover`, `idle2`, …). Kosong = badan dasar bernapas. |
| `talk` | `true` = mulut bergerak (lip-flap m1–m6). |
| `mood` / `expr` | Ekspresi: `scared`, `shout`, `laugh`, `sleep`, atau nama wajah di puppet. |
| `face` | `1` hadap kanan, `-1` kiri. Kosong = otomatis: arah jalan, `lookAt`, orang terdekat, atau ke tengah layar. |
| `lookAt` | Nama tokoh atau posisi `x` lawan bicara di luar frame. |
| `light` | `warm` (lampu/pelita/senja), `none` (tanpa pencahayaan grade). Default ikut grade scene. |
| `alpha`, `blur`, `silhouette` | Transparansi, blur (px), atau siluet hitam. |
| `still`, `hover`, `tremble`, `shadow` | Hantu diam total; tinggi melayang pose hantu; gemetar; `shadow: false` mematikan bayangan kaki. |

Karakter di belakang (`y` kecil) digambar lebih dulu. Karakter otomatis diberi rim light sesuai grade, jadi puppet berwarna penuh menyatu dengan latar malam.

## Grade

| Grade | Dipakai untuk |
|---|---|
| `day` | Siang cerah, warna jenuh. Default. |
| `dusk` | Senja/sore: kuning-jingga di atas, ungu di bawah, rim light hangat. |
| `night` | Malam: biru gelap, karakter diredupkan dengan rim light biru. |
| `horror` | Desaturasi, hijau-tosca, kontras tinggi, vignette pekat, grain. Hanya untuk scene yang ada hantu / sedang mencekam. |
| `flashback` | Sepia lembut dengan vignette putih + grain. Kenangan, mimpi, cerita masa lalu. |
| `pastel` | Lembut, sedikit terang, rona pink-biru, rim light pink. Romansa, slice of life, kenangan manis. |
| `vivid` | Warna jenuh dan kontras tinggi. Komedi, fantasi/aksi, momen keren, fakta yang bikin kaget. |
| `none` | Gambar apa adanya. |

## Efek (`fx`)

| Efek | Opsi | Kegunaan |
|---|---|---|
| `speedlines` | `x`, `y` (titik pusat), `count`, `clear` (radius kosong di tengah), `color` | Garis konsentrasi anime: kaget, sadar, momen penting. Pakai warna hitam untuk horor. |
| `rays` | `x`, `y` (sumber), `angle`, `spread`, `count`, `alpha`, `color` (`'r,g,b'`) | Sinar matahari/lampu menembus jendela. |
| `bloom` | `amount` (0–1, default 0.35) | Cahaya berpendar halus di bagian terang (look film anime). |
| `petals`, `leaves`, `dust`, `snow`, `rain`, `embers`, `fireflies` | `count` | Partikel suasana. |
| `vignette` | `amount` | Tepi gelap. |
| `grain` | `amount` (default 0.07) | Butiran film. Otomatis di grade `horror` dan `flashback`. |
| `bars` | `size` (default 0.1) | Letterbox sinematik yang meluncur masuk. |

## CLI

```bash
node <skill-dir>/renderer/render.mjs story.js --stills 2,8,15        # cek dulu
node <skill-dir>/renderer/render.mjs story.js --draft                 # setengah resolusi
node <skill-dir>/renderer/render.mjs story.js --voice vo.wav --music bgm.mp3 --out video.mp4
```

`--voice x.wav` otomatis memakai `x.srt` di sebelahnya sebagai subtitle (`--subs file.srt` untuk SRT lain, `--no-subs` untuk mematikan). Musik diputar berulang dan dikecilkan ke 22% kalau ada VO. Renderer memberi peringatan kalau VO lebih panjang dari story.
