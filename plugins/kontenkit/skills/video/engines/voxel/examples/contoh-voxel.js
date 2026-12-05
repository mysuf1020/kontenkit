// Contoh story mesin voxel: komedi pendek tanpa VO (teks dari `caption`).
// Render: node ../renderer/render.mjs contoh-voxel.js --stills 1,4,8,12
window.STORY = {
  format: 'short',
  accent: '#ffd84a',
  handle: '',
  cast: {
    dimas: { skin: 'sawo', hair: 'jabrik', hairColor: '#2b1d16', shirt: '#f2c14e', pants: '#3d5a99' },
    sari: { skin: 'terang', hair: 'jilbab', scarf: '#f49ac1', shirt: '#ffffff', pattern: 'hati', skirt: '#6f7fd6' },
    pakbudi: { skin: 'sawo', hair: 'pendek', hairColor: '#3a3a3a', shirt: '#cfe3f5', pattern: 'kemeja', sleeve: 'panjang', pants: '#4a4036', extra: ['kacamata', 'kumis'] },
  },
  scenes: [
    { dur: 3, set: 'kamar', time: 'malam', shot: 'wide', title: 'PR JAM 11 MALAM', subtitle: 'cerita fiksi',
      chars: [{ name: 'dimas', at: 'kursi', mood: 'sedih' }] },
    { dur: 2.4, set: 'kamar', time: 'malam', shot: 'close', cut: true, caption: 'Besok ulangan *matematika*...',
      chars: [{ name: 'dimas', at: 'kursi', mood: 'kaget', action: 'shock' }] },
    { dur: 3, set: 'kelas', shot: 'wide', caption: 'Pagi-pagi langsung *dipanggil*.',
      chars: [{ name: 'pakbudi', at: 'guru', action: 'point', talk: true, face: 30 }, { name: 'dimas', at: 'bangku1', mood: 'sedih' }] },
    { dur: 2.6, set: 'kelas', shot: 'close', on: 'pakbudi', cut: true, caption: 'Dimas, berapa *2 + 2*?',
      chars: [{ name: 'pakbudi', at: 'guru', talk: true, mood: 'marah' }] },
    { dur: 2.6, set: 'kelas', shot: 'medium', on: 'dimas', cut: true, caption: '...empat, Pak?',
      chars: [{ name: 'dimas', at: 'bangku1', action: 'sit-talk', talk: true, mood: 'malu' }] },
    { dur: 3.4, set: 'taman', shot: 'medium', fx: 'confetti', caption: 'Ternyata soalnya *gampang*!',
      chars: [{ name: 'dimas', x: -1.5, z: -1, action: 'cheer', mood: 'senang', talk: true }, { name: 'sari', x: 1.5, z: -1, action: 'wave', mood: 'senang' }] },
    { dur: 2.6, set: 'jalan', shot: 'wide', on: 'pakbudi', caption: 'Pak Budi juga *lega*.',
      chars: [{ name: 'pakbudi', at: 'pintu1', action: 'wave', mood: 'senang', face: 15 }] },
    { dur: 3.2, set: 'jalan', time: 'sore', shot: 'wide', caption: 'Pulang sekolah, *jalan kaki* bareng.',
      chars: [{ name: 'dimas', x: -4, z: -1.2, to: 'kanan' }, { name: 'sari', x: -5.4, z: -0.6, to: [1.6, -0.6] }] },
    { dur: 3.4, set: 'studio', shot: 'medium', sign: 'NGOBROL', caption: 'Moral: *belajar* itu penting.', fx: 'bintang',
      chars: [{ name: 'dimas', at: 'kursi1', action: 'sit-talk', talk: true, mood: 'senang' }, { name: 'sari', at: 'kursi2', mood: 'senang' }, { name: 'pakbudi', at: 'kursi3', action: 'nod' }] },
  ],
};
