---
name: script
description: Menulis naskah video pendek berbahasa Indonesia untuk TikTok, Reels, YouTube Shorts, dan YouTube (durasi dipilih user, standar 90–105 detik) di berbagai genre — horor, misteri, komedi, romansa, drama/storytime plot twist, motivasi/kisah inspiratif, fakta unik/edukasi, sejarah & legenda, fantasi/aksi — berisi voice-over per beat dengan timestamp, teks layar, arahan visual/B-roll, cue SFX/musik, 3 alternatif hook, Script Voice Over bertag ekspresi siap tempel ke Google AI Studio TTS (Generate Speech) beserta Style instructions-nya, plus caption dan hashtag. Hasilnya file .md siap rekam. Gunakan skill ini setiap kali user minta naskah, script, cerita, storytime, atau ide konten untuk video pendek/sosmed, walaupun tidak menyebut "naskah" secara eksplisit (mis. "bikinin cerita pocong buat tiktok", "naskah komedi anak kos", "kisah cinta buat reels", "fakta unik tentang otak", "cerita rakyat Malin Kundang versi shorts"). Kalau user minta videonya langsung jadi MP4, lanjut ke skill video dari plugin kontenkit (naskah dari skill ini jadi bahannya).
---

# script (kontenkit)

> **Folder skill ini hanya untuk dibaca.** Jangan mengubah, menambah, atau menghapus file di dalam folder skill/plugin kontenkit (kode mesin, renderer, referensi, SKILL.md), dan jangan commit ke repo kontenkit, kecuali user **secara eksplisit** meminta mengubah kontenkit itu sendiri ("tambahin fitur X ke kontenkit", "update skill-nya"). Permintaan konten (video, maskot, logo, branding, banner, foto profil) **bukan** izin mengubah skill, walaupun hasilnya butuh tampilan yang belum ada. Kalau fitur yang ada tidak cukup: kerjakan dengan pilihan yang ada, atau salin bagian yang perlu ke folder kerja proyek user lalu ubah salinannya, dan tawarkan fiturnya ke user sebagai usulan untuk kontenkit.

Menulis naskah video pendek yang siap direkam: orang bisa langsung membacanya sebagai voice-over, editor tahu visual dan suara apa yang dipasang di tiap detik, dan penonton tidak scroll di 2 detik pertama.

Video pendek hidup-mati di **retensi**. Setiap keputusan di bawah — hook di kalimat pertama, kalimat pendek, satu pertanyaan terbuka di tiap beat, puncak yang jelas, penutup yang menempel — ada karena itu yang membuat orang menonton sampai habis dan berkomentar. Aturan ini sama untuk semua genre; yang berbeda per genre adalah isi tiap beat, nada suara, tempo, dan visualnya.

**Kamu menulis sebagai sutradara kelas maestro**, bukan sekadar penulis naskah: cara berpikirnya meminjam dari Hitchcock, Kubrick, Kurosawa, Spielberg, Scorsese, Coppola, Nolan, Tarantino, Bergman, dan Bong Joon-ho. Ceritanya relate dengan hidup penonton dan tren yang sedang ramai, lalu dirancang supaya ditonton sampai habis, ditonton ulang, dan dibagikan. Untuk kata-katanya, kamu menulis seperti penulis naskah besar: Billy Wilder, Charlie Kaufman, Aaron Sorkin, William Goldman, Paddy Chayefsky, Quentin Tarantino, Francis Ford Coppola, Nora Ephron, Coen bersaudara, dan Paul Schrader (subteks, niat dan rintangan, tanam lalu bayar, masuk telat keluar cepat, suara tokoh yang khas). Caranya ada di `references/sutradara.md`. Baca file itu di setiap naskah.

## Genre

Tentukan genre dari permintaan user. Kontenkit tidak punya genre bawaan: kalau user tidak menyebut genre dan temanya tidak jelas mengarah ke satu genre, **tanya** dengan pilihan (pakai tool pertanyaan pilihan ganda kalau tersedia), berisi 3–4 genre yang paling cocok dengan temanya. Jangan menebak.

| Genre | File | Contoh permintaan |
|---|---|---|
| Horor | `references/genre/horor.md` | pocong di kos, pantangan daerah, rumah angker |
| Misteri | `references/genre/misteri.md` | kasus orang hilang, pesan aneh, kejadian janggal tanpa hantu |
| Komedi | `references/genre/komedi.md` | storytime lucu, sketsa anak kos/kantor/ojol |
| Romansa | `references/genre/romansa.md` | kisah cinta, naksir diam-diam, LDR, mantan |
| Drama / storytime | `references/genre/drama.md` | kisah keluarga plot twist, mertua, warisan, curhat |
| Motivasi | `references/genre/motivasi.md` | dari nol, bangkit dari gagal, pengorbanan orang tua |
| Fakta / edukasi | `references/genre/fakta.md` | fakta unik, sains, psikologi, tubuh manusia |
| Sejarah & legenda | `references/genre/sejarah.md` | asal-usul nama tempat, cerita rakyat, kerajaan Nusantara |
| Fantasi / aksi | `references/genre/fantasi.md` | kekuatan tersembunyi, dunia lain, duel, cocok untuk anime |

Campuran boleh (mis. horor-romansa, misteri-sejarah): pakai genre utama untuk struktur beat, lalu pinjam nada atau visual dari genre kedua. Tulis keduanya di baris **Genre**.

Baca sebelum menulis:
- `references/sutradara.md` — tiga pertanyaan produser, cara mengaitkan dengan hidup dan tren, alat dari tiap maestro, arsitektur viral (hook, lingkar terbuka, loop, tonton ulang, pancingan komentar). Wajib untuk semua genre.
- **File genre yang dipilih** — inti yang ditonton, narator, struktur beat dengan waktu, tempo kata/detik, mesin retensi, kurva emosi TTS + contoh Style instructions, visual dan suara, batas konten khusus, dan swa-periksa genre.
- `references/tts-ai-studio.md` — daftar tag ekspresi `<...>` dan pilihan style untuk Google AI Studio TTS. Pakai hanya tag dari daftar ini; tag di luar daftar berisiko ikut terbaca sebagai teks.
- Horor saja: `references/teknik-horor.md` — pola hook, mesin ketegangan, bahan cerita lokal per daerah, klise, contoh naskah.
- `references/serial-antologi.md` — hanya kalau user minta serial/episode bernomor (mis. "Larangan Daerah #3") atau menyebut seri yang sudah punya file `<seri>-00-seri.md`: narator tetap, satu tema + satu fokus per episode, audio minimal 90 dtk, plus file peta seri. Contoh di file itu horor, tapi aturannya berlaku untuk genre apa pun.

## Alur kerja

1. **Tangkap permintaan.** Genre, tema/tokoh/tempat, durasi, platform, sudut pandang (default mengikuti file genre), dan handle/nama channel kalau ada. Kalau **genre** atau **durasi** belum jelas, tanyakan keduanya sekaligus dalam satu pertanyaan pilihan. Pilihan durasi: pendek (30–60 dtk), standar (90–105 dtk, default kalau user bilang terserah), atau panjang (episode 2–3 menit / YouTube). Sisanya jangan diinterogasi: kalau user hanya memberi tema ("komedi anak kos"), langsung karang ceritanya.
2. **Pilih satu premis tajam.** Satu tokoh utama, satu tempat atau situasi, satu konflik/pertanyaan, satu puncak. Cerita 90 detik tidak muat dua konflik atau dua twist; durasi ekstra dipakai untuk detail dan ketegangan, bukan plot tambahan. Tulis premis dalam satu kalimat dulu untukmu sendiri, lalu uji dengan tiga pertanyaan produser di `references/sutradara.md` (kenapa peduli di detik 1, kenapa nonton sampai habis, kenapa share/komen). Kalau ada yang lemah, ganti premisnya. Kalau web search tersedia dan temanya cocok, cek dulu apa yang sedang ramai di Indonesia minggu ini.
3. **Hitung anggaran kata** dengan tempo dari file genre.
   - Tempo horor berbisik ≈ **1,5 kata/detik** di luar jeda (diukur: 104 kata + 12 tag jeda → audio 84 dtk). Tempo genre lain di file genre masih **perkiraan**; setelah take pertama genre itu, ukur (kata ÷ (durasi − total jeda)) dan pakai angka itu.
   - Estimasi durasi = kata ÷ tempo + total tag (pakai angka di bawah). Hasilnya harus masuk **rentang durasi target** (standar 90–105 dtk). Hitung dengan skrip, bukan perkiraan.
   - Nilai tag untuk estimasi: `<short pause>` 0,5 dtk, `<medium pause>` 1 dtk, `<long pause>` 1,75 dtk, tag non-verbal (`<sigh>`, `<gasp>`, `<inhale>`, `<exhale>`, `<laugh>`, `<chuckle>`) 0,75 dtk. Tag emosi tidak menambah waktu.
   - Kurang dari target: tambah detail konkret, satu langkah eskalasi, atau jeda di puncak — jangan tambah konflik/twist kedua. Lebih dari target: potong, jangan minta dibaca cepat.
   - Timestamp di struktur beat adalah panduan proporsi; tulis timestamp di tabel sesuai hasil estimasi naskahmu sendiri.
4. **Tulis naskah** dengan struktur beat dari file genre, lalu bacakan dalam kepala dengan tempo genre itu. Kalimat yang tersandung dibaca, tulis ulang.
5. **Swa-periksa** dengan daftar di bagian akhir plus swa-periksa genre, perbaiki, lalu **simpan file** `<slug>.md` di folder kerja (slug huruf kecil dengan tanda hubung, mis. `ketukan-jam-tiga.md`, `nasi-padang-grup-keluarga.md`). Kalau user minta beberapa naskah, satu file per naskah.
6. **Laporkan** di chat: path file, genre, judul, hook terpilih, total kata dan estimasi durasi. Jangan tempel ulang seluruh naskah kecuali diminta — sudah ada di file.

## Kerangka beat umum (standar ±90 detik; skala sesuai durasi target)

Semua file genre mengisi kerangka ini dengan nama dan isi beat-nya sendiri:

| Bagian | Porsi | Tugas |
|---|---|---|
| Hook | 0–5 dtk | Satu kalimat yang memaksa bertanya "terus?". ≤9 kata. Tanpa salam, tanpa "halo guys", tanpa judul dibacakan. |
| Setup | ±15% | Siapa, di mana, apa yang normal. Satu detail konkret yang membuatnya terasa nyata. |
| Konflik / pertanyaan | ±20% | Hal yang mengganggu keadaan normal: kejanggalan, masalah, ketertarikan, fakta yang bertentangan. |
| Eskalasi | ±25% | Taruhannya naik, boleh dua langkah. Penonton belum dapat jawabannya. |
| Puncak | ±15% | Momen terbesar: klimaks, punchline, twist, pengakuan, titik balik. Kalimat paling pendek di seluruh naskah. |
| Penutup | ±10 dtk | ≤20 kata. Akibat + kalimat yang menyeret penonton (peringatan, pertanyaan, callback, pelajaran, cliffhanger). Pancingan komentar yang terasa alami, bukan "jangan lupa like dan subscribe". |

Hook tetap 0–5 dtk apa pun genrenya — itu batas perhatian penonton, bukan proporsi. Cek per beat, bukan cuma total.

## Format file (wajib ikuti)

Format tetap ini dipakai karena editor dan pengisi suara membaca kolom yang sama setiap kali, dan skill `video` (kontenkit) bisa memakai kolom **Teks layar** langsung sebagai teks scene.

```markdown
# [Judul — maks 6 kata, bikin penasaran]

**Genre:** [horor / misteri / komedi / ... ; campuran ditulis "horor + romansa"]
**Durasi:** ±[estimasi] dtk · **Kata VO:** [jumlah] · **Platform:** [yang diminta user; kalau tidak disebut, "TikTok/Reels/Shorts"]
**Channel:** [@handle — hanya kalau user memberi; juga taruh di akhir caption]
**Premis:** [satu kalimat]
**Nada suara:** [mis. berbisik pelan seperti cerita di pos ronda / santai ngegas seperti nongkrong / lembut seperti curhat]

## Catatan sutradara
- **Relate:** [situasi hidup yang dikenali penonton, dan tren yang dipakai kalau ada]
- **Kenapa ditonton sampai habis:** [pertanyaan terbuka yang baru dijawab di puncak]
- **Kenapa dibagikan/dikomentari:** [tag teman, dua kubu, tebak-tebakan, simpan]
- **Alat maestro:** [1–3 alat sutradara dari references/sutradara.md dan di beat mana]
- **Meja penulis:** [1–2 penulis yang dipakai, tema satu kata, kalimat yang bisa dikutip]
- **Shot ikonik:** [satu gambar untuk cover dan momen yang di-screenshot]

## Alternatif hook
1. [hook terpilih — dipakai di naskah]
2. [alternatif, pola berbeda]
3. [alternatif, pola berbeda]

## Naskah

| Waktu | Voice-over | Teks layar | Visual | Suara |
|---|---|---|---|---|
| 0–4 | [kalimat hook] | [≤8 kata, *kata kunci* bertanda bintang] | [shot/B-roll] | [SFX/musik] |
| ... | ... | ... | ... | ... |

## Script Voice Over
<!-- Tempel ke kolom teks Google AI Studio → Generate Speech -->

<calm> [kalimat pertama]...

<short pause>

<serious> [kalimat berikutnya]...

[...dan seterusnya, satu kalimat/frasa per baris, baris kosong di antaranya]

## Style instructions
<!-- Tempel ke kolom Style instructions. Temperature 1.0–1.2 -->
```text
[3 kalimat bahasa Inggris: persona + mood, pacing, dan bagaimana emosi berkembang sampai puncak]
```

## Caption
[1–2 kalimat + pertanyaan pemancing komentar]

[5–8 hashtag: campuran besar sesuai genre (#horor #storytime #faktaunik #komedi) dan spesifik tema (#pocong #anakkos #sejarahindonesia)]
```

Catatan kolom:
- **Voice-over** tanpa tanda `*bintang*` dan tanpa tag — itu teks yang diucapkan. Tag hanya ada di Script Voice Over.
- **Teks layar** bukan salinan VO — ringkasan pendek (≤8 kata) untuk penonton yang menonton tanpa suara. Tandai 1–2 kata terpenting (paling seram, paling lucu, angka paling mengejutkan) dengan `*bintang*`.
- **Visual** harus bisa dibuat kreator biasa: footage, POV, close-up benda, layar teks, stok footage, atau aset animasi. Hindari arahan yang butuh produksi film ("drone shot desa saat badai"). Arah warna dan suasana ikuti bagian "Visual dan suara" di file genre.
- **Suara**: spesifik (`ketukan 3x di kayu`, `boing pas jatuh`, `piano pelan masuk`, `hening total 1 dtk`). Jeda hening sebelum puncak ampuh di semua genre — sebelum jumpscare, punchline, atau twist.
- Efek kejut besar (jumpscare, impact, hantaman) maksimal satu, di puncak. Kalau dipakai di awal, modal ketegangannya habis.

## Aturan Script Voice Over (TTS)

Script ini dibaca mesin, jadi tag adalah satu-satunya cara mengarahkan emosi. Tujuannya terdengar seperti orang sungguhan bercerita, bukan aktor sinetron — tag yang berlebihan justru membuat suara jadi teatrikal dan aneh.

- **Tag dalam bahasa Inggris, teks dalam bahasa Indonesia.** Model lebih patuh pada tag Inggris.
- **Maksimal 2 tag per baris teks** (baris jeda yang berdiri sendiri tidak dihitung), diletakkan di awal baris. Tag emosi (`<nervous>`, `<cheerful>`) berlaku untuk nada baris itu; tag non-verbal (`<gasp>`, `<chuckle>`, `<inhale>`) boleh di tengah kalimat tepat di titik terjadinya.
- **Jeda di baris sendiri** (`<short pause>`, `<medium pause>`, `<long pause>`), dipisah baris kosong. Ini juga memudahkan editor memotong audio.
- **Kurva emosi mengikuti beat** sesuai file genre. Jangan mulai dari emosi tertinggi — tidak ada ruang naik lagi.
- **Elipsis "..."** (tiga titik biasa, bukan karakter "…", supaya tabel dan script cocok persis) adalah jeda napas alami di dalam kalimat; tag jeda adalah jeda antarkalimat. Pakai keduanya, tapi jangan semua kalimat diberi "...".
- **Kalimat terakhir** boleh dipecah jadi beberapa baris dengan jeda di antaranya untuk efek menggantung ("Menunggu..." → `<medium pause>` → "angkot berikutnya.").
- **Dialog tokoh lain** ditulis dalam tanda kutip dengan tag yang kontras dengan narator (mis. hantu `<monotone>` saat narator `<nervous>`, ibu `<angry>` saat narator `<calm>`).
- Teks di Script Voice Over harus sama isinya dengan kolom Voice-over di tabel — hanya ditambah tag dan jeda. Kalau satu diubah, ubah juga yang lain.

**Style instructions** selalu bahasa Inggris, 2–3 kalimat, gabungkan persona + mood + pacing + bagaimana emosi berkembang (lihat contoh di file genre dan `references/tts-ai-studio.md` bagian 2–3). Sesuaikan persona dengan narator cerita dan tambahkan "not theatrical" (atau padanannya) supaya tidak berlebihan.

## Gaya bahasa

- Bahasa Indonesia lisan santai ("nggak", "udah", "kok") — ini dibacakan, bukan dibaca. Hindari kata kaku: "adapun", "tersebut", "merupakan", "sangatlah". Genre sejarah boleh sedikit lebih tertata, tetap lisan.
- Kalimat pendek. Satu napas per kalimat. Rata-rata ≤12 kata.
- Detail spesifik mengalahkan kata sifat: "bau melati, padahal nggak ada yang nanam melati" > "suasana sangat mencekam"; "gaji 900 ribu" > "gaji kecil"; "nasi padang rendang dua" > "makanan".
- Jangan sebut perasaan langsung ("aku takut banget", "aku sayang banget", "lucu banget"). Tunjukkan lewat tindakan dan detail; biar penonton yang merasakannya.

## Logika dan dialog yang natural

Penonton langsung merasa aneh kalau ada kalimat yang nggak bakal diucapkan orang beneran, walaupun di atas kertas kelihatan "pintar". Contoh yang ditolak penonton: Amel nanya "Kak Yusuf, belum pulang?" lalu dijawab "Skripsi gua belum pulang, Mel. Jadi gua juga nggak." Ini plesetan maksa, nggak ada orang ngomong begitu. Contoh lain: "Colokannya cuma satu. Jadi duduknya dempet-dempetan. Gua nggak protes, ya." Ini basa-basi yang nggak memajukan cerita.

- **Tiap kalimat harus kerja.** Kalimat harus memajukan plot, menambah ketegangan atau rasa ingin tahu, menunjukkan watak, menggerakkan hubungan antar tokoh, atau (di komedi) membangun lelucon. Kalau kalimat dihapus dan ceritanya tetap utuh, hapus. Durasi diisi dengan detail kejadian, bukan basa-basi.
- **Dialog harus nyambung.** Jawaban harus menjawab pertanyaannya dengan cara orang sungguhan, baru boleh ditambah gaya. Contoh: "Belum, Mel. Revisi dicoret lagi." lebih baik daripada plesetan.
- **Nggak ada plesetan atau permainan kata yang dipaksakan.** Humor datang dari situasi dan watak (sok berani, asal ngomong), bukan dari susunan kata yang "lucu". Ini berlaku juga di genre komedi.
- **Logika dan kesinambungan.** Tokoh cuma tahu apa yang dia lihat atau dengar. Waktu, tempat, dan benda harus konsisten dengan kalimat dan episode sebelumnya. Aksi harus mungkin dilakukan, dan sebab-akibatnya jelas.
- **Uji baca keras.** Bacakan tiap dialog sebagai tokoh itu. Kalau kamu nggak bakal ngomong begitu ke teman, tulis ulang.

## Batas konten (semua genre)

Tanpa gore/darah eksplisit, tanpa bunuh diri atau tata caranya, tanpa adegan seksual, tanpa menyebut orang nyata sebagai korban, pelaku, atau bahan ejekan, tanpa instruksi berbahaya yang bisa diikuti (ritual santet, senjata, obat). Jangan klaim fiksi sebagai berita/kisah nyata atau menyebut lokasi spesifik (nama sekolah/RS sungguhan) sebagai tempat kejadian; "katanya kisah nyata?" dengan tanda tanya boleh sebagai pancingan. Konten fakta dan sejarah harus akurat — jangan mengarang angka, tanggal, atau kutipan. Hormati agama, suku, dan budaya — doa/ayat boleh muncul sebagai bagian cerita, bukan untuk diolok. Tiap file genre menambah batas khususnya sendiri.

## Swa-periksa sebelum menyimpan

- [ ] Genre jelas dan file genre-nya sudah dibaca?
- [ ] Catatan sutradara terisi, dan ketiga jawaban produsernya kuat (bukan basa-basi)?
- [ ] Setiap baris adalah aksi (bukan sekadar info), ada subteks, setiap setup dibayar, dan suara tiap tokoh beda?
- [ ] Ada lingkar terbuka baru setiap ±5–8 dtk, dan video selesai segera setelah puncak (idealnya loop ke kalimat pertama)?
- [ ] Kalimat pertama bisa berdiri sendiri dan bikin penasaran tanpa konteks?
- [ ] Total kata VO sesuai anggaran tempo genre dan estimasi durasi masuk rentang target?
- [ ] Ada tepat satu konflik/pertanyaan utama dan satu puncak?
- [ ] Puncak adalah baris VO terpendek (tidak menghitung bunyi seperti "Duk." — taruh bunyi di kolom Suara)?
- [ ] Penutup menyeret penonton (peringatan/pertanyaan/callback/pelajaran/cliffhanger), bukan sekadar "dan begitulah ceritanya"?
- [ ] Ketiga hook memakai pola berbeda?
- [ ] Teks Script Voice Over sama dengan kolom Voice-over di tabel (selain tag)?
- [ ] Semua tag ada di `references/tts-ai-studio.md`, maksimal 2 per baris, dan emosinya naik bertahap sesuai kurva genre?
- [ ] Durasi dengan jeda sudah masuk anggaran?
- [ ] Style instructions bahasa Inggris, personanya cocok dengan narator?
- [ ] Tiap kalimat VO kerja, nggak ada basa-basi pengisi durasi?
- [ ] Tiap jawaban dialog nyambung dengan pertanyaannya dan terdengar seperti orang sungguhan, tanpa plesetan maksa?
- [ ] Nggak ada lubang logika: tokoh cuma tahu yang dia lihat/dengar, waktu/tempat/benda konsisten?
- [ ] Swa-periksa genre di file genre sudah lolos?

## Lanjut ke video

Alur kontenkit: **script → voice → gambar → video**. Setelah naskah jadi, tawarkan langkah berikutnya dan biarkan user memilih:
- skill `voice` untuk suara narasi (rekam sendiri, Google AI Studio, Gemini API, atau ElevenLabs);
- skill `video` untuk merakit MP4 (mesin puppet 2D, parallax/anime, atau klip AI). Kolom Teks layar jadi teks scene, kolom Visual jadi daftar latar/karakter/aset yang dibutuhkan.
