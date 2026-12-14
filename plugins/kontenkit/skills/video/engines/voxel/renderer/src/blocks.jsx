// Shared building blocks: boxes whose texture repeats once per world unit, so every surface
// reads as stacked cubes. Textures and geometries are cached; everything is deterministic
// (no Math.random), so a frame renders the same every time.
//
// Two looks (story `look`): 'halus' (default) = toy-like rounded blocks with smooth hi-res
// surfaces; 'piksel' = sharp cubes with 16x16 pixel textures (Minecraft-like).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

let LOOK = 'halus';
export const setLook = (l) => { LOOK = l === 'piksel' ? 'piksel' : 'halus'; };
export const getLook = () => LOOK;

// House style ("tema"): one palette for everything the sets and props would otherwise colour on
// their own. `mysuf` (default) is the channel's own look: one main colour, yellow accents, cream, black.
// `netral` is the plain multi-colour look the sets had before. Story: `tema: 'netral'`.
// One house palette from three shades of the main colour: `u` main, `t` dark, `m` light.
// The colour sits on a few things per room (bedding, sofa, roof and door, awning); walls,
// cupboards and stall walls stay cream so the rooms do not drown in it.
const buat = (nama, u, t, m) => ({
  nama, utama: u, tua: t, muda: m, kuning: '#ffd84a', krem: '#fbf6ea', hitam: '#1d1d20',
  kamarDinding: '#f6f1e6', selimut: u, gorden: [u, t], karpet: [m, '#f3eee2'], kursi: u, guling: '#ffd84a',
  poster: [u, '#ffd84a'], lampuHias: ['#ffd84a', m, '#fbf6ea'], sandal: '#ffd84a',
  tamuDinding: '#f3ecdf', tamuBawah: '#e3dccb', tamuRel: '#c9bfa8', sofa: u, bantal: ['#ffd84a', '#fbf6ea'], tamuKarpet: [t, '#efe7d6'], tamuGorden: '#ffd84a',
  kabinet: '#e9e2d0', tudung: u, bangku: u,
  rumahDinding: '#fbf6ea', rumahAtap: t, rumahPintu: u, kursiTeras: u,
  warung: '#efe6d2', warungPapan: [u, '#fbf6ea'], tenda: ['#fbf6ea', u], warungNama: 'WARUNG PAKDE', gerobak: u, gerobakNama: 'BAKSO PAKDE',
  angkot: u, strip: '#ffd84a', trayek: 'M 26',
  chat: { kepala: u, latar: '#f6f3ee', kita: m, tombol: u, app: 'Ngobrol' },
  layar: { telepon: [t, '#15151c'], notif: [u, t], home: [u, t] },
});
const TEMAS = {
  mysuf: buat('mysuf', '#2f6df6', '#1b3f9c', '#bcd2ff'),
  biru: buat('biru', '#2f6df6', '#1b3f9c', '#bcd2ff'),
  merah: buat('merah', '#e23b3b', '#96242a', '#ffc4be'),
  // other families' houses in the same komplek (family series): Mom Siska's (dusty pink, no. 52, 13 houses on) and
  // Papi & Mami's (sage green, no. 7, up the cross street); cream walls and yellow accents stay, only the house colour changes
  mom: { ...buat('mom', '#d9748f', '#9c4560', '#f8cfdc'), noRumah: '52' },
  papi: { ...buat('papi', '#4f9a5a', '#2e6438', '#c6e6c4'), noRumah: '7' },
  netral: {
    nama: 'netral', utama: '#6c4cf5', tua: '#3b2a8f', muda: '#b9a8ff', kuning: '#ffd84a', krem: '#fbfaf5', hitam: '#1d1d20',
    kamarDinding: '#f6dcc8', selimut: '#8cc8f0', gorden: ['#f77f95', '#ff8fa3'], karpet: ['#ffb3c7', '#ffc9d7'], kursi: '#e0574a', guling: '#f7c6d0',
    poster: ['#ffd84a', '#3a2a1a'], lampuHias: ['#ffd84a', '#ff8fc6', '#9fd8ff'], sandal: '#3f8fd9',
    tamuDinding: '#d7e6cf', tamuBawah: '#a9c4a0', tamuRel: '#7d9a74', sofa: '#c8694a', bantal: ['#f2d27a', '#8fc3a8'], tamuKarpet: ['#b85a4a', '#e2b07a'], tamuGorden: '#e9b04f',
    kabinet: '#6fa3a0', tudung: '#e86f8f', bangku: '#d9463b',
    rumahDinding: '#f2e2b0', rumahAtap: '#c4523e', rumahPintu: '#7a4a2c', kursiTeras: '#e86f6f',
    warung: '#3f9a8a', warungPapan: ['#fbfaf5', '#d9463b'], tenda: ['#fbfaf5', '#e5484d'], warungNama: 'WARUNG', gerobak: '#3f9a8a', gerobakNama: 'BAKSO',
    angkot: '#3f9bd9', strip: '#ffd84a', trayek: '07',
    chat: { kepala: '#2f7d6d', latar: '#efe7dc', kita: '#d4f5c4', tombol: '#2f7d6d', app: '' },
    layar: { telepon: ['#30476e', '#141b2c'], notif: ['#5b4b8a', '#e58b6b'], home: ['#4fb3c9', '#3d5fa8'] },
  },
};
let TEMA = TEMAS.netral;
export const setTema = (t) => { TEMA = TEMAS[t] || TEMAS.netral; };
export const tema = () => TEMA;

// Weather the sets can read while they build (set by the stage each frame): wind strength 0..1
// sways trees, `awan` greys the clouds.
let CU = { angin: 0, t: 0, awan: null };
export const setCuacaNow = (c) => { CU = c; };
export const cuacaNow = () => CU;

export const rng = (seed) => () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
export const hash = (s) => { let h = 2166136261; for (const ch of String(s)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };

export const canvasTex = (w, h, draw, nearest = true) => {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  if (nearest) { t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestMipmapLinearFilter; }
  return t;
};

const shade = (hex, k) => {
  const c = new THREE.Color(hex);
  const hsl = {}; c.getHSL(hsl);
  c.setHSL(hsl.h, hsl.s, Math.max(0, Math.min(1, hsl.l * k)));
  return '#' + c.getHexString();
};
export { shade };

// surface kinds: blok (cube grid), papan (wood planks), ubin (floor tiles), bata (bricks), rumput (grass)
const TEX = new Map();
// Smooth surfaces: 128 px per unit, linear filtering, soft seams instead of pixel noise.
const smoothSurface = (color, kind) => {
  const r = rng(hash(color + kind));
  const t = canvasTex(128, 128, (g, W) => {
    g.fillStyle = color; g.fillRect(0, 0, W, W);
    const line = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    if (kind === 'papan') {
      for (const [y0, x0] of [[0, 40], [64, 92]]) {
        const grd = g.createLinearGradient(0, y0, 0, y0 + 64);
        grd.addColorStop(0, shade(color, 1.05)); grd.addColorStop(1, shade(color, 0.95));
        g.fillStyle = grd; g.fillRect(0, y0, W, 64);
        line(shade(color, 0.78), 0, y0 + 61, W, 3); line(shade(color, 0.82), x0, y0, 3, 61);
      }
    }
    if (kind === 'ubin') { const c = shade(color, 1.1); line(c, 0, 0, W, 4); line(c, 0, 0, 4, W); }
    if (kind === 'bata') {
      const m = shade(color, 1.28);
      for (let row = 0; row < 4; row++) {
        const y = row * 32; line(m, 0, y, W, 4);
        const off = row % 2 ? 0 : 32; line(m, off, y, 4, 32); line(m, off + 64, y, 4, 32);
      }
    }
    if (kind === 'rumput') for (let i = 0; i < 26; i++) {
      g.fillStyle = shade(color, r() > 0.5 ? 1.12 : 0.9);
      g.beginPath(); g.ellipse(r() * W, r() * W, 3 + r() * 5, 2 + r() * 3, r() * 3, 0, Math.PI * 2); g.fill();
    }
  }, false);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
};
const surface = (color, kind) => {
  const key = LOOK + '|' + color + '|' + kind;
  if (TEX.has(key)) return TEX.get(key);
  if (LOOK === 'halus') { const t = smoothSurface(color, kind); TEX.set(key, t); return t; }
  const r = rng(hash(key));
  const t = canvasTex(16, 16, (g) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      g.fillStyle = shade(color, 0.94 + r() * 0.12);
      g.fillRect(x, y, 1, 1);
    }
    g.fillStyle = shade(color, 0.8);
    if (kind === 'blok') { g.fillRect(0, 15, 16, 1); g.fillRect(15, 0, 1, 16); }
    if (kind === 'papan') { g.fillRect(0, 7, 16, 1); g.fillRect(0, 15, 16, 1); g.fillRect(5, 0, 1, 7); g.fillRect(11, 8, 1, 7); }
    if (kind === 'ubin') { g.fillStyle = shade(color, 1.12); g.fillRect(0, 15, 16, 1); g.fillRect(15, 0, 1, 16); }
    if (kind === 'bata') { g.fillStyle = shade(color, 1.25); for (const y of [3, 7, 11, 15]) g.fillRect(0, y, 16, 1); g.fillRect(7, 0, 1, 3); g.fillRect(15, 4, 1, 3); g.fillRect(7, 8, 1, 3); g.fillRect(15, 12, 1, 3); }
    if (kind === 'rumput') for (let i = 0; i < 18; i++) { g.fillStyle = shade(color, r() > 0.5 ? 1.18 : 0.82); g.fillRect(Math.floor(r() * 16), Math.floor(r() * 16), 1, 1); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  TEX.set(key, t);
  return t;
};

const MAT = new Map();
export const mat = (color, kind = 'blok', glow = 0) => {
  const key = LOOK + '|' + color + '|' + kind + '|' + glow;
  if (MAT.has(key)) return MAT.get(key);
  // in the smooth look a plain cube needs no texture: the rounded edges already show the blocks
  const plain = kind === 'polos' || (LOOK === 'halus' && kind === 'blok');
  const m = new THREE.MeshStandardMaterial({
    color: plain ? color : '#ffffff',
    map: plain ? null : surface(color, kind),
    roughness: LOOK === 'halus' ? 0.62 : 0.85, metalness: 0,
    emissive: glow ? new THREE.Color(color) : new THREE.Color('#000'), emissiveIntensity: glow,
  });
  MAT.set(key, m);
  return m;
};

// Box geometry with UVs scaled to world size, so the texture repeats once per unit on every face.
// The smooth look rounds the edges; UVs are then projected from position along the face normal.
const GEO = new Map();
// round: true = small default bevel, a number = that corner radius (characters use larger ones).
export const geo = (w, h, d, tile = 1, round = true) => {
  const halus = LOOK === 'halus' && round !== false;
  const key = [halus, round, w, h, d, tile].join('|');
  if (GEO.has(key)) return GEO.get(key);
  let g;
  if (halus) {
    const rad = typeof round === 'number' ? Math.min(round, Math.min(w, h, d) * 0.45) : Math.min(0.07, Math.min(w, h, d) * 0.22);
    g = rad < 0.012 ? new THREE.BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, typeof round === 'number' ? 4 : 2, rad);
    // Project by the face each vertex belongs to (its material group: px nx py ny pz nz), not by
    // its own normal: on the rounded bevel the normal turns sideways, and projecting those
    // vertices along another axis smeared the face/shirt texture into thin stripes.
    const pos = g.attributes.position, uv = g.attributes.uv, idx = g.index;
    const groups = g.groups.length ? g.groups : [{ start: 0, count: idx ? idx.count : pos.count, materialIndex: 4 }];
    for (const grp of groups) {
      const axis = Math.floor(grp.materialIndex / 2); // 0 = x faces, 1 = y faces, 2 = z faces
      for (let k = grp.start; k < grp.start + grp.count; k++) {
        const i = idx ? idx.getX(k) : k;
        const x = pos.getX(i) + w / 2, y = pos.getY(i) + h / 2, z = pos.getZ(i) + d / 2;
        if (axis === 0) uv.setXY(i, z / tile, y / tile);
        else if (axis === 1) uv.setXY(i, x / tile, z / tile);
        else uv.setXY(i, x / tile, y / tile);
      }
    }
  } else {
    g = new THREE.BoxGeometry(w, h, d);
    const uv = g.attributes.uv;
    const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; // px nx py ny pz nz
    for (let f = 0; f < 6; f++) for (let v = 0; v < 4; v++) {
      const i = f * 4 + v;
      uv.setXY(i, (uv.getX(i) * dims[f][0]) / tile, (uv.getY(i) * dims[f][1]) / tile);
    }
  }
  GEO.set(key, g);
  return g;
};

// <B p={[x,y,z]} s={[w,h,d]} c="#hex" k="papan" />: p is the box centre
export const B = ({ p, s, c, k = 'blok', glow = 0, r, scale, tile = 1, shadow = true }) => (
  <mesh position={p} rotation={r} scale={scale} geometry={geo(s[0], s[1], s[2], tile)} material={mat(c, k, glow)} castShadow={shadow} receiveShadow />
);

// Text painted on a plane (signs, posters, a board). Not pixel-filtered so letters stay smooth.
const SIGN = new Map();
export const Sign = ({ p, w, h, text, bg = '#222', fg = '#fff', size = 0.55, glow = 0, r }) => {
  const key = [w, h, text, bg, fg, size].join('|');
  if (!SIGN.has(key)) {
    const px = 128;
    SIGN.set(key, canvasTex(Math.round(w * px), Math.round(h * px), (g, W, H) => {
      g.fillStyle = bg; g.fillRect(0, 0, W, H);
      g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
      const lines = String(text).split('\n');
      const fs = H * size / lines.length;
      g.font = `900 ${fs}px "Arial Black", "Segoe UI", sans-serif`;
      lines.forEach((l, i) => g.fillText(l, W / 2, H / 2 + (i - (lines.length - 1) / 2) * fs * 1.15));
    }, false));
  }
  const map = SIGN.get(key);
  return (
    <mesh position={p} rotation={r}>
      <planeGeometry args={[w, h]} />
      <meshStandardMaterial map={map} emissive={glow ? '#ffffff' : '#000000'} emissiveMap={glow ? map : null} emissiveIntensity={glow} roughness={0.9} />
    </mesh>
  );
};
