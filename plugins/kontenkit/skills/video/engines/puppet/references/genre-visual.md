# Visual per genre (anim 9:16)

Engine anim lahir untuk horor: latar bawaan (hutan, kuburan, lorong, dll.) semuanya malam, dan ada dengung horor sintetis. Genre lain tetap bisa, dengan dua syarat:

1. **Latar dari aset gambar** (`backgrounds`, PNG/JPG 9:16) yang sesuai suasana genre — siang, kafe, kantor, kelas, pasar. Latar bawaan dipakai hanya kalau memang cocok (mis. `road` malam untuk romansa pulang larut, `black` untuk kartu judul/fakta).
2. **Karakter puppet dari aset gambar** (`puppets`, lihat `puppets.md`). Karakter `person` bawaan bergaya horor malam; untuk genre lain pakai puppet.

Kalau asetnya belum ada, ada dua jalan:

- **Generate otomatis di komputer user** dengan skill `gambar` (ComfyUI lokal, tanpa API key): latar lewat `gen.mjs`, karakter lewat `scripts/gen-puppet.mjs` (satu badan + ekspresi + gerak mulut, tanpa frame jalan). Butuh GPU NVIDIA ≥6 GB; lihat `../../../../gambar/SKILL.md`.
- **Gemini manual**: tulis prompt-nya mengikuti `puppets.md` (karakter) dan minta user generate dulu. Hasilnya lebih bagus dan punya frame jalan/lari/pose; atau tawarkan mesin parallax (gaya anime).

## Setelan story per genre

Semua genre selain horor: `grade: false`, `drone: false`, dan scene tanpa hantu otomatis bukan horor (atau isi `horror: false`).

| Genre | `vignette` | `accent` | `tag` contoh | `fx` yang cocok | Suara (`sounds`, `bed`, `sfx`) |
|---|---|---|---|---|---|
| Horor | default | `#c4161c` | `Kisah Horor` | `fog`, `flicker`, `heartbeat`, `glitch`, `scare` | dengung bawaan + `knock`, `creak`, `whisper` |
| Misteri | 0.6 | `#4aa3ff` | `Kasus Misteri` | `dust`, `flicker` jarang, `shake` di belokan | `bed` tegang pelan, `sting` di petunjuk |
| Komedi | 0.25 | `#ffcc00` | `Storytime` | `shake` di punchline, zoom cepat (`camera.zoom` [1, 1.4]) | `bed` ceria, `hit` sebagai "bug", file SFX kartun |
| Romansa | 0.35 | `#ff7aa8` | `Kisah Cinta` | `rain`, `dust` (seperti cahaya melayang) | `bed` piano/gitar pelan, `amb` hujan/kafe |
| Drama | 0.5 | `#e0a35a` | `Storytime` | `rain` di momen sedih, `shake` di twist | `bed` piano sedih, `sting` di twist |
| Motivasi | 0.35 | `#ffb000` | `Kisah Inspiratif` | `dust` | `bed` naik dari titik balik (dua file `bed` berganti) |
| Fakta | 0.2 | `#00c2a8` | `Fakta Unik` | — (bersih), `shake` di fakta paling kaget | `bed` ringan, file SFX "ding"/"whoosh" |
| Sejarah | 0.55 | `#d4a24a` | `Sejarah` / `Legenda` | `dust`, `fog` tipis untuk legenda | `bed` gamelan/strings, `amb` angin/ombak |
| Fantasi | 0.4 | `#8a5cff` | `Fantasi` | `shake`, `dust`, `glitch` untuk sihir | `bed` orkestra, `hit` di momen bangkit |

`tone` bawaan hanya mewarnai latar bawaan (malam). Untuk latar gambar, pilih versi gambar yang sesuai waktunya (`kafe-siang`, `halte-hujan`).

## Aturan scene yang tetap berlaku

- Satu kejutan besar (jumpscare, punchline zoom, twist shake) per video, di puncak.
- Variasikan latar dan kamera: jangan lebih dari 2 scene berturut-turut dengan latar + zoom yang sama.
- Teks layar ≤14 kata per scene, 1–3 kata kunci `*bintang*` warna aksen.
- `scare` hanya untuk horor.

## Contoh story (komedi)

```js
window.STORY = {
  tag: 'Storytime', watermark: '@akunmu', accent: '#ffcc00',
  grade: false, drone: false, vignette: 0.25,
  puppets: ['../puppets'], backgrounds: ['../aset/bg'], sounds: ['../aset/sfx'],
  bed: { name: 'bgm-ceria', vol: 0.5 },
  scenes: [
    { dur: 3, bg: 'black', title: 'NASI PADANG', subtitle: 'yang bikin gua diusir', captionPos: 'center' },
    { dur: 6, bg: 'dapur-siang', caption: 'Mama nitip *rendang dua*.', chars: [{ type: 'puppet', name: 'yusuf', x: 0.5 }] },
    { dur: 4, bg: 'dapur-siang', caption: 'Gua bawa pulang *tulang doang*.', fx: ['shake'],
      camera: { zoom: [1, 1.4], focus: [540, 760] }, sfx: [{ type: 'boing', at: 0.2 }],
      chars: [{ type: 'puppet', name: 'yusuf', x: 0.5, mood: 'shout' }] },
  ],
};
```
