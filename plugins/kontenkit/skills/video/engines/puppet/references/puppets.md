# Puppet: karakter dari aset gambar

Selain karakter yang digambar kode, engine bisa memakai karakter dari gambar buatan user (misalnya hasil generate Gemini di atas green screen). Alurnya: **sheet gambar → spec → `puppet-cut.mjs` → folder puppet → story**.

## 1. Sheet gambar

Semua sheet berlatar **hijau polos `#00FF00`** (tanpa lantai, bayangan, teks), karakter menghadap kanan dengan sudut 3/4, dan tidak ada bagian karakter yang hijau. Satu figur tidak boleh menempel figur lain; potongan dicari sebagai gumpalan piksel terpisah.

| File | Isi | Dipakai sebagai |
|---|---|---|
| `00-karakter.png` | badan utuh di kiri + 6 kepala (grid 3×2) di kanan | ekspresi wajah; badan dasar untuk hantu |
| `01-jalan.png` / `01-gerak.png` | 6 frame satu baris | siklus jalan / gerak hantu (melayang, loncat) |
| `02-lari.png` | 6 frame satu baris | siklus lari |
| `03-pose.png` | 4–6 pose satu baris | pose diam bernama (`point`, `cover`, …) |
| `05-mulut.png` | 6 kepala bentuk mulut | lip-sync saat `talk` |
| `06-diam.png` | 3 pose berdiri santai | badan dasar manusia + `idle1`–`idle3` |
| sheet tambahan | mis. `07-toga.png`, `08-kesurupan.png` | pose atau ekspresi khusus |

Badan dasar manusia sebaiknya `06-diam` pose pertama (lengan turun), karena wajahnya yang diganti-ganti saat ngomong dan ganti ekspresi; badan A-pose di `00` membuat bahu terlihat patah.

## 2. Spec (`rig-spec.json`, satu per karakter)

```json
{
  "name": "amel", "ghost": false, "tall": 0.88,
  "image": "06-diam.png", "body": [0, 0, 968, 1536], "foot": [598, 1476], "torsoZ": 3,
  "parts": { "head": { "poly": [[470,80],[740,80],[740,340],[640,350],[620,368],[545,368],[520,350],[470,340]],
                       "pivot": [580,360], "z": 5, "joint": 48, "keep": 40 } },
  "faces": [
    { "image": "00-karakter.png", "rect": [1012, 0, 1718, 1536], "order": ["neutral","blink","talk","scared","shout","laugh"] },
    { "image": "05-mulut.png", "order": ["m1","m2","m3","m4","m5","m6"], "ref": "m1" }
  ],
  "anims": {
    "walk": { "image": "01-jalan.png", "count": 6, "fps": 9 },
    "run": { "image": "02-lari.png", "count": 6, "fps": 12 },
    "pose": { "image": "03-pose.png", "count": 6, "names": ["point","cover","lookback","phone","backaway","crouch"] },
    "idles": { "image": "06-diam.png", "count": 3, "names": ["idle1","idle2","idle3"] }
  }
}
```

Semua koordinat dalam piksel gambar sumber; path relatif ke file spec.
- `body` — area badan dasar di sheet (supaya figur lain di sheet yang sama tidak ikut).
- `foot` — titik tanah di antara telapak kaki (tengah lebar kaki, dasar sol).
- `parts.head.poly` — area kepala + leher sampai kerah. Baca koordinatnya dari grid: `node puppet-cut.mjs <gambar> --grid --step 50`. `pivot` = pangkal leher. `joint` = radius badan yang tetap utuh di sekitar leher. `keep` = tinggi pita bawah poligon yang tetap tinggal di badan, supaya tidak muncul celah kalau wajah pengganti lebih sempit (hijab, kerah). Untuk hantu tanpa leher jelas (genderuwo), `keep` setinggi poligon = kepala asli tetap ada di bawah wajah pengganti.
- `faces` — kepala-kepala diurutkan kiri→kanan, atas→bawah sesuai `order`, lalu diskalakan supaya lebar bagian atas kepala sama dengan kepala badan dasar. `ref` = kepala acuan skala (default `neutral`).
- `anims` — sheet tanpa `names` = siklus gerak (nama siklus = nama action: `walk`, `run`, `float`, `hop`…); sheet dengan `names` = pose diam bernama. Standar tinggi sama untuk semua karakter: frame tengah (median) sheet `walk` = 97% tinggi berdiri, `run` = 90% (badan condong), sheet lain = 100%. Tiap frame jalan/lari juga disamakan tingginya, supaya badan tidak berdenyut saat melangkah. Jadi karakter tidak membesar/mengecil saat berganti dari diam ke jalan atau pose. Isi `scale` manual hanya untuk sheet yang frame tengahnya bukan figur berdiri (mis. kebanyakan pose jongkok/rebahan).
- `tall` — tinggi relatif terhadap pria dewasa (1.0). Atur supaya pasangan karakter terlihat wajar berdampingan (mis. puncak kepala Amel setinggi hidung–mulut Yusuf ⇒ 0.88).
- `ghost: true` — dihitung hantu: scene jadi horor otomatis, tanpa bayangan kaki, default melayang.

## 3. Potong dan cek

```bash
node <skill-dir>/scripts/puppet-cut.mjs <folder-aset>/<nama>/rig-spec.json --out <folder-puppets>
```

Hasilnya `<folder-puppets>/<nama>/` berisi `rig.json`, PNG potongan, `face-*.png`, `anim-*.png`, dan `_debug.png` (badan di atas abu-abu + garis poligon). Baris `anim scale:` di output menunjukkan skala tiap sheet.

Cek sebelum dipakai:
1. Semua ekspresi ditempel di badan dasar: tidak ada celah abu-abu di leher, rambut/hijab tidak terpotong.
2. Frame siklus berurutan, dan tinggi badan sama saat diam, jalan, lari, dan pose (taruh beberapa versi karakter berjajar dalam satu still).
3. Render story tes pendek dengan latar sungguhan (`--stills` lalu `--no-audio`) dan lihat kaki: harus napak di lantai.

## 4. Di story

```js
puppets: ['../puppets'], backgrounds: ['../aset/set-tempat'],   // set-tempat berisi bg.json
scenes: [
  { dur: 3, bg: 'ruang-belajar', camera: { zoom: [1.45, 1.5], focus: [540, 820] },
    chars: [{ type: 'puppet', name: 'yusuf', x: 0.3, talk: true, light: 'warm' },
            { type: 'puppet', name: 'amel', x: 0.7, face: -1, light: 'warm' }] },
]
```

| Field | Keterangan |
|---|---|
| `name` | nama folder puppet. |
| `action` | `walk`/`run` dengan `to`; nama siklus lain (`float`, `hop`); atau nama pose (`point`, `idle2`, `crouch`, `toga-dadah`…). Tanpa `action` = badan dasar bernapas pelan (hantu: melayang). |
| `talk` | `true` = mulut bergerak (bentuk `m1`–`m6` acak) selama wajah netral. |
| `mood` | `scared`, `shout`, `laugh`, `sleep`, atau nama ekspresi yang ada di puppet (`sad`, `smile`…). |
| `expr` | nama ekspresi langsung, mis. `pos1` untuk wajah kesurupan. |
| `face` | `-1` = hadap kiri (gambar dibalik). Kalau tidak diisi, orang otomatis saling hadap (lihat bagian 9); isi hanya kalau ingin arah lain. |
| `y` | garis kaki = kedalaman. Default 1350 (depan). Di latar gambar yang punya skala, `y` lebih kecil = lebih jauh dan otomatis lebih kecil (mis. 1200 = beberapa meter di belakang). |
| `size` | di latar gambar berskala: pengali, biarkan 1 (ukuran sudah mengikuti pintu/perabot). Di latar tanpa skala: ukuran langsung, ±1.35. Close-up lewat `camera.zoom` + `focus`, bukan `size` raksasa. |
| `light` | `night` (default), `warm`, `none` (siang / latar terang). |

Ekspresi, mulut, dan napas hanya berlaku di badan dasar; pose dan siklus adalah gambar utuh, jadi wajahnya mengikuti gambar pose itu.

**Kecepatan jalan.** Langkah kaki disinkronkan dengan jarak tempuh (satu siklus = 0.8 tinggi badan untuk jalan, 1.4 untuk lari), jadi kaki tidak meluncur. Konsekuensinya, gerak yang terlalu lambat terlihat seperti jalan slow-motion. Dengan tinggi orang ±560 px, jalan normal menyeberangi layar (`x` 0.05 → 0.95) dalam ±2 dtk, lari (−0.15 → 1.15) ±1.4 dtk. Untuk berjalan lalu berhenti, pecah jadi dua scene (jalan, lalu diam di posisi akhir).

## 5. Skala latar gambar (`bg.json`)

Tanpa skala, puppet selalu setinggi `520 × size` px di mana pun, sehingga bisa lebih tinggi dari pintu di latar sempit atau kerdil di aula besar. `bg.json` di folder latar memberi tiap gambar dua angka:

```json
{ "koridor-gedung-c": { "horizon": 1000, "person": 560 },
  "gedung-wisuda":    { "horizon": 960,  "person": 330 } }
```

- `person` — tinggi orang dewasa (px logis) yang kakinya di `y = 1350`. Patokan: daun pintu ±2,1 m (tanpa jalusi/ventilasi di atasnya), meja ±0,75 m, dudukan kursi ±0,45 m, rak toko ±1,8 m; orang 1,7 m ≈ 80% daun pintu.
- `horizon` — `y` titik hilang lantai (garis-garis ubin/dinding bertemu). Tinggi orang turun linear ke nol di garis ini, jadi karakter di `y` 1200 lebih kecil dari yang di 1350.

Kalibrasi cepat: `node <skill-dir>/scripts/bg-calib.mjs <folder-latar> [nama ...]` menggambar tiap latar persis seperti di video, plus garis horizon dan siluet orang 1,70 m di `y` 1200, 1350, dan 1550 (ukurannya pakai rumus engine), lengkap dengan garis tinggi pintu 2,1 m dan meja 0,75 m di sebelah tiap siluet. Hasilnya `<folder-latar>/_calib/<nama>.calib.png`. Lihat gambarnya, ubah `person`/`horizon` di `bg.json`, jalankan lagi sampai siluet cocok dengan pintu dan perabot di dekat kakinya. Cek akhir tetap dengan puppet sungguhan: buat story dengan satu scene per latar, isi dua orang di `y` 1350 dan satu di `y` 1200, render `--stills` di tengah tiap scene, lalu bandingkan dengan pintu dan perabot di dekat kakinya. Naikkan/turunkan `person` sampai pas; geser `horizon` kalau orang yang jauh terlihat terlalu besar/kecil. Latar interior biasa umumnya `person` 520–580, `horizon` ±1000; aula, gerbang, dan halaman jauh lebih kecil (260–330).

**Jangan pakai angka interior untuk latar luar ruangan yang kameranya dekat** (warung, teras, gang). Ukur dari benda di latar. Contoh warung: tinggi meja (±0,9 m) di garis kakinya `y` 1280 kira-kira 310 px. Orang 1,6 m di garis itu berarti ±550 px. Dengan `horizon` 720 didapat `person` ±615. Pakai `horizon` 1000 / `person` 560, orangnya cuma ±450 px, jadi lebih pendek dari 1,5× meja dan kelihatan kerdil dibanding warungnya. Rumus cepat: `person ≈ tinggi_orang_di_y × (1350 − horizon) / (y − horizon)`.

## 6. Duduk di perabot latar

Pose duduk di sheet biasanya ikut menggambar kursi/bangku. Kalau latarnya sudah punya bangku, karakter harus duduk di bangku latar itu, bukan di bangku bawaan gambar. Caranya:

1. Hapus bangku dari pose dengan `node <skill-dir>/scripts/pose-strip.mjs <folder-puppet> sit sitfree x,y x,y ...`. Titik `x,y` (piksel di PNG frame pose itu, mis. `anim-aksi09-0.png`) diletakkan di tiap permukaan bangku yang kelihatan (atas, depan, kaki kiri, kaki kanan). Piksel abu batu yang bersambung dari titik itu dihapus, berikut garis tepinya, lalu cuma potongan terbesar (badannya) yang disimpan. Cek hasilnya di atas latar warna, lalu tambah titik kalau masih ada sisa. Hasilnya didaftarkan di `rig.json` sebagai grup pose sendiri, dengan skala yang sama persis dengan pose aslinya. Engine mengukur grup dari median tinggi frame-nya, jadi grup baru wajib memakai `scale = scale_asli × h_frame / median_grup_asli`.
2. Taruh `x` di tengah bangku latar dan `y` di garis kaki depan bangku (lantai tempat sepatu menapak). Render `--stills` dan geser `y` beberapa px sampai pantat pas di dudukan.

## 7. Memilih pose: lihat gambarnya

Nama pose sering menyesatkan. Contohnya `crouch` bisa berupa meringkuk ketakutan, bukan jongkok nyolok charger. Sebelum menulis story, buat katalog gambar semua pose:

```
node <skill-dir>/scripts/pose-sheet.mjs <folder-puppets> [nama ...] [--out <folder>]
```

Hasilnya `<nama>.png` (semua pose berjajar, 8 per baris) dan `<nama>.txt` (baris/kolom → nama pose). Pilih pose dari gambar itu. Terakhir, cek tiap scene: apakah yang tampil sesuai yang sedang diucapkan VO, dan apakah posenya menggambarkan aksi di kalimat itu.

## 8. Puppet otomatis tanpa Gemini

`scripts/gen-puppet.mjs` membuat puppet dari deskripsi teks dengan generator lokal skill `gambar` (ComfyUI): badan utuh → latar dihapus jadi hijau → kepala dicari dari siluet → ekspresi digambar ulang hanya di area kepala gambar yang sama → `rig-spec.json` dengan `facesAligned` → `puppet-cut.mjs`.

```
node <skill-dir>/scripts/gen-puppet.mjs --name sari --model anime --tall 0.9 --desc "1girl, indonesian young woman, light blue hijab, ..." --out <folder-puppets>
```

`facesAligned` (`{ "scared": "face-scared.png" }`) berisi gambar seukuran `image` dengan figur di posisi yang sama persis; wajahnya diambil dari dalam poligon kepala tanpa diskalakan. Puppet ini tidak punya `anims`, jadi `walk` memakai gerak geser badan dasar. Detail dan batasannya di `../../../../gambar/SKILL.md`.

## 9. Saling hadap

`face` yang tidak diisi diatur otomatis untuk orang (puppet non-hantu yang tidak sedang `walk`/`run` ke `to`):

- Dengan `lookAt`, karakter menghadap tokoh bernama itu, atau ke `x` tertentu (mis. `lookAt: 0.82` untuk lawan bicara yang ada di luar frame close-up).
- Tanpa `lookAt`, karakter menghadap orang terdekat di scene.
- Kalau sendirian, karakter menghadap ke tengah layar.

Close-up satu orang yang sedang ngobrol perlu `lookAt` ke posisi lawan bicaranya di shot lebar, supaya arah pandangnya sama dengan shot sebelum dan sesudahnya.
