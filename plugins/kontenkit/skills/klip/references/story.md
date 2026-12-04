# Format file cerita (`rakit.mjs`)

Satu file JSON per video. Path relatif terhadap folder file JSON.

```json
{
  "out": "murim.mp4",
  "style": "tinta",
  "watermark": "@seremdikit",
  "transition": 0.25,
  "shots": [
    { "clip": "klip/shot1.mp4", "to": "hblur" },
    { "clip": "klip/shot3.mp4", "from": 0.2, "dur": 2.6, "push": 0.05, "to": "zoomin" },
    { "clip": "klip/shot4.mp4", "dur": 2.4 }
  ],
  "caps": [[0.15, 1.5, "Aula Pedang Langit."], [1.5, 2.4, "Tak ada yang masuk"]],
  "sfx": [{ "type": "drum", "at": 0 }, { "type": "sword", "at": 4.05 }]
}
```

| Kunci | Isi | Default |
|---|---|---|
| `out` | nama MP4 hasil | `<nama-json>.mp4` |
| `style` | `tinta`, `horor`, atau `lembut` | `tinta` |
| `watermark` | teks pojok kanan atas; `null` = tanpa watermark | `@seremdikit` |
| `transition` | lama transisi (dtk) | 0.25 |
| `shots[].clip` | klip video (MP4 apa pun; dipotong cover ke 9:16) | wajib |
| `shots[].from` / `dur` | mulai potong / lama dipakai (dtk) | 0 / sampai habis |
| `shots[].push` | zoom pelan sepanjang shot, mis. `0.05` = 5% | tanpa |
| `shots[].to` | transisi ke shot berikutnya: `hblur` (whip), `zoomin`, `fadeblack`, `fade`, `slideleft`, `circleopen`, dan nama `xfade` ffmpeg lain | `fade` |
| `caps` | `[mulai, selesai, "teks"]`, 2–4 kata per potongan | kosong |
| `srt` | pakai cue `.srt` (dari skill `voice`) sebagai teks, menggantikan `caps` | — |
| `voice` | file VO (.wav/.mp3); video diperpanjang (frame terakhir ditahan) kalau VO lebih panjang; latar musik diturunkan | — |
| `voiceGain` | volume VO | 1.4 |
| `bed` | latar suara: `wind`, `pad`, `drone`, `kotak` (kotak musik ceria), `sedih` (arpeggio minor pelan) | per gaya |
| `sfx` | `{ "type", "at", "gain"?, "dur"? }` | kosong |
| `whooshCuts` | whoosh otomatis di tiap transisi | `true` (tinta), `false` (horor, lembut) |
| `font`, `capSize`, `capY` | font tebal .ttf, ukuran, posisi Y teks | Segoe UI Black, 90, 1500 |
| `styleOverride` | menimpa angka gaya (`grain`, `bloom`, `crf`, `cap`, ...) | — |

Waktu (`at`, `caps`) dihitung di garis waktu video jadi. Awal shot ke-i = jumlah `dur` shot sebelumnya dikurangi `transition` × i.

**SFX** (semua disintesis, tidak butuh file suara): `whoosh`, `drum`, `sword` (tarik pedang), `step` (langkah kaki), `heartbeat` (`dur`), `creak`, `whisper` (`dur`), `hit` (gaya horor juga memberi kilat layar di titik ini), `sting`, `thunder`, `knock`, dan yang lucu: `pop`, `boing`, `ding`, `sparkle`.
