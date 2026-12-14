# Resep Script & Storyboard 2–3 Menit (`voxel-engine`)

Panduan ringkas menyusun video **2:00–3:00 menit** agar retensi kuat di layar HP (9:16) menggunakan fitur `voxel-engine` yang sudah terverifikasi.

## 1. Struktur Waktu (2:30–3:00)
- **0–3 dtk (Hook Keras):** Langsung aksi, masalah, atau pertanyaan visual — jangan buka dengan sapaan pelan. Pakai `hook: 'Teks *Kunci* Singkat'` + `move: 'zoom'` (atau `hantam` di detik pertama untuk action).
- **3–20 dtk (Taruhan Jelas):** 1 kalimat taruhan di layar/VO. Kenalkan tokoh dengan `nama`.
- **Tiap 15–20 dtk (Pattern Interrupt):** Wajib ubah energi visual/audio: ganti ukuran shot (`medium` → `ecu` / `rendah` / `atas`), ganti `kamera` (`hero`, `dramatis`, `samping`), pakai `move: 'snap'` / `'whip'`, atau potong BGM mendadak dengan `musikJeda`.
- **1:45–2:20 (Eskalasi):** Tempo potongan lebih cepat (1,2–2 dtk per shot).
- **15 dtk Terakhir (Payoff + Gantungan):** Punchline final atau cliffhanger + angka skor/peringkat/zona.

## 2. Pengambilan Gambar & Akting
- **Jangan 3 shot sama berturut-turut.** Putar: `wide` / `atas` (konteks) → `medium` → `ots` / `close` → `ecu` (reaksi) → `insert` / `layar` (bukti/HP).
- **Dialog 2–3 orang:** Aktifkan `dengar: true` di level `STORY` agar pendengar menoleh ringan (±25°) dan mengangguk tipis secara alami. Untuk adegan tegang/stare-down di mana tokoh *sengaja* tidak mau menoleh, matikan dengan `dengar: false`.
- **Komedi tanpa suara (mute-friendly):** Kombinasikan `shot: 'ecu'` + `mood: 'datar' | 'curiga' | 'nyengir' | 'nangis'` + `lirik: 'kiri' | 'kanan'` + `reaksi: 'keringat' | 'tanya' | 'seru' | 'marah'` + `musikJeda: [t0, t1]` tepat sebelum punchline.

## 3. Resep per Genre

| Genre | Kamera & Lighting | Akting & Audio |
|---|---|---|
| **Komedi / Keluarga** | `ecu`, `rendah`, `snap`, `kamera: 'samping'` | `dengar: true`, `datar`/`curiga`/`nyengir`, `lirik`, `reaksi`, `musikJeda` 0,5–0,8 dtk sebelum punchline |
| **Horor** | `grade: 'horor'`, `time: 'malam'`, `kabut`, `sc.lampu` minim | `dengar` otomatis mati; `hantu: true` (`diam`/`lambai`); `musikJeda` sebelum jumpscare + `cahaya: ['kilat']` |
| **Paling Bawah (Action)** | `grade: 'aksi'`, `lensa: 56`, `kamera: 'dramatis'`, `rendah`, `whip` | Yusuf `action: 'sakuKanan'`; `hantam` + `pecah` + `bekas` (`debu`/`retak`); matikan `reaksi` kartun |
| **Menetas** | `time: 'malam'`, `telur[].lampu` / `makhluk[].lampu`, `kamera: 'hero'` | `zonaAbu` HUD di 0–3 dtk; `abu` (Pinjaman) vs `hangus` (retak) di `do`; `beku` (Detak) + `musikJeda` |

## 4. Aturan Wajib Anti-Skip FYP (Hasil Audit Storyboard)

Agar penonton FYP tidak langsung geser di 3 detik pertama maupun bosan di tengah video 2–3 menit:

1. **Aturan 1,5 Detik Pertama:** Dilarang membuka video dengan shot `wide` ruangan kosong tanpa tokoh/aksi. Detik `0,0` wajib langsung wajah (`ecu`/`close`), aksi bergerak, atau bukti visual mencolok + `hook` singkat maksimal 6 kata.
2. **Anti-PowerPoint (Maks 10% Set `kosong`):** Dilarang memakai `set: 'kosong'` + kartu teks untuk narasi biasa. Gunakan set nyata (`kamar`, `ruangtamu`, `kantor`, `teras`, dll.) dan `shot: 'layar'` / `laptop` 3D agar selalu terasa seperti film animasi 3D, bukan slide teks.
3. **Bayar Hook di Detik 3–15 (Jangan Backstory 45 Detik):** Setelah hook, detik 3–15 wajib langsung menunjukkan bukti atau eskalasi misteri hook-nya terlebih dahulu. Backstory pendek (maks 15 dtk) baru masuk setelah penonton sudah "terkunci".
4. **Kontras Emosi & Jeda Audio:** Setiap 15–20 dtk wajib ada pergantian energi (`ecu`/`rendah`/`atas`, `snap`/`whip`, ekspresi `datar`/`curiga`/`nyengir`, atau `musikJeda`).

