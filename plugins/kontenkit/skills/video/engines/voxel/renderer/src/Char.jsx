// Blocky characters: a big cube head with a 16x16 pixel face, box body, arms and legs that
// swing from shoulder and hip pivots. Proportions: total height 2.7 units ≈ 1.7 m, so the
// sets (doors 3.3 units ≈ 2.1 m) keep people at about 80% of a door.
import { useLayoutEffect, useRef } from 'react';
import * as THREE from 'three';
import { canvasTex, mat, geo, shade, getLook } from './blocks.jsx';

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

export const DIM = { leg: 0.78, body: 0.92, head: 1.0, w: 0.86, d: 0.5 };
export const HEIGHT = DIM.leg + DIM.body + DIM.head;

const SKIN = { terang: '#f6d2b0', sawo: '#d9a273', gelap: '#9a6440' };
const skinOf = (s) => SKIN[s] || s || SKIN.sawo;

// ---------- face ----------
const FACE = new Map();
// Smooth cartoon face for the 'halus' look: drawn with curves on a 512 px canvas laid out on the
// same 16x16 grid as the pixel face (U = one grid cell), so both looks keep eyes and mouth in place.
const smoothFace = (g, def, mood, mouth, blink, skin, hairC, hair, extra) => {
  const U = 32;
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
  if (mood === 'senang' || mood === 'malu' || mood === 'biasa') {
    const b = mood === 'malu' ? 'rgba(240,110,130,0.75)' : 'rgba(244,140,140,0.45)';
    ell(3.2, 10.6, 1.4, 0.8, b); ell(12.8, 10.6, 1.4, 0.8, b);
  }
  const bc = shade(hairC, 0.85);
  if (mood === 'marah') { stroke(bc, 0.45, [3, 5.2, 6.4, 6.4]); stroke(bc, 0.45, [13, 5.2, 9.6, 6.4]); }
  else if (mood === 'sedih') { stroke(bc, 0.45, [3.2, 6.4, 6.2, 5.2]); stroke(bc, 0.45, [12.8, 6.4, 9.8, 5.2]); }
  else if (mood === 'kaget') { stroke(bc, 0.4, [3, 4.6, 4.6, 3.9, 6.2, 4.6], true); stroke(bc, 0.4, [9.8, 4.6, 11.4, 3.9, 13, 4.6], true); }
  else if (hair !== 'poni' && hair !== 'ikal') { stroke(bc, 0.4, [3.2, 5.6, 4.7, 5.0, 6.2, 5.5], true); stroke(bc, 0.4, [9.8, 5.5, 11.3, 5.0, 12.8, 5.6], true); }
  if (blink) { stroke(dark, 0.42, [3.6, 8.3, 5, 9.0, 6.4, 8.3], true); stroke(dark, 0.42, [9.6, 8.3, 11, 9.0, 12.4, 8.3], true); }
  else if (mood === 'senang' && mouth === 0) { stroke(dark, 0.5, [3.6, 8.8, 5, 7.0, 6.4, 8.8], true); stroke(dark, 0.5, [9.6, 8.8, 11, 7.0, 12.4, 8.8], true); }
  else if (mood === 'kaget') {
    ell(5, 7.9, 1.5, 1.7, '#ffffff'); ell(11, 7.9, 1.5, 1.7, '#ffffff');
    ell(5, 8.0, 0.65, 0.75, dark); ell(11, 8.0, 0.65, 0.75, dark);
  } else {
    const ry = mood === 'malu' ? 0.95 : 1.25;
    ell(5, 8.3, 0.85, ry, dark); ell(11, 8.3, 0.85, ry, dark);
    ell(5.3, 7.75, 0.3, 0.32, '#ffffff'); ell(11.3, 7.75, 0.3, 0.32, '#ffffff');
  }
  if (mood === 'sedih' && !blink) ell(4.6, 10.4, 0.35, 0.55, '#7cc4f2');
  const lip = '#8a3a40', inside = '#5a1f28', tongue = '#e8737f';
  if (mouth === 2) { ell(8, 12.2, 1.8, 1.35, inside); ell(8, 13.0, 1.1, 0.55, tongue); g.fillStyle = '#fff'; g.fillRect(6.7 * U, 10.9 * U, 2.6 * U, 0.45 * U); }
  else if (mouth === 1) { ell(8, 12.0, 1.2, 0.75, inside); ell(8, 12.4, 0.7, 0.35, tongue); }
  else if (mood === 'senang') { g.fillStyle = inside; g.beginPath(); g.moveTo(6 * U, 11.3 * U); g.quadraticCurveTo(8 * U, 14.2 * U, 10 * U, 11.3 * U); g.closePath(); g.fill(); }
  else if (mood === 'sedih') stroke(lip, 0.4, [6.4, 12.6, 8, 11.4, 9.6, 12.6], true);
  else if (mood === 'kaget') ell(8, 12.2, 0.75, 0.95, inside);
  else if (mood === 'marah') stroke(lip, 0.4, [6.4, 12.4, 8, 11.8, 9.6, 12.4], true);
  else if (mood === 'malu') stroke(lip, 0.35, [6.6, 12, 7.3, 12.6, 8, 12], true), stroke(lip, 0.35, [8, 12, 8.7, 12.6, 9.4, 12], true);
  else stroke(lip, 0.38, [6.8, 11.9, 8, 12.5, 9.2, 11.9], true);
  if (extra.includes('kacamata')) {
    g.strokeStyle = '#2a2a33'; g.lineWidth = 0.42 * U;
    for (const cx of [5, 11]) { g.beginPath(); g.roundRect((cx - 2.1) * U, 6.4 * U, 4.2 * U, 3.6 * U, 1.1 * U); g.stroke(); }
    stroke('#2a2a33', 0.4, [7.1, 7.6, 8.9, 7.6]);
  }
  if (extra.includes('kumis')) {
    g.fillStyle = shade(hairC, 0.9); g.beginPath(); g.moveTo(5.4 * U, 10.9 * U);
    g.quadraticCurveTo(8 * U, 9.6 * U, 10.6 * U, 10.9 * U); g.quadraticCurveTo(8 * U, 10.5 * U, 5.4 * U, 10.9 * U); g.fill();
  }
};
const faceMat = (def, mood, mouth, blink) => {
  const skin = skinOf(def.skin), hairC = def.hairColor || '#2b1d16';
  const hair = def.hair || 'pendek';
  const extra = def.extra || [];
  const look = getLook();
  const key = [look, skin, hairC, hair, def.scarf, extra.join(','), mood, mouth, blink, !!def.hantu].join('|');
  if (FACE.has(key)) return FACE.get(key);
  if (look === 'halus') {
    const tex = canvasTex(512, 512, (g) => smoothFace(g, def, mood, mouth, blink, skin, hairC, hair, extra), false);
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
    else if (hair === 'poni') { px(0, 0, hc, 16, 4); for (let x = 0; x < 16; x += 2) px(x, 4, hc); }
    else if (hair === 'ikal') { px(0, 0, hc, 16, 4); px(1, 4, hc, 3, 1); px(6, 4, hc, 2, 1); px(11, 4, hc, 3, 1); px(2, 5, hc); px(12, 5, hc); }
    else if (hair === 'panjang') { px(0, 0, hc, 16, 3); px(0, 3, hc, 2, 11); px(14, 3, hc, 2, 11); }
    else if (hair !== 'botak') { px(0, 0, hc, 16, 3); px(0, 3, hc, 2, 1); px(14, 3, hc, 2, 1); }
    const dark = '#1d1418', white = '#ffffff';
    // blush
    if (mood === 'senang' || mood === 'malu') { const b = mood === 'malu' ? '#f08a96' : '#f4a9a8'; px(2, 10, b, 2, 1); px(12, 10, b, 2, 1); if (mood === 'malu') { px(2, 11, b, 2, 1); px(12, 11, b, 2, 1); } }
    // brows
    const bc = shade(hairC, 0.8);
    if (mood === 'marah') { px(3, 5, bc, 2, 1); px(5, 6, bc, 2, 1); px(9, 6, bc, 2, 1); px(11, 5, bc, 2, 1); }
    else if (mood === 'sedih') { px(3, 6, bc, 2, 1); px(5, 5, bc, 2, 1); px(9, 5, bc, 2, 1); px(11, 6, bc, 2, 1); }
    else if (mood === 'kaget') { px(3, 4, bc, 3, 1); px(10, 4, bc, 3, 1); }
    else if (hair !== 'poni' && hair !== 'ikal') { px(3, 5, bc, 3, 1); px(10, 5, bc, 3, 1); }
    // eyes
    if (blink) { px(3, 8, dark, 3, 1); px(10, 8, dark, 3, 1); }
    else if (mood === 'kaget') { px(3, 6, white, 3, 3); px(10, 6, white, 3, 3); px(4, 7, dark); px(11, 7, dark); }
    else if (mood === 'senang' && mouth === 0) { px(3, 8, dark); px(4, 7, dark); px(5, 8, dark); px(10, 8, dark); px(11, 7, dark); px(12, 8, dark); }
    else { px(4, 7, dark, 2, 3); px(10, 7, dark, 2, 3); px(4, 7, white); px(10, 7, white); }
    if (mood === 'sedih' && !blink) px(4, 10, '#7cc4f2');
    // mouth
    const lip = '#7a2e34', inside = '#4a1820', tongue = '#e8737f';
    if (mouth === 2) { px(5, 11, inside, 6, 3); px(6, 11, white, 4, 1); px(6, 13, tongue, 4, 1); }
    else if (mouth === 1) { px(6, 11, inside, 4, 2); px(7, 12, tongue, 2, 1); }
    else if (mood === 'senang') { px(5, 11, lip); px(6, 12, lip, 4, 1); px(10, 11, lip); }
    else if (mood === 'sedih') { px(5, 12, lip); px(6, 11, lip, 4, 1); px(10, 12, lip); }
    else if (mood === 'kaget') { px(7, 11, inside, 2, 2); }
    else if (mood === 'malu') { px(6, 12, lip); px(7, 11, lip); px(8, 12, lip); px(9, 11, lip); }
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
const shirtMat = (def) => {
  const c = def.shirt || '#f2c14e', pat = def.pattern || 'polos';
  const key = getLook() + '|' + c + '|' + pat;
  if (SHIRT.has(key)) return SHIRT.get(key);
  let m;
  if (pat === 'polos') m = mat(c, 'polos');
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
      if (pat === 'hati') {
        g.fillStyle = '#ff6f91'; g.beginPath(); g.moveTo(8 * U, 11 * U);
        g.bezierCurveTo(2.5 * U, 7.5 * U, 5 * U, 3.8 * U, 8 * U, 6.6 * U); g.bezierCurveTo(11 * U, 3.8 * U, 13.5 * U, 7.5 * U, 8 * U, 11 * U); g.fill();
      }
    }, false);
    m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.62 });
  } else {
    const tex = canvasTex(16, 16, (g) => {
      g.fillStyle = c; g.fillRect(0, 0, 16, 16);
      if (pat === 'garis') { g.fillStyle = shade(c, 0.7); for (const y of [3, 7, 11]) g.fillRect(0, y, 16, 2); }
      if (pat === 'kemeja') { g.fillStyle = shade(c, 0.75); g.fillRect(7, 0, 2, 16); g.fillStyle = '#ffffff'; g.fillRect(4, 0, 3, 2); g.fillRect(9, 0, 3, 2); g.fillStyle = shade(c, 0.5); for (const y of [4, 8, 12]) g.fillRect(8, y, 1, 1); }
      if (pat === 'hati') { g.fillStyle = '#ff6f91'; for (const [x, y] of [[6, 6], [9, 6], [5, 7], [7, 7], [8, 7], [10, 7], [5, 8], [10, 8], [6, 9], [9, 9], [7, 10], [8, 10]]) g.fillRect(x, y, 1, 1); g.fillRect(6, 7, 4, 3); }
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
    case 'sit':
      P.sit = true; P.lL = -1.57; P.lR = -1.57; P.aL = [-0.5, -0.05]; P.aR = [-0.5, 0.05]; break;
    case 'sit-talk':
      P.sit = true; P.lL = -1.57; P.lR = -1.57; P.aL = [-0.5, -0.05]; P.aR = [-0.9 + Math.sin(t * 4) * 0.25, 0.2]; break;
    default: break;
  }
  return P;
};

// ---------- props ----------
// Small objects a character holds (right hand) or that stand in the set (scene `benda`).
// All built from rounded blocks so they match the characters.
export const Prop = ({ type, color }) => {
  const c = color;
  switch (type) {
    case 'hp': return (<group>
      <mesh geometry={geo(0.2, 0.36, 0.04, 1, 0.03)} material={mat(c || '#22252e', 'polos')} castShadow />
      <mesh position={[0, 0.01, 0.022]} geometry={geo(0.17, 0.3, 0.01, 1, false)} material={mat('#8fd0ff', 'polos', 0.8)} />
    </group>);
    case 'kertas': return <mesh geometry={geo(0.34, 0.44, 0.015, 1, false)} material={mat(c || '#fffaf0', 'polos')} castShadow />;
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
    case 'bunga': return (<group>
      <mesh position={[0, -0.2, 0]} geometry={geo(0.04, 0.5, 0.04, 1, false)} material={mat('#4f9a4a', 'polos')} />
      {[[0.08, 0], [-0.08, 0], [0, 0.08], [0, -0.08]].map(([x, z], i) => <mesh key={i} position={[x, 0.08, z]} geometry={geo(0.12, 0.08, 0.12, 1, 0.03)} material={mat(c || '#ff7aa2', 'polos')} />)}
      <mesh position={[0, 0.1, 0]} geometry={geo(0.08, 0.08, 0.08, 1, 0.03)} material={mat('#ffd84a', 'polos')} />
    </group>);
    case 'payung': return (<group>
      <mesh position={[0, 0.5, 0]} geometry={geo(0.04, 1.4, 0.04, 1, false)} material={mat('#3a3a40', 'polos')} />
      <mesh position={[0, 1.2, 0]} geometry={geo(1.9, 0.14, 1.9, 1, 0.07)} material={mat(c || '#e8506a', 'polos')} castShadow />
      <mesh position={[0, 1.32, 0]} geometry={geo(1.2, 0.12, 1.2, 1, 0.06)} material={mat(c || '#e8506a', 'polos')} castShadow />
    </group>);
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
    // simple shapes for explainer videos (small ones fit in a hand, big ones stand in the set as `benda`)
    case 'kubus': return <mesh geometry={geo(0.3, 0.3, 0.3, 1, 0.03)} material={mat(c || '#6b4a2f', 'polos')} castShadow />;
    case 'bola': return <mesh geometry={geo(0.32, 0.32, 0.32, 1, 0.155)} material={mat(c || '#6b4a2f', 'polos')} castShadow />;
    case 'batu': return (<group>
      <mesh position={[0, 0.3, 0]} geometry={geo(1.3, 0.6, 1.0, 1, 0.16)} material={mat(c || '#8d9096', 'polos')} castShadow receiveShadow />
      <mesh position={[0.35, 0.12, 0.3]} geometry={geo(0.7, 0.3, 0.6, 1, 0.1)} material={mat(c || '#7b7e85', 'polos')} castShadow />
    </group>);
    case 'kayu': return <mesh position={[0, 0.25, 0]} geometry={geo(2.2, 0.5, 0.55, 1, 0.2)} material={mat(c || '#7a5334', 'polos')} castShadow receiveShadow />;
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
    default: return null;
  }
};

// ---------- body ----------
export const Char = ({ def, x, z, y0 = 0, rotY, P, mood = 'biasa', mouth = 0, blink = false, seat = 0.7, prop = null, propColor }) => {
  const skin = skinOf(def.skin);
  const hairC = def.hairColor || '#2b1d16';
  const hair = def.hair || 'pendek';
  const pants = def.pants || '#3d5a99';
  const shoes = def.shoes || '#2e2e33';
  const shirt = shirtMat(def);
  const sleeve = mat(def.shirt || '#f2c14e', 'polos');
  const skinM = mat(skin, 'polos');
  const hairM = mat(hairC, 'polos');
  const k = def.scale || 1;
  const hipY = P.sit ? seat : DIM.leg;
  const longSleeve = def.sleeve === 'panjang';
  // street-style options: oversized tee (wider, longer body, elbow-length sleeves), wide-leg
  // pants, two-tone sneakers, contrast trim, chain necklace, wristwatch
  const over = def.kaos === 'oversize';
  const wide = def.celana === 'lebar';
  const sneaker = def.sepatu === 'sneaker';
  const bw = over ? DIM.w + 0.08 : DIM.w, bd = over ? DIM.d + 0.06 : DIM.d, drop = over ? 0.1 : 0;
  // with `trim`, the hem band is painted onto the cloth (a separate plate would stick out past
  // the rounded corners); the patterned front of a non-plain shirt keeps no band
  const sleeveH = over ? 0.44 : 0.34;
  const bodySide = def.trim ? bandMat(def.shirt || '#f2c14e', def.trim, DIM.body + drop) : sleeve;
  const bodyFront = def.trim && (def.pattern || 'polos') === 'polos' ? bodySide : shirt;
  const sleeveM = def.trim && !longSleeve ? [0, 1, 2, 3, 4, 5].map((i) => (i === 2 || i === 3 ? sleeve : bandMat(def.shirt || '#f2c14e', def.trim, sleeveH))) : sleeve;
  const head = [skinM, skinM, skinM, skinM, faceMat(def, mood, mouth, blink), skinM];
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
  } else if (hair !== 'botak') {
    H([0, 0.56, 0], [hw, 0.16, hw]);
    H([0, hair === 'panjang' ? -0.35 : 0.08, -0.53], [hw, hair === 'panjang' ? 1.8 : 0.95, 0.1]);
    H([0.53, hair === 'panjang' ? -0.1 : 0.26, -0.04], [0.06, hair === 'panjang' ? 1.2 : 0.5, 0.94]);
    H([-0.53, hair === 'panjang' ? -0.1 : 0.26, -0.04], [0.06, hair === 'panjang' ? 1.2 : 0.5, 0.94]);
    if (hair === 'kuncir') H([0, 0.1, -0.74], [0.3, 0.7, 0.3]);
    if (hair === 'jabrik') for (let i = -2; i <= 2; i++) H([i * 0.2, 0.7 + (i % 2 ? 0.06 : 0), 0.05 - Math.abs(i) * 0.08], [0.2, 0.22, 0.6]);
    if (hair === 'ikal') for (const [lx, lz] of [[-0.3, 0.2], [0.05, 0.25], [0.34, 0.1], [-0.2, -0.2], [0.24, -0.22]]) H([lx, 0.68, lz], [0.4, 0.14, 0.44]);
  }
  const extra = def.extra || [];
  if (extra.includes('peci')) H([0, 0.66, 0], [0.92, 0.3, 0.92], mat('#1c1c22', 'polos'));
  if (extra.includes('topi')) {
    const tm = mat(def.hat || '#d9463b', 'polos');
    // sits down on the head (its rounded edges would otherwise leave a visible gap)
    H([0, 0.52, 0], [1.1, 0.36, 1.1], tm);
    H([0, 0.5, 0.66], [0.92, 0.06, 0.42], tm);
  }
  const arm = (side, [ax, az]) => (
    <group position={[side * (DIM.w / 2 + 0.15), hipY + DIM.body - 0.1, 0]} rotation={[ax, 0, side * az]}>
      {longSleeve
        ? <mesh position={[0, -0.36, 0]} geometry={geo(0.28, 0.72, 0.3, 1, R)} material={sleeve} castShadow />
        : <mesh position={[0, over ? -0.22 : -0.17, 0]} geometry={geo(over ? 0.33 : 0.29, sleeveH, over ? 0.35 : 0.31, 1, R)} material={sleeveM} castShadow />}
      <mesh position={[0, longSleeve ? -0.79 : -0.55, 0]} geometry={geo(0.25, longSleeve ? 0.22 : 0.56, 0.27, 1, R)} material={skinM} castShadow />
      {side === -1 && (def.extra || []).includes('jam') && <group position={[0, -0.72, 0]}>
        <mesh geometry={geo(0.29, 0.1, 0.31, 1, 0.03)} material={mat(def.jam || '#141416', 'polos')} castShadow />
        <mesh position={[0.15, 0, 0]} geometry={geo(0.03, 0.08, 0.14, 1, false)} material={mat('#5b6470', 'polos', 0.2)} />
      </group>}
      {side === 1 && prop && prop !== 'tas' && (
        <group position={[0, -0.86, 0.12]} rotation={[Math.PI / 2, 0, 0]}><Prop type={prop} color={propColor} /></group>
      )}
    </group>
  );
  const leg = (side, lx) => (
    <group position={[side * 0.21, hipY, 0]} rotation={[lx, 0, 0]}>
      <mesh position={[0, wide ? -0.35 : -0.33, 0]} geometry={geo(wide ? 0.42 : 0.38, wide ? 0.7 : 0.66, wide ? 0.46 : 0.42, 1, R)} material={def.skirt ? skinM : mat(pants, 'polos')} castShadow />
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
      <group rotation={[P.lean, 0, P.tilt]}>
        <mesh position={[0, hipY + (DIM.body - drop) / 2, 0]} geometry={geo(bw, DIM.body + drop, bd, 1, R)} material={[bodySide, bodySide, sleeve, sleeve, bodyFront, bodySide]} castShadow />
        {(def.extra || []).includes('kalung') && Array.from({ length: 11 }, (_, i) => {
          // small links hanging in a shallow V on the chest
          const t = i / 10, cx = (t - 0.5) * 0.44, cy = hipY + DIM.body - 0.05 - 0.2 * (1 - Math.abs(2 * t - 1));
          return <mesh key={'k' + i} position={[cx, cy, bd / 2 + 0.012]} geometry={geo(0.035, 0.035, 0.02, 1, false)} material={mat(def.kalung || '#d6d8dc', 'polos', 0.15)} />;
        })}
        {(prop === 'tas' || def.bag) && <group position={[0, hipY + DIM.body / 2 + 0.05, -DIM.d / 2 - 0.15]}><Prop type="tas" color={def.bag || propColor} /></group>}
        {def.skirt && <mesh position={[0, hipY - 0.12, P.sit ? 0.2 : 0]} geometry={geo(0.96, 0.34, P.sit ? 0.9 : 0.62, 1, R)} material={mat(def.skirt, 'polos')} castShadow />}
        <group position={[0, hipY + DIM.body + DIM.head / 2 - (R === true ? 0 : 0.05), 0]} rotation={[P.hx, P.hy, 0]}>
          <mesh geometry={geo(1, 1, 1, 1, R === true ? true : 0.2)} material={head} castShadow />
          {hairBoxes}
        </group>
        {arm(1, P.aR)}
        {arm(-1, P.aL)}
      </group>
      {leg(1, P.lR)}
      {leg(-1, P.lL)}
    </group>
  );
};
