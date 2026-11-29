// Contoh story anime 16:9 (YouTube). Folder aset mengikuti susunan di references/prompt-gemini.md.
// Render: node ../renderer/render.mjs contoh-anime.js --voice contoh.vo.wav --stills 1.5,5,8.5,11,14
window.STORY = {
  format: 'yt',                 // 'short' untuk 9:16
  handle: '@seremdikit',
  accent: '#ffd84a',
  puppets: ['../aset-anime/puppets'],
  backgrounds: ['../aset-anime/bg'],
  images: ['../aset-anime/momen'],
  scenes: [
    // establishing: latar 3 lapisan + pan pelan, judul, kelopak, letterbox
    { dur: 3.5, grade: 'dusk', title: 'GEDUNG C', subtitle: 'EPISODE 1', fx: ['petals', 'bars'],
      bg: [{ name: 'kampus-langit', depth: 0.2, pos: [0.5, 0] }, { name: 'kampus-tengah', depth: 0.6 }],
      fg: 'kampus-depan', camera: { pan: [-0.05, 0.05], zoom: [1.02, 1.08] } },

    // wide: tokoh jalan di lorong malam, langkah sinkron dengan jarak
    { dur: 4, bg: 'koridor-malam', grade: 'night', fx: ['dust'], camera: { pan: [-0.03, 0.03] },
      chars: [{ name: 'yusuf', x: 0.2, to: 0.62, action: 'walk' }] },

    // dialog: dua tokoh otomatis saling hadap, yang bicara pakai lip-sync
    { dur: 3, bg: 'kantin-sore', grade: 'day', fx: ['bloom', { type: 'rays', x: 0.85, y: -0.1 }],
      chars: [{ name: 'yusuf', x: 0.35 }, { name: 'amel', x: 0.62, talk: true }] },

    // close-up lewat zoom kamera ke wajah
    { dur: 2, bg: 'kantin-sore', grade: 'day', cut: true, camera: { zoom: [2.4, 2.5], focus: [0.35, 0.3] },
      chars: [{ name: 'yusuf', x: 0.35, mood: 'scared' }, { name: 'amel', x: 0.62 }] },

    // klimaks: hantu berkedip muncul, impact frame + speed lines hitam, kamera dorong
    { dur: 3, bg: 'koridor-malam', grade: 'horror', impact: [1.2], camera: { zoom: [1, 1.25], focus: [0.62, 0.55] },
      fx: [{ type: 'speedlines', in: 1.2, out: 1.9, color: 'rgba(0,0,0,0.85)' }],
      chars: [{ name: 'kunti', x: 0.62, in: 0.6, appear: 'flicker' }, { name: 'yusuf', x: 0.25, mood: 'scared' }] },

    // ilustrasi momen: extreme close-up, dorong pelan
    { dur: 3, image: '07-mata-amel', grade: 'flashback', cut: true, camera: { zoom: [1.1, 1.2] } },
  ],
};
