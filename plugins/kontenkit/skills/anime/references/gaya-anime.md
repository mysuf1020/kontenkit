# Bahasa visual anime

Kenapa video "gaya anime" terasa anime padahal gambarnya diam: **potongan shot yang rapat, kamera yang selalu bergerak pelan, latar lukisan yang detail, close-up ekspresi, dan momen kejut yang tajam**. Animasi TV Jepang sendiri hemat gerak (limited animation); yang dijual adalah komposisi dan ritme. Renderer ini meniru trik-trik itu.

## 1. Tiga jenis gambar

| Jenis | Sumber | Porsi | Untuk |
|---|---|---|---|
| Latar (background art) | Gemini, tanpa orang | 40–50% scene | Establishing shot, adegan dengan puppet |
| Puppet di atas latar | Sheet karakter → `puppet-cut` | 30–40% | Jalan, lari, ngobrol, reaksi badan |
| Ilustrasi momen (key visual) | Gemini, adegan lengkap | 20–30% | Close-up mata/wajah, tangan, POV, interaksi fisik, klimaks |

Momen adalah kunci rasa "anime". Puppet tidak bisa berpelukan, menoleh pelan, atau ekstrem close-up mata; satu gambar momen bisa, dan kamera yang mendorong pelan membuatnya hidup.

## 2. Daftar shot

| Shot | Cara bikin | Kapan |
|---|---|---|
| Establishing | Latar luas + `bars` + zoom/pan pelan, tanpa karakter atau karakter kecil (`y` dekat horizon) | Awal episode, pindah tempat |
| Wide / full body | Puppet `size` normal | Jalan, posisi tokoh, blocking |
| Medium / dua orang ngobrol | Puppet + `camera.zoom` 1.4–1.8 dengan `focus` di dada | Dialog |
| Close-up wajah | `zoom` 2.2–3 dengan `focus` di kepala, ATAU ilustrasi momen | Reaksi, kalimat penting |
| Extreme close-up | Ilustrasi momen (mata, mulut, tangan) | Puncak emosi, horor |
| POV | Ilustrasi momen dari sudut mata tokoh | Melihat sesuatu di ujung lorong, layar HP |
| Low angle / dutch | Ilustrasi momen, atau latar dengan `tilt` | Ancaman, hantu |
| Insert (benda) | Ilustrasi momen benda | Petunjuk: kunci, foto, chat |

Aturan: jangan lebih dari 2 scene berturut-turut dengan ukuran shot yang sama. Pola aman: establishing → wide → medium → close-up → (reaksi) → wide.

## 3. Ritme potongan

- Durasi scene 1,5–4 dtk. Dialog: ganti shot tiap ganti pembicara.
- Momen penting boleh ditahan 4–6 dtk dengan zoom pelan (`zoom: [1, 1.12]`) — "hold" anime.
- `cut: true` untuk potongan keras setelah kejutan atau di tengah dialog. Fade hanya untuk ganti tempat/waktu.
- Klimaks: percepat potongan (1–1,5 dtk per scene), lalu satu `impact`, lalu hening (scene gelap 1–2 dtk).

## 4. Membuat gambar diam terasa hidup

- **Kamera selalu bergerak**: zoom 1 → 1.05 minimal; pan pelan untuk latar lebar; dorong cepat (`zoom: [1, 1.3]`) saat kaget.
- **Parallax**: latar 2–3 lapisan + pan. Paling efektif untuk establishing shot dan perjalanan.
- **Partikel**: debu di ruangan, kelopak/daun di luar, hujan, kunang-kunang di malam desa.
- **Cahaya**: `rays` di jendela siang, `bloom` di adegan hangat/romantis.
- **On twos** (default): karakter bergerak 12 gambar/dtk — terasa digambar tangan, bukan game.

## 5. Grade per suasana

- Hidup normal (kampus, rumah, siang): `day` atau `dusk`, warna jenuh, `bloom` tipis. Kontras ini penting: horor terasa lebih seram kalau adegan sebelumnya cerah.
- Malam biasa: `night`.
- Hantu / sedang mencekam: `horror`. Jangan dipakai di semua scene.
- Kenangan/mimpi: `flashback`.

## 6. Efek kejut ala anime

- `speedlines` putih: kaget, sadar, "eh?!". Hitam: ancaman, horor.
- `impact`: hanya di pukulan klimaks (hantu muncul tepat di depan muka, pintu dibanting). Satu per video idealnya.
- `flash`: petir, blitz kamera HP, transisi ke flashback.
- `shake`: gempa, lari panik, guncangan.

## 7. Horor anime

Yang membuat anime horor seram: wajah tokoh yang terlalu tenang, mata tanpa cahaya (tanpa catchlight), ruang kosong yang terlalu luas, warna desaturasi, dan sosok yang **diam** di kejauhan. Prinsipnya sama dengan horor di skill `anim`: kejanggalan kecil dulu, sosok samar, satu kejutan besar di klimaks. Hantu cukup `appear: 'flicker'`, `still: true`, atau `blur` di kejauhan; ilustrasi momen untuk wajah hantu dari dekat.

Batas konten tetap sama: seram, bukan sadis, tanpa darah/gore eksplisit.

## 8. Format YouTube vs Shorts

| | YouTube 16:9 | Shorts 9:16 |
|---|---|---|
| Latar | Generate 16:9 | Generate 9:16 |
| Karakter | `size` default 0.72 tinggi layar | 0.30 |
| Subtitle | Bawah, 50 px | Di atas pita bawah, 60 px |
| Durasi | 5–15 menit, boleh episode panjang | 60–100 dtk |

Untuk satu cerita yang dibuat dua versi, generate latar penting dalam dua rasio, atau pakai `pos` untuk memilih potongan gambar.
