# kontenkit

Plugin Claude Code untuk bikin konten video berbahasa Indonesia (TikTok, Reels, Shorts, YouTube) dari ide sampai MP4. Nggak terikat genre atau gaya: di tiap tahap Claude nanya kamu mau pakai cara apa.

## Alurnya: 4 tahap, 4 skill

| Tahap | Skill | Panggil | Yang kamu pilih |
|---|---|---|---|
| 1. Naskah | script | `/kontenkit:script` | genre dan durasi |
| 2. Suara | voice | `/kontenkit:voice` | rekam sendiri, Google AI Studio (gratis), Gemini API, atau ElevenLabs |
| 3. Aset gambar | gambar | `/kontenkit:gambar` | aset sendiri, prompt Gemini, atau generate lokal (ComfyUI) |
| 4. Video | video | `/kontenkit:video` | mesin (puppet 2D, parallax/anime, 3D kotak-kotak, klip AI), gaya, dan edit (subtitle, musik, watermark, 3D, versi HP) |

Tiap skill bisa dipanggil sendiri-sendiri, atau sekaligus lewat obrolan biasa:

> "Bikinin video komedi anak kos sampai jadi MP4"

Claude mengerjakan tahap demi tahap dan berhenti di tiap pilihan yang belum kamu sebut. Kalau kamu udah bilang dari awal ("pakai suara gua sendiri, gaya anime, watermark @akunku"), Claude nggak nanya lagi.

Skill juga terpanggil otomatis dari permintaan biasa, misalnya "bikinin naskah fakta unik tentang otak" atau "jadiin video naskah ini".

## Install

Di Claude Code:

```
/plugin marketplace add mysuf1020/kontenkit
/plugin install kontenkit@kontenkit
```

Update ke versi terbaru:

```
/plugin marketplace update kontenkit
```

## 1. Naskah (`script`)

| Genre | Contoh permintaan |
|---|---|
| Horor | "cerita pocong di kos buat tiktok" |
| Misteri | "kasus orang hilang yang janggal, tanpa hantu" |
| Komedi | "storytime lucu anak kos", "sketsa ojol" |
| Romansa | "kisah cinta LDR buat reels" |
| Drama / storytime plot twist | "kisah mertua plot twist" |
| Motivasi | "kisah bangkit dari nol" |
| Fakta / edukasi | "fakta unik tentang otak" |
| Sejarah & legenda | "asal-usul nama Surabaya", "Malin Kundang versi shorts" |
| Fantasi / aksi | "anak SMA yang punya kekuatan aneh" |

Tiap genre punya struktur beat, tempo, nada suara, saran suara TTS, arah visual, musik, dan batas kontennya sendiri (`skills/script/references/genre/`). Genre bisa dicampur, misalnya horor + romansa. Kalau genre atau durasi nggak disebut, Claude nanya: pendek (30–60 dtk), standar (90–105 dtk), atau panjang (episode 2–3 menit).

Hasilnya satu file `.md` berisi:
- **3 alternatif hook** (kalimat 3 detik pertama)
- **Tabel per detik**: voice over, teks layar, arahan visual, dan efek suara
- **Script Voice Over** bertag ekspresi (`<calm>`, `<whispering>`, `<short pause>`, ...) beserta **Style instructions** untuk TTS
- **Caption dan hashtag** siap tempel saat upload

Seri bernomor ("Larangan Daerah #3") juga bisa: Claude menyimpan peta seri supaya narator dan gaya tiap episode tetap sama.

## 2. Suara (`voice`)

| Cara | Bayar? | Langkahmu |
|---|---|---|
| **Rekam sendiri** | gratis | baca naskahnya pakai HP/mic, kirim file rekamannya |
| **Google AI Studio, satu take** | gratis, tanpa API key | tempel Script Voice Over + Style instructions ke [AI Studio](https://aistudio.google.com) → Generate Speech, download |
| **Google AI Studio, per potongan** | gratis | sama, tapi naskah dipecah 3–5 potongan; enak kalau mau ngulang bagian tertentu |
| **Gemini API** | free tier ada kuotanya | nggak ada; Claude me-render langsung (`GEMINI_API_KEY`) |
| **ElevenLabs** | langganan ElevenLabs | nggak ada; Claude me-render langsung, bisa banyak karakter (`ELEVENLABS_API_KEY`) |

Apa pun caranya, Claude merapikan audionya (hening di awal/akhir dipotong, volume diseragamkan) dan membuat subtitle `.srt` yang sinkron: whisper mendengarkan audionya, lalu tiap baris naskah ditempel ke jeda yang pas. File audio aslimu tidak diubah.

Subtitle presisi butuh model whisper `ggml-base.bin` (±148 MB). Claude minta izin dulu sebelum mengunduhnya. Tanpa model itu, subtitle tetap dibuat dari perkiraan jeda. File `.srt` bisa diedit tangan.

Kuota free tier Gemini API bisa sekecil **10 request per hari** (cek di https://ai.dev/rate-limit), sedangkan satu naskah 60 detik bisa butuh 13–15 request. Segmen yang sudah jadi tersimpan, jadi render bisa dilanjutkan besoknya.

## 3. Aset gambar (`gambar`)

| Cara | Cocok kalau |
|---|---|
| **Aset sendiri** | kamu udah punya gambar latar, karakter, atau foto benda |
| **Prompt Gemini** | mau hasil paling bagus dan tokoh paling konsisten (sheet pose jalan/lari/duduk). Claude menulis prompt siap tempel, kamu generate di Gemini / Nano Banana / Flow |
| **Generate lokal** | punya GPU NVIDIA ≥6 GB; ComfyUI + SDXL di komputermu, tanpa API key, gratis. Karakter langsung jadi puppet (badan + ekspresi + gerak mulut) |

Claude juga bisa menghapus latar gambar (jadi hijau/transparan) dan memotong sheet karakter jadi puppet.

## 4. Video (`video`)

| Mesin | Gerakannya | Cocok untuk |
|---|---|---|
| **Puppet 2D** | karakter potongan digerakkan kode (jalan, napas, ekspresi, gerak mulut), kamera zoom/pan, kabut, hujan, petir | storytime, drama, komedi, horor; cepat dan murah. Ada preset horor dengan latar malam dan hantu bawaan (kuntilanak, pocong, kuyang, dll.) yang bisa jalan tanpa aset |
| **Parallax / anime** | lapisan latar bergerak, kamera selalu jalan, speed lines, impact frame, kelopak/hujan | romansa, fantasi/aksi, legenda; YouTube 16:9 atau Shorts 9:16 |
| **3D kotak-kotak (voxel)** | tokoh berkepala kubus dengan wajah piksel, set balok (kamar, kelas, taman, jalan, studio podcast), kamera 3D bergerak, mulut ikut suara VO, subtitle muncul per kata | komedi, storytime, edukasi, konten anak; **tanpa aset gambar sama sekali** |
| **Klip AI** | tiap shot = gambar yang dihidupkan model video (Wan 2.2 lokal atau Veo/Kling yang kamu jalankan sendiri) | apa pun yang butuh gerak halus: sejarah, legenda, cerita hewan |

Gaya visual dan editnya juga kamu yang pilih: grade per genre (atau gaya `tinta` / `lembut` / `horor` di klip AI), subtitle dari VO, musik sendiri, SFX, warna aksen, **watermark handle-mu** (nggak ada watermark kalau nggak diisi), intro/outro 3D (preset horor), draft setengah resolusi, dan versi HP.

**Seri bersambung** dengan tokoh yang sama di tiap episode (sinetron pendek, seri hewan, storytime berseri) bisa di mesin mana pun. Untuk klip AI ada alat khusus yang menjaga desain tokoh tetap sama (mode **tempel** untuk dua tokoh atau lebih).

Sebelum render penuh, Claude mengecek frame diam (tokoh kelihatan, teks nggak nabrak karakter), dan setelahnya mengecek durasi, audio, dan subtitle.

## Upload ke TikTok, Reels, dan Shorts

File MP4-nya siap upload tanpa edit tambahan: H.264 + AAC, subtitle sudah menempel di video.

1. **Pindahkan ke HP**: lewat kabel USB, Google Drive for desktop, iCloud for Windows, atau aplikasi chat ke diri sendiri (kirim sebagai file/dokumen supaya kualitasnya tidak turun).
2. **Upload** seperti biasa (TikTok/Reels/Shorts: tombol **+** → pilih video).
3. **Caption dan hashtag** tinggal salin dari bagian `## Caption` di file naskah.
4. **Jangan nyalakan caption otomatis** di aplikasinya; subtitle sudah ada di video, nanti teksnya dobel.
5. Pilih **cover** di frame yang paling menarik (judul di awal atau momen puncak), bukan frame hitam.

## Syarat

| Skill | Butuh |
|---|---|
| script | nggak ada |
| voice | Node.js 18+ dan ffmpeg. Subtitle presisi: ffmpeg dengan filter `whisper` + model `ggml-base.bin` di `~/whisper-models/`. Gemini API: `GEMINI_API_KEY` dari https://aistudio.google.com/apikey. ElevenLabs: `ELEVENLABS_API_KEY`. Set key sendiri di terminal (`setx NAMA "key"`), lalu buka ulang Claude Code |
| gambar | Aset sendiri / prompt Gemini: nggak ada. Generate lokal: GPU NVIDIA ≥6 GB, ±20 GB disk, ComfyUI + SDXL (`skills/gambar/references/setup.md`) |
| video | Node.js 18+, ffmpeg, Chrome/Edge/Chromium (atau `CHROME_PATH`). `npm install` sekali di `skills/video/engines/puppet/scripts`, `skills/video/engines/puppet/remotion` (3D), `skills/video/engines/parallax/renderer`, dan `skills/video/engines/voxel/renderer`; Claude melakukannya sendiri kalau belum. Klip AI lokal: ComfyUI + Wan 2.2 TI2V-5B GGUF (±9 GB, `skills/video/engines/klip/references/setup-wan.md`), RTX 3050 6 GB ±7–8,5 menit per klip 3,4 detik |

## Pindah dari versi 1.x

Versi 2.0 menggabungkan skill `anim`, `anime`, `klip`, dan `seri-hewan` jadi satu skill `video`. Kodenya sama, cuma pindah folder:

| Dulu | Sekarang |
|---|---|
| `skills/anim/` | `skills/video/engines/puppet/` |
| `skills/anime/` | `skills/video/engines/parallax/` |
| `skills/klip/` | `skills/video/engines/klip/` |
| `skills/seri-hewan/` | `skills/video/seri/` |
| `skills/anime/references/prompt-gemini.md` | `skills/gambar/references/prompt-gemini.md` |

File story dan cerita lama tetap jalan; cuma path skrip di perintah atau skrip buatanmu yang perlu diganti. Perubahan perilaku: tidak ada lagi genre bawaan (horor) dan watermark bawaan. `rakit.mjs` hanya memasang watermark kalau `watermark` diisi, dan end card 3D mengambil handle dari `--handle` atau `watermark` di story.
