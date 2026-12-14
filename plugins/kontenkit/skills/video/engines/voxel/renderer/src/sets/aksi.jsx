// Paling Bawah (action) wave 1 & 2 sets, extracted from Sets.jsx.
import * as THREE from 'three';
import { B, Sign, canvasTex, geo, hash, mat, rng, shade, tema } from '../blocks.jsx';
import { ASPAL, Building, Clouds, Door, Drum, Kapur, Krat, Lamp, langitJauh, Perabot, Rb, SKY, TiangListrik, Tree, WHITE, Window } from './shared.jsx';

// ---------- atap: school rooftop (series action) ----------
// Bare concrete, a chain-link fence on a low wall all round, the stairwell hut with its steel door and a water
// tank, air-conditioner units, a broken desk and chair in the corner; the city lies below and beyond the fence.
// `sign` = the faded board on the hut wall.
const pagarKawat = canvasTex(256, 256, (g, W) => {
  g.strokeStyle = '#9aa0a8'; g.lineWidth = 5;
  for (let i = -W; i < W * 2; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + W, W); g.stroke(); g.beginPath(); g.moveTo(i + W, 0); g.lineTo(i, W); g.stroke(); }
}, false);
pagarKawat.wrapS = pagarKawat.wrapT = THREE.RepeatWrapping;
const KAWAT = new Map();
const kawatMat = (w, h) => {
  const key = w + '|' + h;
  if (!KAWAT.has(key)) { const m = pagarKawat.clone(); m.needsUpdate = true; m.repeat.set(w / 1.1, h / 1.1); KAWAT.set(key, new THREE.MeshStandardMaterial({ map: m, transparent: true, alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.6 })); }
  return KAWAT.get(key);
};
// one run of fence: low wall, posts, top rail, wire mesh. Along x (side = false) or along z.
const PagarAtap = ({ p, len, side = false }) => {
  const n = Math.round(len / 2.6);
  return (
    <group position={p} rotation={[0, side ? Math.PI / 2 : 0, 0]}>
      <B p={[0, 0.35, 0]} s={[len, 0.7, 0.4]} c="#a6a8ad" />
      {Array.from({ length: n + 1 }, (_, i) => <B key={i} p={[-len / 2 + (i * len) / n, 2.2, 0]} s={[0.12, 3.0, 0.12]} c="#5d646e" k="polos" />)}
      <B p={[0, 3.7, 0]} s={[len, 0.1, 0.1]} c="#5d646e" k="polos" />
      <mesh position={[0, 2.2, 0]} material={kawatMat(len, 3)}><planeGeometry args={[len, 3]} /></mesh>
    </group>
  );
};
const atap = {
  outdoor: true,
  spots: { tengah: [0, -1], kiri: [-3, -1], kanan: [3, -1], jauh: [0, -4.2], pintu: [-6.4, -4.4], pagar: [4.5, -6.0], tepi: [-1.5, -6.0] },
  build: ({ time, sign }) => {
    const night = time === 'malam';
    const walls = ['#b9b4c6', '#9aa8b9', '#c6b3a0', '#a7b2a0', '#8a96ad', '#c0a8b4', '#aab0bb'];
    const kota = [[-34, 9, 26, -30], [-23, 7, 19, -24], [-14, 8, 30, -34], [-4, 7, 22, -26], [6, 9, 27, -32], [16, 6, 18, -23], [25, 8, 32, -36], [36, 9, 24, -28], [-28, 8, 34, -46], [0, 10, 38, -48], [22, 9, 30, -50]];
    return (
      <>
        {/* the city, far below the roof line */}
        <group position={[0, -13, 0]}>
          <B p={[0, -0.2, -34]} s={[160, 0.4, 80]} c={night ? '#23262f' : '#6d7078'} k="polos" shadow={false} />
          {kota.map(([x, w, h, z], i) => <Building key={i} x={x} z={z} w={w} h={h} d={7} wall={walls[i % walls.length]} time={time} seed={50 + i} />)}
        </group>
        <Clouds time={time} />
        {/* the roof slab with its joints and stains */}
        <B p={[0, -0.2, -1]} s={[24, 0.4, 14]} c="#8d9097" k="ubin" tile={6} />
        {[-6, 0, 6].map((x) => <B key={'j' + x} p={[x, 0.005, -1]} s={[0.06, 0.02, 14]} c="#6f7279" k="polos" shadow={false} />)}
        {[-4.5, 1.5].map((z) => <B key={'k' + z} p={[0, 0.005, z]} s={[24, 0.02, 0.06]} c="#6f7279" k="polos" shadow={false} />)}
        <B p={[3.4, 0.008, -2.6]} s={[2.6, 0.02, 1.7]} c="#7c7f86" k="polos" shadow={false} />
        <B p={[-2.2, 0.008, 0.6]} s={[1.6, 0.02, 2.2]} c="#7f8289" k="polos" shadow={false} />
        <PagarAtap p={[0, 0, -7.8]} len={24} />
        <PagarAtap p={[-11.8, 0, -1]} len={14} side />
        <PagarAtap p={[11.8, 0, -1]} len={14} side />
        {/* stairwell hut: steel door, lamp, board, water tank on top */}
        <B p={[-7.2, 2.1, -6.0]} s={[4.6, 4.2, 3.0]} c="#c4c0b6" />
        <B p={[-7.2, 4.3, -6.0]} s={[5.0, 0.22, 3.4]} c="#8b8f96" k="polos" />
        <B p={[-6.4, 1.5, -4.47]} s={[1.5, 3.0, 0.08]} c="#4f6272" k="polos" />
        <B p={[-5.85, 1.5, -4.42]} s={[0.1, 0.3, 0.06]} c="#c9ccd1" k="polos" />
        <B p={[-6.4, 3.3, -4.42]} s={[0.5, 0.22, 0.16]} c={night ? '#ffe2a0' : '#e9e6dc'} k="polos" glow={night ? 1.2 : 0} />
        <Sign p={[-8.3, 2.6, -4.46]} w={1.5} h={0.8} text={sign || 'DILARANG\nNAIK'} bg="#a63a34" fg="#f3ece0" size={0.26} />
        <Tandon x={-8.0} y={5.1} c="#3f78c9" />
        {/* air-conditioner units, a vent pipe, a puddle-dark drain */}
        {[6.2, 8.4].map((x) => (
          <group key={x}>
            <B p={[x, 0.55, -6.3]} s={[1.7, 1.1, 0.9]} c="#d7d9dc" k="polos" />
            <B p={[x - 0.3, 0.6, -5.84]} s={[0.8, 0.8, 0.04]} c="#4a4e55" k="polos" />
          </group>
        ))}
        <B p={[10.2, 1.2, -6.6]} s={[0.4, 2.4, 0.4]} c="#7b8088" k="polos" />
        <B p={[10.2, 2.5, -6.4]} s={[0.4, 0.4, 0.8]} c="#7b8088" k="polos" />
        {/* a broken desk and a chair nobody took back down */}
        <group position={[9.2, 0, -2.6]} rotation={[0, -0.5, 0]}>
          <B p={[0, 1.05, 0]} s={[1.7, 0.12, 1.0]} c="#c9a06a" k="papan" />
          <Legs x={0} z={0} w={1.5} d={0.85} h={1.0} c="#5a6270" />
        </group>
        <group position={[8.0, 0.33, -1.2]} rotation={[0, 0.9, 1.57]}>
          <B p={[0, 0, 0]} s={[0.85, 0.1, 0.85]} c="#4a90d9" k="polos" />
          <B p={[0, 0.5, -0.4]} s={[0.85, 0.9, 0.1]} c="#4a90d9" k="polos" />
        </group>
        {night && <pointLight position={[-6.4, 3.2, -3.6]} color="#ffd9a0" intensity={22} distance={14} decay={1.4} />}
      </>
    );
  },
};

// ---------- halaman: school yard (series action) ----------
// A wide paved yard for a mass brawl: the three-storey school along the back, perimeter walls left and right, a
// flagpole, a basketball hoop, court lines, trees along the walls. `sign` = the name board on the building.
const halaman = {
  outdoor: true,
  spots: { tengah: [0, -3], kiri: [-4, -3], kanan: [4, -3], jauh: [0, -10], dekat: [0, 2] },
  build: ({ time, sign, color, clock = 0 }) => (
    <>
      <Clouds time={time} />
      <B p={[0, -0.2, -6]} s={[70, 0.4, 50]} c="#a39c8f" k="ubin" tile={10} />
      {/* court lines */}
      <B p={[0, 0.006, -4]} s={[14, 0.02, 0.1]} c="#e8e4d8" k="polos" shadow={false} />
      {[-7, 7].map((x) => <B key={'cl' + x} p={[x, 0.006, -4]} s={[0.1, 0.02, 16]} c="#e8e4d8" k="polos" shadow={false} />)}
      {[-12, 4].map((z) => <B key={'cz' + z} p={[0, 0.006, z]} s={[14, 0.02, 0.1]} c="#e8e4d8" k="polos" shadow={false} />)}
      {/* the school: three floors, an open corridor with a railing on each, a name board over the door */}
      <Building x={0} z={-24} w={46} h={11} d={7} wall="#d9cfbd" time={time} seed={7} />
      {color && [0.5, 4.1, 7.7].map((y) => <B key={'ls' + y} p={[0, y, -20.46]} s={[46, 0.7, 0.1]} c={color} k="polos" />)}
      {[3.6, 7.2].map((y) => <B key={'kr' + y} p={[0, y, -20.3]} s={[46, 0.5, 0.5]} c="#b9ad98" k="polos" />)}
      <B p={[0, 11.2, -24]} s={[47, 0.5, 8]} c={color ? shade(color, 0.7) : '#8a4a3c'} k="polos" />
      <B p={[0, 1.6, -20.42]} s={[3.2, 3.2, 0.12]} c="#4a3a30" k="polos" />
      <Sign p={[0, 4.1, -20.0]} w={7} h={1.1} text={sign || 'SMA NEGERI'} bg={color ? shade(color, 0.6) : '#2b3a55'} fg="#f3ece0" size={0.5} />
      {/* perimeter walls */}
      {[-17, 17].map((x) => <B key={'w' + x} p={[x, 1.3, -6]} s={[0.5, 2.6, 36]} c="#c9c2b4" />)}
      {[-15.2, 15.2].flatMap((x) => [-17, -11, -5, 1].map((z) => <Tree key={x + '|' + z} x={x} z={z} s={1.15} />))}
      {/* flagpole */}
      <B p={[-9, 0.2, -16]} s={[1.6, 0.4, 1.6]} c="#b5b0a6" />
      <B p={[-9, 4.2, -16]} s={[0.14, 8, 0.14]} c="#d7d9dc" k="polos" />
      <group position={[-9, 7.35, -16]} rotation={[0, Math.sin(clock * 3.2) * 0.16, Math.sin(clock * 2.1) * 0.04]}>
        <B p={[0.8, 0.25, 0]} s={[1.5, 0.5, 0.04]} c="#c8372d" k="polos" />
        <B p={[0.8, -0.25, 0]} s={[1.5, 0.5, 0.04]} c="#f2f2ee" k="polos" />
      </group>
      {/* basketball hoop */}
      <B p={[11, 2.0, -15]} s={[0.22, 4.0, 0.22]} c="#4c525c" k="polos" />
      <B p={[11, 3.9, -14.5]} s={[0.16, 0.16, 1.0]} c="#4c525c" k="polos" />
      <B p={[11, 4.2, -14.0]} s={[1.9, 1.3, 0.08]} c="#eceae4" k="polos" />
      <B p={[11, 3.75, -13.7]} s={[0.6, 0.06, 0.6]} c="#d9562b" k="polos" />
    </>
  ),
};

// ---------- petakota: the city as a table-top map (series action) ----------
// Eight territories of uneven size and shape (north at the top, -z), dark streets between them. Each one is a raised
// slab in its school's colour with small buildings and the school itself (white block, coloured roof, a flag). Size says
// nothing about strength. `sorot`: index of the territory to light up (the rest go dark), 'semua' for all, or none.
// The same corner list is in video/aksi-kota.build.mjs (camera targets): keep the two in step.
const PK = { A: [-7, -17], B: [-1.5, -17], C: [7, -17], D: [-7, -12.5], E: [-2.5, -11.5], F: [2, -13.5], G: [7, -12], H: [-7, -7], I: [-3.5, -6.5],
  J: [1, -8.5], K: [3.5, -6], L: [7, -7.5], M: [-7, -1.5], N: [-1, -2], O: [3, -1], P: [7, -2.5], Q: [-7, 5], R: [-2.5, 5], S: [2.5, 5], T: [7, 5] };
export const WILAYAH = [
  { c: '#2a9d9a', n: 'I', m: 'S', p: 'ABFED' }, { c: '#4a55a8', n: 'II', m: 'A', p: 'BCGF' }, { c: '#c9a23a', n: 'III', m: 'W', p: 'DEIH' }, { c: '#e07b2a', n: 'IV', m: 'B', p: 'EFGLKJI' },
  { c: '#b3262d', n: 'V', m: 'R', p: 'HIJKONM' }, { c: '#2e9a5a', n: 'VI', m: 'G', p: 'KLPO' }, { c: '#7d7f88', n: 'VII', m: 'P', p: 'MNRQ' }, { c: '#e9e6dc', n: 'VIII', m: 'N', p: 'NOPTSR' },
].map((w) => {
  const raw = [...w.p].map((k) => PK[k]), cx = raw.reduce((a, q) => a + q[0], 0) / raw.length, cz = raw.reduce((a, q) => a + q[1], 0) / raw.length;
  // pulled in toward the middle: the gap left between neighbours is the street
  const pts = raw.map(([x, z]) => { const d = Math.hypot(x - cx, z - cz); return [x - ((x - cx) / d) * 0.28, z - ((z - cz) / d) * 0.28]; });
  const sh = new THREE.Shape(); pts.forEach(([x, z], i) => (i ? sh.lineTo(x, -z) : sh.moveTo(x, -z))); sh.closePath();
  const di = (x, z) => { let on = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, zi] = pts[i], [xj, zj] = pts[j]; if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) on = !on; } return on; };
  const r = rng(900 + w.n.length * 31 + w.p.length), xs = pts.map((q) => q[0]), zs = pts.map((q) => q[1]), rumah = [];
  const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
  for (let k = 0; k < 400 && rumah.length < Math.round((x1 - x0) * (z1 - z0) * 0.42); k++) {
    const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0), wd = 0.5 + r() * 0.5, h = 0.4 + r() * 1.5;
    if ([[0, 0], [wd, wd], [-wd, wd], [wd, -wd], [-wd, -wd]].every(([a, b]) => di(x + a * 0.7, z + b * 0.7)) && Math.hypot(x - cx, z - cz) > 1.5 && !rumah.some((q) => Math.hypot(q[0] - x, q[1] - z) < 0.9)) rumah.push([x, z, wd, h]);
  }
  return { ...w, cx, cz, rumah, geo: (h) => new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false }) };
});
const PKGEO = new Map();
const petakota = {
  outdoor: false,
  spots: { tengah: [0, -6] },
  build: ({ sorot }) => (
    <>
      <B p={[0, -0.2, -6]} s={[60, 0.4, 70]} c="#15171c" k="polos" shadow={false} />
      {WILAYAH.map((w, i) => {
        const on = sorot === 'semua' || sorot === i, c = on ? w.c : shade(w.c, 0.42), y = sorot === i ? 0.5 : 0.2, key = i + '|' + y;
        if (!PKGEO.has(key)) PKGEO.set(key, w.geo(y));
        return (
          <group key={i}>
            <mesh geometry={PKGEO.get(key)} rotation={[-Math.PI / 2, 0, 0]} material={mat(c, 'polos', on ? 0.35 : 0)} receiveShadow castShadow />
            {w.rumah.map(([x, z, wd, h], k) => <B key={k} p={[x, y + h / 2, z]} s={[wd, h, wd]} c={on ? shade(w.c, 0.72) : '#2a2d35'} k="polos" />)}
            <group position={[w.cx, 0, w.cz]}>
              <B p={[0, y + 0.45, 0]} s={[1.7, 0.9, 1.1]} c={on ? '#f2f0ea' : '#4a4d55'} k="polos" />
              <B p={[0, y + 0.98, 0]} s={[1.9, 0.16, 1.3]} c={c} k="polos" glow={on ? 0.5 : 0} />
              <B p={[0.6, y + 1.7, 0]} s={[0.06, 1.3, 0.06]} c="#d7d9dc" k="polos" />
              <B p={[0.92, y + 2.1, 0]} s={[0.6, 0.4, 0.04]} c={c} k="polos" glow={on ? 0.6 : 0} />
              {on && <Sign p={[0, y + 0.02, 1.35]} w={1.5} h={1.0} text={w.m} bg={shade(w.c, 0.55)} fg="#ffffff" size={0.6} r={[-Math.PI / 2, 0, 0]} />}
            </group>
          </group>
        );
      })}
    </>
  ),
};

// ====================================================================================================================
// Series action: fixed locations (script/action/01-dunia.md, D5). Built once, reused by name in every video.
// `sign` carries the text that changes per school; `color` the school's colour where a set has one.
// ====================================================================================================================
const ASPAL = '#3b3d44';
const Drum = ({ p, c = '#3f6a8a' }) => (
  <group position={p}>
    <Rb p={[0, 0.65, 0]} s={[0.9, 1.3, 0.9]} c={c} rad={0.3} />
    {[0.3, 1.0].map((y) => <Rb key={y} p={[0, y, 0]} s={[0.96, 0.08, 0.96]} c={shade(c, 0.7)} rad={0.3} />)}
  </group>
);
const Krat = ({ p, c = '#c8372d', r = 0 }) => (
  <group position={p} rotation={[0, r, 0]}>
    <B p={[0, 0.3, 0]} s={[0.9, 0.6, 0.6]} c={c} k="polos" />
    <B p={[0, 0.5, 0]} s={[0.94, 0.08, 0.64]} c={shade(c, 0.75)} k="polos" />
  </group>
);
const TiangListrik = ({ x, z, h = 8 }) => (
  <group position={[x, 0, z]}>
    <B p={[0, h / 2, 0]} s={[0.24, h, 0.24]} c="#4a4038" k="polos" />
    <B p={[0, h - 0.6, 0]} s={[1.8, 0.14, 0.14]} c="#4a4038" k="polos" />
    <B p={[0.5, h - 1.6, 0.2]} s={[0.5, 0.7, 0.4]} c="#8a8f96" k="polos" />
  </group>
);

// ---------- gerbang: a school's front gate, seen from the street ----------
// `sign`: 'SCHOOL NAME' or 'SCHOOL NAME|CHALK TEXT' (the challenger's name written in chalk on the gate leaf).
const gerbang = {
  outdoor: true,
  spots: { luar: [0, -1], kiri: [-3, -1], kanan: [3, -1], dalam: [0, -9.5], pilar: [5.6, -4.2], pos: [8.2, -3.2], jauh: [0, 3] },
  build: ({ time, sign, color }) => {
    const [nama, kapur] = String(sign || 'SMA NEGERI 7').split('|'), c = color || '#2b3a55', night = time === 'malam';
    return (
      <>
        <Clouds time={time} />
        <B p={[0, -0.2, 2]} s={[80, 0.4, 16]} c={ASPAL} k="polos" />
        <B p={[0, -0.14, -3.6]} s={[80, 0.5, 2.6]} c="#9a9a96" k="ubin" tile={12} />
        <B p={[0, -0.2, -22]} s={[80, 0.4, 36]} c="#a39c8f" k="ubin" tile={10} />
        {/* the school behind the wall */}
        <Building x={0} z={-34} w={46} h={11} d={7} wall="#d9cfbd" time={time} seed={7} />
        <B p={[0, 11.2, -34]} s={[47, 0.5, 8]} c={shade(c, 1.2)} k="polos" />
        {/* perimeter wall with a coloured cap, open in the middle */}
        {[-1, 1].map((sx) => (
          <group key={sx}>
            <B p={[sx * 22.5, 1.5, -5]} s={[35, 3.0, 0.5]} c="#cfc8ba" />
            <B p={[sx * 22.5, 3.1, -5]} s={[35.2, 0.22, 0.7]} c={c} k="polos" />
            <B p={[sx * 5, 2.4, -5]} s={[1.1, 4.8, 1.1]} c="#bdb5a6" />
            <B p={[sx * 5, 4.95, -5]} s={[1.4, 0.3, 1.4]} c={c} k="polos" />
          </group>
        ))}
        {/* name arch */}
        <B p={[0, 5.5, -5]} s={[11.4, 1.3, 0.5]} c={c} k="polos" />
        <Sign p={[0, 5.5, -4.72]} w={10.6} h={1.0} text={nama} bg={c} fg="#f3ece0" size={0.62} />
        {/* sliding steel gate: the left leaf is shut, the right half stands open */}
        <B p={[0, 0.06, -5]} s={[9, 0.08, 0.16]} c="#5d646e" k="polos" shadow={false} />
        <group position={[-2.25, 0, -5]}>
          <B p={[0, 1.75, 0]} s={[4.5, 3.4, 0.12]} c="#4f6272" k="polos" />
          {[-1.7, -0.85, 0, 0.85, 1.7].map((x) => <B key={x} p={[x, 1.75, 0.07]} s={[0.1, 3.4, 0.06]} c="#3c4b58" k="polos" />)}
          <B p={[0, 3.4, 0.07]} s={[4.5, 0.14, 0.08]} c="#3c4b58" k="polos" />
          {kapur && <Sign p={[0, 1.9, 0.12]} w={4.1} h={1.5} text={kapur} bg="#4f6272" fg="#f4f2ea" size={0.34} />}
          {kapur && <B p={[1.2, 0.07, 0.9]} s={[0.34, 0.1, 0.1]} c="#f4f2ea" k="polos" glow={0.4} r={[0, 0.5, 0]} />}
        </group>
        <group position={[6.6, 0, -5.3]}>{[-1.4, -0.7, 0, 0.7, 1.4].map((x) => <B key={x} p={[x, 1.75, 0]} s={[0.1, 3.4, 0.06]} c="#3c4b58" k="polos" />)}</group>
        {/* guard post */}
        <B p={[9.2, 1.6, -3.3]} s={[3.0, 3.2, 2.6]} c="#e4ddcd" />
        <B p={[9.2, 3.35, -3.3]} s={[3.5, 0.26, 3.1]} c={c} k="polos" />
        <B p={[9.2, 2.1, -1.98]} s={[1.8, 1.1, 0.06]} c={night ? '#ffe2a0' : '#8fb4c9'} k="polos" glow={night ? 0.9 : 0.2} />
        <Sign p={[9.2, 0.9, -1.97]} w={1.6} h={0.5} text="POS" bg="#3a3f48" fg="#f3ece0" size={0.3} />
        {/* parked bikes, a tree, a pole with wires, a street lamp */}
        {[-9, -11, -13].map((x, i) => <group key={x} position={[x, 0, -3.4]} rotation={[0, Math.PI / 2 + 0.2, 0]}><Motor c={['#d9463b', '#2d3138', '#3f78c9'][i]} time={time} sorot={false} /></group>)}
        <Tree x={-17} z={-3.6} s={1.2} />
        <Tree x={15} z={-8} s={1.3} />
        <TiangListrik x={13.5} z={-3.2} />
        <B p={[-1, 7.4, -3.2]} s={[29, 0.05, 0.05]} c="#26282d" k="polos" shadow={false} />
        <Lamp x={-6.5} z={-3.0} time={time} />
      </>
    );
  },
};

// ---------- lorong: a school corridor with lockers, a notice board and the stairs ----------
const lorong = {
  outdoor: false,
  lamp: [0, 6.5, -1],
  spots: { tengah: [0, -1.5], kiri: [-4, -1.5], kanan: [4, -1.5], loker: [7.5, -3.6], mading: [-2.6, -3.9], pintu: [-9, -3.9], tangga: [12.5, -2.5], jauh: [-13, -2] },
  build: ({ time, sign, color }) => {
    const c = color || '#4a7a9a';
    return (
      <>
        <Room floor="#c9c2b0" wall="#d9d3c4" kind="ubin" w={34} />
        <B p={[0, 0.9, -4.95]} s={[34, 1.8, 0.1]} c={c} k="polos" />
        {[-9, 2.6].map((x) => <Door key={x} x={x} z={-4.9} c="#7a4a2c" />)}
        {[-13.5, -4.6, 7].map((x) => <Window key={x} x={x} z={-4.94} w={3.2} h={1.9} y={3.6} time={time} />)}
        {[-9, 2.6].map((x, i) => <Sign key={'n' + x} p={[x, 3.85, -4.9]} w={1.5} h={0.5} text={i ? 'XI - 3' : 'XI - 2'} bg="#3a3f48" fg="#f3ece0" size={0.28} />)}
        {/* notice board */}
        <B p={[-2.6, 3.2, -4.92]} s={[3.0, 2.0, 0.1]} c="#8a5a3a" k="polos" />
        <Sign p={[-2.6, 3.2, -4.86]} w={2.7} h={1.7} text={sign || 'MADING'} bg="#3f6b4f" fg="#f1eedc" size={0.3} />
        {['#c8372d', '#7d4fc9', '#e0a526', '#2e9a5a', '#f2913d', '#d94f9a', '#9a9da6'].map((k, i) => <B key={k} p={[-3.65 + i * 0.35, 2.5, -4.84]} s={[0.26, 0.36, 0.03]} c={k} k="polos" />)}
        {/* lockers */}
        {Array.from({ length: 6 }, (_, i) => (
          <group key={i} position={[5.4 + i * 0.95, 0, -4.5]}>
            <B p={[0, 1.7, 0]} s={[0.9, 3.4, 0.8]} c={i % 2 ? '#7d8791' : '#6c7680'} k="polos" />
            <B p={[0, 2.55, 0.41]} s={[0.5, 0.12, 0.02]} c="#3f464e" k="polos" />
            <B p={[0.3, 1.6, 0.41]} s={[0.08, 0.2, 0.04]} c="#d9dce0" k="polos" />
            <B p={[0, 1.7, 0.405]} s={[0.9, 0.04, 0.02]} c="#4c545d" k="polos" />
          </group>
        ))}
        {/* stairs going up at the right end, with a rail */}
        {Array.from({ length: 7 }, (_, i) => <B key={'s' + i} p={[12.2 + i * 0.62, 0.22 + i * 0.44, -3.4]} s={[0.64, 0.44 + i * 0.88, 3.0]} c="#bdb5a4" k="polos" />)}
        <B p={[14.0, 3.0, -1.86]} s={[4.6, 0.12, 0.12]} c="#5d646e" k="polos" r={[0, 0, 0.62]} />
        {/* ceiling lamps and a bin */}
        {[-9, 0, 9].map((x) => <B key={'l' + x} p={[x, 7.4, -2]} s={[2.4, 0.12, 0.5]} c="#fff6d8" k="polos" glow={0.9} shadow={false} />)}
        <Drum p={[-15.2, 0, -4.2]} c="#5a7d5a" />
      </>
    );
  },
};

// ---------- gang: the alley behind the school ----------
// The camera looks down the alley. Two tall brick walls, a dead end with a steel door, marks painted on the walls.
// `sign`: the mark on the left wall (the territory's owner).
const gang = {
  outdoor: true,
  spots: { tengah: [0, -2], mulut: [0, 3], buntu: [0, -11], kiri: [-1.6, -4], kanan: [1.6, -4], pintu: [1.2, -12.6], tong: [-2.3, -7] },
  build: ({ time, sign, color }) => {
    const bata = '#8a5a48', c = color || '#c8372d';
    return (
      <>
        <B p={[0, -0.2, -6]} s={[40, 0.4, 44]} c={ASPAL} k="polos" />
        <B p={[-3.2, 0.02, -6]} s={[0.7, 0.06, 30]} c="#25272c" k="polos" shadow={false} />
        {/* walls: left brick, right plaster over brick; the dead end */}
        <B p={[-5.0, 5, -6]} s={[2.4, 10, 34]} c={bata} k="bata" tile={6} />
        <B p={[5.0, 5, -6]} s={[2.4, 10, 34]} c="#9a9488" k="bata" tile={6} />
        <B p={[5.0, 1.2, -6]} s={[2.5, 2.4, 34]} c="#6f6a60" k="polos" />
        <B p={[0, 5, -14.4]} s={[12, 10, 1.2]} c={shade(bata, 0.85)} k="bata" tile={6} />
        {/* steel warehouse door, a pipe, a window with bars */}
        <B p={[1.2, 1.7, -13.75]} s={[2.2, 3.4, 0.1]} c="#4a5560" k="polos" />
        <B p={[1.95, 1.6, -13.68]} s={[0.12, 0.34, 0.06]} c="#c9ccd1" k="polos" />
        <B p={[-2.6, 5, -13.7]} s={[0.26, 10, 0.26]} c="#5d646e" k="polos" />
        <B p={[3.76, 5.4, -3]} s={[0.08, 1.4, 2.0]} c="#2a2c31" k="polos" />
        {[-3.6, -3, -2.4].map((z) => <B key={z} p={[3.72, 5.4, z]} s={[0.06, 1.4, 0.08]} c="#8a8f96" k="polos" />)}
        {/* marks on the walls */}
        <Sign p={[-3.78, 2.6, -5]} w={3.4} h={2.2} text={sign || 'BARA'} bg={bata} fg={c} size={0.55} r={[0, Math.PI / 2, 0]} />
        <Sign p={[-3.78, 1.7, -10]} w={2.6} h={1.2} text="X X" bg={bata} fg="#e9e6dc" size={0.7} r={[0, Math.PI / 2, 0]} />
        <Sign p={[3.74, 3.3, -8.5]} w={3.0} h={1.1} text="AWAS" bg="#9a9488" fg="#2a2c31" size={0.6} r={[0, -Math.PI / 2, 0]} />
        {/* clutter: drums, crates, a pole with wires, the lamp that flickers */}
        <Drum p={[-2.9, 0, -7.4]} />
        <Drum p={[-2.8, 0, -8.6]} c="#7a4a3a" />
        <Krat p={[2.9, 0, -11.6]} />
        <Krat p={[2.9, 0.62, -11.6]} c="#e0a526" r={0.2} />
        <Krat p={[2.7, 0, -1.2]} c="#3f78c9" r={-0.3} />
        <TiangListrik x={3.3} z={-6} h={9} />
        {[-0.7, 0.2].map((x) => <B key={x} p={[0, 8.2 + x * 0.3, -6 + x]} s={[7.6, 0.04, 0.04]} c="#1c1d21" k="polos" shadow={false} />)}
        <FlickerLamp x={-3.4} z={-3.2} />
        <pointLight position={[0, 6, -9]} color={time === 'malam' ? '#8fa6d9' : '#ffd9b0'} intensity={time === 'malam' ? 60 : 30} distance={26} decay={1.3} />
        {time !== 'malam' && <B p={[0, 30, -40]} s={[200, 60, 1]} c={SKY[time]} k="polos" glow={0.6} shadow={false} />}
      </>
    );
  },
};

// ---------- dewan: the room of Dewan Kapur (a classroom in the ninth school, the one that closed) ----------
// The board with eight names in chalk, five chairs in a row under it, the blue one empty under a dust sheet.
// `sign`: the eight lines on the board (default: the current ranking).
const KAPUR = ['#f1efe6', '#c8372d', '#e0a526', '#17171a', '#2f6df6'];
const dewan = {
  outdoor: false,
  lamp: [0, 6.2, -2.4],
  spots: { tengah: [0, 0.2], disidang: [0, -0.6], pintu: [-7.6, -3.9], papan: [5.6, -4.0], penghapus: [-5.4, -3.9],
    kursi1: [-4, -3.2, 0.78, 0], kursi2: [-2, -3.2, 0.78, 0], kursi3: [0, -3.2, 0.78, 0], kursi4: [2, -3.2, 0.78, 0], kursi5: [4, -3.2, 0.78, 0] },
  build: ({ time, sign }) => (
    <>
      <Room floor="#4a3d33" wall="#2f3136" side="#292b30" kind="papan" w={18} wallKind="polos" />
      {/* the board: dark green, a wooden frame, a chalk tray */}
      <B p={[0, 4.9, -5.02]} s={[12.6, 4.6, 0.12]} c="#6a4a30" k="papan" />
      <Sign p={[0, 4.9, -4.94]} w={12} h={4.0} bg="#1f3a2e" fg="#eef0e4" size={0.74}
        text={sign || '1  ADHIWANGSA · NAREN\n2  SAMUDRA · BAHAR\n3  RAJAWALI · GIO\n4  GELORA · ZIDAN\n5  STM BAJA · TOGAR\n6  WIRABUMI · PANDU\n7  PALANG · NOL\n8  NEGERI 7 · LANGIT'} />
      <B p={[0, 2.55, -4.8]} s={[12.6, 0.12, 0.4]} c="#6a4a30" k="papan" />
      {KAPUR.map((c, i) => <B key={c} p={[-1.2 + i * 0.6, 2.66, -4.76]} s={[0.4, 0.1, 0.1]} c={c} k="polos" glow={0.15} />)}
      <B p={[-5.4, 2.68, -4.76]} s={[0.7, 0.16, 0.3]} c="#3a3a3e" k="polos" />
      <B p={[-5.4, 2.6, -4.76]} s={[0.7, 0.06, 0.3]} c="#d8d2c2" k="polos" />
      {/* five school chairs in a row, each with its chalk colour on the back; the blue one sits under a dust sheet */}
      {KAPUR.map((c, i) => {
        const x = -4 + i * 2, biru = i === 4;
        return (
          <group key={c} position={[x, 0, -3.3]}>
            <B p={[0, 0.74, 0]} s={[1.1, 0.12, 1.0]} c="#7a5536" k="papan" />
            <B p={[0, 1.6, -0.46]} s={[1.1, 1.7, 0.12]} c="#7a5536" k="papan" />
            <B p={[0, 2.3, -0.39]} s={[1.1, 0.3, 0.04]} c={c} k="polos" glow={biru ? 0.5 : 0.15} />
            <Legs x={0} z={0} w={1.0} d={0.9} h={0.7} c="#4a3423" />
            {biru && <B p={[0, 0.95, 0.1]} s={[1.3, 0.7, 1.15]} c="#8d8f96" k="polos" />}
          </group>
        );
      })}
      <B p={[0, 1.34, -1.7]} s={[10.4, 0.14, 1.3]} c="#4a3423" k="papan" />
      {[-4.9, 4.9].map((x) => <B key={'mk' + x} p={[x, 0.66, -1.7]} s={[0.3, 1.3, 1.1]} c="#3a2a1c" k="polos" />)}
      {/* tall barred windows, a door, old desks stacked in the corner, one hanging lamp */}
      {[-1, 1].map((sx) => (
        <group key={sx}>
          <Window x={sx * 8.94} z={-0.6} w={2.6} h={4.4} y={4.2} time={time} side />
          {[-1.0, -0.2, 0.6].map((z) => <B key={z} p={[sx * 8.7, 4.2, -0.4 + z]} s={[0.08, 4.4, 0.08]} c="#1c1d21" k="polos" />)}
        </group>
      ))}
      <Door x={-7.6} z={-4.9} c="#3f3027" />
      {[0, 1, 2].map((i) => <B key={'d' + i} p={[7.4, 0.5 + i * 0.95, -3.6 + (i % 2) * 0.2]} s={[1.9, 0.12, 1.1]} c="#8a6a48" k="papan" r={[0, i * 0.12, 0]} />)}
      {[0, 1].map((i) => <Legs key={'dl' + i} x={7.4} z={-3.6} w={1.7} d={0.9} h={0.45 + i * 0.95} c="#4a4038" />)}
      <B p={[0, 8.6, -2.4]} s={[0.06, 2.8, 0.06]} c="#1c1d21" k="polos" shadow={false} />
      <B p={[0, 7.1, -2.4]} s={[1.3, 0.3, 1.3]} c="#2a2c31" k="polos" />
      <B p={[0, 6.9, -2.4]} s={[0.5, 0.2, 0.5]} c="#ffe2a0" k="polos" glow={1.6} shadow={false} />
      <pointLight position={[0, 6.4, -2.2]} color="#ffd9a0" intensity={60} distance={18} decay={1.5} />
    </>
  ),
};

// ---------- lingkar: "Lingkar Kapur", the chalk ring under the flyover ----------
const RING = new THREE.RingGeometry(4.75, 5.0, 48);
const lingkar = {
  outdoor: true,
  spots: { a: [-1.7, -5], b: [1.7, -5], tengah: [0, -5], wasit: [0, -9.4], kiri: [-7.5, -5], kanan: [7.5, -5], pembatas: [-6.5, -11], jauh: [0, 3] },
  build: ({ time }) => {
    const night = time === 'malam', walls = ['#9aa8b9', '#b9b4c6', '#a7b2a0', '#c6b3a0', '#8a96ad'];
    return (
      <>
        <Clouds time={time} />
        <B p={[0, -0.2, -8]} s={[120, 0.4, 70]} c={ASPAL} k="polos" />
        {[[-20, 1.2], [6, -2.4], [14, 3.1]].map(([x, z], i) => <B key={i} p={[x, 0.006, -5 + z]} s={[6 + i * 2, 0.02, 0.08]} c="#2a2c31" k="polos" shadow={false} />)}
        {/* the deck overhead and its four piers, each with a school mark */}
        <B p={[0, 10.2, -9]} s={[110, 1.6, 22]} c="#8d9097" k="polos" />
        <B p={[0, 11.4, 1.8]} s={[110, 1.0, 0.5]} c="#7b7f86" k="polos" />
        {[[-11, -3], [11, -3], [-11, -15], [11, -15]].map(([x, z], i) => (
          <group key={i}>
            <B p={[x, 4.7, z]} s={[2.6, 9.4, 2.6]} c="#a1a4aa" k="polos" />
            <B p={[x, 9.0, z]} s={[5.0, 1.0, 3.4]} c="#93969c" k="polos" />
            <B p={[x, 0.5, z]} s={[3.0, 1.0, 3.0]} c={i % 2 ? '#e0a526' : '#2a2c31'} k="polos" />
          </group>
        ))}
        {/* the ring */}
        <mesh geometry={RING} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, -5]} material={mat('#f1efe6', 'polos', 0.55)} />
        {/* seng fence along the back, drums, concrete barriers */}
        {Array.from({ length: 14 }, (_, i) => <B key={'sg' + i} p={[-26 + i * 4, 1.7, -19.6]} s={[3.9, 3.4, 0.12]} c={i % 3 ? '#6f7a80' : '#5f6a70'} k="polos" />)}
        <Drum p={[-7.6, 0, -11.6]} /><Drum p={[-8.7, 0, -11.2]} c="#7a4a3a" /><Drum p={[8.4, 0, -12]} c="#5a7d5a" />
        {[-5.4, -3.2].map((x) => <B key={'pb' + x} p={[x, 0.5, -12.4]} s={[2.0, 1.0, 0.7]} c="#b9b4a8" k="polos" />)}
        <B p={[7, 0.5, -1]} s={[2.0, 1.0, 0.7]} c="#b9b4a8" k="polos" r={[0, 0.5, 0]} />
        {/* work lamps hung from the deck; the city beyond */}
        {[-3.5, 3.5].map((x) => (
          <group key={'wl' + x}>
            <B p={[x, 9.2, -5]} s={[0.9, 0.3, 0.6]} c="#fff1c4" k="polos" glow={1.5} shadow={false} />
            <pointLight position={[x, 8.6, -5]} color={night ? '#ffe6b0' : '#fff4dc'} intensity={night ? 150 : 60} distance={22} decay={1.4} />
          </group>
        ))}
        {[[-40, 9, 20], [-27, 7, 14], [-15, 8, 24], [-2, 9, 17], [12, 7, 22], [25, 9, 15], [38, 8, 26]].map(([x, w, h], i) => <Building key={'b' + i} x={x} z={-34} w={w} h={h} d={7} wall={walls[i % 5]} time={time} seed={80 + i} />)}
      </>
    );
  },
};

// ---------- mangkrak: the unfinished building (third floor, no walls) ----------
// Bare columns with rebar, a slab overhead, a hole in the floor, a scaffold on the open edge at the right, the city below.
const mangkrak = {
  outdoor: true,
  spots: { tengah: [0, -2], kiri: [-3, -2], kanan: [3, -2], tepi: [8.4, -2.4], perancah: [9.2, -4.6], lubang: [-5.2, -4.2], tangga: [-8.6, -6], jauh: [0, -6] },
  build: ({ time }) => {
    const night = time === 'malam', beton = '#8e9096';
    const walls = ['#b9b4c6', '#9aa8b9', '#c6b3a0', '#a7b2a0', '#8a96ad'];
    return (
      <>
        <group position={[0, -13, 0]}>
          <B p={[0, -0.2, -34]} s={[160, 0.4, 80]} c={night ? '#23262f' : '#6d7078'} k="polos" shadow={false} />
          {[[-34, 9, 24, -30], [-22, 7, 18, -24], [-10, 8, 27, -34], [3, 7, 20, -26], [15, 9, 25, -32], [27, 8, 30, -36], [38, 9, 22, -28]].map(([x, w, h, z], i) => <Building key={i} x={x} z={z} w={w} h={h} d={7} wall={walls[i % 5]} time={time} seed={120 + i} />)}
        </group>
        <Clouds time={time} />
        {/* floor slab (no railing anywhere) and the slab overhead, open over the right third */}
        <B p={[0, -0.3, -2]} s={[20, 0.6, 14]} c={beton} k="polos" />
        <B p={[-3, 8.3, -2]} s={[14, 0.6, 14]} c={shade(beton, 0.85)} k="polos" />
        {[-4, 2].map((x) => <B key={'j' + x} p={[x, 0.006, -2]} s={[0.06, 0.02, 14]} c="#74777d" k="polos" shadow={false} />)}
        {/* columns with rebar sticking out */}
        {[-9, -2, 5].flatMap((x) => [-8].map((z) => (
          <group key={x + '|' + z}>
            <B p={[x, 4, z]} s={[1.1, 8, 1.1]} c={shade(beton, 0.92)} k="polos" />
            {x === 5 && [-0.3, 0.3].flatMap((a) => [-0.3, 0.3].map((b) => <B key={a + '|' + b} p={[x + a, 9.2, z + b]} s={[0.08, 2.0, 0.08]} c="#7a4a34" k="polos" />))}
          </group>
        )))}
        {/* the hole in the floor */}
        <B p={[-5.2, 0.012, -5.6]} s={[3.0, 0.02, 2.6]} c="#0e0f12" k="polos" shadow={false} />
        {/* scaffold on the open right edge: poles, cross rails, planks */}
        {[-7, -4, -1, 2].map((z) => <B key={'sp' + z} p={[10.6, 4.5, z]} s={[0.16, 12, 0.16]} c="#9a6a3c" k="polos" />)}
        {[-7, -4, -1, 2].map((z) => <B key={'sq' + z} p={[12.2, 4.5, z]} s={[0.16, 12, 0.16]} c="#9a6a3c" k="polos" />)}
        {[0.2, 3.6].map((y) => (
          <group key={'sr' + y}>
            <B p={[11.4, y, -2.5]} s={[1.9, 0.14, 9.6]} c="#b98a52" k="papan" />
            <B p={[10.6, y + 1.3, -2.5]} s={[0.12, 0.12, 9.6]} c="#9a6a3c" k="polos" />
            <B p={[12.2, y + 1.3, -2.5]} s={[0.12, 0.12, 9.6]} c="#9a6a3c" k="polos" />
          </group>
        ))}
        {[-3.4, -2.6, -1.9, -1.0, -0.2, 0.7].map((z, i) => <B key={'pt' + z} p={[10.1 + (i % 3) * 0.22, -0.3, z]} s={[0.5 + (i % 2) * 0.4, 0.6, 0.7]} c={shade(beton, 0.8 + (i % 3) * 0.06)} k="polos" />)}
        {[0, 1, 2].map((i) => <B key={'pr' + i} p={[9.4 + i * 0.5, 0.5 + i * 0.5, -1.6 + i * 0.8]} s={[0.14, 5.2, 0.14]} c="#9a6a3c" k="polos" r={[0.5 - i * 0.2, 0, 0.9 + i * 0.25]} />)}
        <B p={[8.6, 0.12, -0.4]} s={[1.8, 0.14, 4.2]} c="#b98a52" k="papan" r={[0, 0.5, 0.06]} />
        {/* stacks: timber, a pallet of bricks, cement sacks, seng sheets */}
        {[0, 1, 2].map((i) => <B key={'t' + i} p={[-7.4, 0.2 + i * 0.36, 0.6 + (i % 2) * 0.2]} s={[4.4, 0.34, 1.1 - i * 0.2]} c={i % 2 ? '#b98a52' : '#a87a46'} k="papan" />)}
        <B p={[6.2, 0.1, -7.6]} s={[2.4, 0.2, 1.8]} c="#8a6a48" k="papan" />
        <B p={[6.2, 0.75, -7.6]} s={[2.2, 1.1, 1.6]} c="#9a5a44" k="bata" tile={2} />
        {[0, 1, 2].map((i) => <Rb key={'s' + i} p={[1.4 + (i % 2) * 0.3, 0.24 + i * 0.42, -8.2]} s={[1.5, 0.42, 0.9]} c="#b9b3a2" rad={0.14} />)}
        <B p={[-9.4, 1.6, -4]} s={[0.1, 3.2, 3.6]} c="#7c8a90" k="polos" r={[0, 0, -0.12]} />
        {/* the concrete stair up from below */}
        {Array.from({ length: 5 }, (_, i) => <B key={'st' + i} p={[-8.6, -0.3 - i * 0.4, -7.2 - i * 0.7]} s={[2.2, 0.4, 0.8]} c={shade(beton, 0.8)} k="polos" />)}
        {/* one work lamp on a stand */}
        <B p={[-2.6, 1.5, -8.2]} s={[0.12, 3.0, 0.12]} c="#2a2c31" k="polos" />
        <B p={[-2.6, 3.1, -8.1]} s={[0.9, 0.6, 0.2]} c="#ffcf87" k="polos" glow={1.8} shadow={false} />
        <pointLight position={[-2.4, 3.0, -7.2]} color="#ffb766" intensity={night ? 140 : 40} distance={20} decay={1.4} />
      </>
    );
  },
};

// ====================================================================================================================
// Series action: one landmark per territory (the challenged school picks its own ground). `sign` = the board's text.
// ====================================================================================================================
const langitJauh = (time) => time !== 'malam' && <B p={[0, 30, -60]} s={[260, 80, 1]} c={SKY[time]} k="polos" glow={0.6} shadow={false} />;

// ---------- kolonial: Kota Lama (SMA Wirabumi): a white colonial arcade ----------
const kolonial = {
  outdoor: true,
  spots: { tengah: [0, -3], kiri: [-4, -3], kanan: [4, -3], depankiri: [-2, 0], depankanan: [2, 0], lengkung: [0, -7] },
  build: ({ time, sign }) => (
    <>
      <Clouds time={time} />
      <B p={[0, -0.2, -6]} s={[70, 0.4, 44]} c="#a48b6b" k="ubin" tile={10} />
      <B p={[0, 7, -13.5]} s={[44, 14, 1.2]} c="#c9b89a" />
      {[-15, -9, -3, 3, 9, 15].map((x) => (
        <group key={x}>
          <B p={[x, 5, -9]} s={[1.8, 10, 1.8]} c="#e6dccb" k="polos" />
          <B p={[x, 0.5, -9]} s={[2.3, 1.0, 2.3]} c="#d4c8b2" k="polos" />
          <B p={[x, 9.6, -9]} s={[2.4, 0.8, 2.4]} c="#f0e8d8" k="polos" />
        </group>
      ))}
      <B p={[0, 11.2, -9]} s={[34, 2.4, 2.2]} c="#efe6d4" k="polos" />
      <B p={[0, 12.6, -9]} s={[35, 0.5, 2.8]} c="#8a4a3c" k="polos" />
      {[-12, -6, 0, 6, 12].map((x) => <B key={'ar' + x} p={[x, 9.4, -9]} s={[4.2, 1.2, 1.4]} c="#efe6d4" k="polos" />)}
      <Sign p={[0, 11.2, -7.86]} w={12} h={1.5} text={sign || 'KOTA LAMA'} bg="#efe6d4" fg="#4a3a30" size={0.8} />
      {[-6, 0, 6].map((x) => (
        <group key={'dr' + x}>
          <B p={[x, 2.4, -12.86]} s={[2.8, 4.8, 0.12]} c="#5a3e2b" k="papan" />
          <B p={[x, 5.3, -12.86]} s={[2.8, 1.0, 0.12]} c={time === 'malam' ? '#ffd98a' : '#b9c9c9'} k="polos" glow={time === 'malam' ? 0.9 : 0.1} />
        </group>
      ))}
      {[-12, 12].map((x) => <Window key={'w' + x} x={x} z={-12.84} w={2.2} h={3.2} y={3.6} time={time} />)}
      {[-10, 10].map((x) => <Lamp key={'l' + x} x={x} z={-5.5} time={time} />)}
    </>
  ),
};

// ---------- pabrik: Kawasan Pabrik (STM Baja): warehouse front, stacked containers, a chimney ----------
const Kontainer = ({ p, c, r = 0 }) => (
  <group position={p} rotation={[0, r, 0]}>
    <B p={[0, 1.4, 0]} s={[7, 2.8, 2.8]} c={c} k="polos" />
    {[-2.8, -1.4, 0, 1.4, 2.8].map((x) => <B key={x} p={[x, 1.4, 1.41]} s={[0.12, 2.6, 0.04]} c={shade(c, 0.75)} k="polos" shadow={false} />)}
    <B p={[3.52, 1.4, 0]} s={[0.06, 2.4, 2.4]} c={shade(c, 0.8)} k="polos" />
  </group>
);
const pabrik = {
  outdoor: true,
  spots: { tengah: [0, -4], kiri: [-4, -2], kanan: [4, -2], depan: [-2, 0], kontainer: [3.4, -5.6], pintu: [-2, -10.2], jauh: [-5, -7] },
  build: ({ time, sign }) => {
    const night = time === 'malam';
    return (
      <>
        <Clouds time={time} />
        <B p={[0, -0.2, -6]} s={[80, 0.4, 50]} c={ASPAL} k="polos" />
        {[-6, 4].map((x) => <B key={'g' + x} p={[x, 0.006, -3]} s={[0.14, 0.02, 12]} c="#e0a526" k="polos" shadow={false} />)}
        <B p={[-2, 5, -14]} s={[34, 10, 5]} c="#7b8088" k="polos" />
        {[-14, -8, -2, 4, 10].map((x) => <B key={'at' + x} p={[x, 10.8, -14]} s={[5.6, 1.6, 5.2]} c="#5a6270" k="polos" r={[0, 0, 0.16]} />)}
        <B p={[-2, 2.6, -11.42]} s={[7, 5.2, 0.14]} c="#9aa0a8" k="polos" />
        {[0.8, 1.8, 2.8, 3.8].map((y) => <B key={'rg' + y} p={[-2, y, -11.34]} s={[7, 0.06, 0.04]} c="#7b8088" k="polos" shadow={false} />)}
        <Sign p={[-2, 6.3, -11.4]} w={8} h={1.4} text={sign || 'STM BAJA'} bg="#2a2c31" fg="#f28c28" size={0.8} />
        <B p={[16.5, 8, -13]} s={[1.8, 16, 1.8]} c="#4b4f57" k="polos" />
        <B p={[16.5, 15.2, -13]} s={[2.1, 0.6, 2.1]} c="#c8372d" k="polos" />
        <Kontainer p={[-9.5, 0, -7.4]} c="#c0392b" r={0.12} />
        <Kontainer p={[8.6, 0, -8.2]} c="#2b6cb0" />
        <Kontainer p={[9.0, 2.8, -8.2]} c="#e8a33d" r={-0.06} />
        <Drum p={[5.2, 0, -6.4]} c="#d9762b" /><Drum p={[6.3, 0, -6.0]} c="#d9762b" /><Drum p={[-13, 0, -4]} c="#3f6a8a" />
        {[-15, 13].map((x) => (
          <group key={'sl' + x}>
            <B p={[x, 4.5, -4]} s={[0.3, 9, 0.3]} c="#3a3f47" k="polos" />
            <B p={[x, 9.1, -3.8]} s={[1.4, 0.6, 0.6]} c="#fff1c4" k="polos" glow={night ? 1.6 : 0.2} />
            {night && <pointLight position={[x, 8.4, -3]} color="#ffe6b0" intensity={90} distance={24} decay={1.4} />}
          </group>
        ))}
        {langitJauh(time)}
      </>
    );
  },
};

// ---------- stadion: Stadion (SMA Gelora): running track under the stand ----------
const stadion = {
  outdoor: true,
  spots: { tengah: [0, -2], kiri: [-4, -1], kanan: [4, -1], lintasan: [0, 0.5], tribunkiri: [-3, -5], tribunkanan: [3, -5] },
  build: ({ time, sign, color }) => {
    const c = color || '#2e9a5a', night = time === 'malam';
    return (
      <>
        <Clouds time={time} />
        <B p={[0, -0.2, -6]} s={[90, 0.4, 50]} c="#4f8a4a" k="rumput" tile={12} />
        <B p={[0, -0.18, -1.5]} s={[90, 0.4, 7]} c="#b5533f" k="polos" />
        {[-4.2, -2.4, -0.6, 1.2].map((z) => <B key={'ln' + z} p={[0, 0.03, z]} s={[90, 0.02, 0.1]} c="#e8e4d8" k="polos" shadow={false} />)}
        {Array.from({ length: 5 }, (_, i) => <B key={'tb' + i} p={[0, 0.9 + i * 0.45, -9 - i * 1.5]} s={[46, 1.8 + i * 0.9, 1.6]} c={i % 2 ? '#e8ecf1' : c} k="polos" />)}
        <B p={[0, 0.8, -7.9]} s={[46, 1.6, 0.2]} c="#2f3440" k="polos" />
        <B p={[0, 8.6, -17.4]} s={[10, 3.6, 0.4]} c="#101418" k="polos" />
        {[-3.5, 3.5].map((x) => <B key={'ps' + x} p={[x, 3.4, -17.5]} s={[0.4, 6.8, 0.4]} c="#6b717c" k="polos" />)}
        <Sign p={[0, 8.6, -17.16]} w={9.4} h={3.0} text={sign || 'GELORA'} bg="#101418" fg="#ffd84a" size={0.62} glow={0.5} />
        {[-22, 22].map((x) => (
          <group key={'tl' + x}>
            <B p={[x, 8, -16]} s={[0.5, 16, 0.5]} c="#6b717c" k="polos" />
            <B p={[x, 16.3, -15.8]} s={[3.2, 1.6, 0.6]} c="#fff6d8" k="polos" glow={night ? 1.8 : 0.3} />
            {night && <pointLight position={[x * 0.6, 14, -8]} color="#fff4dc" intensity={220} distance={40} decay={1.3} />}
          </group>
        ))}
        <group position={[11, 0, -5.6]}>
          <B p={[0, 2.0, 0]} s={[4.4, 0.14, 0.14]} c="#f2f2ee" k="polos" />
          {[-2.15, 2.15].map((x) => <B key={x} p={[x, 1.0, 0]} s={[0.14, 2.0, 0.14]} c="#f2f2ee" k="polos" />)}
        </group>
        {[-9, -6.5].map((x) => <B key={'bk' + x} p={[x, 0.4, -6.4]} s={[2.0, 0.8, 0.7]} c="#d9d2c0" k="polos" />)}
        {langitJauh(time)}
      </>
    );
  },
};

// ---------- pasar: Pasar Besar (SMA Rajawali): a market lane between stalls ----------
const TERPAL = ['#d9534f', '#f0ad4e', '#5cb85c', '#337ab7', '#e8e2d0', '#d9534f'];
const pasar = {
  outdoor: true,
  spots: { tengah: [0, -3], dekat: [0, 0.5], jauh: [0, -9], kioskiri: [-2.6, -2], kioskanan: [2.6, -2], ujung: [0, -12] },
  build: ({ time, sign }) => (
    <>
      <B p={[0, -0.2, -6]} s={[50, 0.4, 44]} c="#8f8d88" k="ubin" tile={10} />
      <B p={[0, 5, -16.5]} s={[40, 10, 1]} c="#a8a18f" />
      <Sign p={[0, 8.6, -15.96]} w={11} h={1.8} text={sign || 'PASAR BESAR'} bg="#8c1f27" fg="#f3ece0" size={0.9} />
      {[-1, 1].flatMap((sx) => [0, 1, 2].map((i) => {
        const z = -1.5 - i * 4.6, c = TERPAL[(i * 2 + (sx > 0 ? 1 : 0)) % 6];
        return (
          <group key={sx + '|' + i} position={[sx * 6.4, 0, z]}>
            <B p={[0, 0.7, 0]} s={[4.4, 1.4, 3.6]} c="#9a7a54" k="papan" />
            <B p={[sx * 0.6, 3.3, 0]} s={[6.4, 0.16, 4.2]} c={c} k="polos" r={[0, 0, sx * 0.16]} />
            <B p={[sx * 0.6, 3.36, 0]} s={[6.4, 0.06, 0.5]} c="#f5f0e0" k="polos" r={[0, 0, sx * 0.16]} shadow={false} />
            {[-1.7, 1.7].map((dz) => <B key={dz} p={[-sx * 2.0, 1.9, dz]} s={[0.16, 3.8, 0.16]} c="#6b717c" k="polos" />)}
            {[-1.2, 0, 1.2].map((dx, k) => <B key={'f' + dx} p={[dx, 1.6, 0.3]} s={[0.9, 0.5, 1.4]} c={['#e0a040', '#c8372d', '#5cb85c'][(k + i) % 3]} k="polos" />)}
          </group>
        );
      }))}
      {[[-3.0, -6.2], [3.1, -11]].map(([x, z], i) => <Rb key={'k' + i} p={[x, 0.5, z]} s={[1.3, 1.0, 1.1]} c="#c8b38a" rad={0.2} />)}
      <Krat p={[3.2, 0, -1.4]} c="#3f78c9" /><Krat p={[-3.3, 0, -9.8]} c="#e0a526" r={0.3} />
      {[-2, -7, -12].map((z) => (
        <group key={'lp' + z}>
          <B p={[0, 6.4, z]} s={[14, 0.05, 0.05]} c="#26282d" k="polos" shadow={false} />
          <B p={[0, 6.0, z]} s={[0.4, 0.5, 0.4]} c="#fff2c0" k="polos" glow={time === 'malam' ? 1.8 : 0.3} shadow={false} />
          {time === 'malam' && <pointLight position={[0, 5.6, z]} color="#ffd9a0" intensity={50} distance={14} decay={1.5} />}
        </group>
      ))}
      <Clouds time={time} />
      {langitJauh(time)}
    </>
  ),
};

// ---------- dermaga: Pelabuhan Utara (SMK Samudra): a wooden pier, a crane, a white ship ----------
const dermaga = {
  outdoor: true,
  spots: { tengah: [-1, -2], crane: [4.5, -2.5], tambat: [-5, -4.6], ujung: [0, -6], kiri: [-4, 0.5], kanan: [4, 0.5] },
  build: ({ time, sign }) => {
    const night = time === 'malam', air = night ? '#12304a' : time === 'sore' ? '#4a6f96' : '#2a6fa8';
    return (
      <>
        <Clouds time={time} />
        <B p={[0, -1.4, -20]} s={[200, 0.4, 100]} c={air} k="polos" glow={0.15} shadow={false} />
        <B p={[0, -0.3, -1.5]} s={[60, 0.6, 13]} c="#8a7660" k="papan" tile={8} />
        {Array.from({ length: 13 }, (_, i) => <B key={'tg' + i} p={[-27 + i * 4.5, -1.0, -7.6]} s={[0.5, 1.6, 0.5]} c="#5a4a3a" k="polos" />)}
        {[-5, 0, 5].map((x) => (
          <group key={'tb' + x}>
            <B p={[x, 0.6, -6.6]} s={[0.6, 1.2, 0.6]} c="#3a3f47" k="polos" />
            <B p={[x, 1.25, -6.6]} s={[0.9, 0.2, 0.9]} c="#3a3f47" k="polos" />
          </group>
        ))}
        {/* crane */}
        <B p={[10, 7, -5.4]} s={[1.4, 14, 1.4]} c="#e0a030" k="polos" />
        <B p={[10, 0.5, -5.4]} s={[3.2, 1.0, 3.2]} c="#3a3f47" k="polos" />
        <B p={[5.4, 13.4, -5.4]} s={[13, 1.0, 1.0]} c="#e0a030" k="polos" />
        <B p={[10, 12.6, -5.4]} s={[2.2, 1.8, 2.0]} c="#f2f0ea" k="polos" />
        <B p={[0.6, 9.4, -5.4]} s={[0.12, 7.2, 0.12]} c="#3a3f47" k="polos" />
        <B p={[0.6, 5.6, -5.4]} s={[0.7, 0.5, 0.5]} c="#3a3f47" k="polos" />
        {/* the ship behind the pier */}
        <group position={[-6, -1.2, -15]}>
          <B p={[0, 1.6, 0]} s={[20, 3.2, 5]} c="#f2f0ea" k="polos" />
          <B p={[0, 0.5, 0]} s={[20.2, 1.0, 5.2]} c="#1f2a44" k="polos" />
          <B p={[-3, 4.4, 0]} s={[8, 2.4, 3.6]} c="#e4e2dc" k="polos" />
          <B p={[-3, 4.6, 1.82]} s={[6.4, 0.7, 0.04]} c={night ? '#ffe2a0' : '#8fb4c9'} k="polos" glow={night ? 1 : 0.2} shadow={false} />
          <B p={[-4, 6.8, 0]} s={[1.6, 2.4, 1.6]} c="#1f2a44" k="polos" />
        </group>
        <Kontainer p={[-11, 0, -2.6]} c="#2f7fb5" r={0.1} />
        <Krat p={[-3.2, 0, -5.2]} c="#8a6a48" /><Krat p={[-2.2, 0, -5.4]} c="#8a6a48" r={0.4} />
        <Sign p={[-11, 3.9, -2.4]} w={6.4} h={1.3} text={sign || 'PELABUHAN UTARA'} bg="#1f2a44" fg="#f3ece0" size={0.55} />
        <Lamp x={7} z={-6.4} time={time} />
        <Lamp x={-8} z={-6.4} time={time} />
        {langitJauh(time)}
      </>
    );
  },
};

// ---------- bukit: Bukit Atas (SMA Adhiwangsa): white steps up to a white gate with a gold bar ----------
const bukit = {
  outdoor: true,
  spots: { kaki: [0, 1], kiri: [-3, 0], kanan: [3, 0], tengah: [0, -1.5], jauh: [0, 4] },
  build: ({ time, sign, color }) => {
    const emas = color || '#c9a23a';
    return (
      <>
        <Clouds time={time} />
        <B p={[0, -0.2, 2]} s={[80, 0.4, 14]} c="#b9b4a8" k="ubin" tile={10} />
        <B p={[0, 2.4, -24]} s={[90, 5.6, 26]} c="#6f8f5a" k="rumput" tile={10} />
        {[-1, 1].map((sx) => <B key={'lr' + sx} p={[sx * 25, 2.4, -7]} s={[40, 5.6, 8]} c="#6f8f5a" k="rumput" tile={10} />)}
        {Array.from({ length: 8 }, (_, i) => <B key={'s' + i} p={[0, (0.65 + i * 0.65) / 2, -3.5 - i * 1.0]} s={[9, 0.65 + i * 0.65, 1.0]} c={i % 2 ? '#e4dfd2' : '#f2eee4'} k="polos" />)}
        
        {/* the gate on top */}
        {[-5.4, 5.4].map((x) => (
          <group key={'pg' + x}>
            <B p={[x, 8.6, -12.5]} s={[1.6, 7.2, 1.6]} c="#f2f0ea" k="polos" />
            <B p={[x, 12.5, -12.5]} s={[1.0, 0.8, 1.0]} c="#ffe9a0" k="polos" glow={time === 'malam' ? 1.6 : 0.3} />
          </group>
        ))}
        <B p={[0, 11.6, -12.5]} s={[12.6, 1.2, 1.2]} c={emas} k="polos" glow={0.15} />
        <Sign p={[0, 11.6, -11.86]} w={10} h={1.0} text={sign || 'SMA ADHIWANGSA'} bg={emas} fg="#22335c" size={0.6} />
        {[-12, -8.6, 8.6, 12].map((x) => <B key={'pb' + x} p={[x, 6.4, -12.5]} s={[3.2, 2.6, 0.2]} c="#2b3a55" k="polos" />)}
        {[-11, 11].map((x) => <Tree key={'t' + x} x={x} z={-2} s={1.3} />)}
        {[-7.5, 7.5].map((x) => <Lamp key={'l' + x} x={x} z={-1.5} time={time} />)}
        {langitJauh(time)}
      </>
    );
  },
};

// ====================================================================================================================
// Series action, second wave: where the groups sit, where the Dewan hides, the border, and the quiet places.
// Furniture comes from pecah.jsx (`Utuh`), so the same chair that stands here is the one that breaks in a fight.
// ====================================================================================================================
const Perabot = ({ jenis, p, r = 0, s, c, c2 }) => <group position={p} rotation={[0, r, 0]}><Utuh jenis={jenis} s={s} c={c} c2={c2} id={jenis + p[0] + p[2]} /></group>;

// ---------- markas: one shell, six dressings. `sign` = the group's name (it also picks the dressing), `color` = its armband ----------
const DANDAN = {
  BARA: { lampu: '#ffd27a', isi: () => (
    <>
      <B p={[0, 0.7, -3.6]} s={[1.8, 1.4, 1.1]} c="#b98a52" k="papan" /><B p={[0, 1.46, -3.6]} s={[1.9, 0.14, 1.2]} c="#e8dcc0" k="polos" />
      <B p={[4.6, 6.0, -3.6]} s={[0.06, 3.0, 0.06]} c="#8a8f96" k="polos" /><Rb p={[4.6, 3.3, -3.6]} s={[0.95, 2.5, 0.95]} c="#7a2a24" rad={0.3} />
      {[0, 1, 2].map((i) => <B key={i} p={[-5.2, 0.16 + i * 0.32, -3.6]} s={[3.2, 0.3, 2.0]} c={i % 2 ? '#3f5f80' : '#4a6a8a'} k="polos" />)}
      <B p={[-7.6, 0.6, -0.6]} s={[1.3, 1.2, 1.3]} c="#6b717c" k="polos" />{[[-0.3, 0.2], [0.3, -0.2], [0, 0.35]].map(([x, z], i) => <Rb key={'bl' + i} p={[-7.6 + x, 1.45, -0.6 + z]} s={[0.55, 0.55, 0.55]} c="#d9762b" rad={0.26} />)}
    </>) },
  MAHKOTA: { lampu: '#eef2ff', isi: ({ c }) => (
    <>
      <B p={[0, 0.2, -3.6]} s={[3.2, 0.4, 2.4]} c="#3a2a4a" k="polos" /><B p={[0, 1.0, -3.6]} s={[1.3, 1.2, 1.2]} c="#3a2a4a" k="polos" /><B p={[0, 2.5, -4.1]} s={[1.3, 3.4, 0.24]} c="#3a2a4a" k="polos" /><B p={[0, 4.3, -4.1]} s={[1.5, 0.22, 0.3]} c="#e0b23a" k="polos" glow={0.2} />
      <B p={[4.8, 2.0, -4.5]} s={[2.4, 4.0, 0.8]} c="#5a3d28" k="papan" />{[0, 1, 2, 3, 4].map((i) => <B key={i} p={[3.9 + (i % 3) * 0.9, i < 3 ? 2.6 : 1.2, -4.2]} s={[0.36, 0.7, 0.3]} c="#e0b23a" k="polos" glow={0.25} />)}
      <B p={[0, 0.03, -0.2]} s={[2.2, 0.04, 5.6]} c={c} k="polos" shadow={false} />
      <B p={[-4.8, 1.3, -4.2]} s={[3.0, 0.12, 1.2]} c="#5a3d28" k="papan" /><Legs x={-4.8} z={-4.2} w={3.0} d={1.2} h={1.24} c="#3a2a1c" />
    </>) },
  LINTAH: { lampu: '#d8ffd0', isi: () => (
    <>
      <B p={[0, 0.8, -2.8]} s={[4.2, 1.6, 0.9]} c="#b9c9c9" k="polos" /><B p={[0, 1.66, -2.8]} s={[4.4, 0.1, 1.1]} c="#5a3d28" k="papan" />{[-1.4, 0, 1.4].map((x, i) => <B key={x} p={[x, 0.8, -2.34]} s={[0.9, 0.9, 0.04]} c={['#e0a526', '#c8372d', '#3f78c9'][i]} k="polos" />)}
      <B p={[5.0, 0.9, -4.3]} s={[1.5, 1.8, 1.2]} c="#3f464e" k="polos" /><B p={[5.0, 1.0, -3.66]} s={[0.36, 0.36, 0.1]} c="#e0b23a" k="polos" glow={0.2} />
      <B p={[-5.0, 2.0, -4.6]} s={[3.2, 4.0, 0.6]} c="#8a6a48" k="papan" />{Array.from({ length: 9 }, (_, i) => <B key={i} p={[-6.1 + (i % 3) * 1.1, 0.9 + Math.floor(i / 3) * 1.25, -4.3]} s={[0.8, 0.7, 0.4]} c={['#e0a526', '#f3ece0', '#c8372d', '#3f78c9'][i % 4]} k="polos" />)}
      <Sign p={[3.9, 3.6, -4.94]} w={2.2} h={1.0} text="UTANG" bg="#f3ece0" fg="#8c1f27" size={0.6} />
    </>) },
  BAYANG: { lampu: '#8fe0a8', gelap: true, isi: () => (
    <>
      <Perabot jenis="kursi" p={[0, 0, -3.6]} c="#4c525c" c2="#2f3440" />
      <B p={[4.6, 1.9, -4.9]} s={[1.7, 3.6, 0.1]} c="#3a3f47" k="polos" /><B p={[4.6, 1.9, -4.84]} s={[1.5, 3.4, 0.04]} c="#9fb4bd" k="polos" glow={0.2} />{[[0.1, 0.4, 1.3, 0.9], [-0.2, -0.5, 1.0, -0.6]].map(([x, y, l, a], i) => <B key={i} p={[4.6 + x, 1.9 + y, -4.8]} s={[l, 0.04, 0.02]} c="#2a2c31" k="polos" r={[0, 0, a]} shadow={false} />)}
      {Array.from({ length: 8 }, (_, i) => <B key={'tg' + i} p={[2.4 + i * 0.95, 3.6 + i * 0.6, -3.4]} s={[1.0, 0.5, 3.2]} c="#6b665e" k="polos" />)}
      {[-6.6, 6.9].map((x) => <B key={'ds' + x} p={[x, 4, -1]} s={[0.3, 8, 8]} c="#3a3d44" k="polos" />)}
    </>) },
  LAMBUNG: { lampu: '#ffe0a8', isi: () => (
    <>
      <B p={[0, 0.36, -2.6]} s={[1.9, 0.72, 1.2]} c="#7a5536" k="papan" />
      <B p={[0, 0.95, -4.2]} s={[5.2, 1.9, 1.2]} c="#aeb4bc" k="polos" />{[-1.4, 1.2].map((x) => <Rb key={x} p={[x, 2.25, -4.2]} s={[0.95, 0.7, 0.95]} c="#6b717c" rad={0.2} />)}
      <B p={[5.2, 2.0, -4.3]} s={[1.9, 4.0, 1.4]} c="#d7d9dc" k="polos" /><B p={[5.2, 2.0, -3.58]} s={[0.06, 3.8, 0.04]} c="#8a8f96" k="polos" /><B p={[4.9, 2.3, -3.56]} s={[0.1, 0.8, 0.06]} c="#6b717c" k="polos" />
      {[0, 1, 2].map((i) => <Rb key={'kr' + i} p={[-5.4 + i * 0.3, 0.3 + i * 0.52, -3.8]} s={[1.6, 0.5, 1.0]} c={i % 2 ? '#e8e0cc' : '#f0e8d4'} rad={0.18} />)}
    </>) },
  RAYU: { lampu: '#ffb0d8', isi: ({ c }) => (
    <>
      <Rb p={[0, 0.5, -3.6]} s={[3.4, 1.0, 1.3]} c="#a8456f" rad={0.25} /><Rb p={[0, 1.3, -4.15]} s={[3.4, 1.4, 0.4]} c="#93395f" rad={0.18} />
      <Rb p={[4.8, 0.7, -3.4]} s={[1.3, 1.3, 0.9]} c="#2a2c31" rad={0.3} />{[4.0, 5.6].map((x) => <Rb key={x} p={[x, 1.6, -3.7]} s={[0.7, 0.5, 0.7]} c="#c8372d" rad={0.2} />)}<B p={[6.3, 2.5, -3.2]} s={[0.9, 0.06, 0.9]} c="#e0b23a" k="polos" /><B p={[6.3, 1.25, -3.2]} s={[0.06, 2.5, 0.06]} c="#8a8f96" k="polos" />
      {[-5.6, -4.2].map((x) => <B key={'am' + x} p={[x, 0.7, -4.4]} s={[1.2, 1.4, 0.8]} c="#1c1d21" k="polos" />)}
      <B p={[0, 7.2, -4.94]} s={[16, 0.12, 0.06]} c={c} k="polos" glow={1.2} shadow={false} />
    </>) },
};
const markas = {
  outdoor: false,
  lamp: [0, 6.2, -1.6],
  spots: { ketua: [0, -3.4], tamu: [0, 0.2], kiri: [-3, -1.5], kanan: [3, -1.5], pintu: [-7.4, -3.8], khas: [4.6, -2.4] },
  build: ({ time, sign, color }) => {
    const nama = (sign || 'BARA').toUpperCase(), D = DANDAN[nama] || DANDAN.BARA, c = color || '#c8372d';
    return (
      <>
        <Room floor="#6b665e" wall={D.gelap ? '#4a4d52' : '#c9c2b2'} kind="ubin" w={18} wallKind="polos" />
        <B p={[0, 0.9, -4.96]} s={[18, 1.8, 0.1]} c={shade(c, 0.55)} k="polos" />
        <B p={[0, 7.0, -4.86]} s={[5.0, 0.14, 0.14]} c="#6a4a30" k="polos" />
        <Sign p={[0, 5.3, -4.9]} w={4.6} h={3.2} text={nama} bg={c} fg="#f3ece0" size={Math.min(0.3, 1.5 / nama.length)} />
        <Door x={-7.4} z={-4.94} c="#4a3a30" />
        <group position={[6.6, 5.6, -4.96]}>
          <B p={[0, 0, 0]} s={[2.8, 1.8, 0.1]} c="#2a2c31" k="polos" /><B p={[0, 0, 0.05]} s={[2.6, 1.6, 0.04]} c={SKY[time]} k="polos" glow={0.5} shadow={false} />
          {[-0.65, 0, 0.65].map((x) => <B key={x} p={[x, 0, 0.1]} s={[0.1, 1.6, 0.06]} c="#2a2c31" k="polos" shadow={false} />)}
        </group>
        {[-1, 1].map((sx) => <Perabot key={'bg' + sx} jenis="bangku" p={[sx * 5.2, 0, -1.2]} r={sx * -0.5} />)}
        {[0, 1, 2].map((i) => <B key={'kd' + i} p={[7.7 - (i === 2 ? 0.2 : 0), i === 2 ? 1.2 : 0.4, 1.0 - (i === 1 ? 1.1 : 0)]} s={[1.0, 0.8, 0.8]} c="#a8875a" k="polos" />)}
        <B p={[0, 8.6, 1.0]} s={[0.05, 1.6, 0.05]} c="#26282d" k="polos" shadow={false} /><B p={[0, 7.7, 1.0]} s={[0.6, 0.4, 0.6]} c={D.lampu} k="polos" glow={1.4} shadow={false} />
        <pointLight position={[0, 5.6, -1.6]} color={D.lampu} intensity={D.gelap ? 26 : 34} distance={20} decay={1.4} />
        <D.isi c={c} />
      </>
    );
  },
};

// ---------- sembilan: the closed ninth school from the street. One lit window = the Dewan's room. `color` = that light ----------
const sembilan = {
  outdoor: true,
  spots: { depan: [0, -1], kiri: [-3, -1], kanan: [3, -1], gerbang: [0, -3.2], celah: [-11, -3.0], dalam: [0, -10], jauh: [0, 3] },
  build: ({ time, sign, color }) => {
    const nyala = color || '#ffe2a0';
    return (
      <>
        <Clouds time={time} />
        <B p={[0, -0.2, 3]} s={[70, 0.4, 14]} c={ASPAL} k="polos" />
        <B p={[0, -0.18, -18]} s={[60, 0.4, 28]} c="#8a857a" k="ubin" tile={12} />
        <B p={[0, 4.5, -26]} s={[36, 9, 7]} c="#8f8a7c" k="polos" /><B p={[0, 9.3, -26]} s={[37, 0.6, 7.6]} c="#6b665e" k="polos" />
        {[-13, -8, -3, 3, 8, 13].flatMap((x) => [2.4, 6.4].map((y) => {
          const dewan = x === 8 && y === 6.4;
          return (
            <group key={x + '|' + y} position={[x, y, -22.4]}>
              <B p={[0, 0, 0]} s={[2.6, 2.0, 0.1]} c={dewan ? nyala : '#23262c'} k="polos" glow={dewan ? 1.6 : 0} shadow={false} />
              {!dewan && (x + y) % 3 !== 0 && [0.5, -0.5].map((a) => <B key={a} p={[0, 0, 0.08]} s={[3.0, 0.3, 0.06]} c="#6a4a30" k="papan" r={[0, 0, a]} shadow={false} />)}
            </group>
          );
        }))}
        {[-1, 1].map((sx) => <B key={'tk' + sx} p={[sx * 17.5, 1.5, -4]} s={[26, 3.0, 0.6]} c="#a8a294" k="bata" tile={6} />)}
        {[-1, 1].map((sx) => <B key={'lm' + sx} p={[sx * 17.5, 0.3, -3.68]} s={[26, 0.6, 0.04]} c="#55604a" k="polos" shadow={false} />)}
        <B p={[-11, 1.1, -3.9]} s={[1.6, 2.2, 0.9]} c="#1c1d21" k="polos" shadow={false} />
        {[-1, 1].map((sx) => <B key={'pl' + sx} p={[sx * 5.1, 3.0, -4]} s={[1.2, 6.0, 1.2]} c="#9a9488" k="polos" />)}
        <B p={[0, 5.5, -4]} s={[11.4, 1.3, 0.5]} c="#5d5a52" k="polos" />
        {sign ? <Sign p={[0, 5.5, -3.72]} w={10} h={1.0} text={sign} bg="#5d5a52" fg="#8a857a" size={0.6} />
          : [-3.6, -2.2, -0.8, 0.6, 2.0, 3.4].map((x, i) => <B key={'bh' + x} p={[x, 5.5, -3.74]} s={[0.9 - (i % 2) * 0.2, 0.7, 0.02]} c="#4a4842" k="polos" shadow={false} />)}
        {[-1, 1].map((sx) => (
          <group key={'dg' + sx} position={[sx * 2.25, 0, -4]}>
            <B p={[0, 3.3, 0]} s={[4.4, 0.16, 0.16]} c="#4a4038" k="polos" /><B p={[0, 0.3, 0]} s={[4.4, 0.16, 0.16]} c="#4a4038" k="polos" />
            {[-1.9, -1.3, -0.65, 0, 0.65, 1.3, 1.9].map((x) => <B key={x} p={[x, 1.8, 0]} s={[0.12, 3.2, 0.12]} c="#4a4038" k="polos" />)}
          </group>
        ))}
        {[-0.3, 0, 0.3].map((x) => <B key={'rn' + x} p={[x, 1.7 - Math.abs(x) * 0.3, -3.86]} s={[0.26, 0.14, 0.1]} c="#9aa0a8" k="polos" />)}
        <B p={[0, 1.42, -3.82]} s={[0.5, 0.5, 0.2]} c="#b99a3a" k="polos" />
        {['#f4f2ea', '#d9534f', '#e0b23a', '#26282d', '#2f6df6'].map((k, i) => <B key={k} p={[5.1, 2.6 - i * 0.26, -3.38]} s={[0.5, 0.12, 0.02]} c={i === 4 ? shade(k, 0.75) : k} k="polos" glow={0.15} shadow={false} />)}
        <B p={[-7, 4, -14]} s={[0.14, 8, 0.14]} c="#8a8f96" k="polos" r={[0, 0, 0.05]} />
        {Array.from({ length: 14 }, (_, i) => { const r = rng(900 + i); return <B key={'rp' + i} p={[-12 + r() * 24, 0.4, -6 - r() * 12]} s={[0.5, 0.6 + r() * 0.6, 0.5]} c="#5f7a4a" k="polos" />; })}
        {[-14, 13].map((x) => (<group key={'ph' + x}><B p={[x, 2.4, -12]} s={[0.5, 4.8, 0.5]} c="#4a4038" k="polos" /><B p={[x + 0.7, 4.4, -12]} s={[1.6, 0.24, 0.24]} c="#4a4038" k="polos" r={[0, 0, 0.5]} /><B p={[x - 0.6, 3.8, -12]} s={[1.3, 0.2, 0.2]} c="#4a4038" k="polos" r={[0, 0, -0.6]} /></group>))}
        <B p={[-6.5, 3, -2.6]} s={[0.2, 6, 0.2]} c="#3a3f47" k="polos" /><B p={[-6.5, 6.1, -2.4]} s={[0.9, 0.3, 0.5]} c="#4a4d52" k="polos" />
        <FlickerLamp x={6.5} z={-2.6} />
        {langitJauh(time)}
      </>
    );
  },
};

// ---------- batas: a border street. `sign` = 'LEFT|RIGHT' territory names, `color` = 'hexLeft|hexRight' ----------
const batas = {
  outdoor: true,
  spots: { garis: [0, -3], sisiKiri: [-2.2, -3], sisiKanan: [2.2, -3], pemalak: [3.4, -2.6], portal: [0, -9], jauhKiri: [-3, -12], jauhKanan: [3, -12], dekat: [0, 2] },
  build: ({ time, sign, color }) => {
    const [nk, nn] = (sign || 'SELATAN|TEPI REL').split('|'), [ck, cn] = (color || '#e9e6dc|#7d7f88').split('|'), night = time === 'malam';
    const ruko = (sx, c, hs) => [0, 1, 2].map((i) => {
      const z = -6 - i * 9, h = hs[i];
      return (
        <group key={sx + 'r' + i} position={[sx * 11, 0, z]}>
          <B p={[0, h / 2, 0]} s={[8, h, 7]} c={['#cfc8b8', '#bdb6a6', '#d6d0c2'][i]} k="polos" />
          <B p={[0, h + 0.2, 0]} s={[8.3, 0.4, 7.3]} c={c} k="polos" />
          <B p={[-sx * 4.02, 1.6, 0]} s={[0.08, 3.2, 5]} c={shade(c, 0.85)} k="polos" />
          {[0.6, 1.2, 1.8, 2.4].map((y) => <B key={y} p={[-sx * 4.08, y, 0]} s={[0.04, 0.05, 5]} c={shade(c, 0.65)} k="polos" shadow={false} />)}
          <B p={[-sx * 4.04, 5.4, 0]} s={[0.06, 1.6, 2.4]} c={night ? '#ffe2a0' : '#4f6272'} k="polos" glow={night ? 0.8 : 0} shadow={false} />
        </group>
      );
    });
    return (
      <>
        <Clouds time={time} />
        <B p={[0, -0.2, -19]} s={[44, 0.4, 54]} c={ASPAL} k="polos" />
        {[[-0.22, ck], [0.22, cn]].map(([x, c]) => <B key={x} p={[x, 0.012, -17]} s={[0.35, 0.02, 44]} c={c} k="polos" glow={0.35} shadow={false} />)}
        {ruko(-1, ck, [8, 11, 9])}{ruko(1, cn, [10, 8, 11])}
        {[-1, 1].map((sx) => <B key={'tr' + sx} p={[sx * 6.2, 0.15, -19]} s={[2.6, 0.3, 54]} c="#9a9a96" k="polos" />)}
        {[-1, 1].map((sx) => <B key={'tp' + sx} p={[sx * 5, 3.25, -9]} s={[0.5, 6.5, 0.5]} c={sx < 0 ? ck : cn} k="polos" />)}
        <B p={[-2.5, 6.5, -9]} s={[5, 0.9, 0.5]} c={ck} k="polos" /><B p={[2.5, 6.5, -9]} s={[5, 0.9, 0.5]} c={cn} k="polos" />
        <Sign p={[-2.5, 6.5, -8.72]} w={4.6} h={0.8} text={nk} bg={ck} fg="#22252b" size={0.46} />
        <Sign p={[2.5, 6.5, -8.72]} w={4.6} h={0.8} text={nn} bg={cn} fg="#f3ece0" size={0.46} />
        {[-1, 1].map((sx) => (<group key={'pb' + sx}><B p={[sx * 3.7, 0.5, -12]} s={[2, 1, 0.7]} c="#b9b4a8" k="polos" /><Drum p={[sx * 4.4, 0, -13.2]} c={sx < 0 ? ck : cn} /></group>))}
        <Perabot jenis="kursiplastik" p={[4.0, 0, -3.2]} r={-0.9} c="#d9534f" /><Krat p={[3.0, 0, -3.6]} c="#8a6a48" /><B p={[3.0, 1.1, -3.6]} s={[0.4, 0.4, 0.4]} c="#c9ced6" k="polos" />
        <TiangListrik x={-5.4} z={-4} />
        {[7.4, 7.0].map((y, i) => <B key={'kb' + i} p={[0, y, -4 - i * 0.3]} s={[11, 0.04, 0.04]} c="#1c1d21" k="polos" shadow={false} />)}
        <B p={[0, 8, -42]} s={[32, 16, 4]} c="#8f8a7c" k="polos" />
        {[-1, 1].map((sx) => <Lamp key={'l' + sx} x={sx * 5.6} z={-16} time={time} />)}
        {langitJauh(time)}
      </>
    );
  },
};

// ---------- terminal: Terminal Selatan, with the blue water tower you can see from anywhere in the south ----------
const terminal = {
  outdoor: true,
  spots: { tengah: [0, -3], kiri: [-2, -1.5], kanan: [1.5, -1], bangku: [-4, -1.6, 0.6, 0], ketua: [0, -4], loket: [8, -2.6], jauh: [4, -3.5] },
  build: ({ time, sign, color }) => {
    const c = color || '#3f78c9';
    return (
      <>
        <Clouds time={time} />
        <B p={[0, -0.2, -6]} s={[70, 0.4, 44]} c="#8d8a84" k="polos" />
        {[-9, -3, 3, 9].map((x) => <B key={'gp' + x} p={[x, 0.006, -8.5]} s={[0.14, 0.02, 6]} c="#e0b83a" k="polos" shadow={false} />)}
        <B p={[0, 6.2, -8.5]} s={[22, 0.3, 7.4]} c="#cfd3d8" k="polos" /><B p={[0, 5.9, -4.82]} s={[22, 1.1, 0.14]} c={c} k="polos" />
        {[-10, -5, 0, 5, 10].map((x) => <B key={'tk' + x} p={[x, 3, -5.2]} s={[0.5, 6, 0.5]} c="#9aa0a8" k="polos" />)}
        <Sign p={[0, 5.9, -4.72]} w={12} h={1.0} text={sign || 'TERMINAL SELATAN'} bg={c} fg="#f3ece0" size={0.62} />
        {/* the water tower */}
        <group position={[-12, 0, -15]}>
          {[-1, 1].flatMap((sx) => [-1, 1].map((sz) => <B key={sx + '|' + sz} p={[sx * 1.2, 5, sz * 1.2]} s={[0.4, 10, 0.4]} c="#6b717c" k="polos" />))}
          {[3, 6.5].map((y) => <B key={y} p={[0, y, 1.2]} s={[2.8, 0.2, 0.2]} c="#6b717c" k="polos" />)}
          <B p={[0, 11.6, 0]} s={[4.0, 3.2, 4.0]} c="#2f6df6" k="polos" /><B p={[0, 13.4, 0]} s={[4.4, 0.4, 4.4]} c="#2456c9" k="polos" /><B p={[0, 11.6, 2.02]} s={[4.0, 0.5, 0.04]} c="#f3ece0" k="polos" shadow={false} />
        </group>
        {[-6, 0, 6].map((x, i) => <group key={'ak' + x} position={[x, 0, -9]}><Angkot c={['#3f78c9', '#e0a526', '#2e9a5a'][i]} time={time} sorot={false} /></group>)}
        {[-4, -0.6].map((x) => <B key={'bk' + x} p={[x, 0.3, -2.2]} s={[2.6, 0.6, 0.8]} c="#b9b4a8" k="polos" />)}
        <B p={[9.4, 1.6, -3.6]} s={[3, 3.2, 2.6]} c="#c4c0b6" k="polos" /><B p={[9.4, 2.0, -2.28]} s={[1.8, 1.0, 0.06]} c="#4f6272" k="polos" /><B p={[9.4, 3.4, -3.6]} s={[3.4, 0.3, 3.0]} c={c} k="polos" />
        <B p={[11, 1.4, -11]} s={[3.2, 2.8, 2.2]} c="#d9a86a" k="papan" />
        <Lamp x={-8} z={-2.6} time={time} /><Lamp x={6} z={-2.6} time={time} />
        {langitJauh(time)}
      </>
    );
  },
};

// ---------- depo: the old carriage yard by the tracks (SMA Palang's ground), with the level-crossing bar ----------
const GerbongTua = ({ x, c }) => (
  <group position={[x, 0, -8]}>
    <B p={[0, 2.6, 0]} s={[10, 3.8, 3.2]} c={c} k="polos" /><B p={[0, 4.6, 0]} s={[10.3, 0.3, 3.5]} c={shade(c, 0.7)} k="polos" />
    <B p={[0, 2.5, 1.62]} s={[2.6, 3.2, 0.06]} c={shade(c, 0.82)} k="polos" />{[-3.6, 3.6].map((dx) => <B key={dx} p={[dx, 3.2, 1.62]} s={[1.4, 0.9, 0.04]} c="#2a2c31" k="polos" />)}
    {[-3.4, 3.4].map((dx) => <B key={'rd' + dx} p={[dx, 0.4, 0]} s={[1.6, 0.8, 2.6]} c="#2a2c31" k="polos" />)}
  </group>
);
const LampuPalang = () => {
  const kedip = Math.floor(useCurrentFrame() / 12) % 2;
  return [0, 1].map((i) => <B key={'lk' + i} p={[5.6 + (i ? 0.45 : -0.45), 3.6, 0.3]} s={[0.5, 0.5, 0.3]} c="#c8372d" k="polos" glow={kedip === i ? 2.2 : 0.1} />);
};
const depo = {
  outdoor: true,
  spots: { tengah: [0, -1], kiri: [-2, 0], kanan: [2, 0.4], rel: [0, -3], palang: [4.6, 0.8], gerbong: [5, -7.6], atap: [5, -8, 4.5], jauh: [-4, -0.5] },
  build: ({ time, sign, color, clock = 0 }) => (
    <>
      <Clouds time={time} />
      <B p={[0, -0.2, -6]} s={[80, 0.4, 44]} c="#7a756c" k="polos" />
      <B p={[0, -0.05, -3]} s={[80, 0.3, 4.6]} c="#6b6762" k="polos" />
      {[-2.4, -3.6].map((z) => <B key={'rl' + z} p={[0, 0.16, z]} s={[80, 0.14, 0.14]} c="#8a8f96" k="polos" />)}
      {Array.from({ length: 34 }, (_, i) => <B key={'bt' + i} p={[-20 + i * 1.2, 0.1, -3]} s={[0.34, 0.1, 2.0]} c="#4a3a2c" k="polos" shadow={false} />)}
      <GerbongTua x={5} c={color || '#8a4a3c'} /><GerbongTua x={-7} c="#c9b26a" />
      <B p={[-10, 6.4, -11]} s={[14, 0.3, 9]} c="#8d9097" k="polos" r={[0.08, 0, 0]} />{[-16, -4].map((x) => <B key={'td' + x} p={[x, 3.2, -7]} s={[0.4, 6.4, 0.4]} c="#6b717c" k="polos" />)}
      <Sign p={[-10, 5.4, -6.6]} w={7} h={1.0} text={sign || 'DEPO TEPI REL'} bg="#2a2c31" fg="#d9d4c4" size={0.5} />
      {/* the crossing bar: red and white, one red lamp blinking */}
      <B p={[5.6, 1.7, 0.2]} s={[0.3, 3.4, 0.3]} c="#3a3f47" k="polos" />
      {Array.from({ length: 8 }, (_, i) => <B key={'pg' + i} p={[5.2 - i * 0.8, 2.3, 0.2]} s={[0.8, 0.26, 0.26]} c={i % 2 ? '#f2f2ee' : '#c8372d'} k="polos" />)}
      <LampuPalang />
      <Sign p={[5.6, 4.5, 0.3]} w={1.8} h={0.7} text="AWAS KERETA" bg="#f2f2ee" fg="#c8372d" size={0.24} />
      <TiangListrik x={-12} z={0.6} />
      <B p={[16, 1.3, -6]} s={[0.5, 2.6, 30]} c="#a65a3c" k="bata" tile={6} />
      {langitJauh(time)}
    </>
  ),
};

// ---------- jpo: a footbridge over the road with a bus shelter under it ----------
const jpo = {
  outdoor: true,
  spots: { halte1: [5.5, -0.4, 0.6, 0], halte2: [6.9, -0.4, 0.6, 0], tengah: [0, -1], tepi: [0, 1.2], kakitangga: [-6, -1.2], dek: [0, -4, 5.6], dekkiri: [-3, -4, 5.6], dekkanan: [3, -4, 5.6] },
  build: ({ time, sign, color }) => {
    const c = color || '#2b4a8c', night = time === 'malam';
    return (
      <>
        <Clouds time={time} />
        <B p={[0, -0.2, -6]} s={[80, 0.4, 44]} c={ASPAL} k="polos" />
        <B p={[0, 0, 1.6]} s={[80, 0.3, 5]} c="#9a9a96" k="polos" />
        {Array.from({ length: 10 }, (_, i) => <B key={'mk' + i} p={[-22.5 + i * 5, 0.006, -6]} s={[2.4, 0.02, 0.16]} c="#e8e4d8" k="polos" shadow={false} />)}
        {[-10, 10].map((x) => <B key={'tj' + x} p={[x, 2.6, -4]} s={[0.9, 5.2, 0.9]} c={c} k="polos" />)}
        <B p={[0, 5.4, -4]} s={[24, 0.4, 2.6]} c={c} k="polos" />
        {[-1, 1].map((sz) => <B key={'pg' + sz} p={[0, 6.2, -4 + sz * 1.25]} s={[24, 1.2, 0.1]} c={shade(c, 1.2)} k="polos" />)}
        <Sign p={[0, 6.2, -2.68]} w={10} h={0.9} text={sign || 'JALAN TEPI REL'} bg={shade(c, 1.2)} fg="#f3ece0" size={0.5} />
        {Array.from({ length: 12 }, (_, i) => <B key={'at' + i} p={[-16.6 + i * 0.5, 0.22 + i * 0.225, -4]} s={[0.5, 0.45 + i * 0.45, 2.4]} c={i % 2 ? shade(c, 0.9) : c} k="polos" />)}
        {/* the shelter */}
        <B p={[6.2, 3.7, -0.4]} s={[5.4, 0.2, 2.8]} c="#cfd3d8" k="polos" />{[-2.5, 2.5].flatMap((dx) => [-1.2, 1.2].map((dz) => <B key={dx + '|' + dz} p={[6.2 + dx, 1.85, -0.4 + dz]} s={[0.2, 3.7, 0.2]} c="#6b717c" k="polos" />))}
        <B p={[6.2, 0.6, -0.9]} s={[3.8, 0.2, 0.9]} c="#7d7f88" k="polos" />{[-1.6, 1.6].map((dx) => <B key={'kb' + dx} p={[6.2 + dx, 0.3, -0.9]} s={[0.2, 0.6, 0.8]} c="#5a6270" k="polos" />)}
        <B p={[6.2, 2.2, -1.74]} s={[5.0, 2.6, 0.08]} c="#aebfcf" k="polos" />
        <B p={[10.2, 2.0, -1.2]} s={[2.4, 3.4, 0.3]} c="#f6f1e2" k="polos" glow={night ? 1.4 : 0.3} /><B p={[10.2, 2.0, -1.03]} s={[1.8, 2.6, 0.04]} c="#2f6df6" k="polos" glow={night ? 0.8 : 0.2} shadow={false} />
        <Sign p={[3.2, 3.1, -0.2]} w={1.4} h={0.8} text="HALTE" bg="#2f6df6" fg="#f3ece0" size={0.34} /><B p={[3.2, 1.35, -0.2]} s={[0.12, 2.7, 0.12]} c="#6b717c" k="polos" />
        <Lamp x={-4} z={0.2} time={time} />
        {night && <pointLight position={[6.2, 3.2, 0.4]} color="#fff1d0" intensity={40} distance={14} decay={1.4} />}
        {night && <pointLight position={[-1, 4.6, 1]} color="#ffd9a0" intensity={36} distance={16} decay={1.4} />}
        <Building x={-14} z={-20} w={12} h={14} wall="#b9b2a2" time={time} seed={3} /><Building x={2} z={-22} w={14} h={10} wall="#a8a294" time={time} seed={5} /><Building x={18} z={-20} w={12} h={16} wall="#c4bdae" time={time} seed={8} />
        {langitJauh(time)}
      </>
    );
  },
};

// ---------- kantin: roofed canteen. The one small table in the corner is Yusuf's ----------
const kantin = {
  outdoor: true,
  spots: { antre: [0, -3.4], mejakiri: [-4.5, 0.4], mejakanan: [3.5, 0.4], mejatengah: [-0.5, 2.6], yusuf: [6.4, 2.0, 0.6, 0], dapur: [9, -3.6], tengah: [0, -1] },
  build: ({ time, sign, color }) => {
    const c = color || '#d9cfbd', menu = (sign || 'NASI|MIE|ES').split('|');
    return (
      <>
        <Clouds time={time} />
        <B p={[0, -0.2, -2]} s={[60, 0.4, 40]} c="#a39c8f" k="ubin" tile={12} />
        <B p={[0, 4, -7.4]} s={[30, 8, 0.5]} c="#c9c2b2" k="polos" />
        {[-5, 0, 5].map((x, i) => (
          <group key={'ks' + x} position={[x, 0, -5.9]}>
            <B p={[0, 1.6, -0.6]} s={[4.5, 3.2, 1.6]} c={c} k="polos" /><B p={[0, 1.3, 0.5]} s={[4.5, 0.16, 1.0]} c="#b98552" k="papan" /><B p={[0, 0.62, 0.9]} s={[4.5, 1.24, 0.14]} c={shade(c, 0.9)} k="polos" />
            <B p={[0, 2.6, 0.24]} s={[3.6, 1.5, 0.06]} c="#3a3026" k="polos" />
            <Sign p={[0, 4.0, 0.3]} w={3.6} h={0.9} text={menu[i] || ''} bg="#ffd84a" fg="#3a2a1c" size={0.5} />
          </group>
        ))}
        <B p={[0, 1.9, -5.3]} s={[1.6, 1.0, 0.8]} c="#bfe4f7" k="polos" />{[-0.4, 0, 0.4].map((x) => <B key={'gr' + x} p={[x, 1.6, -5.3]} s={[0.3, 0.24, 0.5]} c="#d9a04a" k="polos" />)}
        {[[-4.5, -0.8], [3.5, -0.8], [-0.5, 1.6]].map(([x, z]) => (
          <group key={'mp' + x}>
            <Perabot jenis="meja" p={[x, 0, z]} s={[5, 1.5, 1.1]} /><Perabot jenis="bangku" p={[x, 0, z + 1.1]} s={[4.6, 0.9, 0.6]} /><Perabot jenis="bangku" p={[x, 0, z - 1.1]} s={[4.6, 0.9, 0.6]} />
          </group>
        ))}
        <Perabot jenis="meja" p={[6.4, 0, 1.4]} s={[1.5, 1.5, 1.0]} /><Perabot jenis="kursiplastik" p={[6.4, 0, 2.4]} r={Math.PI} c="#7d7f88" />
        {[-11, -5.5, 0, 5.5, 11].map((x) => <B key={'ta' + x} p={[x, 2.9, 3.6]} s={[0.3, 5.8, 0.3]} c="#8b8f96" k="polos" />)}
        <B p={[0, 5.9, -1.8]} s={[24, 0.16, 11.4]} c="#9aa0a8" k="polos" r={[0.05, 0, 0]} />
        <B p={[-9.4, 0.5, -5.4]} s={[0.9, 1.0, 0.9]} c="#e9edf2" k="polos" /><Rb p={[-9.4, 1.5, -5.4]} s={[0.8, 1.0, 0.8]} c="#7fb4e0" rad={0.25} />
        <B p={[9, 1.7, -7.1]} s={[2.2, 3.4, 0.1]} c="#2a2c31" k="polos" /><B p={[9.3, 1.5, -7.02]} s={[1.0, 3.0, 0.06]} c="#f2913d" k="polos" glow={0.2} />
        {[8.2, 8.7, 9.2, 9.7].map((x) => <B key={'tp' + x} p={[x, 1.7, -6.96]} s={[0.4, 3.3, 0.03]} c="#d8e4ea" k="polos" shadow={false} />)}
        <Drum p={[11, 0, -4]} c="#3f78c9" />
        {langitJauh(time)}
      </>
    );
  },
};

// ---------- uks: the sick room. Two beds, a green curtain half drawn between them ----------
const uks = {
  outdoor: false,
  lamp: [0, 6, -1],
  spots: { ranjang1: [-2.6, -2.8, 1.25, 0], ranjang2: [2.6, -2.8, 1.25, 0], tepi1: [-1.5, -1.5, 1.0, 0], tepi2: [1.5, -1.5, 1.0, 0], petugas: [4.4, -1.2], pintu: [-5.0, 0.2], tengah: [0, -0.2] },
  build: ({ time, sign, color }) => {
    const c = color || '#9cc7ae';
    return (
      <>
        <Room floor="#eeece6" wall="#dfe9e2" kind="ubin" w={13} wallKind="polos" />
        <Window x={0} z={-4.94} w={2.4} h={1.6} y={4.0} time={time} />
        {[-2.6, 2.6].map((x) => (
          <group key={'rj' + x} position={[x, 0, -3.0]}>
            <B p={[0, 0.9, 0]} s={[1.7, 0.16, 3.6]} c="#c9ced6" k="polos" /><Legs x={0} z={0} w={1.7} d={3.6} h={0.82} c="#c9ced6" />
            <B p={[0, 1.16, 0]} s={[1.6, 0.36, 3.5]} c="#f4f4f0" k="polos" /><B p={[0, 1.38, 0.7]} s={[1.64, 0.14, 2.0]} c={c} k="polos" /><Rb p={[0, 1.44, -1.3]} s={[1.1, 0.26, 0.7]} c="#ffffff" rad={0.1} />
            <B p={[0, 1.5, -1.76]} s={[1.7, 1.4, 0.1]} c="#c9ced6" k="polos" />
          </group>
        ))}
        <B p={[0, 5.4, -2.6]} s={[0.08, 0.08, 4.6]} c="#8a8f96" k="polos" /><B p={[0, 3.2, -3.6]} s={[0.1, 4.3, 2.4]} c={c} k="polos" />
        {[-4.4, -3.9, -3.4, -2.9].map((z) => <B key={'lp' + z} p={[0.06, 3.2, z]} s={[0.04, 4.3, 0.06]} c={shade(c, 0.85)} k="polos" shadow={false} />)}
        <B p={[-5.4, 1.5, -4.5]} s={[1.6, 3.0, 0.7]} c="#e9edf2" k="polos" /><B p={[-5.4, 2.0, -4.12]} s={[1.3, 1.6, 0.04]} c="#bfe4f7" k="polos" glow={0.2} />{[0, 1, 2, 3].map((i) => <B key={'ob' + i} p={[-5.85 + i * 0.3, 1.6 + (i % 2) * 0.7, -4.3]} s={[0.2, 0.4, 0.2]} c={['#e0a526', '#f3ece0', '#3f78c9', '#d9534f'][i]} k="polos" />)}
        <Perabot jenis="meja" p={[4.6, 0, -0.6]} s={[2.0, 1.4, 1.0]} /><B p={[4.3, 1.62, -0.6]} s={[0.7, 0.44, 0.5]} c="#f6f6f2" k="polos" /><B p={[4.3, 1.62, -0.34]} s={[0.3, 0.1, 0.02]} c="#2e9a5a" k="polos" shadow={false} /><B p={[4.3, 1.62, -0.34]} s={[0.1, 0.3, 0.02]} c="#2e9a5a" k="polos" shadow={false} />
        <Perabot jenis="kursi" p={[4.6, 0, -1.7]} />
        <B p={[5.8, 0.1, -4.4]} s={[0.8, 0.2, 0.8]} c="#8a8f96" k="polos" /><B p={[5.8, 2.2, -4.9]} s={[0.3, 4.4, 0.06]} c="#f3ece0" k="polos" />
        <Sign p={[-3.6, 5.0, -4.94]} w={2.2} h={0.9} text={sign || 'UKS'} bg="#2e9a5a" fg="#f6f6f2" size={0.5} />
        <B p={[-6.2, 1.0, -1.4]} s={[0.6, 0.3, 1.0]} c="#f6f6f2" k="polos" /><B p={[-6.3, 0.5, -1.4]} s={[0.3, 1.0, 0.3]} c="#c9ced6" k="polos" />
      </>
    );
  },
};

// ---------- kamarapip: Apip's room, the one warm room of the series ----------
const kamarapip = {
  outdoor: false,
  lamp: [0, 6, -1],
  spots: { tengah: [0, -0.8], kasur: [2.4, -1.5, 1.0, 0], kasur2: [3.6, -1.5, 1.0, 0], meja: [-3.4, -3.0], foto: [0.2, -3.8], pintu: [-5.0, -0.6], lantai1: [-0.8, 0.3, 0.25, 0], lantai2: [0.8, 0.3, 0.25, 0] },
  build: ({ time, sign, color }) => {
    const wall = color || '#ead9bd', night = time === 'malam';
    return (
      <>
        <Room floor="#b98552" wall={wall} kind="papan" w={13} wallKind="polos" />
        <B p={[3.2, 0.45, -3.0]} s={[3.0, 0.9, 3.8]} c="#7a5536" k="papan" /><B p={[3.2, 1.0, -3.0]} s={[2.8, 0.3, 3.6]} c="#2b3a55" k="polos" /><Rb p={[3.2, 1.26, -4.3]} s={[1.6, 0.3, 0.8]} c="#ffd84a" rad={0.12} /><B p={[3.2, 1.4, -4.86]} s={[3.0, 1.6, 0.16]} c="#7a5536" k="papan" />
        <Perabot jenis="meja" p={[-3.6, 0, -4.3]} s={[2.4, 1.4, 1.1]} /><B p={[-3.6, 1.46, -4.3]} s={[0.9, 0.06, 0.6]} c="#3a3d45" k="polos" /><B p={[-3.6, 1.8, -4.62]} s={[0.9, 0.6, 0.05]} c="#bfe4f7" k="polos" glow={night ? 1.2 : 0.5} />
        {[0, 1, 2].map((i) => <B key={'bk' + i} p={[-4.5, 1.5 + i * 0.14, -4.2]} s={[0.6, 0.12, 0.44]} c={['#2f6df6', '#ffd84a', '#d9534f'][i]} k="polos" />)}
        <B p={[-2.7, 1.8, -4.3]} s={[0.3, 0.7, 0.3]} c="#ffd84a" k="polos" glow={night ? 1.6 : 0.4} />{night && <pointLight position={[-2.7, 2.2, -3.8]} color="#ffd9a0" intensity={14} distance={9} decay={1.5} />}
        <Perabot jenis="kursi" p={[-3.6, 0, -3.0]} r={Math.PI} c="#2b3a55" />
        <B p={[-5.6, 1.9, -2.2]} s={[0.12, 3.8, 0.12]} c="#6a4a30" k="polos" /><B p={[-5.6, 3.6, -2.2]} s={[1.2, 0.1, 0.1]} c="#6a4a30" k="polos" /><B p={[-5.6, 2.7, -2.14]} s={[1.3, 1.6, 0.3]} c="#2b3a55" k="polos" /><B p={[-5.6, 2.9, -1.96]} s={[0.16, 0.9, 0.04]} c="#c8372d" k="polos" shadow={false} />
        <B p={[0.2, 3.6, -4.96]} s={[1.9, 1.3, 0.08]} c="#c49a6c" k="polos" /><B p={[-0.1, 3.7, -4.9]} s={[0.6, 0.48, 0.03]} c="#f6f1e2" k="polos" /><B p={[-0.1, 3.72, -4.88]} s={[0.48, 0.34, 0.02]} c="#9fd8ff" k="polos" />
        {[[0.7, 3.9, '#ffd84a'], [0.75, 3.3, '#2f6df6'], [-0.5, 3.2, '#f3ece0']].map(([x, y, k]) => <B key={x + '|' + y} p={[x, y, -4.9]} s={[0.36, 0.3, 0.03]} c={k} k="polos" />)}
        <Window x={3.2} z={-4.94} w={2.0} h={1.5} y={4.4} time={time} />{[-1, 1].map((sx) => <B key={'tr' + sx} p={[3.2 + sx * 1.3, 4.3, -4.86]} s={[0.5, 2.2, 0.08]} c="#ffd84a" k="polos" />)}
        <B p={[5.2, 4.2, -4.8]} s={[1.6, 0.1, 0.5]} c="#7a5536" k="papan" /><Rb p={[5.5, 4.56, -4.8]} s={[0.6, 0.6, 0.6]} c="#d9762b" rad={0.28} /><B p={[5.9, 2.3, -4.9]} s={[0.55, 1.2, 0.2]} c="#a8662f" k="polos" /><B p={[5.9, 3.3, -4.9]} s={[0.14, 0.9, 0.12]} c="#5a3d28" k="polos" />
        <B p={[0, 0.03, -0.6]} s={[3.2, 0.04, 2.5]} c="#e0875a" k="polos" shadow={false} />
        <Sign p={[-2.6, 4.6, -4.94]} w={2.6} h={0.8} text={sign || 'ADHIWANGSA'} bg="#2b3a55" fg="#e0b23a" size={0.34} />
        <Door x={-6.26} z={0} side c="#9a6440" />
      </>
    );
  },
};

const SinyalRel = () => {
  const on = Math.floor(useCurrentFrame() / 18) % 2 === 0;
  return (
    <>
      <B p={[1.1, 4.4, -5.6]} s={[0.3, 0.3, 0.1]} c="#c8372d" k="polos" glow={on ? 2.4 : 0.1} shadow={false} />
      {on && <pointLight position={[0.4, 3.4, -3.6]} color="#ff5a4a" intensity={16} distance={9} decay={1.4} />}
    </>
  );
};
const kosyusuf = {
  outdoor: false,
  lamp: [0, 6, -1],
  spots: { tengah: [0, -0.8], kasur: [2.4, -1.8, 0.35, 0], kardus: [-3.0, -3.0], jendela: [0.4, -3.8], pintu: [-4.6, -1.0, undefined, 60], ambang: [-4.0, 0.2] },
  build: ({ time, color }) => {
    const wall = color || '#aeb8c6', night = time === 'malam';
    return (
      <>
        <Room floor="#8f8a80" wall={wall} kind="ubin" w={12} wallKind="polos" />
        <B p={[2.8, 0.15, -3.0]} s={[2.6, 0.3, 3.4]} c="#6b7484" k="polos" /><B p={[2.8, 0.36, -4.2]} s={[1.4, 0.16, 0.7]} c="#8d95a3" k="polos" />
        <B p={[2.8, 0.34, -2.3]} s={[2.5, 0.1, 1.8]} c="#4f5766" k="polos" />
        {/* the box he never opened */}
        <B p={[-3.6, 0.5, -4.0]} s={[1.4, 1.0, 1.0]} c="#b58a55" k="polos" /><B p={[-3.6, 1.01, -4.0]} s={[1.42, 0.02, 0.22]} c="#d8cfae" k="polos" shadow={false} /><B p={[-3.6, 1.012, -4.0]} s={[0.22, 0.02, 1.02]} c="#d8cfae" k="polos" shadow={false} />
        {/* the window onto the tracks */}
        <B p={[0.4, 4.2, -4.98]} s={[3.0, 2.2, 0.1]} c="#e9edf2" k="polos" shadow={false} />
        <B p={[0.4, 4.2, -4.94]} s={[2.6, 1.8, 0.04]} c={night ? '#141a33' : SKY[time]} k="polos" glow={night ? 0.25 : 0.8} shadow={false} />
        <B p={[0.4, 3.7, -4.9]} s={[2.6, 0.08, 0.03]} c="#5d646e" k="polos" shadow={false} />
        {[0, 1, 2, 3, 4].map((i) => <B key={'pl' + i} p={[-0.5 + i * 0.36, 4.0, -4.9]} s={[0.36, 0.1, 0.03]} c={i % 2 ? '#f2f2ee' : '#c8372d'} k="polos" shadow={false} />)}
        <B p={[1.1, 4.1, -4.9]} s={[0.06, 0.8, 0.03]} c="#3a3f47" k="polos" shadow={false} />
        <SinyalRel />
        <B p={[0.4, 4.2, -4.88]} s={[0.08, 1.8, 0.04]} c="#e9edf2" k="polos" shadow={false} />
        {/* school uniform on a nail, a lamp on the floor, shoes by the door, a glass and a face-down phone */}
        <B p={[-1.6, 3.4, -4.94]} s={[1.0, 1.3, 0.1]} c="#f2f2ee" k="polos" /><B p={[-1.6, 2.4, -4.94]} s={[0.9, 0.9, 0.1]} c="#8d95a3" k="polos" />
        <B p={[1.2, 0.35, -4.2]} s={[0.4, 0.7, 0.4]} c="#ffd98a" k="polos" glow={night ? 1.4 : 0.3} />{night && <pointLight position={[1.3, 1.0, -3.6]} color="#ffd9a0" intensity={9} distance={7} decay={1.5} />}
        {[0, 1].map((i) => <group key={'sp' + i}><B p={[-5.2 + i * 0.5, 0.14, -1.2]} s={[0.36, 0.28, 0.8]} c="#f6f6f2" k="polos" /><B p={[-5.2 + i * 0.5, 0.03, -1.2]} s={[0.38, 0.06, 0.82]} c="#2f6df6" k="polos" /></group>)}
        <B p={[1.0, 0.18, -1.9]} s={[0.24, 0.36, 0.24]} c="#dfeff2" k="polos" /><B p={[1.5, 0.03, -1.7]} s={[0.36, 0.05, 0.7]} c="#1c1d21" k="polos" r={[0, 0.3, 0]} />
        <Door x={-4.8} z={-4.94} c="#6b5a4a" />
      </>
    );
  },
};
export const AKSI_SETS = { atap, halaman, petakota, gerbang, lorong, gang, dewan, lingkar, mangkrak, kolonial, pabrik, stadion, pasar, dermaga, bukit, markas, sembilan, batas, terminal, depo, jpo, kantin, uks, kamarapip, kosyusuf };
