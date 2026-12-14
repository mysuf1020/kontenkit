// Blocky characters: a big cube head with a 16x16 pixel face, box body, arms and legs that
// swing from shoulder and hip pivots. Proportions: total height 2.7 units ≈ 1.7 m, so the
// sets (doors 3.3 units ≈ 2.1 m) keep people at about 80% of a door.
import { useLayoutEffect, useRef } from 'react';
import * as THREE from 'three';
import { canvasTex, mat, geo, shade, getLook, tema } from './blocks.jsx';
import { Angkot, Hp, Mobil, Motor, Pickup } from './aset.jsx';
import { Utuh } from './pecah.jsx';
import { Hembus, Ikan, IkanLompat, Kucing, Laptop, MotorSport, Pancing, Rokok,
  Baskom, Cooler, Ember, HpFoto, Joran, KursiLipat, MejaMakan, Papan, Printer, Rantang, SendokKayu, Spidol, Tabel, Tabur, Termometer, Umpan } from './hobi.jsx';

// Ghost version of a material: see-through, pale and faintly self-lit. Cached per source material.
const GHOST = new Map();
const ghostMat = (m) => {
  if (!GHOST.has(m.uuid)) {
    const g = m.clone();
    g.transparent = true; g.opacity = 0.78;
    g.emissive = new THREE.Color('#7f96c6'); g.emissiveIntensity = 0.16;
    GHOST.set(m.uuid, g);
  }
  return GHOST.get(m.uuid);
};

// Burned-grey ("hangus") material: #9a9a9a with crisp dark crack lines, distinct from plain Pinjaman grey
let HANGUS_M = null;
const hangusMat = () => {
  if (!HANGUS_M) {
    const tex = canvasTex(128, 128, (g, W) => {
      g.fillStyle = '#9a9a9a'; g.fillRect(0, 0, W, W);
      g.strokeStyle = '#25262b'; g.lineCap = 'round'; g.lineJoin = 'round';
      const cracks = [
        [[18, 8], [34, 34], [26, 58], [46, 84], [38, 114]],
        [[34, 34], [62, 42], [78, 28]],
        [[84, 14], [76, 46], [96, 72], [86, 108]],
        [[46, 84], [74, 88], [96, 72]],
        [[12, 92], [30, 76]],
      ];
      cracks.forEach((pts, idx) => {
        g.lineWidth = idx % 2 ? 2.5 : 4;
        g.beginPath();
        pts.forEach(([px, py], j) => (j ? g.lineTo(px, py) : g.moveTo(px, py)));
        g.stroke();
      });
    }, false);
    HANGUS_M = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.72, metalness: 0 });
  }
  return HANGUS_M;
};

export const DIM = { leg: 0.78, body: 0.92, head: 1.0, w: 0.86, d: 0.5 };
export const HEIGHT = DIM.leg + DIM.body + DIM.head;

const SKIN = { terang: '#f6d2b0', sawo: '#d9a273', gelap: '#9a6440' };
export const skinOf = (s) => SKIN[s] || s || SKIN.sawo;

// ---------- face ----------
const FACE = new Map();
// Smooth cartoon face for the 'halus' look: drawn with curves on a 512 px canvas laid out on the
// same 16x16 grid as the pixel face (U = one grid cell), so both looks keep eyes and mouth in place.
const smoothFace = (g, def, mood, mouth, blink, skin, hairC, hair, extra, lirik) => {
  const U = 32;
  const dxL = lirik === 'kiri' ? -0.45 : lirik === 'kanan' ? 0.45 : 0;
  const dyL = lirik === 'atas' ? -0.35 : lirik === 'bawah' ? 0.35 : 0;
  const ell = (x, y, rx, ry, c, rot = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x * U, y * U, rx * U, ry * U, rot, 0, Math.PI * 2); g.fill(); };
  const stroke = (c, w, pts, curve) => {
    g.strokeStyle = c; g.lineWidth = w * U; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath();
    g.moveTo(pts[0] * U, pts[1] * U);
    if (curve) g.quadraticCurveTo(pts[2] * U, pts[3] * U, pts[4] * U, pts[5] * U); else g.lineTo(pts[2] * U, pts[3] * U);
    g.stroke();
  };
  g.fillStyle = skin; g.fillRect(0, 0, 16 * U, 16 * U);
  // no hair painted here: in the smooth look the 3D hair cap frames the face, so the face reads as
  // one piece with the head instead of a pasted-on mask
  const dark = '#2a1f24';
  if (def.hantu) {
    // ghost: grey-blue skin shading under the eyes, hollow dark eyes with a pale pinpoint, a small open mouth
    ell(5, 9.4, 2.0, 1.4, 'rgba(40,50,80,0.35)'); ell(11, 9.4, 2.0, 1.4, 'rgba(40,50,80,0.35)');
    ell(5, 8.4, 1.5, 1.8, '#050508'); ell(11, 8.4, 1.5, 1.8, '#050508');
    if (!blink) { ell(5, 8.7, 0.22, 0.22, '#e6f0ff'); ell(11, 8.7, 0.22, 0.22, '#e6f0ff'); }
    ell(8, 12.6, 0.8, mouth ? 1.4 : 1.1, '#060508');
    stroke('rgba(20,24,40,0.5)', 0.25, [5, 10.4, 5.2, 13.6]); stroke('rgba(20,24,40,0.5)', 0.25, [11, 10.4, 10.8, 13.6]);
    return;
  }
  if (mood === 'senang' || mood === 'malu' || mood === 'biasa' || mood === 'nyengir') {
    const b = mood === 'malu' ? 'rgba(240,110,130,0.75)' : 'rgba(244,140,140,0.45)';
    ell(3.2, 10.6, 1.4, 0.8, b); ell(12.8, 10.6, 1.4, 0.8, b);
  }
  const bc = shade(hairC, 0.85);
  if (mood === 'marah') { stroke(bc, 0.45, [3, 5.2, 6.4, 6.4]); stroke(bc, 0.45, [13, 5.2, 9.6, 6.4]); }
  else if (mood === 'sedih' || mood === 'nangis') { stroke(bc, 0.45, [3.2, 6.4, 6.2, 5.2]); stroke(bc, 0.45, [12.8, 6.4, 9.8, 5.2]); }
  else if (mood === 'kaget') { stroke(bc, 0.4, [3, 4.6, 4.6, 3.9, 6.2, 4.6], true); stroke(bc, 0.4, [9.8, 4.6, 11.4, 3.9, 13, 4.6], true); }
  else if (mood === 'datar') { stroke(bc, 0.45, [3.2, 5.8, 6.4, 5.8]); stroke(bc, 0.45, [9.6, 5.8, 12.8, 5.8]); }
  else if (mood === 'curiga') { stroke(bc, 0.45, [3.0, 6.0, 6.4, 6.1]); stroke(bc, 0.45, [9.6, 5.4, 11.4, 4.5, 13.0, 5.1], true); }
  // action faces (series action): dingin = cold and flat, garang = furious, sinis = one brow up, sakit = taking a hit
  else if (mood === 'dingin') { stroke(bc, 0.5, [3.0, 6.3, 6.5, 6.75]); stroke(bc, 0.5, [13, 6.3, 9.5, 6.75]); }
  else if (mood === 'garang') { stroke(bc, 0.62, [2.8, 5.0, 6.6, 6.7]); stroke(bc, 0.62, [13.2, 5.0, 9.4, 6.7]); }
  else if (mood === 'sinis') { stroke(bc, 0.5, [3.0, 6.2, 6.5, 6.7]); stroke(bc, 0.5, [9.6, 5.6, 11.4, 4.7, 13, 5.3], true); }
  else if (mood === 'sakit') { stroke(bc, 0.45, [3.2, 6.2, 6.2, 5.0]); stroke(bc, 0.45, [12.8, 6.2, 9.8, 5.0]); }
  else if (hair !== 'poni' && hair !== 'ikal' && hair !== 'bob') { stroke(bc, 0.4, [3.2, 5.6, 4.7, 5.0, 6.2, 5.5], true); stroke(bc, 0.4, [9.8, 5.5, 11.3, 5.0, 12.8, 5.6], true); }
  if (blink) { stroke(dark, 0.42, [3.6, 8.3, 5, 9.0, 6.4, 8.3], true); stroke(dark, 0.42, [9.6, 8.3, 11, 9.0, 12.4, 8.3], true); }
  else if (mood === 'senang' && mouth === 0) { stroke(dark, 0.5, [3.6, 8.8, 5, 7.0, 6.4, 8.8], true); stroke(dark, 0.5, [9.6, 8.8, 11, 7.0, 12.4, 8.8], true); }
  else if (mood === 'kaget') {
    ell(5, 7.9, 1.5, 1.7, '#ffffff'); ell(11, 7.9, 1.5, 1.7, '#ffffff');
    ell(5 + dxL, 8.0 + dyL, 0.65, 0.75, dark); ell(11 + dxL, 8.0 + dyL, 0.65, 0.75, dark);
  } else if (mood === 'curiga') {
    ell(5, 8.2, 1.4, 1.0, '#ffffff'); ell(11, 8.2, 1.4, 1.0, '#ffffff');
    const sx = lirik === 'kiri' ? -0.55 : 0.55;
    ell(5 + sx, 8.2 + dyL, 0.58, 0.68, dark); ell(11 + sx, 8.2 + dyL, 0.58, 0.68, dark);
    g.fillStyle = skin; g.fillRect(3.4 * U, 6.8 * U, 3.2 * U, 0.9 * U); g.fillRect(9.4 * U, 6.8 * U, 3.2 * U, 0.9 * U);
    stroke(dark, 0.34, [3.5, 7.7, 6.5, 7.7]); stroke(dark, 0.34, [9.5, 7.7, 12.5, 7.7]);
  } else if (mood === 'datar') {
    for (const cx of [5, 11]) {
      ell(cx + dxL * 0.7, 8.6 + dyL * 0.5, 0.85, 0.75, dark);
      g.fillStyle = skin; g.fillRect((cx - 1.3) * U, 7.0 * U, 2.6 * U, 1.15 * U);
      stroke(dark, 0.36, [cx - 1.05, 8.15, cx + 1.05, 8.15]);
    }
  } else if (mood === 'sakit') {
    for (const [cx, sx] of [[5, 1], [11, -1]]) { stroke(dark, 0.48, [cx - sx * 1.2, 7.4, cx + sx * 1.0, 8.4]); stroke(dark, 0.48, [cx + sx * 1.0, 8.4, cx - sx * 1.2, 9.4]); }
  } else if (mood === 'dingin' || mood === 'sinis' || mood === 'garang') {
    // half-closed eyes under a flat lid: no big sparkle, so the face stops looking cute
    const ry = mood === 'garang' ? 0.85 : 1.0;
    for (const cx of [5, 11]) {
      ell(cx + dxL * 0.7, 8.55 + dyL * 0.5, 0.85, ry, dark);
      g.fillStyle = skin; g.fillRect((cx - 1.3) * U, 6.9 * U, 2.6 * U, 1.0 * U);
      stroke(dark, 0.34, [cx - 1.05, 7.95, cx + 1.05, 7.95]);
      ell(cx + 0.28 + dxL * 0.7, 8.45 + dyL * 0.5, 0.17, 0.17, '#ffffff');
    }
  } else if (dxL || dyL) {
    // Explicit eyeline glance (`lirik`): show white sclera opposite the pupil so direction reads clearly in 9:16
    for (const cx of [5, 11]) {
      ell(cx, 8.3, 1.15, 1.25, '#ffffff');
      ell(cx + dxL, 8.3 + dyL, 0.68, 0.85, dark);
      ell(cx + dxL + 0.2, 7.9 + dyL, 0.22, 0.24, '#ffffff');
    }
  } else {
    const ry = mood === 'malu' ? 0.95 : 1.25;
    ell(5, 8.3, 0.85, ry, dark); ell(11, 8.3, 0.85, ry, dark);
    ell(5.3, 7.75, 0.3, 0.32, '#ffffff'); ell(11.3, 7.75, 0.3, 0.32, '#ffffff');
  }
  if (mood === 'sedih' && !blink) ell(4.6, 10.4, 0.35, 0.55, '#7cc4f2');
  if (mood === 'nangis') {
    for (const cx of [4.8, 11.2]) {
      g.fillStyle = 'rgba(124,196,242,0.82)';
      g.beginPath(); g.roundRect((cx - 0.38) * U, 9.2 * U, 0.76 * U, 4.4 * U, 0.35 * U); g.fill();
    }
  }
  const lip = '#8a3a40', inside = '#5a1f28', tongue = '#e8737f';
  if (mouth === 2) { ell(8, 12.2, 1.8, 1.35, inside); ell(8, 13.0, 1.1, 0.55, tongue); g.fillStyle = '#fff'; g.fillRect(6.7 * U, 10.9 * U, 2.6 * U, 0.45 * U); }
  else if (mouth === 1) { ell(8, 12.0, 1.2, 0.75, inside); ell(8, 12.4, 0.7, 0.35, tongue); }
  else if (mood === 'senang') { g.fillStyle = inside; g.beginPath(); g.moveTo(6 * U, 11.3 * U); g.quadraticCurveTo(8 * U, 14.2 * U, 10 * U, 11.3 * U); g.closePath(); g.fill(); }
  else if (mood === 'nyengir') {
    g.fillStyle = inside; g.beginPath(); g.moveTo(5.6 * U, 11.2 * U); g.quadraticCurveTo(8 * U, 14.4 * U, 10.4 * U, 11.2 * U); g.closePath(); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(6.0 * U, 11.35 * U); g.quadraticCurveTo(8 * U, 13.4 * U, 10.0 * U, 11.35 * U); g.closePath(); g.fill();
  } else if (mood === 'sedih') stroke(lip, 0.4, [6.4, 12.6, 8, 11.4, 9.6, 12.6], true);
  else if (mood === 'nangis') { ell(8, 12.6, 1.35, 0.9, inside); stroke(lip, 0.35, [6.2, 12.9, 8, 11.6, 9.8, 12.9], true); }
  else if (mood === 'kaget') ell(8, 12.2, 0.75, 0.95, inside);
  else if (mood === 'marah') stroke(lip, 0.4, [6.4, 12.4, 8, 11.8, 9.6, 12.4], true);
  else if (mood === 'malu') stroke(lip, 0.35, [6.6, 12, 7.3, 12.6, 8, 12], true), stroke(lip, 0.35, [8, 12, 8.7, 12.6, 9.4, 12], true);
  else if (mood === 'datar') stroke(lip, 0.42, [6.2, 12.2, 9.8, 12.2]);
  else if (mood === 'curiga') stroke(lip, 0.4, [6.5, 12.4, 8.2, 12.4, 9.6, 11.7], true);
  else if (mood === 'dingin') stroke(lip, 0.38, [6.9, 12.2, 9.1, 12.2]);
  else if (mood === 'sinis') stroke(lip, 0.4, [6.6, 12.4, 8.2, 12.5, 9.6, 11.6], true);
  else if (mood === 'garang') { // gritted teeth
    g.fillStyle = inside; g.beginPath(); g.roundRect(6.0 * U, 11.4 * U, 4.0 * U, 1.5 * U, 0.4 * U); g.fill();
    g.fillStyle = '#ffffff'; g.fillRect(6.3 * U, 11.7 * U, 3.4 * U, 0.9 * U);
    g.fillStyle = inside; for (const x of [7.15, 8, 8.85]) g.fillRect((x - 0.05) * U, 11.7 * U, 0.1 * U, 0.9 * U);
  } else if (mood === 'sakit') { ell(8, 12.3, 1.3, 1.0, inside); g.fillStyle = '#fff'; g.fillRect(7.0 * U, 11.45 * U, 2.0 * U, 0.4 * U); }
  else stroke(lip, 0.38, [6.8, 11.9, 8, 12.5, 9.2, 11.9], true);
  if (extra.includes('kacamata')) {
    g.strokeStyle = '#2a2a33'; g.lineWidth = 0.42 * U;
    for (const cx of [5, 11]) { g.beginPath(); g.roundRect((cx - 2.1) * U, 6.4 * U, 4.2 * U, 3.6 * U, 1.1 * U); g.stroke(); }
    stroke('#2a2a33', 0.4, [7.1, 7.6, 8.9, 7.6]);
  }
  // plester: a sticking plaster across the cheek; codet: an old scar through the brow (delinquent looks)
  if (extra.includes('plester')) {
    g.save(); g.translate(12.6 * U, 10.9 * U); g.rotate(-0.25);
    g.fillStyle = '#ecd2ae'; g.beginPath(); g.roundRect(-1.3 * U, -0.42 * U, 2.6 * U, 0.84 * U, 0.3 * U); g.fill();
    g.fillStyle = '#d9b98f'; g.fillRect(-0.45 * U, -0.42 * U, 0.9 * U, 0.84 * U); g.restore();
  }
  if (extra.includes('codet')) { stroke('#8a4a44', 0.26, [3.6, 4.6, 4.5, 7.2]); stroke('#8a4a44', 0.2, [3.5, 5.6, 4.6, 5.3]); stroke('#8a4a44', 0.2, [3.7, 6.4, 4.8, 6.1]); }
  if (extra.includes('kumis')) {
    g.fillStyle = shade(hairC, 0.9); g.beginPath(); g.moveTo(5.4 * U, 10.9 * U);
    g.quadraticCurveTo(8 * U, 9.6 * U, 10.6 * U, 10.9 * U); g.quadraticCurveTo(8 * U, 10.5 * U, 5.4 * U, 10.9 * U); g.fill();
  }
};
const faceMat = (def, mood, mouth, blink, lirik) => {
  const skin = skinOf(def.skin), hairC = def.hairColor || '#2b1d16';
  const hair = def.hair || 'pendek';
  const extra = def.extra || [];
  const look = getLook();
  const key = [look, skin, hairC, hair, def.scarf, extra.join(','), mood, mouth, blink, lirik || '', !!def.hantu].join('|');
  if (FACE.has(key)) return FACE.get(key);
  if (look === 'halus') {
    const tex = canvasTex(512, 512, (g) => smoothFace(g, def, mood, mouth, blink, skin, hairC, hair, extra, lirik), false);
    tex.anisotropy = 8;
    const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 });
    FACE.set(key, m);
    return m;
  }
  const tex = canvasTex(16, 16, (g) => {
    const px = (x, y, c, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    px(0, 0, skin, 16, 16);
    // hair / scarf framing the face
    const hc = hair === 'jilbab' ? (def.scarf || '#7a9cc6') : hairC;
    if (hair === 'jilbab') { px(0, 0, hc, 16, 2); px(0, 2, hc, 2, 14); px(14, 2, hc, 2, 14); px(2, 2, hc, 1, 1); px(13, 2, hc, 1, 1); }
    else if (hair === 'poni' || hair === 'bob') { px(0, 0, hc, 16, 4); for (let x = 0; x < 16; x += 2) px(x, 4, hc); }
    else if (hair === 'ikal') { px(0, 0, hc, 16, 4); px(1, 4, hc, 3, 1); px(6, 4, hc, 2, 1); px(11, 4, hc, 3, 1); px(2, 5, hc); px(12, 5, hc); }
    else if (hair === 'panjang' || hair === 'panjangikal' || hair === 'panjangpinggang') { px(0, 0, hc, 16, 3); px(0, 3, hc, 2, 11); px(14, 3, hc, 2, 11); }
    else if (hair !== 'botak') { px(0, 0, hc, 16, 3); px(0, 3, hc, 2, 1); px(14, 3, hc, 2, 1); }
    const dark = '#1d1418', white = '#ffffff';
    // blush
    if (mood === 'senang' || mood === 'malu' || mood === 'nyengir') { const b = mood === 'malu' ? '#f08a96' : '#f4a9a8'; px(2, 10, b, 2, 1); px(12, 10, b, 2, 1); if (mood === 'malu') { px(2, 11, b, 2, 1); px(12, 11, b, 2, 1); } }
    // brows
    const bc = shade(hairC, 0.8);
    if (mood === 'marah') { px(3, 5, bc, 2, 1); px(5, 6, bc, 2, 1); px(9, 6, bc, 2, 1); px(11, 5, bc, 2, 1); }
    else if (mood === 'sedih' || mood === 'nangis') { px(3, 6, bc, 2, 1); px(5, 5, bc, 2, 1); px(9, 5, bc, 2, 1); px(11, 6, bc, 2, 1); }
    else if (mood === 'kaget') { px(3, 4, bc, 3, 1); px(10, 4, bc, 3, 1); }
    else if (mood === 'curiga') { px(3, 5, bc, 3, 1); px(10, 4, bc, 3, 1); }
    else if (hair !== 'poni' && hair !== 'ikal' && hair !== 'bob') { px(3, 5, bc, 3, 1); px(10, 5, bc, 3, 1); }
    // eyes
    if (blink) { px(3, 8, dark, 3, 1); px(10, 8, dark, 3, 1); }
    else if (mood === 'kaget') { px(3, 6, white, 3, 3); px(10, 6, white, 3, 3); px(4, 7, dark); px(11, 7, dark); }
    else if (mood === 'curiga') { px(3, 7, white, 3, 2); px(10, 7, white, 3, 2); px(5, 7, dark, 1, 2); px(12, 7, dark, 1, 2); }
    else if (mood === 'datar') { px(3, 8, dark, 3, 1); px(10, 8, dark, 3, 1); px(4, 9, dark); px(11, 9, dark); }
    else if (mood === 'senang' && mouth === 0) { px(3, 8, dark); px(4, 7, dark); px(5, 8, dark); px(10, 8, dark); px(11, 7, dark); px(12, 8, dark); }
    else { const dxp = lirik === 'kiri' ? -1 : lirik === 'kanan' ? 1 : 0; px(4 + dxp, 7, dark, 2, 3); px(10 + dxp, 7, dark, 2, 3); px(4 + dxp, 7, white); px(10 + dxp, 7, white); }
    if (mood === 'sedih' && !blink) px(4, 10, '#7cc4f2');
    if (mood === 'nangis') { px(4, 10, '#7cc4f2', 1, 4); px(11, 10, '#7cc4f2', 1, 4); }
    // mouth
    const lip = '#7a2e34', inside = '#4a1820', tongue = '#e8737f';
    if (mouth === 2) { px(5, 11, inside, 6, 3); px(6, 11, white, 4, 1); px(6, 13, tongue, 4, 1); }
    else if (mouth === 1) { px(6, 11, inside, 4, 2); px(7, 12, tongue, 2, 1); }
    else if (mood === 'senang') { px(5, 11, lip); px(6, 12, lip, 4, 1); px(10, 11, lip); }
    else if (mood === 'nyengir') { px(5, 11, white, 6, 2); px(5, 13, lip, 6, 1); }
    else if (mood === 'sedih' || mood === 'nangis') { px(5, 12, lip); px(6, 11, lip, 4, 1); px(10, 12, lip); }
    else if (mood === 'kaget') { px(7, 11, inside, 2, 2); }
    else if (mood === 'malu') { px(6, 12, lip); px(7, 11, lip); px(8, 12, lip); px(9, 11, lip); }
    else if (mood === 'datar') { px(5, 12, lip, 6, 1); }
    else px(6, 12, lip, 4, 1);
    if (extra.includes('kacamata')) {
      const f = '#2a2a33';
      px(2, 6, f, 5, 1); px(2, 10, f, 5, 1); px(2, 6, f, 1, 5); px(6, 6, f, 1, 5);
      px(9, 6, f, 5, 1); px(9, 10, f, 5, 1); px(9, 6, f, 1, 5); px(13, 6, f, 1, 5); px(7, 7, f, 2, 1);
    }
    if (extra.includes('kumis')) px(5, 10, shade(hairC, 0.9), 6, 1);
  });
  const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 });
  FACE.set(key, m);
  return m;
};

// shirt front: plain, stripes, collared shirt, or a word on the chest
const SHIRT = new Map();
// def.tulisan: { teks, warna } = bold word on the chest (canvas units U = 1/16 of the front). On a `kemeja` front it
// sits small on the left chest, clear of the collar and buttons; otherwise it is centred and big.
const drawTulisan = (g, U, def, pat) => {
  const tl = def.tulisan;
  if (!tl || !(tl.teks || tl.gambar)) return;
  const small = pat === 'kemeja';
  // the front face shows the canvas centre ~1 unit right of the body's middle, so the big word is centred at x 7
  const size = (small ? 2.4 : 3.6) * U, cx = (small ? 11 : 7) * U;
  let cy = (small ? 5.4 : 6.4) * U;
  if (tl.gambar === 'kucing') {
    // tulisan: { gambar: 'kucing', warna }: a cat-head print (round head, two ears, eyes in the shirt colour),
    // set lower than a word so a hijab's neck roll doesn't cover it
    const r = size * (small ? 0.62 : 0.8);
    cy = (small ? 6 : 9.6) * U;
    g.fillStyle = tl.warna || '#ffffff';
    g.beginPath(); g.ellipse(cx, cy + r * 0.15, r, r * 0.82, 0, 0, Math.PI * 2); g.fill();
    for (const sx of [1, -1]) { g.beginPath(); g.moveTo(cx + sx * r * 0.95, cy - r * 0.05); g.lineTo(cx + sx * r * 0.85, cy - r * 1.05); g.lineTo(cx + sx * r * 0.25, cy - r * 0.55); g.closePath(); g.fill(); }
    g.fillStyle = def.shirt || '#f2c14e';
    for (const sx of [1, -1]) { g.beginPath(); g.ellipse(cx + sx * r * 0.38, cy + r * 0.1, r * 0.11, r * 0.17, 0, 0, Math.PI * 2); g.fill(); }
    g.beginPath(); g.moveTo(cx - r * 0.1, cy + r * 0.38); g.lineTo(cx + r * 0.1, cy + r * 0.38); g.lineTo(cx, cy + r * 0.5); g.closePath(); g.fill();
    return;
  }
  g.font = `900 ${size}px "Arial Black", "Segoe UI Black", sans-serif`;
  g.textAlign = 'left'; g.textBaseline = 'middle';
  g.fillStyle = tl.warna || '#ffffff';
  // the rounded body edge eats the outer ~2 units, so the small word stays inside x 8.8..13.2
  const maxW = (small ? 4.4 : 11) * U, w = Math.min(maxW, g.measureText(String(tl.teks)).width);
  g.fillText(String(tl.teks), cx - w / 2, cy, maxW);
};
// pattern 'bunga': small five-petal flowers scattered on the cloth (petals `motif`, centres `motif2`)
const drawBunga = (g, U, petal, mid) => {
  for (const [x, y] of [[3, 3.5], [11.5, 4.5], [6.5, 8.5], [13.5, 10.5], [3, 12.5], [9.5, 13.5], [8, 1.2], [1, 8]]) {
    g.fillStyle = petal;
    for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2 - Math.PI / 2; g.beginPath(); g.arc((x + Math.cos(a) * 0.62) * U, (y + Math.sin(a) * 0.62) * U, 0.48 * U, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = mid; g.beginPath(); g.arc(x * U, y * U, 0.36 * U, 0, Math.PI * 2); g.fill();
  }
};
const shirtMat = (def) => {
  const c = def.shirt || '#f2c14e', pat = def.pattern || 'polos';
  const tl = def.tulisan && (def.tulisan.teks || def.tulisan.gambar) ? def.tulisan : null;
  const key = getLook() + '|' + c + '|' + pat + '|' + [def.dalam, def.dasi, def.badge, def.lengan, def.huruf, def.garis].join(',') + (tl ? '|' + (tl.teks || '') + '|' + (tl.gambar || '') + '|' + (tl.warna || '') : '');
  if (SHIRT.has(key)) return SHIRT.get(key);
  let m;
  if (pat === 'polos' && !tl) m = mat(c, 'polos');
  else if (getLook() === 'halus') {
    const tex = canvasTex(256, 256, (g) => {
      const U = 16;
      g.fillStyle = c; g.fillRect(0, 0, 256, 256);
      if (pat === 'garis') { g.fillStyle = shade(c, 0.72); for (const y of [3, 7, 11]) g.fillRect(0, y * U, 256, 1.6 * U); }
      if (pat === 'kemeja') {
        g.fillStyle = shade(c, 0.8); g.fillRect(7.5 * U, 0, 1, 256);
        g.fillStyle = '#ffffff';
        for (const sx of [1, -1]) { g.beginPath(); g.moveTo(8 * U, 0); g.lineTo((8 - sx * 4) * U, 0); g.lineTo((8 - sx * 2.6) * U, 2.6 * U); g.closePath(); g.fill(); }
        g.fillStyle = shade(c, 0.5); for (const y of [4.5, 8.5, 12.5]) { g.beginPath(); g.arc(8.3 * U, y * U, 0.45 * U, 0, Math.PI * 2); g.fill(); }
      }
      if (pat === 'bunga') drawBunga(g, U, def.motif || shade(c, 1.3), def.motif2 || '#f3dfa2');
      // seragam: school shirt, collar and placket drawn as lines (white on white), chest pocket with a badge
      // (`badge` colour), optional `dasi` (tie colour). jaket: an open jacket in the shirt colour over an inner
      // shirt (`dalam` colour); the same collar, buttons and tie belong to the inner shirt.
      if (pat === 'seragam' || pat === 'jaket') {
        const inner = pat === 'jaket' ? def.dalam || '#f2f1ec' : c, ln = shade(inner, 0.72);
        if (pat === 'jaket') {
          g.fillStyle = inner; g.beginPath(); g.moveTo(5.2 * U, 0); g.lineTo(10.8 * U, 0); g.lineTo(10.2 * U, 16 * U); g.lineTo(5.8 * U, 16 * U); g.closePath(); g.fill();
          g.strokeStyle = shade(c, 0.55); g.lineWidth = 0.34 * U;
          for (const [x0, x1] of [[5.2, 5.8], [10.8, 10.2]]) { g.beginPath(); g.moveTo(x0 * U, 0); g.lineTo(x1 * U, 16 * U); g.stroke(); }
          g.fillStyle = shade(c, 1.25);
          for (const sx of [1, -1]) { g.beginPath(); g.moveTo((8 - sx * 2.8) * U, 0); g.lineTo((8 - sx * 5.2) * U, 0); g.lineTo((8 - sx * 4.2) * U, 3.4 * U); g.closePath(); g.fill(); }
        }
        g.strokeStyle = ln; g.lineWidth = 0.2 * U; g.beginPath(); g.moveTo(8 * U, 2.4 * U); g.lineTo(8 * U, 16 * U); g.stroke();
        g.fillStyle = shade(inner, 1.04); g.strokeStyle = ln; g.lineWidth = 0.22 * U;
        for (const sx of [1, -1]) { g.beginPath(); g.moveTo(8 * U, 0); g.lineTo((8 - sx * 2.7) * U, 0); g.lineTo((8 - sx * 1.9) * U, 2.7 * U); g.closePath(); g.fill(); g.stroke(); }
        if (def.dasi) {
          g.fillStyle = def.dasi; g.beginPath(); g.moveTo(7.45 * U, 1.2 * U); g.lineTo(8.55 * U, 1.2 * U); g.lineTo(8.75 * U, 9.6 * U); g.lineTo(8 * U, 10.8 * U); g.lineTo(7.25 * U, 9.6 * U); g.closePath(); g.fill();
        } else { g.fillStyle = shade(inner, 0.6); for (const y of [4.6, 8.4, 12.2]) { g.beginPath(); g.arc(8.0 * U, y * U, 0.36 * U, 0, Math.PI * 2); g.fill(); } }
        if (pat === 'seragam') {
          g.strokeStyle = ln; g.lineWidth = 0.2 * U; g.strokeRect(10.0 * U, 4.6 * U, 3.0 * U, 3.0 * U);
          g.fillStyle = def.badge || '#c79a2b'; g.fillRect(10.8 * U, 5.3 * U, 1.4 * U, 1.5 * U);
        }
      }
      // gakuran: closed stand-collar jacket, a row of gold buttons. varsity: snap buttons, a big letter (`huruf`) on
      // the chest, ribbed hem in the sleeve colour. wearpack: workshop overall, zip, two chest pockets, a reflective
      // band. training: track top, zip to the chin, a contrast band across the chest (`garis`).
      if (pat === 'gakuran') {
        g.fillStyle = shade(c, 1.5); g.fillRect(5.2 * U, 0, 5.6 * U, 0.9 * U);
        g.fillStyle = '#f2f1ec'; g.fillRect(6.2 * U, 0, 3.6 * U, 0.35 * U);
        g.strokeStyle = shade(c, 0.5); g.lineWidth = 0.18 * U; g.beginPath(); g.moveTo(8 * U, 0.9 * U); g.lineTo(8 * U, 16 * U); g.stroke();
        g.fillStyle = '#d9b44a'; for (const y of [2.4, 5.2, 8.0, 10.8, 13.6]) { g.beginPath(); g.arc(8 * U, y * U, 0.52 * U, 0, Math.PI * 2); g.fill(); }
      }
      if (pat === 'varsity') {
        const l2 = def.lengan || '#f2f1ec';
        g.fillStyle = l2; g.fillRect(0, 14.2 * U, 256, 1.8 * U); g.fillRect(5.4 * U, 0, 5.2 * U, 0.8 * U);
        g.fillStyle = shade(c, 0.7); for (const y of [14.8, 15.4]) g.fillRect(0, y * U, 256, 0.2 * U);
        g.strokeStyle = shade(c, 0.6); g.lineWidth = 0.16 * U; g.beginPath(); g.moveTo(8 * U, 0.8 * U); g.lineTo(8 * U, 14.2 * U); g.stroke();
        g.fillStyle = l2; for (const y of [2.6, 5.6, 8.6, 11.6]) { g.beginPath(); g.arc(8 * U, y * U, 0.34 * U, 0, Math.PI * 2); g.fill(); }
        g.font = `900 ${4.6 * U}px "Arial Black", "Segoe UI Black", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillStyle = l2; g.fillText(String(def.huruf || 'M'), 11.3 * U, 5.6 * U);
      }
      if (pat === 'wearpack') {
        g.strokeStyle = '#c9ccd1'; g.lineWidth = 0.3 * U; g.beginPath(); g.moveTo(8 * U, 0); g.lineTo(8 * U, 16 * U); g.stroke();
        g.fillStyle = shade(c, 1.25); for (const sx of [1, -1]) { g.beginPath(); g.moveTo(8 * U, 0); g.lineTo((8 - sx * 3.2) * U, 0); g.lineTo((8 - sx * 2.2) * U, 2.4 * U); g.closePath(); g.fill(); }
        g.strokeStyle = shade(c, 0.6); g.lineWidth = 0.18 * U; for (const x of [3.4, 9.8]) g.strokeRect(x * U, 3.6 * U, 2.8 * U, 2.6 * U);
        g.fillStyle = def.garis || '#f28c28'; g.fillRect(0, 8.2 * U, 256, 1.5 * U);
        g.fillStyle = '#dfe3e8'; g.fillRect(0, 8.7 * U, 256, 0.5 * U);
      }
      if (pat === 'training') {
        g.fillStyle = def.garis || '#f2f1ec'; g.fillRect(0, 3.6 * U, 256, 2.2 * U);
        g.fillStyle = c; g.fillRect(0, 4.5 * U, 256, 0.4 * U);
        g.strokeStyle = '#c9ccd1'; g.lineWidth = 0.26 * U; g.beginPath(); g.moveTo(8 * U, 0); g.lineTo(8 * U, 16 * U); g.stroke();
        g.fillStyle = shade(c, 1.3); g.fillRect(5.6 * U, 0, 4.8 * U, 0.9 * U);
      }
      if (pat === 'hati') {
        g.fillStyle = '#ff6f91'; g.beginPath(); g.moveTo(8 * U, 11 * U);
        g.bezierCurveTo(2.5 * U, 7.5 * U, 5 * U, 3.8 * U, 8 * U, 6.6 * U); g.bezierCurveTo(11 * U, 3.8 * U, 13.5 * U, 7.5 * U, 8 * U, 11 * U); g.fill();
      }
      drawTulisan(g, U, def, pat);
    }, false);
    m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.62 });
  } else {
    // a word needs more than 16 px; the pattern is drawn at 4x so it keeps its blocky look
    const S = tl ? 64 : 16;
    const tex = canvasTex(S, S, (g) => {
      g.scale(S / 16, S / 16);
      g.fillStyle = c; g.fillRect(0, 0, 16, 16);
      if (pat === 'garis') { g.fillStyle = shade(c, 0.7); for (const y of [3, 7, 11]) g.fillRect(0, y, 16, 2); }
      if (pat === 'kemeja') { g.fillStyle = shade(c, 0.75); g.fillRect(7, 0, 2, 16); g.fillStyle = '#ffffff'; g.fillRect(4, 0, 3, 2); g.fillRect(9, 0, 3, 2); g.fillStyle = shade(c, 0.5); for (const y of [4, 8, 12]) g.fillRect(8, y, 1, 1); }
      if (pat === 'bunga') { g.fillStyle = def.motif || shade(c, 1.3); for (const [x, y] of [[3, 3], [11, 4], [6, 8], [13, 10], [3, 12], [9, 13]]) { g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); } g.fillStyle = def.motif2 || '#f3dfa2'; for (const [x, y] of [[3, 3], [11, 4], [6, 8], [13, 10], [3, 12], [9, 13]]) g.fillRect(x, y, 1, 1); }
      if (pat === 'hati') { g.fillStyle = '#ff6f91'; for (const [x, y] of [[6, 6], [9, 6], [5, 7], [7, 7], [8, 7], [10, 7], [5, 8], [10, 8], [6, 9], [9, 9], [7, 10], [8, 10]]) g.fillRect(x, y, 1, 1); g.fillRect(6, 7, 4, 3); }
      drawTulisan(g, 1, def, pat);
    });
    m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 });
  }
  SHIRT.set(key, m);
  return m;
};

// Plain cloth with a contrast band along the bottom edge (tee hem / sleeve piping). UVs are in
// world units from the part's bottom, so the texture is stretched over exactly the part height h.
const BAND = new Map();
const bandMat = (c, trim, h) => {
  const key = c + '|' + trim + '|' + h;
  if (BAND.has(key)) return BAND.get(key);
  const tex = canvasTex(64, 256, (g) => {
    g.fillStyle = c; g.fillRect(0, 0, 64, 256);
    g.fillStyle = trim; g.fillRect(0, 256 - Math.max(3, Math.round(256 * 0.045 / h)), 64, 256);
  }, false);
  tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(1, 1 / h);
  const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.62 });
  BAND.set(key, m);
  return m;
};

// ---------- series action: school costumes ----------
// `punggung: { teks, warna, lingkar }`: a word or number printed big on the back of the top (a school's or a gang's mark)
const PUNGGUNG = new Map();
const punggungMat = (def) => {
  const c = def.shirt || '#f2c14e', pg = def.punggung, key = c + '|' + pg.teks + '|' + pg.warna + '|' + !!pg.lingkar;
  if (PUNGGUNG.has(key)) return PUNGGUNG.get(key);
  const tex = canvasTex(256, 256, (g) => {
    g.fillStyle = c; g.fillRect(0, 0, 256, 256);
    g.translate(256, 0); g.scale(-1, 1); // the box's back face shows its texture mirrored
    g.fillStyle = g.strokeStyle = pg.warna || '#ffffff';
    if (pg.lingkar) { g.lineWidth = 9; g.beginPath(); g.arc(128, 112, 78, 0, Math.PI * 2); g.stroke(); }
    const t = String(pg.teks || '');
    g.font = `900 ${t.length > 3 ? 58 : 96}px "Arial Black", "Segoe UI Black", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(t, 128, 116, 190);
  }, false);
  const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.62 });
  PUNGGUNG.set(key, m);
  return m;
};
// pieces worn on the torso (inside the lean group): jubah (a long coat's skirt down to the knee, open at the front),
// epaulet (shoulder boards), handuk (a towel round the neck), pinggang (a jacket tied round the waist, colour = value)
const aksiBadan = (def, hipY, bw, bd, sleeve) => {
  const ex = def.extra || [], out = [];
  const M = (k, p, sz, m, r = 0.05, rot) => out.push(<mesh key={k} position={p} rotation={rot} geometry={geo(...sz, 1, r)} material={m} castShadow />);
  if (ex.includes('jubah')) {
    const jm = mat(shade(def.shirt || '#222', 0.92), 'polos'), h = def.jubahH || 0.66, y = hipY - h / 2 + 0.06;
    // flares out a little from the hip so it reads as a coat, not as trousers; `jubahTrim` = a piping colour at the hem
    M('jb', [0, y, -bd / 2 - 0.05], [bw + 0.2, h, 0.08], jm);
    for (const sx of [1, -1]) { M('js' + sx, [sx * (bw / 2 + 0.07), y, 0], [0.08, h, bd + 0.16], jm); M('jf' + sx, [sx * (bw / 2 - 0.07), y, bd / 2 + 0.05], [0.3, h, 0.08], jm, 0.05, [0, 0, sx * 0.07]); }
    if (def.jubahTrim) {
      const tm = mat(def.jubahTrim, 'polos'), ty = y - h / 2 + 0.05;
      M('jtb', [0, ty, -bd / 2 - 0.05], [bw + 0.22, 0.05, 0.1], tm, false);
      for (const sx of [1, -1]) { M('jts' + sx, [sx * (bw / 2 + 0.07), ty, 0], [0.1, 0.05, bd + 0.18], tm, false); M('jtf' + sx, [sx * (bw / 2 - 0.07), ty, bd / 2 + 0.05], [0.31, 0.05, 0.1], tm, false); }
    }
  }
  if (ex.includes('epaulet')) for (const sx of [1, -1]) {
    M('ep' + sx, [sx * (bw / 2 - 0.08), hipY + DIM.body + 0.015, 0], [0.3, 0.05, 0.4], mat(def.epaulet || '#1f2a44', 'polos'), 0.02);
    for (const dz of [-0.08, 0.04]) M('eg' + sx + dz, [sx * (bw / 2 - 0.08), hipY + DIM.body + 0.045, dz], [0.3, 0.012, 0.05], EMAS, false);
  }
  if (ex.includes('handuk')) {
    const hm = mat(def.handuk || '#f1efe6', 'polos');
    M('hd', [0, hipY + DIM.body + 0.03, -bd / 2 + 0.06], [0.8, 0.16, 0.2], hm, 0.07);
    for (const sx of [1, -1]) { M('hs' + sx, [sx * 0.31, hipY + DIM.body + 0.03, 0.02], [0.18, 0.16, bd - 0.02], hm, 0.07); M('hf' + sx, [sx * 0.27, hipY + DIM.body - 0.2, bd / 2 + 0.02], [0.2, 0.5, 0.05], hm, 0.02); }
  }
  if (def.pinggang) {
    const pm = mat(def.pinggang, 'polos');
    M('pg', [0, hipY + 0.09, 0], [bw + 0.07, 0.2, bd + 0.07], pm, 0.07);
    M('pb', [0, hipY - 0.2, -bd / 2 - 0.04], [bw - 0.04, 0.46, 0.07], pm, 0.03);
    M('pk', [0, hipY + 0.07, bd / 2 + 0.06], [0.2, 0.17, 0.1], pm, 0.05);
    for (const sx of [1, -1]) M('pl' + sx, [sx * 0.13, hipY - 0.14, bd / 2 + 0.06], [0.13, 0.36, 0.07], pm, 0.03, [0, 0, sx * 0.18]);
  }
  return out;
};

// ---------- pose ----------
// Each action returns joint angles (radians). Arms/legs hang along -y; rotation.x < 0 swings
// them forward, rotation.z > 0 raises the +x arm sideways (mirrored for the -x arm).
export const pose = (action, t, walkPhase = 0, seed = 0) => {
  const P = { y: 0, tilt: 0, lean: 0, aL: [0, 0], aR: [0, 0], lL: 0, lR: 0, hx: 0, hy: 0, sit: false };
  const breathe = Math.sin(t * 2.2 + seed) * 0.012;
  P.y = breathe;
  P.aL = [Math.sin(t * 1.3 + seed) * 0.04, -0.06];
  P.aR = [-Math.sin(t * 1.3 + seed) * 0.04, 0.06];
  P.hy = Math.sin(t * 0.7 + seed) * 0.08;
  const s = Math.sin(walkPhase);
  switch (action) {
    case 'walk':
      P.lL = s * 0.6; P.lR = -s * 0.6; P.aL = [-s * 0.5, -0.06]; P.aR = [s * 0.5, 0.06];
      P.y = Math.abs(Math.cos(walkPhase)) * 0.06; break;
    case 'run':
      P.lL = s * 1.0; P.lR = -s * 1.0; P.aL = [-s * 0.9, -0.1]; P.aR = [s * 0.9, 0.1];
      P.y = Math.abs(Math.cos(walkPhase)) * 0.14; P.lean = 0.18; break;
    case 'wave':
      // arm a little forward so the hand clears long hair at the side of the head
      P.aR = [-0.45, 2.3 + Math.sin(t * 9) * 0.3]; break;
    case 'point':
      P.aR = [-1.5, 0.15]; break;
    case 'cheer':
      P.aL = [0, -2.7 + Math.sin(t * 10) * 0.15]; P.aR = [0, 2.7 - Math.sin(t * 10) * 0.15];
      P.y = Math.max(0, Math.sin(t * 7)) * 0.25; break;
    case 'jump': {
      const k = Math.max(0, Math.sin(t * 6));
      P.y = k * 0.6; P.aL = [0, -0.4 - k * 2]; P.aR = [0, 0.4 + k * 2]; P.lL = -k * 0.3; P.lR = -k * 0.3; break;
    }
    case 'think':
      // hand in front of the chin (not inside the head)
      P.aR = [-1.95, -0.32]; P.hx = -0.12; P.hy = 0.15; break;
    case 'hold': // looking at something held in the right hand
      P.aR = [-1.15, -0.12]; P.hx = 0.22; break;
    case 'give': // holding it out toward someone
      P.aR = [-1.45, 0.02]; P.lean = 0.05; break;
    case 'fold': // both hands working on something in front
      P.aL = [-1.05, -0.32 + Math.sin(t * 8) * 0.08]; P.aR = [-1.05 - Math.sin(t * 8) * 0.12, -0.32]; P.hx = 0.28; break;
    case 'shy': // hands together in front, head down, small sway
      P.aL = [-0.55, -0.34]; P.aR = [-0.55, -0.34]; P.hx = 0.18; P.tilt = Math.sin(t * 2.2) * 0.05; P.hy = -0.15; break;
    case 'peek': // leaning out sideways to look
      P.tilt = 0.22; P.hy = -0.25; P.aR = [-0.3, 0.2]; break;
    case 'look': // looking around
      P.hy = Math.sin(t * 1.6) * 0.55; break;
    case 'shock':
      P.aL = [-0.3, -1.3]; P.aR = [-0.3, 1.3]; P.y = Math.max(0, 0.18 - t * 0.6); P.lean = -0.08; break;
    case 'sad':
      P.hx = 0.3; P.aL = [0.05, -0.02]; P.aR = [0.05, 0.02]; P.lean = 0.06; break;
    case 'dance':
      P.tilt = Math.sin(t * 6) * 0.14; P.aL = [0, -1.2 - Math.sin(t * 6) * 0.9]; P.aR = [0, 1.2 - Math.sin(t * 6) * 0.9];
      P.y = Math.abs(Math.sin(t * 6)) * 0.1; P.hy = Math.sin(t * 6) * 0.2; break;
    case 'nod':
      P.hx = Math.max(0, Math.sin(t * 7)) * 0.3; break;
    case 'shake':
      P.hy = Math.sin(t * 9) * 0.4; break;
    case 'facepalm':
      P.aR = [-2.3, -0.6]; P.hx = 0.15; break; // hand across the eyes, in front of the face
    case 'drive': // seated, both hands on a steering wheel in front, small steering corrections
      P.sit = true; P.lL = -1.57; P.lR = -1.57; P.aL = [-1.2, -0.2 + Math.sin(t * 0.9) * 0.05]; P.aR = [-1.2, -0.2 - Math.sin(t * 0.9) * 0.05]; P.hy = Math.sin(t * 0.5 + seed) * 0.05; break;
    case 'tremble': // frightened: hands pulled in, body shaking
      P.aL = [-0.7, -0.3]; P.aR = [-0.7, -0.3]; P.tilt = Math.sin(t * 38) * 0.025; P.hx = 0.08 + Math.sin(t * 31) * 0.02; P.y = 0; break;
    case 'diam': // dead still (ghosts): no breathing, arms hanging, head slightly down
      P.y = 0; P.aL = [0, -0.03]; P.aR = [0, 0.03]; P.hy = 0; P.hx = 0.12; break;
    case 'lambai': // slow wave, arm out to the side of the road
      P.y = 0; P.hy = 0; P.hx = 0.08; P.aL = [0, -0.03]; P.aR = [-0.35, 1.9 + Math.sin(t * 2.4) * 0.35]; break;
    case 'tidur': // asleep, slumped forward with the head turned aside (on a seat: onto the table in front); Voxel.jsx keeps the eyes shut
      P.y = 0; P.lean = 0.5; P.hx = 0.45; P.hy = 0.5; P.aL = [-1.25, -0.25]; P.aR = [-1.25, 0.25]; break;
    case 'nyapu': // sweeping with a sapu lidi (pegang: 'sapu'): bent forward, both hands low, broom swinging side to side
      P.lean = 0.14; P.hx = 0.3; P.tilt = Math.sin(t * 4) * 0.03;
      P.aR = [-0.5, -0.18 + Math.sin(t * 4) * 0.3]; P.aL = [-0.8, -0.3 + Math.sin(t * 4) * 0.12]; break;
    case 'angkatkaki': // lifts the right foot off the floor (someone sweeps under it), arms out a little for balance
      P.y = 0; P.lR = -0.6; P.aL = [0, -0.25]; P.aR = [0, 0.25]; P.hx = 0.2; break;
    case 'rentang': // both arms straight out to the sides, dead still (a tee that is too small; video 132)
      P.y = 0; P.hy = 0; P.hx = 0; P.aL = [0, 1.45]; P.aR = [0, 1.45]; break;
    case 'rebah': // asleep in bed, flat on the back, head turned a little; Char lays the whole body down on the `seat` height
      P.lie = 1; P.y = Math.sin(t * 1.6 + seed) * 0.014; P.hy = 0.32; P.hx = -0.06; P.aL = [0.05, -0.1]; P.aR = [0.05, 0.1]; break;
    case 'ngerokok': { // smoking (pegang: 'rokok'): every 5 s the hand goes up to the mouth for a drag, then a puff of smoke is breathed out
      const c = (t + seed) % 5, up = c < 0.4 ? c / 0.4 : c < 1.3 ? 1 : c < 1.7 ? 1 - (c - 1.3) / 0.4 : 0;
      const e = up * up * (3 - 2 * up);
      P.aR = [-0.55 - e * 1.56, -0.12 - e * 0.67]; P.aL = [0, -0.1]; P.hx = -e * 0.12;
      P.isap = c > 0.5 && c < 1.3 ? 1 : 0; P.hembus = c > 1.6 && c < 3.4 ? (c - 1.6) / 1.8 : 0; break;
    }
    case 'ngetik': // typing on a laptop held in front / on the lap (pegang: 'laptop'), eyes down on the screen
      P.ngetik = true; P.aR = [-0.85 + Math.sin(t * 17) * 0.05, -0.32]; P.aL = [-0.85 + Math.sin(t * 15 + 1) * 0.05, -0.32]; P.hx = 0.22; break;
    case 'gendong': // carrying something in both arms at the chest (pegang: 'kucing'), swaying a little
      P.aR = [-1.05, -0.62]; P.aL = [-1.05, -0.62]; P.hx = 0.18; P.tilt = Math.sin(t * 1.4) * 0.02; break;
    case 'mancing': // fishing, waiting (pegang: 'pancing'): rod out over the water, left hand on the grip
      P.joran = 'tunggu'; P.aR = [-0.75, -0.05]; P.aL = [-0.7, -0.4]; P.hx = 0.1; P.hy = Math.sin(t * 0.4 + seed) * 0.12; break;
    case 'tarik': // a fish bites: rod pulled up, leaning back, the body jerking with the fight
      P.joran = 'strike'; P.aR = [-1.35 + Math.sin(t * 9) * 0.06, -0.05]; P.aL = [-1.2, -0.4]; P.lean = -0.08; P.hx = -0.15; P.tilt = Math.sin(t * 9) * 0.03; break;
    case 'pamer': // showing off the catch (pegang: 'ikan'): arm raised out to the side, proud
      P.aR = [-2.0, 0.45]; P.aL = [0, -0.25]; P.hx = -0.05; P.hy = 0.3; P.y = Math.abs(Math.sin(t * 3)) * 0.02; break;
    case 'ngebut': // riding a sport bike: seated, leaning far forward onto the clip-on bars
      P.sit = true; P.lL = -0.55; P.lR = -0.55; P.lean = 0.42; P.aL = [-1.15, -0.12]; P.aR = [-1.15, -0.12]; P.hx = -0.25; break;
    case 'tunggang': // astride a creature: legs spread over its back (`kang`), hands down on its neck, rocking a little
      P.sit = true; P.kang = 0.7; P.lL = -0.25; P.lR = -0.25; P.lean = 0.14 + Math.sin(t * 5.5) * 0.03; P.aL = [-0.75, -0.1]; P.aR = [-0.75, 0.1]; P.hx = -0.1; break;
    case 'tunggang-kencang': // the same, low over the neck at speed
      P.sit = true; P.kang = 0.7; P.lL = -0.1; P.lR = -0.1; P.lean = 0.5 + Math.sin(t * 11) * 0.04; P.aL = [-1.2, -0.12]; P.aR = [-1.2, 0.12]; P.hx = -0.4; break;
    case 'bonceng': // pillion on the sport bike, behind the rider: knees bent down to the pegs, both hands forward on the rider's waist
      P.sit = true; P.lL = -0.8; P.lR = -0.8; P.lean = 0.12; P.aL = [-1.05, -0.08]; P.aR = [-1.05, 0.08]; P.hx = -0.08; break;
    // fishing contest (series keluarga ep2). `t - seed` is the scene time, so 'lempar' stays in step with benda 'tabur'
    case 'lempar': { // underhand toss of a handful of bait toward the water every 2.4 s (release at 0.95 s)
      const c = (((t - seed) % 2.4) + 2.4) % 2.4, e = (x) => x * x * (3 - 2 * x);
      const ax = c < 0.7 ? -0.2 + e(c / 0.7) * 0.9 : c < 0.95 ? 0.7 - e((c - 0.7) / 0.25) * 2.2 : c < 1.6 ? -1.5 : -1.5 + e(Math.min(1, (c - 1.6) / 0.8)) * 1.3;
      P.aR = [ax, 0.1]; P.aL = [-0.25, -0.15]; P.hx = 0.12; P.hy = 0; P.lean = c > 0.7 && c < 1.6 ? 0.08 : 0; break;
    }
    case 'nyatet': // bent over the laminated table, writing with the marker in the right hand
      P.lean = 0.22; P.hx = 0.42; P.hy = 0; P.aR = [-0.95 + Math.sin(t * 7) * 0.05, -0.22 + Math.sin(t * 5) * 0.06]; P.aL = [-0.8, -0.3]; break;
    case 'kantong': // right hand down in the trouser pocket
      P.aR = [0.12, -0.02]; P.aL = [0, -0.08]; break;
    case 'ssst': // finger on the lips
      P.aR = [-2.12, -0.42]; P.hx = 0; P.hy = 0; break;
    case 'tepuk': { // clapping in front of the chest
      const k = Math.abs(Math.sin(t * 8));
      P.aL = [-1.15, -0.28 - k * 0.22]; P.aR = [-1.15, -0.28 - k * 0.22]; break;
    }
    case 'ngaduk': // stirring a basin in front with the right hand, the left holding its rim
      P.lean = 0.1; P.hx = 0.32; P.aR = [-0.95 + Math.sin(t * 6) * 0.12, -0.28 + Math.cos(t * 6) * 0.1]; P.aL = [-0.75, -0.32]; break;
    case 'makan': { // eating: the right hand goes up to the mouth every 2.6 s, chewing in between
      const c = (t + seed) % 2.6, up = c < 0.35 ? c / 0.35 : c < 0.8 ? 1 : c < 1.15 ? 1 - (c - 0.8) / 0.35 : 0;
      P.aR = [-0.7 - up * 1.3, -0.15 - up * 0.45]; P.aL = [-0.6, -0.2]; P.hx = 0.08 - up * 0.08; break;
    }
    case 'rekam': // holding the phone up to film, arm out a little to the side so the face stays clear
      P.aR = [-1.5, 0.3]; P.aL = [-0.3, -0.1]; P.hy = 0.25; break;
    // ---- series action: fighting. No elbows or knees on these figures, so every move is one clear line. ----
    case 'saku': // both hands tucked into the pockets, weight back, chin a little down: the calm strong one
      P.y = breathe * 0.5; P.saku = 'dua'; P.aL = [0.06, -0.14]; P.aR = [0.06, -0.14]; P.hx = 0.1; P.hy = 0; P.lean = -0.04; break;
    case 'sakuKanan': // right hand hidden in pocket (Yusuf's injury/canon in Paling Bawah), left arm free
      P.y = breathe * 0.5; P.saku = 'kanan'; P.aL = [-0.18, -0.06]; P.aR = [0.06, -0.14]; P.hx = 0.08; P.hy = 0; P.lean = -0.04; break;
    case 'kuda': // guard: fists up in front of the chin, feet apart, a small bounce
      P.y = Math.abs(Math.sin(t * 5)) * 0.03; P.lean = 0.14; P.hx = 0.1; P.hy = 0;
      P.aL = [-1.95, -0.3]; P.aR = [-1.6, -0.22]; P.lL = -0.38; P.lR = 0.32; break;
    case 'pukul': // straight right: arm out level, body thrown in behind it, left fist back at the chin
      P.y = 0; P.lean = 0.36; P.hx = -0.12; P.hy = 0.18; P.tilt = -0.05;
      P.aR = [-1.52, -0.12]; P.aL = [-0.9, -0.45]; P.lL = 0.5; P.lR = -0.55; break;
    case 'pukulkiri': // the same with the left
      P.y = 0; P.lean = 0.36; P.hx = -0.12; P.hy = -0.18; P.tilt = 0.05;
      P.aL = [-1.52, -0.12]; P.aR = [-0.9, -0.45]; P.lR = 0.5; P.lL = -0.55; break;
    case 'upper': // uppercut: right fist driven up past the chin, body rising with it
      P.y = 0.12; P.lean = -0.08; P.hx = -0.18; P.aR = [-2.55, 0.1]; P.aL = [-0.7, -0.4]; P.lL = -0.2; P.lR = 0.3; break;
    case 'tendang': // front kick: right leg out level, body leaning back, arms out for balance
      P.y = 0; P.lean = -0.34; P.hx = 0.3; P.lR = -1.5; P.lL = 0.12; P.aL = [0.35, -0.7]; P.aR = [0.5, 0.75]; break;
    case 'tangkis': // block: both forearms crossed up in front of the face, braced
      P.y = 0; P.lean = -0.08; P.hx = 0.16; P.hy = 0; P.aL = [-2.15, -0.5]; P.aR = [-2.15, -0.5]; P.lL = 0.3; P.lR = -0.3; break;
    case 'kena': // taking a hit: head snapped back, body bent backward, arms thrown wide, a shudder that dies down
      P.y = 0; P.lean = -0.42; P.hx = -0.38; P.hy = 0.35; P.tilt = Math.sin(t * 40) * 0.03;
      P.aL = [-0.7, -1.15]; P.aR = [-0.5, 1.2]; P.lL = -0.45; P.lR = 0.2; break;
    case 'hook': // wide swing: the right arm sweeps across at head height, the whole body twisting behind it
      P.y = 0; P.lean = 0.28; P.tilt = 0.14; P.hx = -0.1; P.hy = 0.45; P.aR = [-1.45, -0.85]; P.aL = [0.5, -0.5]; P.lL = 0.45; P.lR = -0.4; break;
    case 'terbang': // flying kick: body laid back in the air, right leg straight out, left leg trailing (lift with `dorong`'s hop)
      P.y = 0; P.lean = -0.62; P.hx = 0.5; P.lR = -1.0; P.lL = 0.75; P.aL = [0.6, -0.9]; P.aR = [0.7, 0.95]; break;
    case 'seruduk': // tackle: head down, body thrown almost level, both arms reaching to grab
      P.y = -0.04; P.lean = 0.62; P.hx = -0.45; P.aL = [-2.3, -0.25]; P.aR = [-2.3, -0.25]; P.lL = 0.7; P.lR = -0.5; break;
    case 'cengkram': // both fists in the other one's collar, shaking him
      P.y = 0; P.lean = 0.2 + Math.sin(t * 14) * 0.04; P.hx = 0.06; P.aL = [-1.5, 0.1]; P.aR = [-1.5, 0.1]; P.lL = 0.35; P.lR = -0.35; break;
    case 'terpental': // sent flying backward: body folded round the blow, arms and legs trailing in front
      P.y = 0; P.lean = -0.85; P.hx = 0.75; P.aL = [-1.2, -0.5]; P.aR = [-1.0, 0.55]; P.lL = -0.9; P.lR = -0.6; break;
    case 'sundul': // headbutt: the whole body rocks forward behind the forehead, arms thrown back
      P.y = 0; P.lean = 0.5; P.hx = 0.5; P.aL = [0.9, -0.3]; P.aR = [0.9, 0.3]; P.lL = 0.45; P.lR = -0.5; break;
    case 'elak': // slip: the body sways back stiff as a plank, the blow passes in front of the chin, hands stay down
      P.y = -0.03; P.lean = -0.55; P.hx = 0.35; P.hy = 0.2; P.aL = [0.25, -0.15]; P.aR = [0.25, 0.15]; P.lL = -0.3; P.lR = 0.25; break;
    case 'lariat': // clothesline: the right arm held straight out to the side like a bar, body driving through
      P.y = 0; P.lean = 0.3; P.hx = -0.15; P.hy = -0.3; P.aR = [-0.2, 1.5]; P.aL = [0.4, -0.3]; P.lL = 0.55; P.lR = -0.55; break;
    // ---- series action, fighting styles (13 Dec 2026). Each style = a stance plus two or three moves of its own. ----
    // tinju (boxing)
    case 'gardatinju': // peek-a-boo: both fists tight in front of the face, chin down, rocking side to side
      P.y = Math.abs(Math.sin(t * 7)) * 0.09; P.lean = 0.24; P.hx = 0.22; P.tilt = Math.sin(t * 7) * 0.09; P.aL = [-2.15, 0.22]; P.aR = [-2.15, -0.22]; P.lL = -0.34; P.lR = 0.3; break;
    case 'jab': // the quick left: arm out level, almost no body behind it, right fist stays home
      P.y = 0; P.lean = 0.16; P.hx = 0.04; P.hy = -0.1; P.aL = [-1.55, 0.06]; P.aR = [-2.05, -0.25]; P.lL = -0.45; P.lR = 0.34; break;
    case 'merunduk': // duck under a swing: folded low at the waist, eyes up, fists still at the chin
      P.y = -0.06; P.lean = 0.85; P.hx = -0.6; P.aL = [-2.5, 0.2]; P.aR = [-2.5, -0.2]; P.lL = -0.5; P.lR = 0.45; break;
    case 'beruntun': { // a flurry: the two fists piston one after the other
      const k = Math.sin(t * 30);
      P.y = 0; P.lean = 0.32; P.hx = -0.08; P.tilt = k * 0.05; P.hy = k * 0.12; P.aR = [-1.25 - k * 0.32, -0.18]; P.aL = [-1.25 + k * 0.32, 0.18]; P.lL = 0.4; P.lR = -0.4; break;
    }
    // silat
    case 'kudasilat': // low and wide, side-on: one open hand out in front, the other guarding the ribs, a slow sway
      P.y = -0.46; P.lean = 0.1; P.tilt = Math.sin(t * 1.8) * 0.05; P.hx = -0.02; P.hy = 0; P.aL = [-1.2, -0.25]; P.aR = [-0.6, -0.7]; P.lL = -1.2; P.lR = 1.15; break;
    case 'sapuan': // sweep: the body drops away to one side and the leg scythes through at ankle height
      P.y = -0.08; P.lean = -0.3; P.tilt = 0.5; P.hx = 0.25; P.hy = 0.3; P.lR = -0.85; P.lL = 0.35; P.aL = [0.5, -1.0]; P.aR = [-0.4, 1.1]; break;
    case 'tebas': // knife-hand: the right arm cuts down across from above the far shoulder
      P.y = 0; P.lean = 0.32; P.tilt = 0.14; P.hx = -0.1; P.hy = 0.35; P.aR = [-1.95, -0.7]; P.aL = [-0.6, -0.35]; P.lL = 0.5; P.lR = -0.5; break;
    // tendangan (kicker)
    case 'gardatendang': // bouncing light on the back leg, lead leg hovering, hands low
      P.y = Math.abs(Math.sin(t * 6)) * 0.05; P.lean = -0.3; P.hx = 0.26; P.aL = [0.45, -0.4]; P.aR = [0.55, 0.4]; P.lR = -0.62 - Math.abs(Math.sin(t * 6)) * 0.14; P.lL = 0.1; break;
    case 'tendangtinggi': // high kick to the head: leg above level, body laid well back
      P.y = 0; P.lean = -0.58; P.hx = 0.5; P.lR = -2.05; P.lL = 0.1; P.aL = [0.4, -0.9]; P.aR = [0.3, 0.9]; break;
    case 'kapak': // axe kick: the leg straight up, about to come down
      P.y = 0.04; P.lean = -0.22; P.hx = 0.2; P.lR = -2.75; P.lL = 0.06; P.aL = [-0.4, -0.8]; P.aR = [-0.4, 0.8]; break;
    case 'tendangrendah': // low kick at the thigh, shoulders turned in behind it
      P.y = 0; P.lean = -0.1; P.tilt = 0.12; P.hy = 0.3; P.lR = -0.8; P.lL = 0.2; P.aL = [-1.7, -0.2]; P.aR = [0.6, 0.5]; break;
    // gulat (grappling)
    case 'gardagulat': // crouched, arms low and wide, ready to shoot in
      P.y = -0.1 + Math.sin(t * 3) * 0.015; P.lean = 0.5; P.hx = -0.36; P.aL = [-0.7, -1.05]; P.aR = [-0.7, 1.05]; P.lL = -0.62; P.lR = 0.62; break;
    case 'banting': // the throw: bent right over, both arms hauling the other man down across the back
      P.y = 0; P.lean = 0.95; P.hx = -0.3; P.tilt = 0.2; P.aL = [-2.6, 0.3]; P.aR = [-2.6, -0.3]; P.lL = 0.4; P.lR = -0.4; break;
    case 'angkat': // lifting him overhead: both arms straight up, body arched back under the weight
      P.y = 0; P.lean = -0.14; P.hx = -0.3; P.aL = [-3.0, -0.25]; P.aR = [-3.0, 0.25]; P.lL = -0.4; P.lR = 0.4; break;
    // jalanan / muay
    case 'gardamuay': // tall, forearms high and forward, lead foot tapping
      P.y = 0; P.lean = -0.06; P.hx = 0.12; P.aL = [-2.3, -0.2]; P.aR = [-2.3, 0.2]; P.lR = -0.22 - Math.abs(Math.sin(t * 5)) * 0.16; P.lL = 0.2; break;
    case 'siku': // elbow: no elbow on these figures, so the whole arm whips across level with the jaw, body right in close
      P.y = 0; P.lean = 0.4; P.tilt = 0.16; P.hx = -0.14; P.hy = 0.5; P.aR = [-1.75, -1.2]; P.aL = [-1.9, -0.2]; P.lL = 0.4; P.lR = -0.45; break;
    case 'lutut': // knee: both hands pull the head down, the leg drives up into the body
      P.y = 0.08; P.lean = 0.3; P.hx = 0.05; P.aL = [-1.75, 0.2]; P.aR = [-1.75, -0.2]; P.lR = -1.2; P.lL = 0.3; break;
    case 'ayun': // winding up a haymaker: the right arm cocked far back, shoulder dropped
      P.y = 0; P.lean = -0.18; P.tilt = -0.16; P.hy = -0.3; P.aR = [1.0, 0.6]; P.aL = [-1.2, -0.3]; P.lL = -0.4; P.lR = 0.4; break;
    // akrobat (capoeira-like)
    case 'ginga': { // never still: swinging from foot to foot, the opposite arm crossing the face each time
      const k = Math.sin(t * 5.5);
      P.y = Math.abs(k) * 0.16; P.lean = 0.2; P.tilt = k * 0.28; P.hx = -0.15; P.lL = Math.max(0, k) * 0.75 - 0.15; P.lR = Math.max(0, -k) * 0.75 - 0.15; P.aL = [-1.2 - k * 0.7, 0.2]; P.aR = [-1.2 + k * 0.7, -0.2]; break;
    }
    // karate
    case 'kudakarate': // rooted, side-on: lead fist low in front, the other fist chambered at the hip, perfectly still
      P.y = -0.03; P.lean = 0; P.hx = 0; P.aL = [-1.57, 0]; P.aR = [0.7, -0.05]; P.lL = -0.62; P.lR = 0.62; break;
    case 'lurus': // the one straight punch: everything in a line from the back heel to the fist, the other fist pulled to the hip
      P.y = -0.03; P.lean = 0.3; P.hx = -0.1; P.hy = 0.12; P.aR = [-1.55, -0.06]; P.aL = [-0.3, 0.1]; P.lL = 0.7; P.lR = -0.62; break;
    // telapak (soft style: uses the other man's force)
    case 'gardatelapak': // upright and loose, both open hands floating in front, turning slowly
      P.y = breathe * 0.5; P.lean = 0; P.tilt = 0.38; P.hx = 0.06; P.hy = -0.5; P.aL = [-1.3 + Math.sin(t * 1.6) * 0.12, -0.5]; P.aR = [-1.0 - Math.sin(t * 1.6) * 0.12, 0.5]; P.lL = -0.2; P.lR = 0.2; break;
    case 'telapak': // double palm: both arms shot straight out together, the whole body behind them
      P.y = 0; P.lean = 0.42; P.hx = -0.2; P.aL = [-1.55, 0.14]; P.aR = [-1.55, -0.14]; P.lL = 0.65; P.lR = -0.5; break;
    case 'tangkap': // catching a fist in one open hand without moving anything else
      P.y = 0; P.lean = 0.02; P.hx = 0.1; P.hy = 0; P.aL = [-1.5, 0.08]; P.aR = [0.1, -0.02]; break;
    case 'belok': // turning a blow past: a quarter step off the line, one arm sweeping it away
      P.y = 0; P.lean = -0.1; P.tilt = -0.2; P.hy = -0.35; P.aL = [-1.4, -0.9]; P.aR = [-0.5, -0.3]; P.lL = -0.3; P.lR = 0.3; break;
    // palu (the referee's one blow), dorong (shoving out of the ring), jatuhan (dropping in from above)
    case 'palu': // wound up: the right fist straight up overhead, body stretched tall
      P.y = 0.05; P.lean = -0.16; P.hx = -0.2; P.aR = [-3.0, 0.1]; P.aL = [-0.5, -0.3]; P.lL = -0.3; P.lR = 0.3; break;
    case 'hantampalu': // and brought straight down: body folded over the fist
      P.y = -0.04; P.lean = 0.62; P.hx = -0.3; P.aR = [-1.0, -0.1]; P.aL = [0.6, -0.4]; P.lL = 0.5; P.lR = -0.45; break;
    case 'dorong': { // open palms one after the other, walking him backward
      const k = Math.sin(t * 13);
      P.y = 0; P.lean = 0.36; P.hx = -0.15; P.aR = [-1.45 - k * 0.14, -0.12 - k * 0.1]; P.aL = [-1.45 + k * 0.14, 0.12 - k * 0.1]; P.lL = 0.5 * k; P.lR = -0.5 * k; break;
    }
    case 'jatuhan': // coming down out of the air, body laid flat behind one driving fist (lift with `dorong`'s hop)
      P.lie = -0.7; P.tumbang = true; P.y = 0.3; P.lean = 0; P.hx = -0.8; P.aR = [-2.7, 0]; P.aL = [0.3, -0.5]; P.lL = 0.5; P.lR = 0.2; break;
    // stances for the styles whose own line is not a strike (one axis each, so no two styles stand alike)
    case 'gardarapat': // jarak nol, "rapat": shoulders rolled forward, arms glued to the body, head pushed out in front
      P.y = 0; P.lean = 0.34; P.hx = 0.36; P.aL = [-0.55, 0.16]; P.aR = [-0.55, -0.16]; P.lL = -0.2; P.lR = 0.2; break;
    case 'gardapalu': // palu, "tinggi": one fist held up over the head, body a little back, waiting
      P.y = 0.06 + breathe; P.lean = -0.14; P.hx = -0.16; P.aR = [-3.0, 0.14]; P.aL = [-3.0, -0.14]; P.lL = -0.12; P.lR = 0.14; break;
    case 'gardaseruduk': // seruduk, "condong": bent as far forward as he goes, head in line with the back, arms trailing
      P.y = Math.sin(t * 4) * 0.02; P.lean = 0.7; P.hx = -0.55; P.aL = [0.8, -0.3]; P.aR = [0.8, 0.3]; P.lL = 0.55; P.lR = -0.5; break;
    case 'gardadorong': // dorong, "tekan": both arms out straight at shoulder height, one leg far back holding the weight
      P.y = -0.08; P.lean = 0.22; P.hx = -0.12; P.aL = [-1.5, 0.12]; P.aR = [-1.5, -0.12]; P.lL = 0.85; P.lR = -0.3; break;
    case 'gardatahan': // tahan, "mundur": leaning away, both arms closed over the chest, weight on the back leg
      P.y = 0; P.lean = -0.5; P.hx = 0.45; P.aL = [-0.9, 0.6]; P.aR = [-0.9, -0.6]; P.lL = -0.75; P.lR = -0.1; break;
    case 'ngos': // spent: bent over, arms hanging, shoulders heaving
      P.y = Math.sin(t * 6) * 0.025; P.lean = 0.5 + Math.sin(t * 6) * 0.04; P.hx = 0.3; P.aL = [-0.45, -0.1]; P.aR = [-0.45, 0.1]; break;
    case 'sorak': // one fist punched at the sky, shouting the others on
      P.y = Math.abs(Math.sin(t * 7)) * 0.07; P.lean = 0.06; P.hx = -0.22; P.aR = [-2.9 + Math.sin(t * 14) * 0.12, 0.1]; P.aL = [-0.3, -0.35]; break;
    case 'tumbang': // knocked down, flat on the back, arms spread; lies on the ground whatever `seat` says
      P.lie = 1; P.tumbang = true; P.y = 0; P.hy = 0.45; P.hx = 0; P.aL = [0, 1.1]; P.aR = [0, 1.25]; P.lL = 0.12; P.lR = -0.2; break;
    case 'sit':
      P.sit = true; P.lL = -1.57; P.lR = -1.57; P.aL = [-0.5, -0.05]; P.aR = [-0.5, 0.05]; break;
    case 'sit-talk':
      P.sit = true; P.lL = -1.57; P.lR = -1.57; P.aL = [-0.5, -0.05]; P.aR = [-0.9 + Math.sin(t * 4) * 0.25, 0.2]; break;
    default: break;
  }
  return P;
};

// ---------- props ----------
// Props that keep standing upright whatever the arm does (the arm's rotation is cancelled).
// shiny gold for `extra: ['emas']` (a slight glow so it reads as metal in soft light)
const EMAS = mat('#e0a422', 'polos', 0.45);
const TEGAK = new Set(['sapu', 'payung', 'pancing', 'ikan', 'rokok', 'tabel', 'papan', 'termometer', 'spidol', 'sendokkayu', 'ikankecil', 'umpan', 'hpfoto']);
// Small objects a character holds (right hand) or that stand in the set (scene `benda`).
// All built from rounded blocks so they match the characters.
export const Prop = ({ type, color, glow = 0, layar, time, gaya, jenis, seed = 0 }) => {
  const c = color;
  switch (type) {
    case 'kucing': return <Kucing corak={c} gaya={gaya} seed={seed} />;
    case 'ikan': return gaya === 'lompat' ? <IkanLompat jenis={jenis || c} seed={seed} /> : <Ikan jenis={jenis || c} gaya={gaya} seed={seed} />;
    case 'pancing': return <Pancing c={c} gaya={gaya || 'bawa'} jenis={jenis} seed={seed} />;
    case 'laptop': return <Laptop buka={gaya !== 'tutup'} layar={typeof layar === 'string' ? layar : gaya} />;
    case 'rokok': return <Rokok isap={gaya || 0} seed={seed} />;
    case 'motorsport': return <MotorSport c={c || '#c42a2a'} time={time} />;
    case 'hp': return <Hp color={c} layar={layar} />;
    case 'hpmati': return <Hp color={c} mati />;
    case 'kertas': return <mesh geometry={geo(0.34, 0.44, 0.015, 1, false)} material={mat(c || '#fffaf0', 'polos', glow)} castShadow />;
    case 'surat': return (<group>
      <mesh geometry={geo(0.42, 0.28, 0.03, 1, 0.01)} material={mat(c || '#fff4e6', 'polos')} castShadow />
      <mesh position={[0, 0, 0.02]} rotation={[0, 0, Math.PI / 4]} geometry={geo(0.08, 0.08, 0.01, 1, false)} material={mat('#ff6f91', 'polos', 0.3)} />
    </group>);
    case 'burung': // paper bird: body + two folded wings
      return (<group>
        <mesh geometry={geo(0.1, 0.1, 0.36, 1, false)} material={mat(c || '#fffaf0', 'polos')} castShadow />
        <mesh position={[0.11, 0.06, 0]} rotation={[0, 0, 0.5]} geometry={geo(0.22, 0.02, 0.26, 1, false)} material={mat(c || '#fffaf0', 'polos')} castShadow />
        <mesh position={[-0.11, 0.06, 0]} rotation={[0, 0, -0.5]} geometry={geo(0.22, 0.02, 0.26, 1, false)} material={mat(c || '#fffaf0', 'polos')} castShadow />
        <mesh position={[0, 0.07, 0.2]} rotation={[0.6, 0, 0]} geometry={geo(0.05, 0.14, 0.05, 1, false)} material={mat(c || '#fffaf0', 'polos')} castShadow />
      </group>);
    case 'helm': return (<group>
      {/* motorbike helmet held by the chin: rounded shell, dark visor on the front */}
      <mesh position={[0, 0.2, 0]} geometry={geo(0.5, 0.46, 0.5, 1, 0.18)} material={mat(c || '#c22a2a', 'polos')} castShadow />
      <mesh position={[0, 0.22, 0.24]} geometry={geo(0.38, 0.18, 0.06, 1, 0.05)} material={mat('#1b1d22', 'polos', 0.3)} />
    </group>);
    case 'tumbler': return (<group>
      {/* tall bottle with a white lid and a carry loop on the lid */}
      <mesh geometry={geo(0.16, 0.38, 0.16, 1, 0.06)} material={mat(c || '#ff4fb4', 'polos')} castShadow />
      <mesh position={[0, 0.23, 0]} geometry={geo(0.17, 0.09, 0.17, 1, 0.03)} material={mat('#f4f1ec', 'polos')} castShadow />
      <mesh position={[0, 0.31, 0]} geometry={geo(0.12, 0.07, 0.03, 1, 0.012)} material={mat('#f4f1ec', 'polos')} castShadow />
    </group>);
    case 'bunga': return (<group>
      <mesh position={[0, -0.2, 0]} geometry={geo(0.04, 0.5, 0.04, 1, false)} material={mat('#4f9a4a', 'polos')} />
      {[[0.08, 0], [-0.08, 0], [0, 0.08], [0, -0.08]].map(([x, z], i) => <mesh key={i} position={[x, 0.08, z]} geometry={geo(0.12, 0.08, 0.12, 1, 0.03)} material={mat(c || '#ff7aa2', 'polos')} />)}
      <mesh position={[0, 0.1, 0]} geometry={geo(0.08, 0.08, 0.08, 1, 0.03)} material={mat('#ffd84a', 'polos')} />
    </group>);
    case 'payung': return (<group>
      <mesh position={[0, 0.95, 0]} geometry={geo(0.05, 2.2, 0.05, 1, false)} material={mat('#3a3a40', 'polos')} />
      <mesh position={[0, -0.12, 0.06]} geometry={geo(0.08, 0.12, 0.16, 1, false)} material={mat('#3a3a40', 'polos')} />
      <mesh position={[0, 1.98, 0]} geometry={geo(2.1, 0.12, 2.1, 1, 0.06)} material={mat(c || '#e8506a', 'polos')} castShadow />
      <mesh position={[0, 2.1, 0]} geometry={geo(1.5, 0.12, 1.5, 1, 0.06)} material={mat(c || '#e8506a', 'polos')} castShadow />
      <mesh position={[0, 2.21, 0]} geometry={geo(0.8, 0.1, 0.8, 1, 0.05)} material={mat(c || '#e8506a', 'polos')} castShadow />
      <mesh position={[0, 2.32, 0]} geometry={geo(0.06, 0.14, 0.06, 1, false)} material={mat('#3a3a40', 'polos')} />
    </group>);
    case 'mobil': return <Mobil c={c || '#e85d5d'} time={time} />;
    case 'angkot': return <Angkot c={c} time={time} />;
    case 'pickup': return <Pickup c={c || '#f1efe8'} time={time} />;
    case 'motor': return <Motor c={c || '#d9463b'} time={time} />;
    case 'truk': { // full-size truck in the world (use in scene `benda`), facing +x, headlights on
      const M = (p, s, col, glow = 0) => <mesh position={p} geometry={geo(...s, 1, 0.08)} material={mat(col, 'polos', glow)} castShadow />;
      return (<group>
        {M([0, 0.75, 0], [6.4, 0.4, 2.0], '#2a2a2e')}
        {M([-0.9, 2.3, 0], [4.2, 2.8, 2.4], c || '#d8d2c4')}
        {M([2.3, 1.95, 0], [1.8, 2.4, 2.3], '#c44a3a')}
        {M([3.2, 2.45, 0], [0.06, 1.0, 2.0], '#16202e', 0.08)}
        {M([3.25, 0.95, 0], [0.2, 0.35, 2.3], '#3a3a40')}
        {[0.75, -0.75].map((z) => <group key={z}>{M([3.26, 1.35, z], [0.1, 0.3, 0.4], '#fff3c4', 2)}</group>)}
        {[[2.3, 1.1], [2.3, -1.1], [-2.0, 1.1], [-2.0, -1.1]].map(([x, z]) => <group key={x + '' + z}>{M([x, 0.5, z], [1.0, 1.0, 0.4], '#151518')}</group>)}
        <pointLight position={[4.4, 1.3, 0]} color="#fff0c8" intensity={22} distance={14} decay={1.5} />
      </group>);
    }
    case 'tas': return <mesh geometry={geo(0.66, 0.74, 0.3, 1, 0.08)} material={mat(c || '#3d5a99', 'polos')} castShadow />;
    // mysuf.animation additions (local engine copy only): simple shapes for explainer videos
    case 'kubus': return <mesh geometry={geo(0.3, 0.3, 0.3, 1, 0.03)} material={mat(c || '#6b4a2f', 'polos', glow)} castShadow />;
    case 'bola': return <mesh geometry={geo(0.32, 0.32, 0.32, 1, 0.155)} material={mat(c || '#6b4a2f', 'polos', glow)} castShadow />;
    case 'batu': return (<group>
      <mesh position={[0, 0.3, 0]} geometry={geo(1.3, 0.6, 1.0, 1, 0.16)} material={mat(c || '#8d9096', 'polos')} castShadow receiveShadow />
      <mesh position={[0.35, 0.12, 0.3]} geometry={geo(0.7, 0.3, 0.6, 1, 0.1)} material={mat(c || '#7b7e85', 'polos')} castShadow />
    </group>);
    case 'kayu': return <mesh position={[0, 0.25, 0]} geometry={geo(2.2, 0.5, 0.55, 1, 0.2)} material={mat(c || '#7a5334', 'polos')} castShadow receiveShadow />;
    case 'sapu': { // sapu lidi: tied bundle, red string, a fan of sticks along +z (hangs down from a hand; as benda r: [90, 0, 0]).
      // `warna` colours only the stick tips (e.g. dark = wet); without it the tips stay straw
      const fan = [-0.24, -0.18, -0.12, -0.06, 0, 0.06, 0.12, 0.18, 0.24];
      return (<group>
        <mesh position={[0, 0, 0.1]} geometry={geo(0.08, 0.08, 0.46, 1, 0.02)} material={mat('#b8964f', 'polos')} castShadow />
        <mesh position={[0, 0, 0.32]} geometry={geo(0.11, 0.11, 0.06, 1, 0.02)} material={mat('#9a2a22', 'polos')} castShadow />
        {fan.map((a) => <mesh key={a} position={[Math.sin(a) * 0.31, 0, 0.35 + Math.cos(a) * 0.31]} rotation={[0, a, 0]} geometry={geo(0.026, 0.026, 0.62, 1, false)} material={mat('#d2b46a', 'polos')} castShadow />)}
        {c && fan.map((a) => <mesh key={'u' + a} position={[Math.sin(a) * 0.55, 0, 0.35 + Math.cos(a) * 0.55]} rotation={[0, a, 0]} geometry={geo(0.03, 0.03, 0.16, 1, false)} material={mat(c, 'polos')} />)}
      </group>);
    }
    case 'tabung': return <mesh position={[0, 0.5, 0]} geometry={geo(2.6, 0.7, 0.7, 1, 0.3)} material={mat(c || '#f0a0a8', 'polos')} castShadow />;
    case 'wombat': { // block wombat facing +x: barrel body, big head, stubby legs, small ears
      const fur = c || '#8a6b52', dark = '#5e4636';
      const M = (p, s, col, r = 0.12) => <mesh position={p} geometry={geo(...s, 1, r)} material={mat(col, 'polos')} castShadow />;
      return (<group>
        {M([0, 0.62, 0], [1.5, 0.85, 0.95], fur, 0.3)}
        {M([0.95, 0.74, 0], [0.75, 0.72, 0.8], fur, 0.22)}
        {M([1.34, 0.62, 0], [0.16, 0.2, 0.3], dark, 0.06)}
        {[0.2, -0.2].map((z) => <group key={z}>{M([1.33, 0.86, z], [0.05, 0.1, 0.1], '#17110d', 0.03)}{M([0.86, 1.14, z * 1.5], [0.16, 0.16, 0.14], dark, 0.05)}</group>)}
        {[[0.5, 0.3], [0.5, -0.3], [-0.5, 0.3], [-0.5, -0.3]].map(([x, z]) => <group key={x + '' + z}>{M([x, 0.16, z], [0.3, 0.34, 0.28], dark, 0.08)}</group>)}
      </group>);
    }
    // fishing contest (series keluarga ep2); in the hand `layar` stands in for gaya (the hand passes no gaya)
    case 'tabel': return <Tabel gaya={gaya || layar} />;
    case 'papan': return <Papan gaya={gaya || layar} />;
    case 'spidol': return <Spidol />;
    case 'termometer': return <Termometer />;
    case 'ember': return <Ember c={c} gaya={gaya} />;
    case 'joran': return <Joran c={c} gaya={gaya} />;
    case 'umpan': return <Umpan gaya={gaya || layar} />;
    case 'tabur': return <Tabur gaya={gaya} />;
    case 'rantang': return <Rantang c={c} gaya={gaya} />;
    case 'printer': return <Printer c={c} />;
    case 'baskom': return <Baskom c={c} />;
    case 'sendokkayu': return <SendokKayu />;
    case 'cooler': return <Cooler c={c} />;
    case 'mejamakan': return <MejaMakan c={c} />;
    case 'hpfoto': return <HpFoto />;
    case 'kursilipat': return <KursiLipat c={c} />;
    // blunt everyday things for the action series; the stick points out of the fist
    case 'tongkat': case 'balok': case 'sapu': return <group position={[0, type === 'sapu' ? -1.25 : -0.35, 0]}><Utuh jenis={type} c={c} id={'h' + seed} /></group>;
    case 'ikankecil': return <group scale={0.5}><Ikan jenis={jenis || c || 'nila'} seed={seed} /></group>;
    default: return null;
  }
};

// Side-of-head comic reaction icons (`keringat`, `tanya`, `seru`, `marah`) placed at cheek/temple height so `ecu` never crops them
const REAKSI_TEX = new Map();
const reaksiTex = (kind) => {
  if (!REAKSI_TEX.has(kind)) {
    const t = canvasTex(128, 128, (g, W) => {
      g.font = '900 104px "Segoe UI Black", "Arial Black", sans-serif';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.lineWidth = 16; g.strokeStyle = '#1a1420'; g.lineJoin = 'round';
      const ch = kind === 'tanya' ? '?' : '!';
      g.strokeText(ch, W / 2, W / 2 + 4);
      g.fillStyle = kind === 'tanya' ? '#ffd84a' : '#ff5a5f';
      g.fillText(ch, W / 2, W / 2 + 4);
    }, false);
    REAKSI_TEX.set(kind, t);
  }
  return REAKSI_TEX.get(kind);
};
const ReaksiIcon = ({ type }) => {
  if (!type) return null;
  if (type === 'keringat') {
    const m = mat('#7cc4f2', 'polos', 0.25);
    return (
      <group position={[0.7, 0.14, 0.22]}>
        <mesh position={[0, 0.12, 0]} geometry={geo(0.14, 0.14, 0.12, 1, 0.04)} material={m} />
        <mesh position={[0, -0.04, 0]} geometry={geo(0.24, 0.26, 0.16, 1, 0.08)} material={m} />
      </group>
    );
  }
  if (type === 'marah') {
    const m = mat('#e23b3b', 'polos', 0.35);
    return (
      <group position={[0.42, 0.32, 0.53]}>
        <mesh position={[-0.08, 0.08, 0]} rotation={[0, 0, -0.5]} geometry={geo(0.16, 0.045, 0.03, 1, false)} material={m} />
        <mesh position={[0.08, 0.08, 0]} rotation={[0, 0, 0.5]} geometry={geo(0.16, 0.045, 0.03, 1, false)} material={m} />
        <mesh position={[-0.08, -0.08, 0]} rotation={[0, 0, 0.5]} geometry={geo(0.16, 0.045, 0.03, 1, false)} material={m} />
        <mesh position={[0.08, -0.08, 0]} rotation={[0, 0, -0.5]} geometry={geo(0.16, 0.045, 0.03, 1, false)} material={m} />
      </group>
    );
  }
  if (type === 'tanya' || type === 'seru') {
    return (
      <mesh position={[0.74, 0.2, 0.18]} renderOrder={6}>
        <planeGeometry args={[0.46, 0.46]} />
        <meshBasicMaterial map={reaksiTex(type)} transparent depthWrite={false} toneMapped={false} />
      </mesh>
    );
  }
  return null;
};

// ---------- body ----------
export const Char = ({ def, x, z, y0 = 0, rotY, P, mood = 'biasa', mouth = 0, blink = false, seat = 0.7, prop = null, propColor, layar, selimut, ikan, abu, hangus, lirik, reaksi, seed = 0 }) => {
  const skin = skinOf(def.skin);
  const hairC = def.hairColor || '#2b1d16';
  const hair = def.hair || 'pendek';
  const pants = def.pants || '#3d5a99';
  const shoes = def.shoes || '#2e2e33';
  const shirt = shirtMat(def);
  const sleeve = mat(def.shirt || '#f2c14e', 'polos');
  const skinM = mat(skin, 'polos');
  // `abu`: Pinjaman (plain grey #9a9a9a), `hangus`: Hangus (grey + dark cracks). Zones: kepala, lenganKiri, lenganKanan, badan, kakiKiri, kakiKanan
  const abuSet = new Set(abu ?? def.abu ?? []), hangusSet = new Set(hangus ?? def.hangus ?? []);
  const abuM = mat('#9a9a9a', 'polos'), abuKulit = mat('#b9b9b9', 'polos');
  const zoneMat = (zone, normal, isSkin = false) => (hangusSet.has(zone) ? hangusMat() : abuSet.has(zone) ? (isSkin ? abuKulit : abuM) : normal);
  const hairM = zoneMat('kepala', mat(hairC, 'polos'));
  const k = def.scale || 1;
  const hipY = P.sit ? seat : DIM.leg;
  const lie = P.lie || 0;
  const longSleeve = def.sleeve === 'panjang';
  // street-style options: oversized tee (wider, longer body, elbow-length sleeves), wide-leg
  // pants, two-tone sneakers, contrast trim, chain necklace, wristwatch
  const over = def.kaos === 'oversize';
  const wide = def.celana === 'lebar';
  const sneaker = def.sepatu === 'sneaker';
  // `badan: 'gendut'`: a broad, deep torso with a round belly; arms and legs sit further apart
  const fat = def.badan === 'gendut';
  const bw = (over ? DIM.w + 0.08 : DIM.w) + (fat ? 0.34 : 0), bd = (over ? DIM.d + 0.06 : DIM.d) + (fat ? 0.26 : 0), drop = over ? 0.1 : 0;
  // with `trim`, the hem band is painted onto the cloth (a separate plate would stick out past
  // the rounded corners); the patterned front of a non-plain shirt keeps no band
  const sleeveH = over ? 0.44 : 0.34;
  const bodySide = def.trim ? bandMat(def.shirt || '#f2c14e', def.trim, DIM.body + drop) : sleeve;
  const bodyFront = def.trim && (def.pattern || 'polos') === 'polos' && !def.tulisan ? bodySide : shirt;
  const armM = def.lengan ? mat(def.lengan, 'polos') : sleeve; // `lengan`: sleeves in another colour than the body (varsity jacket)
  const sleeveM = def.trim && !longSleeve ? [0, 1, 2, 3, 4, 5].map((i) => (i === 2 || i === 3 ? sleeve : bandMat(def.shirt || '#f2c14e', def.trim, sleeveH))) : sleeve;
  const headSkinM = zoneMat('kepala', skinM, true);
  const head = [headSkinM, headSkinM, headSkinM, headSkinM, faceMat(def, mood, mouth, blink, lirik), headSkinM];
  const hw = 1.08;
  const R = getLook() === 'halus' ? 0.1 : true; // corner radius of body parts in the smooth look
  const hairBoxes = [];
  const H = (p, s, m = hairM) => hairBoxes.push(<mesh key={hairBoxes.length} position={p} geometry={geo(...s, 1, R)} material={m} castShadow />);
  const HR = (p, s, r, m = hairM, rot = [0, 0, 0]) => hairBoxes.push(<mesh key={hairBoxes.length} position={p} rotation={rot} geometry={geo(...s, 1, r)} material={m} castShadow />);
  if (R !== true) {
    // smooth look: hair is a rounded cap over the top/front edge plus a back piece, no thin slabs
    if (hair === 'jilbab') {
      const sm = mat(def.scarf || '#7a9cc6', 'polos');
      HR([0, 0.05, -0.1], [1.18, 1.2, 1.0], 0.24, sm);
      HR([0, 0.45, 0.4], [1.18, 0.32, 0.26], 0.12, sm);
      HR([0, -0.6, 0.02], [1.24, 0.36, 0.86], 0.16, sm);
      // emas: a gold brooch pinned at the front where the hijab closes
      if ((def.extra || []).includes('emas')) { HR([0, -0.6, 0.46], [0.2, 0.2, 0.05], 0.05, EMAS); HR([0, -0.6, 0.49], [0.09, 0.09, 0.03], 0.02, mat('#ffffff', 'polos', 0.8)); }
    } else if (hair === 'ikal') {
      // thick wavy hair, Korean-style: a full cap with soft lumps on top, uneven fringe locks
      // that stop just above the glasses line, short side volume above the ears
      HR([0, 0.44, -0.02], [1.14, 0.36, 1.12], 0.18);
      HR([0, 0.16, -0.36], [1.12, 0.84, 0.46], 0.18);
      for (const [lx, lz, rz] of [[-0.3, 0.18, 0.14], [0.08, 0.22, -0.08], [0.34, 0.08, -0.16], [-0.2, -0.2, 0.1], [0.24, -0.22, -0.1]])
        HR([lx, 0.6, lz], [0.52, 0.2, 0.52], 0.09, hairM, [0, 0, rz]);
      HR([0, 0.38, 0.5], [1.12, 0.22, 0.17], 0.075);
      for (const [fx, fy, rz] of [[-0.36, 0.27, 0.35], [-0.06, 0.25, -0.2], [0.3, 0.28, -0.42]])
        HR([fx, fy, 0.53], [0.3, 0.2, 0.12], 0.05, hairM, [0.1, 0, rz]);
      for (const sx of [1, -1]) HR([sx * 0.55, 0.32, -0.06], [0.14, 0.36, 0.82], 0.06);
    } else if (hair === 'panjangikal') {
      // long wavy hair: centre parting with soft waves sweeping to each side (no fringe locks, unlike
      // `ikal`), wavy curtains framing the face down to the chin, a long back mass to mid-back with
      // a jagged wavy hem. Below the head everything stays behind the arms (z < -0.1).
      HR([0, 0.44, -0.02], [1.14, 0.32, 1.12], 0.16);
      for (const sx of [1, -1]) {
        HR([sx * 0.3, 0.52, 0.2], [0.52, 0.22, 0.66], 0.11, hairM, [0, 0, sx * -0.2]);
        HR([sx * 0.42, 0.4, 0.44], [0.36, 0.22, 0.22], 0.09, hairM, [0, 0, sx * -0.45]);
        for (const [y, dx, rz] of [[0.18, 0, 0.12], [-0.12, 0.04, -0.14], [-0.4, 0, 0.12]])
          HR([sx * (0.57 + dx), y, 0.08], [0.17, 0.36, 0.6], 0.08, hairM, [0, 0, sx * rz]);
      }
      HR([0, -0.42, -0.4], [1.18, 1.7, 0.46], 0.2);
      // a few long locks on the back, slightly tilted, so it never reads as one flat slab
      for (const [lx, rz] of [[-0.39, 0.05], [-0.13, -0.04], [0.13, 0.04], [0.39, -0.05]])
        HR([lx, -0.5, -0.63], [0.24, 1.36, 0.08], 0.04, hairM, [0, 0, rz]);
      for (let i = -2; i <= 2; i++) HR([i * 0.24, -1.3 - (i % 2 ? 0.1 : 0), -0.4], [0.3, 0.36, 0.42], 0.13, hairM, [0, 0, i * 0.12]);
    } else if (hair === 'bob') {
      // shoulder-free bob with a thick straight fringe that stops above the glasses line, straight
      // sides falling to the jaw on both sides of the face, flat back down to the nape
      HR([0, 0.44, -0.02], [1.14, 0.3, 1.12], 0.16);
      HR([0, 0.35, 0.5], [1.12, 0.32, 0.16], 0.07);
      for (const sx of [1, -1]) {
        HR([sx * 0.58, -0.02, 0.02], [0.16, 0.98, 1.02], 0.07);
        HR([sx * 0.53, -0.47, 0.12], [0.2, 0.12, 0.78], 0.06);
      }
      HR([0, 0.0, -0.4], [1.18, 0.98, 0.36], 0.12);
    } else if (hair === 'panjangpinggang') {
      // very long straight hair, centre parting (no fringe): the two halves slope down from the
      // parting, straight curtains beside the face, a thin lock in front of each shoulder, and the
      // back falls to the waist (the longest hair in the cast)
      HR([0, 0.42, -0.02], [1.14, 0.3, 1.12], 0.16);
      for (const sx of [1, -1]) {
        HR([sx * 0.29, 0.5, 0.14], [0.58, 0.2, 0.84], 0.1, hairM, [0, 0, sx * -0.22]);
        HR([sx * 0.57, 0.0, 0.1], [0.16, 1.0, 0.66], 0.07);
        // only a thin lock falls in front of the shoulder, ending just below it with a tapered tip;
        // the chest stays clear, the rest of the hair goes behind the shoulders
        HR([sx * 0.47, -0.55, 0.1], [0.18, 0.2, 0.34], 0.07);
        HR([sx * 0.47, -0.74, 0.17], [0.16, 0.3, 0.1], 0.05);
        HR([sx * 0.47, -0.86, 0.17], [0.11, 0.16, 0.09], 0.04);
      }
      HR([0, -0.64, -0.4], [1.16, 2.2, 0.42], 0.18);
      for (const lx of [-0.36, -0.12, 0.12, 0.36]) HR([lx, -0.7, -0.62], [0.22, 1.9, 0.06], 0.03);
    } else if (hair !== 'botak') {
      const fringe = hair === 'poni' ? 0.5 : 0.4;
      HR([0, 0.56 - fringe / 2, -0.02], [1.1, fringe, 1.1], 0.18);
      // back piece stays behind the ears so it never shows as a slab beside the face
      HR([0, hair === 'panjang' ? -0.33 : 0.22, -0.33], [1.1, hair === 'panjang' ? 1.75 : 0.66, 0.5], 0.18);
      if (hair === 'panjang') for (const sx of [1, -1]) HR([sx * 0.54, -0.04, -0.2], [0.14, 0.94, 0.5], 0.06);
      if (hair === 'kuncir') HR([0, 0, -0.72], [0.34, 0.8, 0.34], 0.15);
      if (hair === 'jabrik') for (let i = -2; i <= 2; i++) HR([i * 0.2, 0.62 + (i % 2 ? 0.05 : 0), 0.04 - Math.abs(i) * 0.08], [0.22, 0.3, 0.62], 0.09);
    }
  } else if (hair === 'jilbab') {
    const sm = mat(def.scarf || '#7a9cc6', 'polos');
    H([0, 0.03, -0.05], [1.14, 1.12, 1.04], sm);
    H([0, -0.6, 0], [1.2, 0.3, 0.78], sm);
    // emas: a gold brooch pinned at the front where the hijab closes
    if ((def.extra || []).includes('emas')) { H([0, -0.6, 0.4], [0.16, 0.16, 0.04], EMAS); H([0, -0.6, 0.425], [0.07, 0.07, 0.02], mat('#ffffff', 'polos', 0.8)); }
  } else if (hair !== 'botak') {
    // the pixel look has no wave shapes: `panjangikal` / `panjangpinggang` are built like `panjang`, `bob` like `poni`
    const pj = hair === 'panjang' || hair === 'panjangikal' || hair === 'panjangpinggang';
    H([0, 0.56, 0], [hw, 0.16, hw]);
    H([0, pj ? -0.35 : 0.08, -0.53], [hw, pj ? 1.8 : 0.95, 0.1]);
    H([0.53, pj ? -0.1 : 0.26, -0.04], [0.06, pj ? 1.2 : 0.5, 0.94]);
    H([-0.53, pj ? -0.1 : 0.26, -0.04], [0.06, pj ? 1.2 : 0.5, 0.94]);
    if (hair === 'kuncir') H([0, 0.1, -0.74], [0.3, 0.7, 0.3]);
    if (hair === 'jabrik') for (let i = -2; i <= 2; i++) H([i * 0.2, 0.7 + (i % 2 ? 0.06 : 0), 0.05 - Math.abs(i) * 0.08], [0.2, 0.22, 0.6]);
    if (hair === 'ikal') for (const [lx, lz] of [[-0.3, 0.2], [0.05, 0.25], [0.34, 0.1], [-0.2, -0.2], [0.24, -0.22]]) H([lx, 0.68, lz], [0.4, 0.14, 0.44]);
  }
  const extra = def.extra || [];
  if (extra.includes('earphone')) {
    // one white earbud in the character's own right ear (local -x), its cable hanging to the shoulder (video 138)
    const em = mat(def.earphone || '#f4f4f0', 'polos', 0.25);
    HR([-0.535, -0.06, 0.04], [0.11, 0.2, 0.2], 0.04, em);
    HR([-0.545, -0.42, 0.07], [0.04, 0.56, 0.04], false, em);
  }
  if (extra.includes('anting')) {
    // earrings. The side hair of most long cuts covers the ear, so the earring sits on the front edge of
    // the side hair (where the ear would peek out) instead of inside it. `anting: 'juntai'` = a thin bar
    // hanging straight down with a small bead; default 'bulat' = a small hoop. Colour via `antingColor`.
    const am = mat(def.antingColor || '#d9b44a', 'polos', 0.2);
    const [ex, ez] = { bob: [0.58, 0.56], panjangpinggang: [0.57, 0.46], panjangikal: [0.6, 0.42], panjang: [0.56, 0.08] }[hair] || [0.53, 0.06];
    for (const sx of [1, -1]) {
      if (def.anting === 'juntai') {
        HR([sx * ex, -0.12, ez], [0.05, 0.05, 0.03], false, am);
        HR([sx * ex, -0.28, ez], [0.016, 0.28, 0.016], false, am);
        HR([sx * ex, -0.46, ez], [0.04, 0.12, 0.03], false, am);
      } else {
        hairBoxes.push(<mesh key={hairBoxes.length} position={[sx * ex, -0.3, ez]} material={am}><torusGeometry args={[0.065, 0.016, 8, 20]} /></mesh>);
      }
    }
  }
  if (extra.includes('peci')) H([0, 0.66, 0], [0.92, 0.3, 0.92], mat('#1c1c22', 'polos'));
  if (extra.includes('bucket')) {
    // bucket / fishing hat: a small rounded crown with a darker band, one flat brim all round (colour via `hat`)
    const tm = mat(def.hat || '#b8a57a', 'polos');
    const rr = (r) => (R === true ? true : r);
    HR([0, 0.62, 0], [0.98, 0.26, 0.98], rr(0.12), tm);
    HR([0, 0.5, 0], [1.02, 0.07, 1.02], rr(0.03), mat(shade(def.hat || '#b8a57a', 0.6), 'polos'));
    HR([0, 0.45, 0], [1.42, 0.05, 1.42], rr(0.025), tm);
  }
  if (extra.includes('helm')) {
    // open-face motorbike helmet worn on the head (colour via `helm`): shell over the top, back and sides, face left open,
    // a dark peak over the brow so it reads as a helmet and not a hat
    const hm = mat(def.helm || '#c22a2a', 'polos');
    const rr = (r) => (R === true ? true : r);
    HR([0, 0.5, -0.02], [1.16, 0.42, 1.14], rr(0.2), hm);
    HR([0, 0.05, -0.53], [1.16, 0.9, 0.16], rr(0.06), hm);
    for (const sx of [1, -1]) HR([sx * 0.56, 0.12, -0.26], [0.12, 0.76, 0.6], rr(0.05), hm);
    HR([0, 0.33, 0.6], [1.0, 0.07, 0.18], rr(0.03), mat('#1b1d22', 'polos', 0.3));
  }
  if (extra.includes('topi')) {
    const tm = mat(def.hat || '#d9463b', 'polos');
    // sits down on the head (its rounded edges would otherwise leave a visible gap)
    H([0, 0.52, 0], [1.1, 0.36, 1.1], tm);
    H([0, 0.5, 0.66], [0.92, 0.06, 0.42], tm);
  }
  // ---- series action: what tells one school from another ----
  if (extra.includes('topibalik')) { // baseball cap worn backwards: peak over the nape, strap gap on the forehead
    const tm = mat(def.hat || '#d9463b', 'polos');
    H([0, 0.52, -0.02], [1.12, 0.3, 1.12], tm);
    H([0, 0.42, -0.68], [0.84, 0.05, 0.36], tm);
    H([0, 0.46, 0.57], [0.3, 0.1, 0.03], mat(shade(def.hat || '#d9463b', 0.6), 'polos'));
  }
  if (extra.includes('pet')) { // peaked cap (maritime school): white crown, dark band, black peak, gold badge
    H([0, 0.7, 0], [1.26, 0.2, 1.26], mat(def.hat || '#f2f2ee', 'polos'));
    H([0, 0.54, 0], [1.14, 0.16, 1.14], mat(def.pita || '#1f2a44', 'polos'));
    H([0, 0.47, 0.7], [0.96, 0.05, 0.36], mat('#141416', 'polos'));
    H([0, 0.57, 0.585], [0.2, 0.16, 0.04], EMAS);
  }
  if (extra.includes('ikat')) { // headband tied round the forehead, over the hair, two tails at the back
    const im = mat(def.ikat || '#f2f2ee', 'polos');
    H([0, 0.3, 0], [1.14, 0.12, 1.14], im);
    for (const [sx, rz] of [[0.16, 0.25], [-0.1, -0.12]]) HR([sx, 0.05, -0.64], [0.12, 0.5, 0.04], false, im, [0.25, 0, rz]);
  }
  if (extra.includes('masker')) { // cloth mask over the nose and mouth, straps to the ears
    const mm = mat(def.masker || '#1b1b1e', 'polos');
    H([0, -0.27, 0.49], [0.8, 0.36, 0.06], mm);
    for (const sx of [1, -1]) HR([sx * 0.503, -0.2, 0.24], [0.012, 0.04, 0.5], false, mm);
  }
  const arm = (side, [ax, az]) => {
    const zone = side === 1 ? 'lenganKanan' : 'lenganKiri';
    const tucked = P.saku === 'dua' || (P.saku === 'kanan' && side === 1) || (P.saku === 'kiri' && side === -1);
    return (
      <group position={[side * (bw / 2 + (tucked ? 0.06 : 0.15)), hipY + DIM.body - 0.1, 0]} rotation={[ax, 0, side * az]}>
        {longSleeve
          ? <mesh position={[0, -0.36, 0]} geometry={geo(0.28, 0.72, 0.3, 1, R)} material={zoneMat(zone, armM)} castShadow />
          : <mesh position={[0, over ? -0.22 : -0.17, 0]} geometry={geo(over ? 0.33 : 0.29, sleeveH, over ? 0.35 : 0.31, 1, R)} material={zoneMat(zone, sleeveM)} castShadow />}
        {!tucked && <mesh position={[0, longSleeve ? -0.79 : -0.55, 0]} geometry={geo(0.25, longSleeve ? 0.22 : 0.56, 0.27, 1, R)} material={zoneMat(zone, skinM, true)} castShadow />}
        {tucked && <mesh position={[side * 0.02, -0.54, 0.03]} geometry={geo(0.08, 0.1, 0.28, 1, 0.02)} material={mat('#14151a', 'polos')} />}
      {/* ban: an armband in the group's colour on the left upper arm; manset: a ribbed cuff in `manset` colour;
          perban: wrapped hands (boxing tape or work gloves, colour via `perban`) */}
      {def.ban && side === -1 && <mesh position={[0, -0.2, 0]} geometry={geo(0.33, 0.15, 0.35, 1, 0.03)} material={mat(def.ban, 'polos')} castShadow />}
      {def.manset && longSleeve && <mesh position={[0, -0.66, 0]} geometry={geo(0.3, 0.12, 0.32, 1, 0.03)} material={mat(def.manset, 'polos')} castShadow />}
      {def.perban && <mesh position={[0, longSleeve ? -0.8 : -0.71, 0]} geometry={geo(0.28, longSleeve ? 0.22 : 0.27, 0.3, 1, 0.05)} material={mat(def.perban === true ? '#e9e5da' : def.perban, 'polos')} castShadow />}
      {/* emas: a stack of gold bangles on both wrists, a gold ring on the hand */}
      {(def.extra || []).includes('emas') && <>
        {[0, 1, 2].map((i) => <mesh key={'gl' + i} position={[0, (longSleeve ? -0.62 : -0.62) - i * 0.075, 0]} geometry={geo(0.32, 0.055, 0.34, 1, 0.025)} material={EMAS} castShadow />)}
        <mesh position={[0, longSleeve ? -0.86 : -0.8, 0.13]} geometry={geo(0.12, 0.06, 0.04, 1, 0.015)} material={EMAS} />
        <mesh position={[0, longSleeve ? -0.86 : -0.8, 0.155]} geometry={geo(0.05, 0.05, 0.02, 1, false)} material={mat('#c4304a', 'polos', 0.5)} />
      </>}
      {side === -1 && (def.extra || []).includes('jam') && <group position={[0, -0.72, 0]}>
        <mesh geometry={geo(0.29, 0.1, 0.31, 1, 0.03)} material={mat(def.jam || '#141416', 'polos')} castShadow />
        <mesh position={[0.15, 0, 0]} geometry={geo(0.03, 0.08, 0.14, 1, false)} material={mat('#5b6470', 'polos', 0.2)} />
      </group>}
      {side === 1 && prop && prop !== 'tas' && prop !== 'kucing' && prop !== 'laptop' && (
        // an umbrella stands straight up from the hand whatever the arm does (cancel the arm's
        // rotation), so the canopy sits above the head instead of in front of the face
        <group position={[0, -0.86, 0.12]} rotation={TEGAK.has(prop) ? [-ax, 0, -side * az, 'ZYX'] : [Math.PI / 2, 0, 0]}>
          <Prop type={prop} color={propColor} layar={layar} gaya={prop === 'pancing' ? P.joran : prop === 'rokok' ? P.isap : undefined} jenis={ikan} seed={seed} />
        </group>
      )}
    </group>
    );
  };
  const leg = (side, lx) => (
    <group position={[side * ((fat ? 0.28 : 0.21) + (P.kang ? 0.1 : 0)), hipY, 0]} rotation={[lx, 0, side * (P.kang || 0)]}>
      <mesh position={[0, wide ? -0.35 : -0.33, 0]} geometry={geo(wide || fat ? 0.46 : 0.38, wide ? 0.7 : 0.66, wide || fat ? 0.5 : 0.42, 1, R)} material={zoneMat(side === 1 ? 'kakiKanan' : 'kakiKiri', def.skirt ? skinM : mat(pants, 'polos'), !!def.skirt)} castShadow />
      {def.strip && <mesh position={[side * ((wide || fat ? 0.23 : 0.19) + 0.004), wide ? -0.35 : -0.33, 0]} geometry={geo(0.02, wide ? 0.68 : 0.64, 0.13, 1, false)} material={mat(def.strip, 'polos')} />}
      {sneaker ? <group position={[0, -0.71, 0.05]}>
        <mesh position={[0, -0.04, 0]} geometry={geo(0.4, 0.06, 0.52, 1, 0.025)} material={mat(def.sole || '#f2f0ea', 'polos')} castShadow />
        <mesh position={[0, 0.03, 0]} geometry={geo(0.4, 0.12, 0.5, 1, R === true ? true : 0.05)} material={mat(shoes, 'polos')} castShadow />
        {def.shoes2 && <mesh position={[0, 0.035, 0.02]} geometry={geo(0.405, 0.07, 0.2, 1, false)} material={mat(def.shoes2, 'polos')} />}
      </group>
        : <mesh position={[0, -0.71, 0.04]} geometry={geo(0.4, 0.14, 0.5, 1, R)} material={mat(shoes, 'polos')} castShadow />}
    </group>
  );
  const root = useRef();
  useLayoutEffect(() => {
    if (!def.hantu || !root.current) return;
    root.current.traverse((o) => {
      if (!o.isMesh) return;
      o.castShadow = false; // a ghost throws no shadow
      const swap = (m) => (m.transparent ? m : ghostMat(m)); // ghost clones are transparent already
      o.material = Array.isArray(o.material) ? o.material.map(swap) : swap(o.material);
    });
  });
  return (
    <group ref={root} position={[x, y0 + P.y * k, z]} rotation={[0, rotY, 0]} scale={k}>
      {/* `lie` (rebah): the standing figure is laid on its back at mattress height, head toward -z */}
      <group position={[0, lie * ((P.tumbang ? 0 : seat) / k + 0.28), 0]} rotation={[-Math.PI / 2 * lie, 0, 0]}>
      {lie > 0.6 && selimut !== false && !P.tumbang && <mesh position={[0, 0.7, 0.04]} geometry={geo(1.9, 1.86, 0.74, 1, 0.2)} material={mat(selimut || tema().selimut, 'polos')} castShadow receiveShadow />}
      {/* astride a creature (`kang`) the lean turns about the hip: a ground pivot throws a rider on a tall mount far forward */}
      <group position={[0, P.kang ? hipY : 0, 0]} rotation={[P.lean, 0, P.tilt]}><group position={[0, P.kang ? -hipY : 0, 0]}>
        <mesh position={[0, hipY + (DIM.body - drop) / 2, 0]} geometry={geo(bw, DIM.body + drop, bd, 1, R)} material={hangusSet.has('badan') ? hangusMat() : abuSet.has('badan') ? abuM : [bodySide, bodySide, sleeve, sleeve, bodyFront, def.punggung ? punggungMat(def) : bodySide]} castShadow />
        {aksiBadan(def, hipY, bw, bd, sleeve)}
        {(def.extra || []).includes('kalung') && Array.from({ length: 11 }, (_, i) => {
          // small links hanging in a shallow V on the chest
          const t = i / 10, cx = (t - 0.5) * 0.44, cy = hipY + DIM.body - 0.05 - 0.2 * (1 - Math.abs(2 * t - 1));
          return <mesh key={'k' + i} position={[cx, cy, bd / 2 + 0.012]} geometry={geo(0.035, 0.035, 0.02, 1, false)} material={mat(def.kalung || '#d6d8dc', 'polos', 0.15)} />;
        })}
        {(def.extra || []).includes('emas') && <>
          {/* emas: two layered gold chains on the chest, a big medallion (the brooch sits on the hijab, see the head) */}
          {[[0.5, 0.3, 13], [0.62, 0.5, 17]].map(([w, dy, n], r) => Array.from({ length: n }, (_, i) => {
            const t = i / (n - 1), cx = (t - 0.5) * w, cy = hipY + DIM.body - 0.04 - dy * (1 - Math.pow(2 * t - 1, 2));
            return <mesh key={'em' + r + i} position={[cx, cy, bd / 2 + 0.014]} geometry={geo(0.05, 0.05, 0.025, 1, false)} material={EMAS} />;
          }))}
          <mesh position={[0, hipY + DIM.body - 0.6, bd / 2 + 0.02]} geometry={geo(0.22, 0.26, 0.04, 1, 0.06)} material={EMAS} castShadow />
          <mesh position={[0, hipY + DIM.body - 0.6, bd / 2 + 0.042]} geometry={geo(0.1, 0.12, 0.02, 1, 0.03)} material={mat('#2e9a6a', 'polos', 0.5)} />
        </>}
        {(def.extra || []).includes('tudung') && <>
          {/* hoodie: the hood lies folded on the upper back and rolls round the neck to the front (so it
              shows in front of long hair), two drawstrings hang from the roll, a kangaroo pocket below */}
          <mesh position={[0, hipY + DIM.body - 0.1, -bd / 2 - 0.07]} geometry={geo(0.66, 0.34, 0.18, 1, 0.08)} material={sleeve} castShadow />
          <mesh position={[0, hipY + DIM.body + 0.03, -bd / 2 + 0.04]} geometry={geo(0.78, 0.2, 0.2, 1, 0.08)} material={sleeve} castShadow />
          {[1, -1].map((sx) => <mesh key={'hr' + sx} position={[sx * 0.3, hipY + DIM.body + 0.03, 0.02]} geometry={geo(0.18, 0.18, bd - 0.02, 1, 0.07)} material={sleeve} castShadow />)}
          {[1, -1].map((sx) => <mesh key={'ds' + sx} position={[sx * 0.2, hipY + DIM.body - 0.15, bd / 2 + 0.015]} geometry={geo(0.03, 0.26, 0.025, 1, false)} material={mat(def.tali || '#e8e8e8', 'polos')} />)}
          <mesh position={[0, hipY + 0.2, bd / 2 + 0.012]} geometry={geo(0.56, 0.22, 0.025, 1, 0.03)} material={mat(def.kantong || shade(def.shirt || '#f2c14e', 0.8), 'polos')} />
        </>}
        {fat && <mesh position={[0, hipY + 0.28, bd / 2 - 0.02]} geometry={geo(bw - 0.26, 0.5, 0.34, 1, R === true ? true : 0.17)} material={sleeve} castShadow />}
        {/* laptop: open in front while typing (on the lap when seated), otherwise closed and tucked under the left arm */}
        {prop === 'laptop' && (P.ngetik
          ? <group position={[0, P.sit ? hipY + 0.12 : hipY + DIM.body * 0.22, bd / 2 + (P.sit ? 0.42 : 0.36)]}><Prop type="laptop" layar={layar} /></group>
          : <group position={[-(bw / 2 + 0.17), hipY + DIM.body * 0.45, 0.05]} rotation={[0, 0, Math.PI / 2]}><Prop type="laptop" gaya="tutup" /></group>)}
        {/* a carried cat sits on the forearms in front of the chest, centred (not hung from one hand) */}
        {prop === 'kucing' && <group position={[0, hipY + DIM.body * 0.18, DIM.d / 2 + 0.24]}><Prop type="kucing" color={propColor} gaya="duduk" seed={seed} /></group>}
        {(prop === 'tas' || def.bag) && <group position={[0, hipY + DIM.body / 2 + 0.05, -DIM.d / 2 - 0.15]}><Prop type="tas" color={def.bag || propColor} /></group>}
        {def.skirt && <mesh position={[0, hipY - 0.12, P.sit ? 0.2 : 0]} geometry={geo(0.96, 0.34, P.sit ? 0.9 : 0.62, 1, R)} material={mat(def.skirt, 'polos')} castShadow />}
        <group position={[0, hipY + DIM.body + DIM.head / 2 - (R === true ? 0 : 0.05), 0]} rotation={[P.hx, P.hy, 0]}>
          <mesh geometry={geo(1, 1, 1, 1, R === true ? true : 0.2)} material={head} castShadow />
          {hairBoxes}
          {P.hembus > 0 && <group position={[0, -0.25, 0.5]}><Hembus k={P.hembus} /></group>}
          <ReaksiIcon type={reaksi} />
        </group>
        {arm(1, P.aR)}
        {arm(-1, P.aL)}
      </group></group>
      {leg(1, P.lR)}
      {leg(-1, P.lL)}
      </group>
    </group>
  );
};
