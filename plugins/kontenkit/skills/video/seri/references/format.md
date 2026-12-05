# Format file seri dan episode (`seri.mjs`)

## `seri.json` (satu per seri)

```json
{
  "judul": "Oren Si Penjual Ikan",
  "gaya": "3d",
  "style": "lembut",
  "watermark": "@akunmu",
  "neg": "human, person, extra tails",
  "tokoh": {
    "oren": { "nama": "Oren", "prompt": "small chubby orange tabby kitten wearing a (red knitted scarf:1.3), white chest and white paws, bright green eyes", "seed": 500, "pilih": 2 }
  },
  "lokasi": {
    "pasar": "small wooden fish stall in a traditional Indonesian wet market, baskets, hanging lamps, morning light"
  }
}
```

| Kunci | Isi |
|---|---|
| `gaya` | `3d` (film animasi 3D lucu, default), `2d` (kartun cel), `clay` (claymation), atau objek `{ "img", "gerak", "negWan", "veo" }` untuk gaya sendiri |
| `style` | gaya rakit mesin klip: `lembut` (default), `tinta`, `horor` |
| `tokoh.<id>.prompt` | deskripsi Inggris yang **sama persis** di semua episode: jenis (orang/hewan/makhluk) + badan + rambut/bulu + mata + pakaian + 1 aksesori berwarna mencolok |
| `tokoh.<id>.seed` | seed awal kandidat desain (default 500) |
| `tokoh.<id>.pilih` | nomor kandidat desain yang dipakai (`tokoh/<id>-N.png`); atau `gambar` = path gambar desain sendiri (mis. dari Gemini) |
| `lokasi.<id>` | deskripsi Inggris latar; shot boleh juga menulis deskripsi langsung |
| `watermark` | handle di pojok kanan atas; kosong/`null` = tanpa watermark |
| `neg` | negatif tambahan untuk seluruh seri, mis. `"human, person, extra tails"` kalau semua tokohnya hewan |

## `epNN.json` (satu per episode, di folder `epNN/`)

```json
{
  "seri": "../seri.json",
  "judul": "Ep 1: Ikan Terakhir",
  "bed": ["sedih"],
  "shots": [
    { "tokoh": ["oren"], "lokasi": "pasar", "adegan": "sad kitten sitting alone behind the fish stall",
      "gerak": "The kitten looks down and sighs, its ears droop slowly.", "kamera": "Slow push in.",
      "teks": ["Oren cuma punya", "satu ikan hari ini."], "pilih": 1, "push": 0.04, "to": "fade" },
    { "lokasi": "pasar", "tempel": [{ "tokoh": "oren", "x": 0.32, "y": 0.9, "tinggi": 0.34 }, { "tokoh": "abu", "x": 0.68, "y": 0.93, "tinggi": 0.6 }],
      "adegan": "a big fat grey cat looming over a small scared kitten", "gerak": "...", "teks": ["\"Ikan ini punyaku.\""],
      "sfx": [{ "type": "sting", "at": 0.4 }] }
  ]
}
```

Per shot:

| Kunci | Isi | Default |
|---|---|---|
| `tokoh` | id tokoh di gambar (shot biasa) | tanpa tokoh |
| `tempel` | daftar `{ tokoh, x, y, tinggi, balik }`: `x` tengah tokoh, `y` garis kaki, `tinggi` tinggi tokoh (semua 0–1 dari frame), `balik: true` = dicerminkan | — |
| `halus` | denoise img2img untuk `tempel` (0.3 = mirip tempelan, 0.5 = lebih menyatu tapi tokoh bisa berubah) | 0.35 |
| `lokasi` | id lokasi dari `seri.json` atau deskripsi langsung | — |
| `adegan` | isi gambar awal (Inggris) | wajib |
| `neg` | tambahan prompt negatif gambar | — |
| `seed` | seed kandidat gambar | 1000 + 10 × nomor shot |
| `pilih` / `gambar` | kandidat terpilih (`gen/sN-K.png`) / path gambar awal sendiri | 1 |
| `gerak`, `kamera`, `suasana` | prompt gerak (Inggris), digabung dengan blok gaya | — |
| `veo` | prompt khusus Veo (kalau beda dari `gerak` + `kamera`) | — |
| `frames`, `seedKlip` | panjang klip Wan (4n+1), seed klip | 81, 7 |
| `klip` | path klip sendiri (mis. hasil Veo) | `klip/sN.mp4` |
| `from`, `dur`, `push`, `to` | potong klip, zoom pelan, transisi ke shot berikutnya (lihat `../../engines/klip/PANDUAN.md`) | — |
| `teks` | potongan teks layar; waktunya dibagi otomatis di sepanjang shot | — |
| `sfx` | `{ type, at, gain? }`, `at` dihitung dari awal shot | — |

Tingkat episode: `bed`, `transition`, `style`, `watermark`, `out`, `voice`, `srt` (menggantikan `teks`), `sfx` (waktu absolut), `styleOverride`. `seri.mjs rakit` menulis `epNN-cerita.json` (format mesin klip) lalu menjalankan `rakit.mjs`; file itu boleh diedit dan dirakit langsung kalau perlu atur waktu teks manual.
