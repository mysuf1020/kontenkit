# Story voxel

File story berbentuk `window.STORY = {...}` (sama dengan mesin lain), di-render oleh `renderer/render.mjs`. Posisi dalam **unit dunia 3D**: 1 unit ≈ 0,64 m, sumbu `x` kiri–kanan, `z` dekat–jauh (makin negatif makin jauh dari kamera). Biasanya cukup memakai titik bernama (`at: 'kursi'`) sehingga tidak perlu angka.

## Level story

| Field | Isi |
|---|---|
| `format` | `'short'` = 1080×1920 (default) atau `'yt'` = 1920×1080. Di `'yt'` kamera menyesuaikan sendiri, story yang sama bisa dipakai untuk dua format: `medium` jadi pinggang ke atas (beberapa tokoh tetap muat), `insert` mengarah ke dada dan benda di tangan kanan tanpa memotong muka, `ots` bergeser supaya muka lawan bicara ada di sepertiga frame, dan kartu `title` pindah ke satu sisi sementara tokoh di sisi lain (`wide` berjudul jadi full shot). Di `'short'` tidak ada yang berubah. |
| `fps` | Default 30. |
| `look` | `'halus'` (default: balok bersudut bulat, wajah kartun halus, cahaya lembut) atau `'piksel'` (kubus tajam bertekstur piksel ala game balok). |
| `time` | Waktu default semua scene: `siang` (default), `sore`, `malam`. |
| `accent` | Warna kata `*bertanda*` di subtitle dan bayangan judul. Default `#ffd84a`. |
| `handle` | Watermark pojok kanan atas, mis. `'@akunmu'`; kosongkan kalau user tidak mau. |
| `subs` | `'kata'` (default: 1–3 kata muncul bergantian, kata yang sedang diucapkan meletup) atau `'baris'` (satu baris utuh). |
| `sign` | Teks default di papan/poster set (papan tulis kelas, poster kamar, neon studio). |
| `cast` | Tokoh (lihat bawah). |
| `voice`, `music` | Path audio (atau lewat `--voice` / `--music`). |
| `musicVolume` | Volume musik 0–1 (default 0,2 kalau ada VO, 0,6 tanpa VO; pakai 1 untuk video gaya MV). |
| `grade` | Warna film: `'cerah'` (default, warna mainan) atau `'horor'` (dingin, pudar, lebih gelap, vignette pekat). Bisa juga per scene. |
| `film` | `false` mematikan lapisan film (look `halus`): glow lembut, warna lebih hidup, vignette, dan blur atas-bawah di shot medium/close. Default menyala. |
| `scenes` | Daftar scene, diputar berurutan. |

## Tokoh (`cast`)

```js
cast: {
  dimas:   { skin: 'sawo', hair: 'jabrik', hairColor: '#2b1d16', shirt: '#f2c14e', pants: '#3d5a99' },
  sari:    { skin: 'terang', hair: 'jilbab', scarf: '#f49ac1', shirt: '#ffffff', pattern: 'hati', skirt: '#6f7fd6' },
  pakbudi: { hair: 'pendek', hairColor: '#3a3a3a', shirt: '#cfe3f5', pattern: 'kemeja', sleeve: 'panjang', extra: ['kacamata', 'kumis'] },
}
```

| Field | Pilihan |
|---|---|
| `skin` | `terang`, `sawo` (default), `gelap`, atau warna hex. |
| `hair` | `pendek` (default), `poni`, `ikal` (tebal bergelombang ala Korea, poni jatuh tak rata di dahi), `jabrik`, `panjang`, `panjangikal` (panjang bergelombang, belah tengah), `panjangpinggang` (lurus sangat panjang, belah tengah), `bob` (sebahu dengan poni rata), `kuncir`, `botak`, `jilbab`. Di look `piksel`, `panjangikal` / `panjangpinggang` digambar seperti `panjang` dan `bob` seperti `poni`. |
| `hairColor` | Warna rambut (default coklat tua). |
| `scarf` | Warna jilbab (kalau `hair: 'jilbab'`). |
| `shirt`, `pattern` | Warna baju; motif `polos` (default), `garis`, `kemeja` (kerah + kancing), `hati`, `bunga` (bunga kecil bertebaran; warna kelopak `motif`, tengahnya `motif2`). |
| `tulisan` | Sablon di dada: `{ teks: 'KATA', warna }` = satu kata tebal (di `kemeja` jadi kecil di dada kiri), atau `{ gambar: 'kucing', warna }` = gambar kepala kucing. |
| `sleeve` | `pendek` (default) atau `panjang`. |
| `pants`, `skirt`, `shoes` | Warna celana; `skirt` = rok dengan warna itu (kaki jadi warna kulit); warna sepatu. |
| `kaos`, `trim` | `kaos: 'oversize'` = kaos longgar (badan lebih lebar dan panjang, lengan sampai siku). `trim` = warna list kontras di ujung kaos dan lengan pendek (mis. `'#d9d9d9'`); di baju bermotif, list hanya di sisi dan belakang. |
| `celana` | `'lebar'` = celana baggy / wide-leg. |
| `sepatu`, `shoes2`, `sole` | `sepatu: 'sneaker'` = sneakers dua warna: `shoes` warna utama, `shoes2` aksen di samping, `sole` warna sol (default putih). |
| `extra` | Daftar: `kacamata`, `kumis`, `peci`, `topi` (warna lewat `hat`), `kalung` (rantai di dada, warna lewat `kalung`), `jam` (jam tangan di tangan kiri, warna lewat `jam`), `bucket` (topi bucket, warna lewat `hat`), `earphone` (warna lewat `earphone`), `anting` (bulat kecil; `anting: 'juntai'` = menjuntai; warna lewat `antingColor`), `tudung` (hoodie: tudung terlipat di punggung, dua tali warna `tali`, kantong depan warna `kantong`). |
| `hantu` | `true` = sosok hantu: tembus pandang, pucat kebiruan, mata cekung gelap dengan titik putih, mulut terbuka, tanpa bayangan. Pakai kulit pucat (mis. `'#b8c0c6'`) dan baju kusam. |
| `scale` | Default 1. 0,8 untuk anak kecil. Jangan diubah untuk orang dewasa. |

## Set dan titik

Set bawaan (semua sudah berskala benar terhadap tokoh):

| Set | Isi | Titik (`spots`) |
|---|---|---|
| `kamar` | kasur, meja belajar + laptop, bangku, jendela, pintu, poster (`sign`) | `tengah`, `pintu`, `jendela`, `kasur` (duduk), `kursi` (duduk) |
| `kelas` | papan tulis (`sign`), meja guru, 3 bangku murid, pintu, jendela | `guru`, `papan`, `tengah`, `pintu`, `bangku1`–`bangku3` (duduk di balik meja, menghadap kamera) |
| `taman` | jalan setapak, pohon, bangku taman, pagar, bunga, lampu, awan | `tengah`, `kiri`, `kanan`, `bangku` (duduk) |
| `jalan` | trotoar, jalan aspal, 4 rumah, tiang listrik, motor, lampu jalan | `tengah`, `kiri`, `kanan`, `pintu1`, `pintu2`, `motor` (duduk di motor) |
| `kota` | trotoar kota, jalan raya, deretan gedung tinggi (jendela menyala kalau `malam`), papan neon (`sign`), halte, mobil, lampu jalan, pot pohon; malam ada bulan dan bintang | `tengah`, `kiri`, `kanan`, `jauh`, `halte` (duduk di bangku halte) |
| `studio` | podcast: panel akustik, neon (`sign`), meja, 3 mic, 3 kursi | `kursi1`–`kursi3` (duduk di balik meja), `tengah` |
| `hutan` | jalan aspal menembus hutan gelap berkabut (horor), satu lampu jalan tua yang berkedip, papan jalan hijau (`sign`, default `ALAS ROBAN`), bulan pucat | `tengah`, `kiri`, `kanan` (di aspal), `pinggir` (bawah lampu, di seberang jalan), `dekat`, `jauh` (di antara pohon) |
| `truk` | kabin truk malam dilihat dari depan: bangku sopir + penumpang, dasbor menyala hijau, setir, pengharum gantung; di jendela belakang hutan dan marka jalan bergerak menjauh (`jalan: false` = truk berhenti) | `sopir`, `penumpang`, `tengah` (semua duduk) |
| `kosong` | lantai + dinding polos warna `color` | `tengah`, `kiri`, `kanan` |

`time: 'malam'` menyalakan lampu kamar/jalan dan membuat jendela gelap; `sore` memberi cahaya jingga dari samping.

## Scene

| Field | Isi |
|---|---|
| `dur` | **Wajib**, detik. |
| `set` | Nama set (default `kosong`). |
| `time` | `siang` / `sore` / `malam` (menimpa story). |
| `sign`, `color` | Teks papan/poster/neon scene ini; warna set `kosong`. |
| `shot` | `wide` (seluruh adegan), `medium` (tokoh dari lutut/badan ke atas, default kalau ada tokoh), `close` (wajah), `ots` (dari balik bahu tokoh `dari`, membidik wajah tokoh `on`; `sisi: 'kiri'` pindah ke bahu satunya), `insert` (close-up benda yang dipegang tokoh `on`), `titik` (close-up titik mana pun di set: `titik: [x, y, z]`, mis. benda di bangku). |
| `on` | Nama tokoh (atau array) yang dibidik. Default semua tokoh di scene. |
| `move` | `push` (maju pelan, default medium/close), `pull`, `orbit` (memutar sedikit, default wide), `pan`, `zoom` (punch-in cepat di awal shot), `static`. |
| `goyang` | Kamera tangan (goyang halus). Default menyala di shot selain `wide`; `false` mematikan, `'kuat'` lebih goyang (kejar-kejaran, kaget). |
| `angle` | Sudut kamera dalam derajat (0 = depan, 30 = dari kanan, -30 = dari kiri). |
| `high` | Ketinggian kamera dalam derajat (default 9 untuk wide, 4 lainnya). Angka kecil (0–2) = low angle, tokoh terlihat lebih "megah". |
| `chars` | Tokoh di scene ini (lihat bawah). |
| `fx` | `confetti`, `hati`, `bintang`, `hujan`, `burung` (kawanan burung terbang melintas di langit), `kupu` (kupu-kupu beterbangan di sekitar tokoh), atau array. |
| `benda` | Benda di set: `[{ jenis, p: [x, y, z], r: [derajat x, y, z], warna, in, out, ke, go }]`. `jenis` sama dengan `pegang`, plus `truk` (truk ukuran asli, menghadap +x, lampu depan menyala), dan bentuk sederhana untuk video penjelasan: `batu` (bongkahan), `kayu` (balok kayu rebah), `tabung` (tabung panjang rebah), `wombat` (hewan balok menghadap +x). Scene yang hanya berisi benda (tanpa tokoh) dibidik ke benda-benda itu, bukan ke tengah set. `in`/`out` = kapan muncul/hilang; `ke: [x, y, z]` + `go: [mulai, selesai]` = benda bergerak (mis. truk lewat: `p: [-16, 0, -1.6], ke: [12, 0, -1.6]`). `skala: [x, y, z]` meregangkan benda; `nyala: 0..1` membuat `kubus` / `bola` / `kertas` berpendar (jendela menyala, lampu lalu lintas). |
| `kabut` | 0–1: kabut makin tebal (set luar ruang). |
| `jarak` | Pengali jarak kamera shot `titik` (default 1; 3–4 untuk papan/benda besar). |
| `jalan` | Set `truk`: `false` = pemandangan di jendela berhenti. |
| `nama` | Label nama tokoh (kotak kecil di kiri, di atas area subtitle): `'Yusuf'` atau `{ teks, ket, warna }`. Pakai di shot pertama tiap tokoh muncul. |
| `title`, `subtitle` | Kartu judul (teks besar meletup + label warna aksen). |
| `caption` | Teks subtitle kalau tanpa `.srt` (otomatis disembunyikan kalau render memakai `.srt`). `*kata*` = warna aksen. |
| `cahaya` | Efek cahaya (look `halus`, satu atau array): `bocor` (light leak hangat bergerak di sudut), `sinar` (sinar matahari dari pojok atas), `bokeh` (bulatan cahaya melayang), `kilat` (kilatan putih di awal scene, untuk potongan yang jatuh di ketukan). |
| `fokus` | `false` mematikan blur atas-bawah di scene ini. |
| `langit` | Warna langit pengganti (mis. `'#b9c0c8'` untuk hari mendung). |
| `awan` | `false` = awan disembunyikan (set `jalan` dan `kota`). |
| `jendela` | Set `kota` malam: bagian jendela gedung yang menyala, 0..1 (default 0,55; 0 = gedung gelap, 1 = semua menyala). |
| `skala` | Membingkai `close` / `medium` untuk tokoh berukuran anak (`scale` di `cast`), mis. `skala: 0.7`. Default 1 = tidak berubah. |
| `lampu`, `lampuKuat` | `lampu: [x, y, z]` = lampu teras hangat di titik itu, supaya muka tetap terbaca di shot luar ruangan malam. `lampuKuat` = kekuatan (default 26). |
| `cut` | `true` = masuk tanpa fade (potongan keras). |
| `fadeIn`, `fadeOut` | Default 0,25 / 0,2 dtk. |

### Tokoh di scene (`chars[]`)

| Field | Isi |
|---|---|
| `name` | Nama tokoh di `cast`. |
| `at` | Titik set (`'kursi'`) atau `[x, z]`. Titik duduk otomatis membuat tokoh duduk. Tanpa `at`: `x` / `z` (default 0, -1). |
| `to`, `go` | Jalan ke titik/`[x, z]` lain; `go: [mulai, selesai]` detik (default sepanjang tampil). Langkah kaki ikut jarak. |
| `then` | Aksi setelah sampai (default `idle`). |
| `in`, `out` | Kapan muncul/hilang (detik dalam scene). |
| `action` | `idle` (napas), `walk`, `run`, `wave`, `point`, `cheer`, `jump`, `think`, `shock`, `sad`, `dance`, `nod`, `shake` (geleng), `facepalm`, `hold` (lihat benda di tangan), `give` (menyodorkan benda), `fold` (dua tangan mengerjakan sesuatu di depan), `shy` (malu, tangan di depan), `peek` (ngintip, badan miring), `look` (celingak-celinguk), `drive` (duduk menyetir, pakai di set `truk`), `tremble` (gemetar ketakutan), `diam` (diam total tanpa napas, kepala sedikit menunduk — untuk hantu), `lambai` (melambai pelan ke samping — hantu di pinggir jalan), `tidur` (tertidur membungkuk ke depan, mata terpejam; di titik duduk jadi rebah ke meja), `nyapu` (menyapu, pakai `pegang: 'sapu'`), `angkatkaki` (kaki kanan diangkat), `rentang` (dua tangan lurus ke samping, diam), `sit`, `sit-talk` (duduk sambil gerak tangan). Aksi apa pun di titik duduk tetap duduk. |
| `do` | Akting di dalam satu shot: `[[detik, aksi, mood?, lihat?], ...]` atau `[{ t, aksi, mood, lihat, pegang }, ...]`. Tiap langkah hanya mengubah yang ditulis; pose berganti halus (0,3 dtk). Contoh: `do: [[0.6, 'shy', 'malu'], [1.4, 'wave', 'senang']]`. |
| `lihat` | Arah kepala (tanpa memutar badan): nama tokoh, `'kamera'`, atau derajat. |
| `pegang` | Benda di tangan kanan: `hp`, `kertas`, `surat`, `burung` (burung kertas), `bunga`, `payung`, `tas` (ransel di punggung), `hpmati` (HP layar mati), `pancing` (joran), `helm`, `kucing` (kucing duduk), `tumbler` (botol minum), `sapu` (sapu lidi; `warnaBenda` mewarnai ujung lidinya), `kubus` dan `bola` (bentuk kecil untuk video penjelasan). `warnaBenda` di `cast` mengganti warnanya. |
| `talk` | `true` atau `[[mulai, selesai], ...]`: mulut bergerak. Dengan VO, besar-kecil mulut mengikuti keras-pelan suara. **Kalau dua tokoh ngobrol di satu scene, beri rentang waktu masing-masing** supaya tidak bicara bersamaan. |
| `mood` | Ekspresi: `biasa`, `senang`, `sedih`, `marah`, `kaget`, `malu`. |
| `face` | `kamera`, `kiri`, `kanan`, `belakang`, derajat, atau nama tokoh lain. Default: arah jalan, lawan bicara terdekat (tiga perempat), atau kamera. |
| `seat` | Tinggi dudukan kalau `x`/`z` manual (titik duduk sudah punya). |

## CLI

```bash
node <skill-dir>/renderer/render.mjs story.js --stills 2,8,15        # cek dulu
node <skill-dir>/renderer/render.mjs story.js --draft                 # setengah resolusi
node <skill-dir>/renderer/render.mjs story.js --voice vo.wav --music bgm.mp3 --out video.mp4
```

`--voice x.wav` otomatis memakai `x.srt` di sebelahnya (`--subs file.srt` untuk SRT lain, `--no-subs` untuk mematikan). Waktu tiap kata di subtitle dibagi rata menurut panjang kata dalam satu baris `.srt`. Musik diputar berulang dan dikecilkan ke 20% kalau ada VO.
