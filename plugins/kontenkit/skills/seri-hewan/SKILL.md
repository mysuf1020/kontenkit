---
name: seri-hewan
description: Bikin seri sinetron hewan AI untuk TikTok/Reels/Shorts — tokoh hewan yang sama di setiap episode (kucing oren, kucing gendut jahat, nenek kucing, anjing, kelinci, dll.), drama pendek 15–40 detik dengan hook, konflik, dan "bersambung" — gaya 3D animasi lucu, kartun 2D, atau claymation. Satu file seri (tokoh, lokasi, gaya) + satu file per episode; skill ini membuat desain tokoh, gambar awal tiap shot (tokoh tetap sama lewat mode tempel), klip bergerak (Wan 2.2 lokal atau Veo yang user jalankan), lalu merakit MP4 9:16 dengan gaya lembut (musik kotak musik/sedih, SFX pop/boing/ding, teks). Use when the user wants an animal drama / pet microdrama / "sinetron kucing", "kucing oren AI", "seri hewan", "drama hewan kayak di TikTok", cerita bersambung dengan tokoh hewan, atau ingin episode berikutnya dari seri hewan yang sudah ada.
---

# seri-hewan (kontenkit)

Format yang lagi ramai di TikTok: hewan lucu bergaya film animasi 3D dengan drama sinetron (miskin dibully, ibu sakit, balas budi, plot twist), 15–40 detik per episode, selalu berakhir menggantung. Yang membuat orang menonton episode berikutnya adalah **tokoh yang sama**, jadi skill ini fokus menjaga tokoh tetap konsisten.

Dibangun di atas skill `gambar` (SDXL lokal) dan `klip` (Wan 2.2 lokal + `rakit.mjs`). Isi base directory: `scripts/seri.mjs`, `references/format.md` (format file), `references/cerita.md` (rumus episode), `examples/oren/`.

## Alur

Folder proyek: `<seri>/seri.json`, `<seri>/tokoh/`, `<seri>/ep01/ep01.json` (+ `gen/`, `klip/` dibuat otomatis).

1. **Seri** (sekali): tulis `seri.json`: 2–4 tokoh (deskripsi Inggris + aksesori warna mencolok), 2–4 lokasi, gaya (`3d` default, `2d`, `clay`). Ide cerita dari `references/cerita.md`.
2. **Desain tokoh**: `node <skill-dir>/scripts/seri.mjs tokoh <seri>/seri.json` → `tokoh/<id>-1..4.png` + `tokoh/<id>-kontak.jpg`. Lihat lembar kontak, isi `"pilih": N` di tokoh. Warna aksesori bocor (syal jadi hijau karena "green eyes") → beri bobot `(red knitted scarf:1.3)` lalu ulang `--id <id>`.
3. **Naskah episode**: tulis `epNN/epNN.json`, 4–7 shot, satu aksi per shot, teks layar 2–5 kata per potongan. Kalau mau narasi suara: skill `script` (genre drama) + `voice`, lalu isi `voice`/`srt`.
4. **Gambar awal**: `node <skill-dir>/scripts/seri.mjs gambar <seri>/epNN/epNN.json` → 3 kandidat per shot + `gen/sN-kontak.jpg`. Lihat, isi `"pilih"` per shot, ulang shot yang jelek dengan `--shot N` (ganti `seed` atau prompt).
5. **Klip**: `node <skill-dir>/scripts/seri.mjs klip <seri>/epNN/epNN.json` (background; ±8 menit per shot di RTX 3050; `--draft` untuk cek gerak cepat). Selalu menulis `PROMPT-VEO.md` juga, jadi user bisa memilih membuat klip di Veo/Kling sendiri dan menaruhnya di `klip/sN.mp4`. Klip yang sudah ada dilewati (`--ulang` untuk render lagi).
6. **Cek klip** (6 frame per klip, lihat aturan di skill `klip`), potong bagian yang berubah bentuk lewat `dur`/`from`.
7. **Rakit**: `node <skill-dir>/scripts/seri.mjs rakit <seri>/epNN/epNN.json --hp` → `epNN.mp4` + `epNN-hp.mp4`. Waktu teks dihitung otomatis dari panjang shot.

## Menjaga tokoh tetap sama

| Situasi | Cara | Kenapa |
|---|---|---|
| Satu tokoh, ciri sederhana (kucing oren + syal merah) | shot biasa: `"tokoh": ["oren"]` | SDXL cukup konsisten kalau deskripsi persis sama dan ada aksesori berwarna |
| Dua tokoh atau lebih dalam satu gambar | `"tempel": [{ "tokoh": "oren", "x": 0.3, "y": 0.9, "tinggi": 0.35 }, ...]` | SDXL menukar warna/ciri kalau dua tokoh di-prompt bersamaan. Tempel: latar kosong digenerate, potongan desain tokoh ditempel, lalu dihaluskan img2img (`halus` 0.35) |
| Ciri detail hilang (kacamata, motif, topi) | pakai `tempel` walau tokohnya satu | desain yang dipilih ditempel persis |
| Butuh pose/ekspresi yang tidak ada di desain | shot biasa + `adegan` (aksi ditaruh di depan, diberi bobot) | tempel selalu memakai pose desain |

Ekspresi (menangis, kaget, senyum) dan aksi kecil hampir selalu diabaikan SDXL. Biarkan **model video** yang membuatnya: tulis di `gerak` ("big tears roll down its cheeks"). Wan lokal tidak bisa membuat dua tokoh berinteraksi rumit (merebut ikan, memeluk); untuk itu pakai Veo, atau pecah jadi dua shot (sebelum/sesudah).

Paling konsisten tetap Gemini/Veo dengan gambar desain tokoh sebagai referensi; tawarkan ke user kalau hasil lokal kurang.

## Gaya rakit

Default `style: "lembut"` (dari skill `klip`): cerah, warna sedikit lebih kaya, bloom lembut, teks putih outline cokelat. Latar musik: `"bed": ["kotak"]` (kotak musik ceria, default) atau `["sedih"]` (arpeggio minor pelan). SFX lucu: `pop`, `boing`, `ding`, `sparkle`, ditambah SFX skill `klip` lainnya (`drum`, `sting`, `step`, ...). Gaya `tinta` / `horor` juga bisa dipakai lewat `style`.

## Aturan

- Tokoh hewan original. Jangan meniru karakter/franchise yang sudah ada (nama, desain, kostum khas), jangan pakai nama studio/merek di prompt.
- Drama boleh sedih, tapi tanpa kekerasan eksplisit atau hewan terluka berdarah.
- Satu episode = satu konflik + satu gantungan di akhir ("Bersambung" / pertanyaan). Episode berikutnya dibuka dengan menjawab gantungan itu.
- Simpan semua episode di folder seri yang sama supaya desain tokoh (`tokoh/*-cut.png`) dipakai ulang.
- Watermark default `@seremdikit` (dari `seri.json`).
- Laporkan ke user: kandidat yang dipilih dan kenapa, shot yang diulang, waktu render, bagian klip yang dipotong, path hasil, dan yang belum dicek (mis. audio belum didengar langsung).
