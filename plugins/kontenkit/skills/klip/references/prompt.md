# Prompt gambar awal + prompt gerak

## Gambar awal (SDXL lokal lewat skill `gambar`, atau Gemini)

Kalimat bahasa Inggris: **subjek + aksi diam + komposisi**, lalu blok gaya yang sama untuk semua shot satu video.

Blok gaya **tinta / murim** (siang, hangat):
> 2D animated feature film still, flat cel shading with hard-edged shadows, clean thin dark ink outlines, bold flat colors, crimson red and gold against cobalt blue shadows, dramatic warm sunlight shafts, highly detailed ancient Chinese palace background, wuxia martial arts fantasy, vertical composition

Blok gaya **horor** (malam):
> 2D animated feature film still, flat cel shading with hard-edged shadows, clean thin dark ink outlines, bold flat colors, ancient Chinese palace at night, wuxia horror, cold blue moonlight, deep teal and indigo shadows, dim red lantern glow, eerie thin mist, highly detailed background, vertical composition

Ganti bagian latar (`ancient Chinese palace`) sesuai cerita: kampung Jawa, kerajaan Majapahit, kota kolonial, hutan Kalimantan, dll.

Pelajaran dari tes:
- SDXL membuat hantu perempuan jadi **cantik**. Untuk hantu: tulis `face completely hidden behind long black hair` atau deskripsi seram eksplisit (`hollow pitch-black eyes, grey cracked skin`) dan `--neg "pretty, beautiful, makeup, smiling, cute"`. Hasil paling seram tetap dari Gemini.
- Ekspresi takut sulit: `mouth open in fear, eyes wide with shock` + `--neg "smiling, calm, confident"`; kalau tetap datar, pilih gambar nengok dan biarkan model video membuat ekspresinya.
- Subjek di tengah: rasio Wan (480×864) memotong ±10% kiri-kanan gambar 832×1216.
- Satu tokoh utama per shot. Pakaian/warna rambut ditulis sama persis antar shot supaya tokohnya terlihat sama.

## Prompt gerak (Wan lokal)

Pola: `<gaya>. <subjek> <SATU aksi pelan>. <detail sekunder: rambut, kain, cahaya, kabut>. <gerak kamera>. <suasana>.`

Awali dengan `2D cel-shaded animation, flat colors, clean ink outlines` supaya gayanya tidak berubah jadi 3D/realis. Negatif bawaan `vid.mjs` menolak `3d render`; untuk gaya 3D kartun ganti lewat `--neg-style "photorealistic, 2d flat drawing, morphing face, text, watermark"`.

| Bisa | Tidak bisa (lokal) |
|---|---|
| jalan menjauh/mendekat, nengok, mengangkat kepala, menarik pedang sedikit | memunculkan tokoh baru yang tidak ada di gambar |
| rambut/jubah tertiup angin, lentera berayun, kabut, debu | banyak tokoh bergerak beda-beda |
| kamera dolly maju, push-in pelan, pull-back | potongan adegan (cut) di dalam satu klip |

- Gerak besar (barisan prajurit maju) sering berubah bentuk setelah ±2 dtk → potong `dur` di file cerita.
- Tokoh yang diam (duduk di singgasana) hasilnya hampir statis → beri `"push": 0.05` saat rakit.
- Seed tetap (`--seed 7`) memudahkan membandingkan prompt; ganti seed kalau hasilnya aneh.

## Prompt gerak (Veo / Kling, user yang menjalankan)

Lebih panjang dan boleh kejadian rumit. Awali dengan:
> Keep the exact 2D cel-shaded animation style, flat colors and clean ink outlines of the image.

Akhiri dengan `No text, no style change.` Contoh: *"The woman in the long crimson robe walks slowly away from the camera down the center of the sunlit palace hall... As she walks, rows of armored palace guards step out from behind the red pillars on both sides and stand at attention. Slow smooth dolly forward following her."*
