// Shared primitives used across voxel set modules.
import * as THREE from 'three';
import { useCurrentFrame } from 'remotion';
import { B, Sign, canvasTex, cuacaNow, geo, hash, mat, rng, shade } from '../blocks.jsx';
import { Utuh } from '../pecah.jsx';

export const SKY = { siang: '#9fd8ff', sore: '#ffb68a', malam: '#1b2350' };
export const WHITE = '#fbfaf5';
export const ASPAL = '#3b3d44';

export const Rb = ({ p, s: z, c, rad = 0.1, glow = 0, r }) => (
  <mesh position={p} rotation={r} geometry={geo(z[0], z[1], z[2], 1, rad)} material={mat(c, 'polos', glow)} castShadow receiveShadow />
);

export const Door = ({ x, z, c = '#9a6440', side = false }) => (
  <group position={[x, 0, z]} rotation={[0, side ? Math.PI / 2 : 0, 0]}>
    <B p={[0, 1.75, 0]} s={[2.0, 3.5, 0.1]} c={WHITE} k="polos" />
    <B p={[0, 1.65, 0.06]} s={[1.7, 3.3, 0.12]} c={c} k="papan" />
    <B p={[0.62, 1.6, 0.16]} s={[0.15, 0.15, 0.1]} c="#e8c44a" k="polos" />
  </group>
);

export const Window = ({ x, y = 3.4, z, w = 2.8, h = 2.0, time, side = false }) => (
  <group position={[x, y, z]} rotation={[0, side ? -Math.PI / 2 : 0, 0]}>
    <B p={[0, 0, 0]} s={[w + 0.4, h + 0.4, 0.1]} c={WHITE} k="polos" shadow={false} />
    <B p={[0, 0, 0.05]} s={[w, h, 0.04]} c={SKY[time]} k="polos" glow={time === 'malam' ? 0.5 : 0.9} shadow={false} />
    <B p={[0, 0, 0.09]} s={[0.12, h, 0.04]} c={WHITE} k="polos" shadow={false} />
    <B p={[0, 0, 0.09]} s={[w, 0.12, 0.04]} c={WHITE} k="polos" shadow={false} />
  </group>
);

export const Room = ({ floor, wall, side, kind = 'papan', w = 18, wallKind = 'blok' }) => (
  <>
    <B p={[0, -0.1, 16]} s={[w, 0.2, 48]} c={floor} k={kind} />
    <B p={[0, 5, -5.2]} s={[w, 10, 0.4]} c={wall} k={wallKind} />
    <B p={[-w / 2, 5, 7.4]} s={[0.4, 10, 25.2]} c={side || shade(wall, 0.93)} k={wallKind} />
    <B p={[w / 2, 5, 7.4]} s={[0.4, 10, 25.2]} c={side || shade(wall, 0.93)} k={wallKind} />
    <B p={[0, 15, -5.2]} s={[w, 10, 0.4]} c={wall} k={wallKind} shadow={false} />
    <B p={[-w / 2, 15, 7.4]} s={[0.4, 10, 25.2]} c={side || shade(wall, 0.93)} k={wallKind} shadow={false} />
    <B p={[w / 2, 15, 7.4]} s={[0.4, 10, 25.2]} c={side || shade(wall, 0.93)} k={wallKind} shadow={false} />
    <B p={[0, 0.15, -4.96]} s={[w, 0.3, 0.1]} c={shade(floor, 0.75)} k="polos" />
  </>
);

export const Legs = ({ x, z, w, d, h, c }) => [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => (
  <B key={i} p={[x + a * (w / 2 - 0.1), h / 2, z + b * (d / 2 - 0.1)]} s={[0.16, h, 0.16]} c={c} k="polos" />
));

export const goyang = (x, k = cuacaNow().angin, t = cuacaNow().t) => (k ? -(0.05 + Math.sin(t * 2.6 + x) * 0.05 + Math.sin(t * 7.3 + x * 3) * 0.015) * k : 0);

export const Tree = ({ x, z, s = 1 }) => (
  <group position={[x, 0, z]} scale={s}>
    <B p={[0, 1.2, 0]} s={[0.6, 2.4, 0.6]} c="#8a5a3c" />
    <group position={[0, 2.3, 0]} rotation={[0, 0, goyang(x)]}>
      <B p={[0, 0.9, 0]} s={[2.6, 2.0, 2.6]} c="#4fa84a" />
      <B p={[0, 2.3, 0]} s={[1.8, 1.2, 1.8]} c="#67bf55" />
    </group>
  </group>
);

export const Lamp = ({ x, z, time }) => (
  <group position={[x, 0, z]}>
    <B p={[0, 2.1, 0]} s={[0.2, 4.2, 0.2]} c="#3a3d45" k="polos" />
    <B p={[0, 4.3, 0]} s={[0.5, 0.35, 0.5]} c="#fff2b3" k="polos" glow={time === 'malam' ? 1.5 : 0.1} />
    {time === 'malam' && <pointLight position={[0, 3.9, 0.3]} color="#ffd38a" intensity={18} distance={10} decay={1.6} />}
  </group>
);

export const Clouds = ({ time }) => {
  const f = useCurrentFrame(), abu = cuacaNow().awan, k = 1 + cuacaNow().angin * 4;
  if (time === 'malam') return null;
  const list = abu ? [[-30, 18, -60, 12], [4, 21, -70, 15], [34, 17, -64, 13], [-8, 25, -80, 18], [18, 23, -75, 14], [-22, 27, -85, 16]] : [[-30, 22, -60, 8], [4, 26, -70, 11], [34, 20, -64, 9], [-8, 30, -80, 13]];
  const c = abu || '#ffffff';
  return list.map(([x, y, z, w], i) => (
    <group key={i} position={[x + ((f * 0.02 * k * (i + 1)) % 20), y, z]}>
      <B p={[0, 0, 0]} s={[w, 2, 4]} c={c} k="polos" shadow={false} />
      <B p={[w * 0.15, 1.5, 0]} s={[w * 0.5, 1.6, 3.4]} c={c} k="polos" shadow={false} />
    </group>
  ));
};

export const Drum = ({ p, c = '#3f6a8a' }) => (
  <group position={p}>
    <Rb p={[0, 0.65, 0]} s={[0.9, 1.3, 0.9]} c={c} rad={0.3} />
    {[0.3, 1.0].map((y) => <Rb key={y} p={[0, y, 0]} s={[0.96, 0.08, 0.96]} c={shade(c, 0.7)} rad={0.3} />)}
  </group>
);

export const Krat = ({ p, c = '#c8372d', r = 0 }) => (
  <group position={p} rotation={[0, r, 0]}>
    <B p={[0, 0.3, 0]} s={[0.9, 0.6, 0.6]} c={c} k="polos" />
    <B p={[0, 0.5, 0]} s={[0.94, 0.08, 0.64]} c={shade(c, 0.75)} k="polos" />
  </group>
);

export const TiangListrik = ({ x, z, h = 8 }) => (
  <group position={[x, 0, z]}>
    <B p={[0, h / 2, 0]} s={[0.24, h, 0.24]} c="#4a4038" k="polos" />
    <B p={[0, h - 0.6, 0]} s={[1.8, 0.14, 0.14]} c="#4a4038" k="polos" />
    <B p={[0.5, h - 1.6, 0.2]} s={[0.5, 0.7, 0.4]} c="#8a8f96" k="polos" />
  </group>
);

export const langitJauh = (time) => time !== 'malam' && <B p={[0, 30, -60]} s={[260, 80, 1]} c={SKY[time]} k="polos" glow={0.6} shadow={false} />;

export const Perabot = ({ jenis, p, r = 0, s, c, c2 }) => (
  <group position={p} rotation={[0, r, 0]}><Utuh jenis={jenis} s={s} c={c} c2={c2} id={jenis + p[0] + p[2]} /></group>
);

export const Kapur = ({ p, r = 0, s = 1, c = '#f4f4ee', w }) => (
  <group position={p} rotation={[0, r, 0]} scale={s * 1.7}>
    {[-0.45, -0.15, 0.15, 0.45].map((x) => <B key={x} p={[x, 0, 0]} s={[0.09, 0.8, 0.02]} c={c} k="polos" shadow={false} />)}
    <B p={[0, 0, 0.01]} s={[1.5, 0.09, 0.02]} c={c} k="polos" r={[0, 0, 0.5]} shadow={false} />
    {w && <B p={[0, -0.62, 0]} s={[1.5, 0.16, 0.02]} c={w} k="polos" shadow={false} />}
  </group>
);

const BLD = new Map();
const buildingMat = (w, h, wall, time, seed, lit = 0.55) => {
  const key = [w, h, wall, time, seed, lit].join('|');
  if (BLD.has(key)) return BLD.get(key);
  const r = rng(hash(key));
  const night = time === 'malam';
  const px = 32, W = Math.round(w * px), H = Math.round(h * px);
  const draw = (glowPass) => canvasTex(W, H, (g) => {
    g.fillStyle = glowPass ? '#000' : wall; g.fillRect(0, 0, W, H);
    for (let y = 1.2; y < h - 0.8; y += 1.6) for (let x = 0.7; x < w - 0.9; x += 1.4) {
      const on = r() < (night ? lit : 0);
      if (glowPass && !on) continue;
      g.fillStyle = glowPass ? ['#ffd98a', '#ffe9b8', '#bfe3ff', '#ffc27a'][Math.floor(r() * 4)] : (night ? '#2a3150' : '#9fc7e6');
      g.fillRect(x * px, y * px, 0.8 * px, 1.0 * px);
    }
  }, false);
  const map = draw(false);
  const m = new THREE.MeshStandardMaterial({ map, roughness: 0.7 });
  if (night) { m.emissiveMap = draw(true); m.emissive = new THREE.Color('#ffffff'); m.emissiveIntensity = 1.4; }
  BLD.set(key, m);
  return m;
};
export const Building = ({ x, z, w, h, d = 6, wall, time, seed = 0, lit }) => {
  const face = buildingMat(w, h, wall, time, seed, lit);
  const side = buildingMat(d, h, shade(wall, 0.85), time, seed + 1, lit);
  const top = new THREE.MeshStandardMaterial({ color: shade(wall, 0.7), roughness: 0.8 });
  return <mesh position={[x, h / 2, z]} material={[side, side, top, top, face, side]} castShadow receiveShadow><boxGeometry args={[w, h, d]} /></mesh>;
};
