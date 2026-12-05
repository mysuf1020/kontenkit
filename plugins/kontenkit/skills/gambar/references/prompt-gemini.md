# Prompt aset untuk Gemini (gaya anime / ilustrasi)

Semua aset dibuat user sendiri di Gemini (atau Flow / Nano Banana). Claude menyiapkan prompt yang sudah diisi deskripsi tokoh dan daftar latar/momen per cerita, lalu memotong dan merakit hasilnya. Alternatif tanpa Gemini: generate lokal (`../SKILL.md`, bagian "Generate lokal").

Layout sheet karakter **sama persis** dengan mesin puppet skill video (`../../video/engines/puppet/references/puppets.md`): background hijau `#00FF00`, figur terpisah, satu baris. Jadi hasilnya bisa langsung dipotong `puppet-cut.mjs`. Yang berbeda hanya blok **STYLE**.

## Kunci gaya (tempel di setiap prompt)

Pakai satu blok gaya yang sama untuk semua aset satu seri. Ini yang membuat karakter, latar, dan momen terlihat dari "anime" yang sama.

```text
STYLE: modern Japanese TV anime style (2020s seasonal anime). Clean thin dark line art with even weight, cel shading with exactly two tones per color (base + one hard-edged shadow) and a small highlight, large expressive anime eyes with detailed irises and two catchlights, small simple nose, glossy hair with sharp-edged highlight bands, realistic body proportions about 7 heads tall, clean saturated colors, crisp and high resolution. Not chibi, not 3D, not painterly, not western cartoon.
```

Tambahkan satu kalimat MOOD sesuai genre (pilih satu, sama untuk semua aset satu seri):

```text
MOOD: grounded psychological horror anime, everyday Indonesian setting, subtle and unsettling rather than gory.
```

| Genre | MOOD |
|---|---|
| Misteri | `MOOD: quiet mystery anime, everyday Indonesian setting, cool muted tones, every object looks like a possible clue.` |
| Komedi | `MOOD: lighthearted slice-of-life comedy anime, everyday Indonesian setting, bright colors, exaggerated but readable expressions.` |
| Romansa | `MOOD: tender romance anime, everyday Indonesian setting, soft warm light, gentle pastel colors, emotional and sincere.` |
| Drama | `MOOD: grounded family drama anime, everyday Indonesian home setting, natural light, restrained emotion.` |
| Motivasi | `MOOD: hopeful coming-of-age anime, everyday Indonesian setting, light that grows warmer and brighter.` |
| Fakta | `MOOD: clean educational anime, bright neutral background, clear readable shapes, friendly and curious.` |
| Sejarah & legenda | `MOOD: historical Nusantara anime, period-accurate clothing and architecture, painterly epic atmosphere, respectful.` |
| Fantasi / aksi | `MOOD: dynamic fantasy action anime, original world inspired by Indonesia, glowing energy, dramatic lighting.` |

Blok gaya latar (dipakai di prompt latar dan momen):

```text
BACKGROUND ART STYLE: hand-painted anime film background art, detailed and realistic environment, soft painterly textures with crisp edges on buildings, dramatic sky with large layered cumulus clouds, atmospheric perspective, cinematic lighting with clear light direction, rich saturated colors. Matches cel-shaded anime characters with thin dark line art.
```

## Alur per karakter

1. Chat Gemini baru khusus karakter ini. Kalau tokohnya orang sungguhan (mis. user sendiri), upload 2–3 foto (muka jelas + badan utuh).
2. Generate **00-karakter** sampai lolos cek.
3. Untuk 01–06: lampirkan `00-karakter.png` lagi, tempel prompt, satu prompt satu gambar. Chat baru per sheet lebih aman supaya baju dari foto asli tidak terbawa.
4. Download gambar asli (bukan screenshot) ke `aset-anime/char/<nama>/`.

Isi `[KARAKTER]` di semua prompt dengan deskripsi yang SAMA persis tiap kali: umur, kulit, rambut, dan pakaian lengkap ("OUTFIT, exactly as in the reference image and never changed: …").

### 00-karakter

```text
Create an anime character for an Indonesian horror anime series, drawn to be cut into animation parts. [Kalau ada foto: Keep the likeness of the person in the attached photos: same face shape, eyes, nose and smile.]

CHARACTER: [KARAKTER]

STYLE: (tempel kunci gaya)

BACKGROUND: one flat solid pure green color (#00FF00) filling the whole image. No floor, no shadow, no gradient, no frame, no text, no labels, no numbers, no watermark. No part of the character is green.

LAYOUT (landscape 16:9): left 40% = the full body; right 60% = six heads in a grid of 3 columns and 2 rows, wide green space between every drawing.

FULL BODY: three-quarter view facing right, relaxed A-pose, filling almost the full image height from head to soles. Arms angled about 25 degrees away from the body with a wide green gap, hands open. Legs slightly apart with a green gap. Long hair falls behind the shoulders. Calm neutral face.

SIX HEADS: head and neck only, exactly the same angle, size and hairstyle as the body's head, each cut straight at the base of the neck, no shoulders. In reading order: 1) neutral 2) eyes closed 3) talking, mouth half open 4) scared, eyes wide with small pupils 5) shouting, mouth wide open 6) laughing.
```

### Pembuka 01–06 (tempel di awal setiap prompt)

```text
Use the attached reference image (00-karakter) as the only design reference. Draw the SAME character with exactly the same face, hair, outfit, colors and anime art style.

CHARACTER: [KARAKTER]
```

Lalu tambahkan bagian TASK di bawah dan tutup dengan blok BACKGROUND hijau yang sama seperti 00.

### 01-jalan

```text
TASK: a 6-frame walk cycle sprite sheet. Landscape 16:9, one single row of 6 full-body figures from left to right, evenly spaced with green space between them, no overlapping, every figure the same height with feet on the same horizontal baseline, each filling about 85% of the image height.

POSE: side view facing right, normal relaxed walk, arms swinging opposite to the legs. Frames in order: 1) right foot forward contact 2) down, weight on right leg 3) passing 4) left foot forward contact 5) down, weight on left leg 6) passing. Neutral face.
```

### 02-lari

```text
TASK: a 6-frame frightened run cycle sprite sheet. Landscape 16:9, one single row of 6 full-body figures from left to right, evenly spaced with green space between them, no overlapping, all at the same scale, the lowest foot of each frame on the same horizontal baseline, each filling about 80% of the image height.

POSE: side view facing right, running fast in fear, body leaning forward, elbows bent pumping, scared anime face with wide eyes and open mouth. Frames in order: 1) right foot contact 2) push off 3) both feet in the air 4) left foot contact 5) push off 6) both feet in the air.
```

### 03-pose

```text
TASK: 6 full-body acting poses. Landscape 16:9, one single row of 6 full-body figures from left to right, evenly spaced with green space between them, no overlapping, all at the same scale with feet on the same horizontal baseline.

POSES, all three-quarter view facing right, in order: [isi 6 pose sesuai cerita, mis. 1) pointing forward, shocked 2) both hands covering the mouth 3) looking back over the shoulder, nervous 4) holding a phone up with its flashlight on 5) stepping backward, hands raised in front of the chest 6) crouching, hugging the knees].
```

### 05-mulut (lip-sync)

```text
TASK: head and neck only, three-quarter view facing right, drawn 6 times, identical in every way except the mouth, for lip-sync. Landscape 16:9, one single row of 6 heads from left to right, all exactly the same size and position, evenly spaced with green space between them, each cut straight at the base of the neck (no shoulders, no clothes).

MOUTHS in order: 1) closed, relaxed 2) slightly open 3) wide open "A" 4) wide "E" 5) small round "O" 6) closed with lips pressed "M". Eyes and eyebrows neutral and identical in all six.
```

### 06-diam (badan dasar)

```text
TASK: 3 relaxed standing idle poses. Landscape 16:9, one single row of 3 full-body figures from left to right, evenly spaced with wide green space between them, no overlapping, all exactly the same height with feet on the same horizontal baseline, each filling about 90% of the image height.

POSES, all three-quarter view facing right with exactly the same head angle as the body in the reference image, calm neutral face, mouth closed: 1) standing naturally, both arms hanging relaxed close to the sides 2) weight on one leg, one hand in a pocket or on the hip 3) arms loosely crossed.
```

### Hantu

Hantu cukup 00 + 01-gerak + 03-pose. Di 00, ganti FULL BODY dengan pose melayang dan enam kepala dengan: 1) tatapan kosong, rambut menutupi sebagian wajah 2) mata tertutup 3) mulut sedikit terbuka 4) mata melotot tanpa cahaya 5) menjerit 6) senyum lebar yang ganjil. Di STYLE, tambahkan: `eyes without catchlights, desaturated skin, creepy but not gory`. 01-gerak: `floating forward to the right without walking, dress and hair trailing back, 6 frames of one smooth loop`.

### Cek hasil karakter

- [ ] Hijau polos rata, tanpa lantai/bayangan/tulisan
- [ ] Wajah, rambut, baju sama persis dengan 00
- [ ] Jumlah figur pas, satu baris, tidak menempel
- [ ] Semua figur sama tinggi, kaki di satu garis
- [ ] Gayanya anime (mata besar ber-catchlight, shading dua tone tegas), bukan kartun barat

### Kalimat perbaikan (lampirkan 00 lagi)

- Baju/muka berubah: `Same image, but the character must look exactly like the reference image: same face, hair and outfit.`
- Gaya melenceng: `Same image, but redraw it in modern Japanese TV anime style: thin dark line art, two-tone cel shading, large anime eyes with catchlights.`
- Ukuran beda: `Same image, but every figure is exactly the same height and their feet stand on the same horizontal line.`
- Background tidak rata: `Same image, but the background is one flat solid pure green (#00FF00) with no shadow, floor or gradient.`
- Ada tulisan: `Same image, without any text, labels or numbers.`

## Latar

Pilih rasio di Gemini: **Landscape 16:9** untuk YouTube, **Portrait 9:16** untuk Shorts. Simpan ke `aset-anime/bg/<nama>.png`.

```text
An empty anime background: [TEMPAT, mis. a second-floor corridor of an old Indonesian campus building at night, louvered windows on the left, classroom doors on the right, fluorescent tube lights, tiled floor].

TIME AND LIGHT: [mis. late night, cold fluorescent light, deep blue sky outside the windows].

CAMERA: eye level, [one-point perspective down the corridor / wide view], the floor clearly visible in the bottom third and the middle of the floor empty so characters can stand there.

(tempel BACKGROUND ART STYLE)

No people, no characters, no ghosts, no readable text, no logos, no watermark. [16:9 landscape | 9:16 portrait].
```

Variasi dari gambar yang sama (lampirkan gambar tadi, kirim):

- Senja: `Same image, same composition and camera, but at sunset: warm orange sunlight, long shadows, purple-orange sky with glowing clouds. Still no people, no text.`
- Malam: `Same image, same composition and camera, but at night: deep blue moonlight, warm light from windows and lamps. Still no people, no text.`
- Seram: `Same image, same composition and camera, but a horror version: desaturated cold blue-green light, one lamp flickering or broken, thin fog near the floor, deep shadows in the corners, the far end fading into darkness. Still no people or ghosts, no text.`

### Lapisan parallax (opsional, untuk establishing shot)

Generate gambar utuh dulu, lalu pecah jadi lapisan dengan gambar tadi terlampir:

1. Langit saja: `Same scene, but only the sky and clouds, everything else removed; the sky continues down to the bottom of the image.` → `<nama>-langit.png`
2. Latar tengah tanpa langit (langit diganti hijau): `Same image, but the sky is replaced with one flat solid pure green color (#00FF00).` → `<nama>-tengah.png`
3. Lapisan depan (semak, pagar, tiang, daun): `Only the foreground [semak/pagar/tiang listrik] from this scene, at the same position and size, on one flat solid pure green (#00FF00) background, everything else removed.` → `<nama>-depan.png`

Potong yang hijau: `node <video-dir>/engines/parallax/scripts/layer-cut.mjs aset-anime/bg-mentah --out aset-anime/bg`.

### Cek hasil latar

- [ ] Rasio benar, kosong tanpa orang
- [ ] Lantai terlihat di sepertiga bawah, tengahnya kosong
- [ ] Gaya cocok dengan karakter (lukisan anime, bukan foto/3D)
- [ ] Tidak ada tulisan terbaca atau logo

## Ilustrasi momen (key visual)

Adegan yang tidak bisa dibangun dari puppet: close-up, sentuhan, POV, wajah hantu dekat. Lampirkan `00-karakter.png` semua tokoh yang muncul (dan latarnya kalau ada). Rasio sama dengan video. Simpan ke `aset-anime/momen/<nomor>-<nama>.png`.

```text
An anime key frame from an Indonesian horror anime episode, using the attached character sheets as the only design reference for the characters (same faces, hair, outfits, colors).

SHOT: [jenis shot, lihat daftar]
SCENE: [siapa, sedang apa, di mana, ekspresi]
LIGHT AND MOOD: [mis. cold fluorescent light from above, tense]

(tempel STYLE dan BACKGROUND ART STYLE)

Cinematic composition, no text, no speech bubbles, no subtitles, no watermark. [16:9 landscape | 9:16 portrait].
```

Pilihan SHOT:

| Shot | Isi |
|---|---|
| Extreme close-up mata | `extreme close-up of [tokoh]'s eyes filling the frame, pupils shrinking, reflection of [sesuatu] in the eyes` |
| Close-up wajah | `close-up of [tokoh]'s face, [ekspresi], hair moving slightly, shallow depth of field` |
| Over the shoulder | `over-the-shoulder shot from behind [tokoh A] looking at [tokoh B / sosok]` |
| POV | `first-person point of view of [tokoh] looking at [sesuatu], [tangannya memegang HP/senter] visible at the bottom of the frame` |
| Low angle | `low-angle shot looking up at [sosok], looming, dramatic perspective` |
| Dutch angle | `tilted dutch-angle shot of [adegan], unsettling` |
| Insert benda | `close-up of [benda] on [permukaan], [detail penting]` |
| Dua orang | `medium shot of [A] and [B] [aksi: berpelukan, bergandengan lari, duduk berdampingan]` |

### Cek hasil momen

- [ ] Wajah dan baju tokoh sama dengan sheet
- [ ] Tidak ada teks/balon kata
- [ ] Rasio benar, subjek tidak terpotong di tempat subtitle (sepertiga bawah tengah)

## Susunan folder yang disarankan

```
aset-anime/
  char/<nama>/00-karakter.png, 01-jalan.png, 02-lari.png, 03-pose.png, 05-mulut.png, 06-diam.png, rig-spec.json
  puppets/<nama>/            ← hasil puppet-cut
  bg/<nama>.png  + bg-anime.json
  momen/<nomor>-<nama>.png
```
