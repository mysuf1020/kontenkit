# kontenkit

**Plugin AI coding agent (Claude Code & Google Antigravity / AGY) untuk membuat video pendek berbahasa Indonesia, dari ide sampai MP4 siap upload.**

kontenkit membawa agent melewati seluruh proses produksi: menulis naskah, membuat suara narasi, menyiapkan aset gambar, lalu merakit video untuk TikTok, Instagram Reels, YouTube Shorts, maupun YouTube. Plugin ini tidak punya genre atau gaya bawaan. Di setiap tahap kamu yang memilih caranya, dan agent mengerjakan sisanya.

## Daftar isi

- [Fitur](#fitur)
- [Persyaratan](#persyaratan)
- [Instalasi](#instalasi)
- [Mulai cepat](#mulai-cepat)
- [Alur kerja](#alur-kerja)
  - [1. Naskah](#1-naskah-script)
  - [2. Suara](#2-suara-voice)
  - [3. Aset gambar](#3-aset-gambar-gambar)
  - [4. Video](#4-video-video)
- [Upload ke media sosial](#upload-ke-media-sosial)
- [Masalah umum](#masalah-umum)
- [Struktur repo](#struktur-repo)
- [Catatan versi](#catatan-versi)

## Fitur

- **Naskah siap rekam** untuk berbagai genre, lengkap dengan hook, tabel per detik, teks layar, arahan visual, efek suara, caption, dan hashtag.
- **Suara narasi** dari rekamanmu sendiri, Google AI Studio (gratis), Gemini API, atau ElevenLabs, ditambah konversi ke model suara RVC milikmu lewat Applio.
- **Subtitle sinkron otomatis** (`.srt`) yang diselaraskan dengan audio menggunakan whisper.
- **Empat mesin video**: puppet 2D, parallax/anime, 3D kotak-kotak (voxel), dan klip AI image-to-video.
- **Format 9:16 dan 16:9** dari story yang sama. Kamera di mesin voxel menyesuaikan framing secara otomatis untuk tiap format.
- **Seri bersambung** dengan tokoh dan gaya yang konsisten di setiap episode.
- **Pemeriksaan kualitas** sebelum melapor selesai: frame diam, durasi, audio, dan posisi subtitle.

## Persyaratan

| Kebutuhan | Keterangan |
|---|---|
| Claude Code atau Google Antigravity (AGY) | Wajib, untuk menjalankan semua skill. |
| Node.js 18+ | Untuk skill `voice` dan `video`. |
| ffmpeg | Untuk skill `voice` dan `video`. Subtitle presisi butuh ffmpeg dengan filter `whisper` dan model `ggml-base.bin` (±148 MB) di `~/whisper-models/`. |
| Chrome, Edge, atau Chromium | Untuk render video. Lokasi lain bisa ditentukan lewat `CHROME_PATH`. |
| GPU NVIDIA ≥6 GB | Opsional, hanya untuk generate gambar lokal (ComfyUI + SDXL) dan klip AI lokal (Wan 2.2). |
| API key | Opsional: `GEMINI_API_KEY` untuk Gemini API, `ELEVENLABS_API_KEY` untuk ElevenLabs. |

Skill `script` tidak membutuhkan apa pun selain Claude Code atau Antigravity. Dependensi npm setiap mesin video dipasang otomatis oleh agent saat pertama kali dipakai.

## Instalasi

### Claude Code
Jalankan di Claude Code:

```
/plugin marketplace add mysuf1020/kontenkit
/plugin install kontenkit@kontenkit
```

Untuk memperbarui ke versi terbaru:

```
/plugin marketplace update kontenkit
```

### Google Antigravity (AGY)
Clone repo ini lalu salin folder `plugins/kontenkit` ke direktori plugin global Antigravity:

- **Windows (PowerShell):**
  ```powershell
  git clone https://github.com/mysuf1020/kontenkit.git
  Copy-Item -Recurse .\kontenkit\plugins\kontenkit "$env:USERPROFILE\.gemini\config\plugins\kontenkit"
  ```
- **macOS / Linux:**
  ```bash
  git clone https://github.com/mysuf1020/kontenkit.git
  cp -r ./kontenkit/plugins/kontenkit ~/.gemini/config/plugins/kontenkit
  ```

Setelah itu aktifkan `kontenkit` di halaman **Customizations / Plugins** Antigravity.

API key (kalau dipakai) disimpan sebagai environment variable, lalu buka ulang Claude Code atau Antigravity. Contoh di Windows:

```
setx GEMINI_API_KEY "isi-key-kamu"
```

## Mulai cepat

Cukup minta dalam bahasa sehari-hari:

> Bikinin video komedi anak kos sampai jadi MP4.

Agent mengerjakan keempat tahap berurutan dan berhenti untuk bertanya hanya pada pilihan yang belum kamu sebut. Kalau semuanya sudah disebut dari awal, agent langsung jalan:

> Bikin video fakta unik tentang otak, 60 detik, suara dari AI Studio, mesin voxel 9:16, watermark @akunku.

Setiap skill juga bisa dipanggil sendiri:

| Tahap | Perintah | Contoh permintaan |
|---|---|---|
| Naskah | `/kontenkit:script` | "naskah drama keluarga plot twist, 90 detik" |
| Suara | `/kontenkit:voice` | "suarain naskah ini pakai AI Studio" |
| Aset gambar | `/kontenkit:gambar` | "bikinin prompt Gemini buat latar kamar kos" |
| Video | `/kontenkit:video` | "jadiin video naskah ini, gaya anime 16:9" |

## Alur kerja

```
naskah (script) → suara (voice) → aset gambar (gambar) → video (video)
```

Setiap tahap menghasilkan file di folder kerjamu, sehingga kamu bisa berhenti, mengedit, lalu melanjutkan kapan saja.

### 1. Naskah (`script`)

Genre yang didukung antara lain komedi, drama dan storytime, romansa, misteri, motivasi, fakta dan edukasi, sejarah dan legenda, serta fantasi dan aksi. Genre bisa dicampur. Setiap genre punya struktur beat, tempo, nada suara, arah visual, musik, dan batas kontennya sendiri ([`references/genre/`](plugins/kontenkit/skills/script/references/genre)).

Kalau genre atau durasi belum disebut, agent akan bertanya. Pilihan durasinya pendek (30–60 detik), standar (90–105 detik), atau panjang (2–3 menit).

Hasilnya satu file `.md` berisi:

- **Tiga alternatif hook** untuk detik-detik pertama.
- **Tabel per detik** berisi voice-over, teks layar, arahan visual, dan efek suara.
- **Script Voice Over** bertag ekspresi (`<calm>`, `<short pause>`, dan lainnya) beserta **Style instructions** untuk TTS.
- **Caption dan hashtag** siap tempel.

Seri bernomor juga didukung. Agent menyimpan peta seri agar narator dan gaya setiap episode tetap sama.

### 2. Suara (`voice`)

| Cara | Biaya | Yang kamu lakukan |
|---|---|---|
| Rekam sendiri | Gratis | Baca naskah dengan HP atau mikrofon, lalu kirim filenya. |
| Google AI Studio, satu take | Gratis, tanpa API key | Tempel Script Voice Over dan Style instructions ke [AI Studio](https://aistudio.google.com) (Generate Speech), lalu unduh hasilnya. |
| Google AI Studio, per potongan | Gratis | Sama seperti di atas, tetapi naskah dipecah 3–5 potongan agar mudah mengulang bagian tertentu. |
| Gemini API | Ada kuota gratis | Tidak ada. Agent merender langsung dengan `GEMINI_API_KEY`. |
| ElevenLabs | Berlangganan | Tidak ada. Agent merender langsung, termasuk naskah dengan banyak karakter. |

Hasil dari cara mana pun bisa diubah ke suara model RVC yang kamu latih sendiri lewat [Applio](https://github.com/IAHispano/Applio) yang berjalan lokal.

Setelah itu agent merapikan audio (memotong hening di awal dan akhir, menyeragamkan volume) dan membuat subtitle `.srt` yang sinkron. File audio aslimu tidak diubah.

### 3. Aset gambar (`gambar`)

| Cara | Cocok jika |
|---|---|
| Aset sendiri | Kamu sudah punya gambar latar, karakter, atau foto benda. Agent bisa menghapus latar dan memotongnya menjadi puppet. |
| Prompt Gemini | Kamu ingin hasil terbaik dan tokoh yang konsisten. Agent menulis prompt siap tempel untuk Gemini, Nano Banana, atau Flow. |
| Generate lokal | Kamu punya GPU NVIDIA ≥6 GB. ComfyUI + SDXL berjalan di komputermu tanpa API key ([panduan setup](plugins/kontenkit/skills/gambar/references/setup.md)). |

Mesin voxel tidak membutuhkan aset gambar sama sekali, jadi tahap ini bisa dilewati.

### 4. Video (`video`)

| Mesin | Cara kerja | Cocok untuk |
|---|---|---|
| **Puppet 2D** | Karakter potongan digerakkan kode (jalan, napas, ekspresi, gerak mulut), kamera zoom dan pan, efek kabut, hujan, dan petir. | Storytime, drama, dan komedi dengan banyak dialog. Produksi cepat dan murah. |
| **Parallax / anime** | Lapisan latar bergerak dengan kecepatan berbeda, kamera selalu bergerak, speed lines, dan impact frame. | Romansa, fantasi, aksi, dan legenda bergaya anime atau ilustrasi. |
| **3D kotak-kotak (voxel)** | Tokoh balok dengan wajah kartun di set balok bawaan (`kamar`, `kelas`, `taman`, `pemancingan`, `jalan`, `kota`, `studio`, `hutan`, `truk`, `ruangtamu`, `dapur`, `teras`, `warung`, `kantor`), tema default `netral`, kamera 3D (`ecu`, `rendah`, `atas`, gerakan `whip`/`track`/`snap`, preset `kamera`), ekspresi komedi/drama, reaksi pendengar (`dengar`), jeda musik (`musikJeda`) + auto-ducking, dunia ambient hidup, pre-flight validator, mulut mengikuti suara, subtitle per kata. | Komedi, storytime, edukasi, horor, aksi, konten anak, podcast animasi, dan video musik. Tanpa aset gambar. |
| **Klip AI** | Setiap shot adalah gambar yang dihidupkan model video: Wan 2.2 lokal, atau Veo/Kling yang kamu jalankan sendiri. | Cerita yang butuh gerakan halus, seperti sejarah, legenda, dan cerita hewan. |

Pilihan edit yang tersedia: subtitle dari voice-over, musik latar, efek suara, warna aksen, watermark berisi handle-mu (tidak ada watermark kalau tidak diisi), intro dan outro 3D, render draft setengah resolusi, dan versi kecil untuk HP.

Panduan lengkap setiap mesin ada di `PANDUAN.md` masing-masing, misalnya [mesin voxel](plugins/kontenkit/skills/video/engines/voxel/PANDUAN.md), [referensi story voxel](plugins/kontenkit/skills/video/engines/voxel/references/story-voxel.md), dan [resep story & ritme FYP](plugins/kontenkit/skills/video/engines/voxel/references/resep-story.md).

Sebelum render penuh, agent membuat storyboard dan memeriksa frame diam resolusi penuh. Setelah render, agent memeriksa durasi, stream audio, volume puncak, dan posisi subtitle.

## Upload ke media sosial

File MP4 yang dihasilkan memakai H.264 + AAC dengan subtitle yang sudah menempel, jadi bisa langsung diunggah tanpa edit tambahan.

1. Pindahkan file ke HP lewat kabel USB, Google Drive, iCloud, atau aplikasi chat. Kirim sebagai file atau dokumen supaya kualitasnya tidak turun.
2. Unggah seperti biasa di TikTok, Reels, atau Shorts.
3. Salin caption dan hashtag dari bagian `## Caption` di file naskah.
4. Matikan caption otomatis di aplikasi, karena subtitle sudah ada di video.
5. Pilih cover dari frame yang paling menarik. Agent menyarankan detiknya di laporan akhir.

## Masalah umum

| Masalah | Solusi |
|---|---|
| Kuota Gemini API habis | Kuota gratis bisa sekecil 10 request per hari (cek di [ai.dev/rate-limit](https://ai.dev/rate-limit)). Segmen yang sudah jadi tersimpan, jadi render bisa dilanjutkan besok. Alternatifnya, pakai Google AI Studio yang gratis. |
| Subtitle kurang pas dengan suara | Pasang model whisper `ggml-base.bin`. Agent akan meminta izin sebelum mengunduhnya. Tanpa model itu subtitle dibuat dari perkiraan jeda. File `.srt` juga bisa diedit manual. |
| Render gagal menemukan browser | Pasang Chrome atau Edge, atau isi `CHROME_PATH` dengan lokasi browsermu. |
| API key tidak terbaca | Setelah `setx`, tutup lalu buka ulang Claude Code / Antigravity agar environment variable baru terbaca. |

## Struktur repo

```
.claude-plugin/marketplace.json     daftar plugin di marketplace
plugins/kontenkit/
├── .claude-plugin/plugin.json      manifest plugin Claude Code
├── plugin.json                     manifest plugin Google Antigravity (AGY)
└── skills/
    ├── script/                     naskah, panduan genre, tag TTS
    ├── voice/                      suara narasi dan subtitle
    ├── gambar/                     aset gambar dan prompt
    └── video/
        ├── engines/                puppet, parallax, voxel, klip
        └── seri/                   alat seri bersambung (klip AI)
```

## Catatan versi

**2.15** — Pembersihan aset & referensi seri pribadi dari repo publik; default tema `netral`; pembaruan `README.md` untuk Claude Code & Google Antigravity (AGY).

**2.14** — Dukungan resmi Google Antigravity (`plugin.json`), resep story & ritme FYP (`resep-story.md`), dan modul set yang lebih rapi.

**2.13** — Upgrade mesin voxel v2: sinematografi (`ecu`, `rendah`, `atas`, `whip`, `track`, `snap`, preset `kamera`), akting komedi/drama (`datar`, `curiga`, `nyengir`, `nangis`, `lirik`, `reaksi`, `dengar`), audio (`musikJeda`, auto-ducking), dunia hidup (`clock`), pre-flight validator, dan `smoke-test.mjs`.

**2.12** — Starter kit voxel (`starter/`) dan penyelarasan framing 9:16 & 16:9.

**2.11** menambahkan framing otomatis untuk format 16:9 di mesin voxel, framing 9:16 yang lebih rapat, opsi tokoh baru (rambut ikal, kaos oversize, celana lebar, sneaker, kalung, jam tangan), lampu teras untuk adegan malam, dan benda sederhana untuk video edukasi.

**Pindah dari 1.x.** Versi 2.0 menggabungkan skill `anim`, `anime`, `klip`, dan `seri-hewan` menjadi satu skill `video`. Kodenya sama, hanya pindah folder:

| Dulu | Sekarang |
|---|---|
| `skills/anim/` | `skills/video/engines/puppet/` |
| `skills/anime/` | `skills/video/engines/parallax/` |
| `skills/klip/` | `skills/video/engines/klip/` |
| `skills/seri-hewan/` | `skills/video/seri/` |
| `skills/anime/references/prompt-gemini.md` | `skills/gambar/references/prompt-gemini.md` |

File story lama tetap berjalan. Yang perlu diganti hanya path skrip di perintah atau skrip buatanmu sendiri. Sejak 2.0 tidak ada lagi genre dan watermark bawaan: watermark hanya dipasang kalau `watermark` diisi, dan end card 3D mengambil handle dari `--handle` atau `watermark` di story.
