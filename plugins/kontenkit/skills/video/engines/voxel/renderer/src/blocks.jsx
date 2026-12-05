// Shared building blocks: boxes whose texture repeats once per world unit, so every surface
// reads as stacked cubes. Textures and geometries are cached; everything is deterministic
// (no Math.random), so a frame renders the same every time.
import * as THREE from 'three';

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
const surface = (color, kind) => {
  const key = color + '|' + kind;
  if (TEX.has(key)) return TEX.get(key);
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
  const key = color + '|' + kind + '|' + glow;
  if (MAT.has(key)) return MAT.get(key);
  const m = new THREE.MeshStandardMaterial({
    color: kind === 'polos' ? color : '#ffffff',
    map: kind === 'polos' ? null : surface(color, kind),
    roughness: 0.85, metalness: 0,
    emissive: glow ? new THREE.Color(color) : new THREE.Color('#000'), emissiveIntensity: glow,
  });
  MAT.set(key, m);
  return m;
};

// Box geometry with UVs scaled to world size, so the texture repeats once per unit on every face.
const GEO = new Map();
export const geo = (w, h, d, tile = 1) => {
  const key = [w, h, d, tile].join('|');
  if (GEO.has(key)) return GEO.get(key);
  const g = new THREE.BoxGeometry(w, h, d);
  const uv = g.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; // px nx py ny pz nz
  for (let f = 0; f < 6; f++) for (let v = 0; v < 4; v++) {
    const i = f * 4 + v;
    uv.setXY(i, (uv.getX(i) * dims[f][0]) / tile, (uv.getY(i) * dims[f][1]) / tile);
  }
  GEO.set(key, g);
  return g;
};

// <B p={[x,y,z]} s={[w,h,d]} c="#hex" k="papan" />: p is the box centre
export const B = ({ p, s, c, k = 'blok', glow = 0, r, tile = 1, shadow = true }) => (
  <mesh position={p} rotation={r} geometry={geo(s[0], s[1], s[2], tile)} material={mat(c, k, glow)} castShadow={shadow} receiveShadow />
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
