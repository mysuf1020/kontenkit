# Story voxel

File story berbentuk `window.STORY = {...}` (sama dengan mesin lain), di-render oleh `renderer/render.mjs`. Posisi dalam **unit dunia 3D**: 1 unit ≈ 0,64 m, sumbu `x` kiri–kanan, `z` dekat–jauh (makin negatif makin jauh dari kamera). Biasanya cukup memakai titik bernama (`at: 'kursi'`) sehingga tidak perlu angka.

## Level story

| Field | Isi |
|---|---|
| `format` | `'short'` = 1080×1920 (default) atau `'yt'` = 1920×1080. |
| `fps` | Default 30. |
| `look` | `'halus'` (default: balok bersudut bulat, wajah kartun halus, cahaya lembut) atau `'piksel'` (kubus tajam bertekstur piksel ala game balok). |
| `tema` | Gaya rumah (palet semua set dan benda). `mysuf` (default) = **biru** `#2f6df6` (gelap `#1b3f9c`, muda `#bcd2ff`) + aksen kuning `#ffd84a` + krem + hitam. Warna khas cuma di beberapa benda per ruangan, dinding dan lemari tetap krem: kamar (selimut, gorden, kursi, karpet muda, guling dan sandal kuning, poster dan stiker maskot), ruang tamu (sofa, karpet), dapur (tudung saji, bangku), rumah keluarga (atap dan pintu, nomor 26) di set `teras` dan rumah pertama set `jalan`, warung (`WARUNG PAKDE`, tenda biru-putih), gerobak (`BAKSO PAKDE`), angkot (biru strip kuning, trayek `M 26`), layar HP (aplikasi chat karangan sendiri `Ngobrol`, tombol kirim pesawat kertas). Pilihan lain: `tema: 'merah'` (merah `#e23b3b`), `tema: 'netral'` (warna campur seperti sebelum ada tema). `color` di scene tetap menimpa warna utama set itu. |
| `time` | Waktu default semua scene: `siang` (default), `sore`, `malam`. |
| `accent` | Warna kata `*bertanda*` di subtitle dan bayangan judul. Default `#ffd84a`. |
| `handle` | Watermark pojok kanan atas, mis. `'@akunmu'`; kosongkan kalau user tidak mau. |
| `subs` | `'kata'` (default: 1–3 kata muncul bergantian, kata yang sedang diucapkan meletup) atau `'baris'` (satu baris utuh). |
| `sign` | Teks default di papan/poster set (papan tulis kelas, poster kamar, neon studio). |
| `cast` | Tokoh (lihat bawah). |
| `voice`, `music` | Path audio (atau lewat `--voice` / `--music`). |
| `musicVolume` | Volume musik 0–1 (default 0,2 kalau ada VO, 0,6 tanpa VO; pakai 1 untuk video gaya MV). |
| `musik` | Musik latar bikinan mesin sendiri, tanpa file dan tanpa hak cipta orang lain: semua nada disintesis dari gelombang sinus dan noise, melodinya dikarang ulang tiap video dari `title` (judul beda = lagu beda). Pilihan: `ceria` (marimba + bass + ketukan, 116 BPM), `santai` (e-piano lo-fi, 88 BPM), `sedih` (piano arpeggio + pad, 66 BPM), `romantis` (kotak musik + pad, 76 BPM), `tegang` (bass ostinato + detak, 100 BPM), `horor` (dengung rendah + angin + dentuman). Panjangnya ikut video, masuk dan keluar pelan. Kalau `music`/`--music` diisi, file itu yang dipakai. `musikSeed: angka` = ganti lagu tanpa ganti judul. Volume pakai `musicVolume`. |
| `musikJeda`, `duck` | `musikJeda`: `[t0, t1]` atau `[[t0, t1], ...]` mematikan BGM mendadak (fade 0,08 dtk) untuk punchline komedi atau klimaks (bisa di level `STORY` maupun per scene). `duck: false` mematikan auto-ducking BGM saat VO bicara. |
| `suasana` | `false` = matikan suara suasana tempat (di `STORY` atau per scene). Bawaannya: set luar ruang siang = kicau burung, malam = jangkrik, `kota` = dengung jalan raya + klakson sesekali; burung dan jangkrik diam kalau `gerimis`/`hujan`/`badai`. |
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
| `hair` | `pendek` (default), `poni`, `ikal` (tebal bergelombang ala Korea, poni jatuh tak rata di dahi), `jabrik`, `panjang`, `kuncir`, `botak`, `jilbab`. |
| `hairColor` | Warna rambut (default coklat tua). |
| `scarf` | Warna jilbab (kalau `hair: 'jilbab'`). |
| `shirt`, `pattern` | Warna baju; motif `polos` (default), `garis`, `kemeja` (kerah + kancing), `hati`. |
| `sleeve` | `pendek` (default) atau `panjang`. |
| `pants`, `skirt`, `shoes` | Warna celana; `skirt` = rok dengan warna itu (kaki jadi warna kulit); warna sepatu. |
| `kaos`, `trim` | `kaos: 'oversize'` = kaos longgar (badan lebih lebar dan panjang, lengan sampai siku). `trim` = warna list kontras di ujung kaos dan lengan pendek (mis. `'#d9d9d9'`); di baju bermotif, list hanya di sisi dan belakang. |
| `celana` | `'lebar'` = celana baggy / wide-leg. |
| `sepatu`, `shoes2`, `sole` | `sepatu: 'sneaker'` = sneakers dua warna: `shoes` warna utama, `shoes2` aksen di samping, `sole` warna sol (default putih). |
| `badan` | `gendut` = badan lebar dan tebal dengan perut buncit, lengan dan kaki lebih renggang. Tanpa `badan` = badan biasa. |
| `abu`, `hangus` | Daftar zona badan yang berubah abu (`['kepala', 'lenganKiri', 'lenganKanan', 'badan', 'kakiKiri', 'kakiKanan']`). `abu` = Pinjaman (abu polos, bisa kembali), `hangus` = Hangus permanen (abu dengan retakan hitam). Bisa juga diubah bertahap per scene lewat `do`. |
| `extra` | Daftar: `kacamata`, `kumis`, `peci`, `topi` (warna lewat `hat`), `kalung` (rantai di dada, warna lewat `kalung`), `jam` (jam tangan di tangan kiri, warna lewat `jam`), `emas` (perhiasan emas lengkap: dua lapis kalung emas dengan liontin batu hijau, bros emas di depan jilbab, tiga gelang emas bertumpuk di tiap pergelangan, cincin bermata merah). |
| `hantu` | `true` = sosok hantu: tembus pandang, pucat kebiruan, mata cekung gelap dengan titik putih, mulut terbuka, tanpa bayangan. Pakai kulit pucat (mis. `'#b8c0c6'`) dan baju kusam. |
| `scale` | Default 1. 0,8 untuk anak kecil. Jangan diubah untuk orang dewasa. |

## Set dan titik

Set bawaan (semua sudah berskala benar terhadap tokoh):

| Set | Isi | Titik (`spots`) |
|---|---|---|
| `kamar` | kamar yang dihuni: kasur dengan selimut terlipat (warna `color`), bantal, guling dan sandaran, nakas dengan lampu tidur, jam weker, gelas dan HP yang dicas, sandal, lemari dengan jaket tergantung, keranjang cucian, meja belajar + laptop, buku, gelas, tempat pensil, kursi bersandaran, tas, rak dinding (buku, piala, kaktus), lampu hias di atas kasur (nyala kalau `malam`), gorden, jam dinding, jendela, pintu, poster (`sign`) | `tengah`, `pintu`, `jendela`, `kasur` (duduk di ujung kasur), `rebah` (tidur telentang di kasur, pakai `action: 'rebah'`), `kursi` (duduk) |
| `kelas` | papan tulis (`sign`), meja guru, 3 bangku murid, pintu, jendela | `guru`, `papan`, `tengah`, `pintu`, `bangku1`–`bangku3` (duduk di balik meja, menghadap kamera) |
| `taman` | jalan setapak, pohon, bangku taman, pagar, bunga, lampu, awan | `tengah`, `kiri`, `kanan`, `bangku` (duduk) |
| `pemancingan` | kolam pemancingan: tepi rumput dengan bibir batu, air kolam di depan (antara kamera dan tokoh, jadi yang mancing menghadap kamera dan wajahnya kelihatan), teratai, ilalang, riak air, ikan meloncat sesekali, dua kursi lipat, ember berisi ikan, cooler + termos, saung bambu beratap ijuk (kucing oren tidur di lantainya, lampu menyala malam), papan hijau `PEMANCINGAN` (ganti lewat `sign`), pagar bambu, pohon, lampu. | `kursi1`, `kursi2` (duduk di kursi lipat), `tepi1`, `tepi2` (berdiri di bibir kolam), `tengah`, `saung` (duduk di saung), `jalan` |
| `jalan` | trotoar, jalan aspal, 4 rumah yang beda bentuk: **rumah keluarga no. 26** (`pintu1`, warna tema: atap dan pintu biru, kanopi pintu, pagar rendah biru dengan tiang bertopi kuning dan celah di depan pintu, kotak surat kuning, bugenvil di pot, keset, pelat nomor kuning besar, toren kuning), rumah minimalis no. 24 (`pintu2`: atap datar, panel kayu berlajur, pintu garasi gulung), rumah dua lantai no. 28 (balkon dengan pagar besi dan jemuran baju), rumah kayu panggung no. 22 (tangga kayu, jendela berdaun hijau, sangkar burung); tiang listrik, motor matik, lampu jalan. Set `warung` memakai rumah dua lantai dan rumah kayu di sampingnya. | `tengah`, `kiri`, `kanan`, `pintu1`, `pintu2`, `motor` (duduk di motor) |
| `kota` | trotoar kota, jalan raya, deretan gedung tinggi (jendela menyala kalau `malam`) dengan ruko di lantai dasar (fotokopi, kopi, toko, laundry, apotek, bakso), gerobak bakso dengan penjualnya, tiang listrik dan kabel, tong sampah, patok trotoar, zebra cross, lampu penyeberangan yang gantian merah-hijau, plang jalan `JL. MELATI`, selokan dan tutup got, AC di dinding gedung, toren, antena dan parabola di atap, papan reklame aplikasi `NGOBROL` di atap gedung (warna tema), papan `HALTE`, papan neon (`sign`), halte, lalu lintas yang bergerak dan orang lewat (`ramai: false` mematikannya), lampu jalan, pot pohon; malam ada bulan dan bintang | `tengah`, `kiri`, `kanan`, `jauh`, `halte` (duduk di bangku halte) |
| `studio` | podcast: panel akustik, neon (`sign`), meja, 3 mic, 3 kursi | `kursi1`–`kursi3` (duduk di balik meja), `tengah` |
| `hutan` | jalan aspal menembus hutan gelap berkabut (horor), satu lampu jalan tua yang berkedip, papan jalan hijau (`sign`, default `ALAS ROBAN`), bulan pucat | `tengah`, `kiri`, `kanan` (di aspal), `pinggir` (bawah lampu, di seberang jalan), `dekat`, `jauh` (di antara pohon) |
| `truk` | kabin truk malam dilihat dari depan: bangku sopir + penumpang, dasbor menyala hijau, setir, pengharum gantung; di jendela belakang hutan dan marka jalan bergerak menjauh (`jalan: false` = truk berhenti) | `sopir`, `penumpang`, `tengah` (semua duduk) |
| `kosong` | lantai + dinding polos warna `color` | `tengah`, `kiri`, `kanan` |
| `ruangtamu` | ruang tamu rumah: sofa tiga dudukan (warna `color`), meja tamu dengan toples kue dan dua gelas teh, TV di bufet, kipas angin berdiri, jam dinding, tiga bingkai foto, jendela bergorden, roster di atas pintu | `tengah`, `sofa1`, `sofa2`, `sofa3` (duduk), `tv`, `pintu`, `jendela` |
| `dapur` | dapur rumah: kabinet bawah-atas (warna `color`), kompor dua tungku dengan wajan dan panci, bak cuci, rak piring, rice cooker, toples bumbu, kulkas bermagnet, tabung gas hijau, galon, meja makan dengan tudung saji dan dua bangku | `tengah`, `kompor`, `cuci` (dua-duanya menghadap dapur, membelakangi kamera), `kulkas`, `meja1`, `meja2` (duduk berhadapan) |
| `teras` | teras depan rumah (luar ruangan; warna dinding `color`): dua kursi rotan + meja kecil dengan teh dan toples kerupuk, pintu, jendela berteralis, sandal, pot tanaman, sangkar burung, lampu teras (nyala kalau `malam`), rumah keluarga no. 26 yang sama dengan di set `jalan`: pintu biru, keset biru, pagar biru di kiri-kanan dengan tiang bata bertopi kuning, pagar depan rendah di bagian pinggir (tengahnya terbuka), kotak surat kuning, pelat 26 kuning, bugenvil merambat di tiang teras, toren kuning di atap, halaman dan jalan di depan | `tengah`, `kursi1`, `kursi2` (duduk), `pintu`, `pagar`, `jalan` |
| `warung` | warung kelontong (luar ruangan; warna `color`, tulisan spanduk `sign`): etalase dengan toples dan telur, renceng sachet menggantung, rak barang di dalam, tenda bergaris, kulkas minuman, krat botol, tabung gas, bangku panjang dan meja kecil | `tengah`, `beli` (di depan etalase, membelakangi kamera), `penjual` (berdiri di dalam, di balik etalase), `bangku1`, `bangku2` (duduk), `kiri` |
| `kantor` | kantor: dua meja kerja dengan monitor, keyboard, gelas dan kertas, kursi kerja, sekat rendah dengan tempelan catatan, jendela berkerai, AC, papan tulis (`sign`), dispenser galon, printer, pot tanaman (warna karpet `color`) | `tengah`, `meja1`, `meja2` (duduk di balik meja), `galon`, `papan`, `pintu` |

`time: 'malam'` menyalakan lampu kamar/jalan dan membuat jendela gelap; `sore` memberi cahaya jingga dari samping.

## Scene

| Field | Isi |
|---|---|
| `dur` | **Wajib**, detik. |
| `set` | Nama set (default `kosong`). |
| `time` | `siang` / `sore` / `malam` (menimpa story). |
| `hook` | Pembuka 2 detik pertama: teks besar yang kata-katanya menghantam satu per satu di atas gambar, kata di antara `*bintang*` berwarna aksen, kamera otomatis zoom cepat (kecuali `move` diisi) dan ada bunyi dentum. Mis. `hook: 'Gaji *900 ribu* di Jakarta'`. Hilang setelah `hookDur` detik (default 2,2). Pakai di scene pertama; maksimal ±6 kata. |
| `ramai` | Set `kota` hidup secara default: mobil, motor berpenumpang, angkot dan pickup lewat di jalan, orang lalu-lalang di trotoar seberang (terus mengalir antar-cut). `ramai: false` = jalan sepi dengan dua mobil parkir. |
| `bunyi` | Bunyi otomatis mengikuti gambar: shot `layar` membunyikan pesan masuk/terkirim (chat), notifikasi (notif) atau dering (telepon); `hook` berdentum. `bunyi: false` mematikannya di scene itu. |
| `sign`, `color` | Teks papan/poster/neon scene ini; warna set `kosong`. |
| `shot` | `wide` (seluruh adegan), `medium` (tokoh dari lutut/badan ke atas, default kalau ada tokoh), `close` (wajah), `ecu` (extreme close-up wajah untuk komedi/drama), `rendah` (low-angle hero shot), `atas` (high-angle / tampak atas), `ots` (dari balik bahu tokoh `dari`, membidik wajah tokoh `on`; `sisi: 'kiri'` pindah ke bahu satunya), `insert` (close-up benda yang dipegang tokoh `on`), `titik` (close-up titik mana pun di set: `titik: [x, y, z]`, mis. benda di bangku), `layar` (HP dipegang satu tangan mengisi frame supaya chat/telepon/notif terbaca penonton, adegannya diredupkan di belakang; isinya dari `layar` di scene, atau `layar` tokoh `on`/tokoh pertama; HP naik dari bawah frame kecuali scene `cut: true`; pakai ini, bukan `insert`, kalau tulisan di layar harus terbaca). Di shot ini chat hidup: pesan muncul satu per satu sepanjang durasi scene, ada gelembung "sedang mengetik" sebelum pesan `kiri`, pesan `kanan` diketik dulu di kolom bawah, layar bergeser sendiri kalau penuh; telepon berdenyut, kartu notif turun. Atur lewat objek `layar`: `awal: n` (n pesan pertama sudah ada), waktu sendiri per pesan `['kiri', 'isi', 1.4]`, `diam: true` (tanpa animasi). Subtitle otomatis turun sedikit supaya tidak menimpa HP. |
| `on` | Nama tokoh (atau array) yang dibidik. Default semua tokoh di scene. |
| `move` | `push` (maju pelan, default medium/close), `pull`, `orbit` (memutar sedikit, default wide), `pan`, `zoom` (punch-in cepat di awal shot), `whip` (whip-pan cepat 0,28 dtk masuk ke target), `track` (mengikuti tokoh yang bergerak), `snap` (diam lalu zoom cepat di detik `snapAt`), `static`. |
| `goyang` | Kamera tangan (goyang halus). Default menyala di shot selain `wide`; `false` mematikan, `'kuat'` lebih goyang (kejar-kejaran, kaget). |
| `angle` | Sudut kamera dalam derajat (0 = depan, 30 = dari kanan, -30 = dari kiri). |
| `high` | Ketinggian kamera dalam derajat (default 9 untuk wide, 4 lainnya). Angka kecil (0–2) = low angle, tokoh terlihat lebih "megah". |
| `chars` | Tokoh di scene ini (lihat bawah). |
| `fx` | `confetti`, `hati`, `bintang`, `hujan`, `burung` (kawanan burung terbang melintas di langit), `kupu` (kupu-kupu beterbangan di sekitar tokoh), atau array. |
| `benda` | Benda di set: `[{ jenis, p: [x, y, z], r: [derajat x, y, z], warna, in, out, ke, go }]`. `jenis` sama dengan `pegang`, plus `truk` (truk ukuran asli, menghadap +x, lampu depan menyala) dan `mobil` (mobil kota ukuran asli, menghadap +x, warna `warna`, lampu menyala kalau `time: 'malam'`), `angkot` (pintu penumpang terbuka di sisi kiri), `pickup` (bak berisi kardus dan karung) dan `motor` (skuter matik; tokoh bisa duduk di atasnya dengan `seat: 1.2` dan `action: 'drive'`), `motorsport` (motor sport: fairing, lampu LED kembar, garpu emas, nomor balap, knalpot pendek, buntut tinggi; warna `warna`, default merah; tokoh duduk di atasnya di `[x-0.45, z, 1.28, 90]` dengan `action: 'ngebut'` = badan merunduk ke stang), `kucing` (`gaya: 'duduk'` default / `'tidur'` meringkuk bernapas / `'jalan'`, otomatis jalan kalau ada `ke`; corak di `warna`), `ikan` (`gaya: 'tergeletak'` atau `'lompat'` = ikan meloncat dari air tiap beberapa detik, taruh di permukaan air; jenis di `ikan`), semuanya ukuran asli, menghadap +x, warna `warna`. `in`/`out` = kapan muncul/hilang; `ke: [x, y, z]` + `go: [mulai, selesai]` = benda bergerak (mis. truk lewat: `p: [-16, 0, -1.6], ke: [12, 0, -1.6]`). |
| `kabut` | 0–1: kabut makin tebal (set luar ruang). |
| `bunyi` | `false` = matikan semua efek suara otomatis scene itu. Efek otomatis (disintesis mesin, bebas hak cipta): langkah kaki tiap tokoh yang jalan/lari (`to`), `jump` = boing, `shock` = jreng kaget, `cheer` = denting hore, `facepalm` = plak, layar HP (pesan masuk, kirim, notif, dering), `hook` = dug, cuaca (hujan, angin, guntur), suasana tempat (lihat `suasana`). Aksi di langkah `do` juga berbunyi di detiknya. |
| `cuaca` | Cuaca scene (atau di `STORY` untuk semua scene): `mendung` (langit abu, cahaya redup, awan abu lebih banyak), `gerimis`, `hujan` (rintik 3D + garis hujan di lensa, cipratan dan genangan di tanah, langit gelap, kabut), `badai` (hujan deras miring + angin + daun terbang + kilat ganda tiap 4,6 dtk mulai detik 1,2 + guntur), `angin` (daun dan debu terbang, pohon miring bergoyang, awan lebih cepat), `kabut` (kabut tebal putih). Suara ikut otomatis: hujan, angin, guntur (`bunyi: false` mematikan). Hujan, genangan, daun hanya di set luar ruang; di dalam ruangan (mis. `kamar`) cuma terdengar dan kilatnya kelihatan, suara setengah keras. `kabut` scene tetap menimpa ketebalan kabut cuaca. Tips: tokoh di luar saat `hujan`/`badai` kasih `pegang: 'payung'`. |
| `jarak` | Pengali jarak kamera shot `titik` (default 1; 3–4 untuk papan/benda besar). |
| `jalan` | Set `truk`: `false` = pemandangan di jendela berhenti. |
| `nama` | Label nama tokoh (kotak kecil di kiri, di atas area subtitle): `'Yusuf'` atau `{ teks, ket, warna }`. Pakai di shot pertama tiap tokoh muncul. |
| `title`, `subtitle` | Kartu judul (teks besar meletup + label warna aksen). |
| `caption` | Teks subtitle kalau tanpa `.srt` (otomatis disembunyikan kalau render memakai `.srt`). `*kata*` = warna aksen. |
| `cahaya` | Efek cahaya (look `halus`, satu atau array): `bocor` (light leak hangat bergerak di sudut), `sinar` (sinar matahari dari pojok atas), `bokeh` (bulatan cahaya melayang), `kilat` (kilatan putih di awal scene, untuk potongan yang jatuh di ketukan), `garis` (speed lines). |
| `lensa`, `gulir`, `kamera` | `lensa`: FOV kamera dalam derajat (default 40; mis. 56 = lensa lebar lebih dekat untuk duel). `gulir`: kemiringan kamera (derajat). `kamera`: preset sudut bernama (`'hero'`, `'samping'`, `'sampingKiri'`, `'dramatis'`, `'atas'`), tetap bisa ditimpa oleh `angle`/`high`/`gulir`. |
| `dengar` | `true` (di `STORY` atau per scene; non-horor) mengaktifkan reaksi pendengar otomatis: tokoh yang diam menoleh ringan (±25°) setelah 0,4 dtk lawan bicara mulai ngomong dan mengangguk tipis di akhir kalimat (>1,5 dtk). Matikan per tokoh lewat `dengar: false`. |
| `lampu`, `lampuKuat` | `lampu: [x, y, z]` menaruh point light hangat di scene luar ruang (intensitas lewat `lampuKuat`, default 26). |
| `hantam`, `hantamDi` | Detik pukulan mendarat (angka atau array): memicu impact frame, guncangan kamera, dan SFX `hantamBerat` (`hantamDi: [x%, y%]`). |
| `zonaAbu` | Kartu HUD 6-zona di pojok kiri atas (Menetas): `{ pinjaman: [...], hangus: [...], label? }`. |
| `beku` | Bekukan waktu dunia (Detak) di detik `t0` atau rentang `[t0, t1]` sementara kamera tetap bergerak + SFX `detak`. |
| `fokus` | `false` mematikan blur atas-bawah di scene ini. |
| `cut` | `true` = masuk tanpa fade (potongan keras). |
| `fadeIn`, `fadeOut` | Default 0,25 / 0,2 dtk. |

### Tokoh di scene (`chars[]`)

| Field | Isi |
|---|---|
| `name` | Nama tokoh di `cast`. |
| `at` | Titik set (`'kursi'`) atau `[x, z]`. Titik duduk otomatis membuat tokoh duduk. Tanpa `at`: `x` / `z` (default 0, -1). |
| `to`, `go` | Jalan ke titik/`[x, z]` lain; `go: [mulai, selesai]` detik (default sepanjang tampil). Langkah kaki ikut jarak. Selama jalan atau lari badan selalu menghadap arah geraknya, walau `face` diisi (dulu `face: 'kamera'` + `to` bikin tokoh jalan menyamping seperti kepiting); `face` baru berlaku setelah sampai, badan berputar halus 0,3 dtk. `miring: true` = tetap pakai `face` sambil jalan. |
| `then` | Aksi setelah sampai (default `idle`). |
| `in`, `out` | Kapan muncul/hilang (detik dalam scene). |
| `action` | `rebah` (tidur telentang di kasur: badan direbahkan di ketinggian kasur, kepala ke arah bantal, mata tertutup, napas pelan, berselimut, huruf Z melayang; pakai di spot `rebah` set `kamar`; `selimut: '#warna'` ganti warna selimut, `selimut: false` tanpa selimut, `zzz: false` tanpa huruf Z; shot `medium`/`close` otomatis dari atas ujung kasur), `idle` (napas), `walk`, `run`, `wave`, `point`, `cheer`, `jump`, `think`, `shock`, `sad`, `dance`, `nod`, `shake` (geleng), `facepalm`, `hold` (lihat benda di tangan), `give` (menyodorkan benda), `fold` (dua tangan mengerjakan sesuatu di depan), `shy` (malu, tangan di depan), `peek` (ngintip, badan miring), `look` (celingak-celinguk), `drive` (duduk menyetir, pakai di set `truk`), `tremble` (gemetar ketakutan), `diam` (diam total tanpa napas, kepala sedikit menunduk — untuk hantu), `lambai` (melambai pelan ke samping — hantu di pinggir jalan), `sit`, `sit-talk` (duduk sambil gerak tangan), `gendong` (dua tangan memeluk benda di dada, badan bergoyang pelan; dengan `pegang: 'kucing'`), `mancing` (joran dijulurkan ke kolam, menunggu; dengan `pegang: 'pancing'`), `tarik` (strike: joran ditarik ke atas, badan menyentak), `pamer` (mengangkat tangkapan tinggi dengan bangga; dengan `pegang: 'ikan'`), `ngebut` (duduk merunduk di motor sport), `ngetik` (dengan `pegang: 'laptop'`: dua tangan mengetik di laptop, kepala menunduk ke layar), `ngerokok` (dengan `pegang: 'rokok'`: tiap 5 dtk tangan naik ke mulut, bara menyala lebih terang saat diisap, lalu asap dihembuskan ke samping atas, tidak menutupi wajah), `saku` / `sakuKanan` (tangan dimasukkan ke saku celana/jaket sehingga telapak tangan tersembunyi). Aksi apa pun di titik duduk tetap duduk. |
| `do` | Akting di dalam satu shot: `[[detik, aksi, mood?, lihat?], ...]` atau `[{ t, aksi, mood, lihat, pegang, abu, hangus, lirik, reaksi }, ...]`. Tiap langkah hanya mengubah yang ditulis; pose berganti halus (0,3 dtk). Contoh: `do: [[0.6, 'shy', 'malu'], [1.4, 'wave', 'senang']]`. |
| `lirik` | Arah lirikan mata (`'kiri'`, `'kanan'`, `'atas'`, `'bawah'`) tanpa memutar kepala. |
| `reaksi` | Ikon reaksi kartun di samping kepala untuk komedi/santai: `'keringat'`, `'tanya'`, `'seru'`, `'marah'`. |
| `lihat` | Arah kepala (tanpa memutar badan): nama tokoh, `'kamera'`, atau derajat. |
| `layar` | Isi layar `hp` (di tokoh, di langkah `do`, atau di `benda`): `'home'` (default, jam + ikon aplikasi), `'chat'`, `'telepon'`, `'notif'`, atau objek `{ jenis, nama, jam, teks, tanggal, pesan: [['kiri' \| 'kanan', 'isi'], ...] }`, mis. `{ jenis: 'telepon', nama: 'Nyokap' }`. `hpmati` = layar hitam. |
| `pegang` | Benda di tangan kanan: `hp`, `kertas`, `surat`, `burung` (burung kertas), `bunga`, `payung` (selalu tegak di atas kepala, apa pun gerak tangannya), `tas` (ransel di punggung), `kucing` (digendong di depan dada, pakai `action: 'gendong'`; kucing duduk hidup: ekor goyang, kedip, kuping kedut, napas), `pancing` (joran panjang dengan reel dan pelampung; `action: 'mancing'` = joran dijulurkan ke air, tali lurus ke pelampung yang naik-turun; `action: 'tarik'` = joran melengkung ditarik, ikan meronta di ujung tali; aksi lain = joran dibawa tegak), `laptop` (laptop abu dengan stiker `</>` di punggung layar; tertutup dan dikempit di ketiak kiri, atau terbuka di depan badan / di pangkuan kalau duduk saat `action: 'ngetik'`, layarnya berisi baris kode yang bergulir; sebagai `benda` selalu terbuka), `rokok` (sebatang rokok di sela jari, bara menyala, asap tipis naik dari ujungnya), `ikan` (dipegang di ekor, sesekali menggelepar; `action: 'pamer'` = diangkat tinggi; jenisnya `ikan: 'mas' / 'nila' / 'lele'` di tokoh). `warnaBenda` di `cast` mengganti warnanya; untuk `kucing` isinya corak: `oren` (belang oren, default), `abu`, `hitam` (tuksedo), `putih`, `belang` (calico tiga warna), atau kode hex. |
| `talk` | `true` atau `[[mulai, selesai], ...]`: mulut bergerak. Dengan VO, besar-kecil mulut mengikuti keras-pelan suara. **Kalau dua tokoh ngobrol di satu scene, beri rentang waktu masing-masing** supaya tidak bicara bersamaan. |
| `mood` | Ekspresi: `biasa`, `senang`, `sedih`, `marah`, `kaget`, `malu`, `datar` (deadpan), `curiga` (melirik sinis), `nyengir` (senyum lebar bergigi), `nangis` (air mata mengalir), serta ekspresi action (`dingin`, `garang`, `sinis`, `sakit`). |
| `face` | `kamera`, `kiri`, `kanan`, `belakang`, derajat, atau nama tokoh lain. Default: arah jalan, lawan bicara terdekat (tiga perempat), atau kamera. |
| `seat` | Tinggi dudukan kalau `x`/`z` manual (titik duduk sudah punya). |

## Series action: tempat tetap dan benda yang bisa pecah

Set tambahan (semua pakai `sign`, sebagian `color`): `gerbang` (`sign: 'NAMA SEKOLAH|TULISAN KAPUR'`), `lorong`, `gang`, `dewan`, `lingkar`, `mangkrak`, `petakota`, dan enam tempat khas wilayah: `kolonial`, `pabrik`, `stadion`, `pasar`, `dermaga`, `bukit`. Gelombang kedua: `markas` (`sign` = nama kelompok yang sekaligus memilih dandanan: BARA, MAHKOTA, LINTAH, BAYANG, LAMBUNG, RAYU; `color` = warna ban), `sembilan` (`color` = warna cahaya jendela Dewan), `batas` (`sign: 'KIRI|KANAN'`, `color: 'hexKiri|hexKanan'`), `terminal`, `depo`, `jpo`, `kantin` (`sign: 'NASI|MIE|ES'`), `uks`, `kamarapip`. Titik berdiri tiap set ada di `spots` set itu di `Sets.jsx`.

`pecah: [...]` di scene menaruh benda yang bisa pecah. Tanpa `at` benda itu cuma properti biasa.

| Field | Isi |
|---|---|
| `jenis` | `tongkat`, `balok`, `sapu`, `kursi`, `kursiplastik`, `meja`, `bangku`, `krat`, `pot`, `tong`, `papan`, `kaca`, `tembok`, `perancah`, `blok` |
| `p` | `[x, y, z]` titik tengah alas benda |
| `s`, `c`, `c2`, `r` | ukuran `[l, t, d]`, warna, warna kedua, putaran (derajat); semua boleh kosong |
| `at` | detik (waktu scene) benda itu pecah |
| `dari` | `[x, z]` asal hantaman; pecahan terlempar menjauh dari titik ini |
| `kuat` | besar lemparan (bawaan 1) |
| `titik`, `radius` | khusus `tembok`: `[x, y]` di muka tembok dan jari-jari bata yang lepas |
| `tahan` | detik pecahan tinggal sebelum mengecil hilang (0 = tetap) |
| `id` | benih acak; `id` sama = pola pecah sama |

Posisi pecahan dihitung langsung dari waktu, jadi hasil render selalu sama. Di scene berikutnya, benda yang sudah pecah ditulis lagi dengan `id` yang sama dan `at: -5` supaya sisa pecahannya tetap di tempat. Kaca memudar dalam 0,9 detik dan tidak meninggalkan serpihan.

`pegang: 'tongkat' | 'balok' | 'sapu'` menaruh benda itu di tangan. Senjata yang patah di tangan: ganti `pegang` jadi kosong di detik itu lewat `do`, lalu taruh `pecah` di posisi tangan dengan `at` yang sama.

`bekas: [{ jenis: 'debu' | 'retak' | 'lekuk', p: [x, y, z], at, r?, skala?, c?, arah? }]` menaruh bekas pukulan di latar sebagai pengganti darah.

## Series Menetas (makhluk & telur)

- `makhluk: [{ jenis, p: [x, y, z], r?, skala?, gaya?, garis?, ke?, go?, lampu?, in?, out? }]` — makhluk berdiri/bergerak di scene (`lampu: true | angka | { warna, kuat }` menaruh point light dinamis tanpa bayangan).
- `telur: [{ jenis, p, r?, skala?, retak?, goyang?, terang?, mata?, lampu?, in?, out? }]` — telur di scene (`mata`: `0..1` atau `[tMulai, durasi]`, `lampu` sama seperti makhluk).
- `panggil: [{ jenis, p, r?, at, warna? }]`, `tetas: [{ jenis, p, r?, at }]`, `evolusi: [{ dari, ke, p, r?, at }]` — efek pemanggilan, penetasan, dan perubahan wujud.
- Di `chars[]`, `tunggang: i` mendudukkan tokoh di pelana `makhluk[i]`.

## CLI

```bash
node <skill-dir>/renderer/render.mjs story.js --stills 2,8,15        # cek dulu
node <skill-dir>/renderer/render.mjs story.js --draft                 # setengah resolusi
node <skill-dir>/renderer/render.mjs story.js --voice vo.wav --music bgm.mp3 --out video.mp4
```

`--voice x.wav` otomatis memakai `x.srt` di sebelahnya (`--subs file.srt` untuk SRT lain, `--no-subs` untuk mematikan). Waktu tiap kata di subtitle dibagi rata menurut panjang kata dalam satu baris `.srt`. Musik diputar berulang dan dikecilkan ke 20% kalau ada VO.
