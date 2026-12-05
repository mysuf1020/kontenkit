// Blocky characters: a big cube head with a 16x16 pixel face, box body, arms and legs that
// swing from shoulder and hip pivots. Proportions: total height 2.7 units ≈ 1.7 m, so the
// sets (doors 3.3 units ≈ 2.1 m) keep people at about 80% of a door.
import * as THREE from 'three';
import { canvasTex, mat, geo, shade } from './blocks.jsx';

export const DIM = { leg: 0.78, body: 0.92, head: 1.0, w: 0.86, d: 0.5 };
export const HEIGHT = DIM.leg + DIM.body + DIM.head;

const SKIN = { terang: '#f6d2b0', sawo: '#d9a273', gelap: '#9a6440' };
const skinOf = (s) => SKIN[s] || s || SKIN.sawo;

// ---------- face ----------
const FACE = new Map();
const faceMat = (def, mood, mouth, blink) => {
  const skin = skinOf(def.skin), hairC = def.hairColor || '#2b1d16';
  const hair = def.hair || 'pendek';
  const extra = def.extra || [];
  const key = [skin, hairC, hair, def.scarf, extra.join(','), mood, mouth, blink].join('|');
  if (FACE.has(key)) return FACE.get(key);
  const tex = canvasTex(16, 16, (g) => {
    const px = (x, y, c, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    px(0, 0, skin, 16, 16);
    // hair / scarf framing the face
    const hc = hair === 'jilbab' ? (def.scarf || '#7a9cc6') : hairC;
    if (hair === 'jilbab') { px(0, 0, hc, 16, 2); px(0, 2, hc, 2, 14); px(14, 2, hc, 2, 14); px(2, 2, hc, 1, 1); px(13, 2, hc, 1, 1); }
    else if (hair === 'poni') { px(0, 0, hc, 16, 4); for (let x = 0; x < 16; x += 2) px(x, 4, hc); }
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
    else if (hair !== 'poni') { px(3, 5, bc, 3, 1); px(10, 5, bc, 3, 1); }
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
  const key = c + '|' + pat;
  if (SHIRT.has(key)) return SHIRT.get(key);
  let m;
  if (pat === 'polos') m = mat(c, 'polos');
  else {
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
      P.aR = [0, 2.6 + Math.sin(t * 9) * 0.35]; break;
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
      P.aR = [-2.3, -0.5]; P.hx = -0.12; P.hy = 0.15; break;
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
      P.aR = [-2.6, -0.3]; P.hx = 0.25; break;
    case 'sit':
      P.sit = true; P.lL = -1.57; P.lR = -1.57; P.aL = [-0.5, -0.05]; P.aR = [-0.5, 0.05]; break;
    case 'sit-talk':
      P.sit = true; P.lL = -1.57; P.lR = -1.57; P.aL = [-0.5, -0.05]; P.aR = [-0.9 + Math.sin(t * 4) * 0.25, 0.2]; break;
    default: break;
  }
  return P;
};

// ---------- body ----------
export const Char = ({ def, x, z, y0 = 0, rotY, P, mood = 'biasa', mouth = 0, blink = false, seat = 0.7 }) => {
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
  const head = [skinM, skinM, skinM, skinM, faceMat(def, mood, mouth, blink), skinM];
  const hw = 1.08;
  const hairBoxes = [];
  const H = (p, s, m = hairM) => hairBoxes.push(<mesh key={hairBoxes.length} position={p} geometry={geo(...s)} material={m} castShadow />);
  if (hair === 'jilbab') {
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
  }
  const extra = def.extra || [];
  if (extra.includes('peci')) H([0, 0.66, 0], [0.92, 0.3, 0.92], mat('#1c1c22', 'polos'));
  if (extra.includes('topi')) {
    const tm = mat(def.hat || '#d9463b', 'polos');
    H([0, 0.62, 0], [1.1, 0.24, 1.1], tm);
    H([0, 0.54, 0.66], [0.92, 0.06, 0.42], tm);
  }
  const arm = (side, [ax, az]) => (
    <group position={[side * (DIM.w / 2 + 0.15), hipY + DIM.body - 0.1, 0]} rotation={[ax, 0, side * az]}>
      {longSleeve
        ? <mesh position={[0, -0.36, 0]} geometry={geo(0.28, 0.72, 0.3)} material={sleeve} castShadow />
        : <mesh position={[0, -0.17, 0]} geometry={geo(0.29, 0.34, 0.31)} material={sleeve} castShadow />}
      <mesh position={[0, longSleeve ? -0.8 : -0.58, 0]} geometry={geo(0.25, longSleeve ? 0.18 : 0.5, 0.27)} material={skinM} castShadow />
    </group>
  );
  const leg = (side, lx) => (
    <group position={[side * 0.21, hipY, 0]} rotation={[lx, 0, 0]}>
      <mesh position={[0, -0.33, 0]} geometry={geo(0.38, 0.66, 0.42)} material={def.skirt ? skinM : mat(pants, 'polos')} castShadow />
      <mesh position={[0, -0.71, 0.04]} geometry={geo(0.4, 0.14, 0.5)} material={mat(shoes, 'polos')} castShadow />
    </group>
  );
  return (
    <group position={[x, y0 + P.y * k, z]} rotation={[0, rotY, 0]} scale={k}>
      <group rotation={[P.lean, 0, P.tilt]}>
        <mesh position={[0, hipY + DIM.body / 2, 0]} geometry={geo(DIM.w, DIM.body, DIM.d)} material={[sleeve, sleeve, sleeve, sleeve, shirt, sleeve]} castShadow />
        {def.skirt && <mesh position={[0, hipY - 0.12, P.sit ? 0.2 : 0]} geometry={geo(0.96, 0.34, P.sit ? 0.9 : 0.62)} material={mat(def.skirt, 'polos')} castShadow />}
        <group position={[0, hipY + DIM.body + DIM.head / 2, 0]} rotation={[P.hx, P.hy, 0]}>
          <mesh geometry={geo(1, 1, 1)} material={head} castShadow />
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
