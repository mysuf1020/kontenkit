// Built-in voxel sets. Scale: 1 unit ≈ 0.64 m. Characters are 2.7 units (1.7 m); doors 3.3 (2.1 m),
// tables 1.1-1.2 (0.7-0.75 m), seats 0.7-0.78 (0.45-0.5 m), a motorbike 1.8 (1.15 m).
// The camera looks from +z toward -z; the free stage area is roughly x -4..4, z -3..1.
// `spots` are named marks a story can use with `at:` (x, z, seat height for sitting, facing in degrees).
import { useCurrentFrame } from 'remotion';
import * as THREE from 'three';
import { B, Sign, canvasTex, hash, rng, shade } from './blocks.jsx';

const SKY = { siang: '#9fd8ff', sore: '#ffb68a', malam: '#1b2350' };
const WHITE = '#fbfaf5';

const Door = ({ x, z, c = '#9a6440', side = false }) => (
  <group position={[x, 0, z]} rotation={[0, side ? Math.PI / 2 : 0, 0]}>
    <B p={[0, 1.75, 0]} s={[2.0, 3.5, 0.1]} c={WHITE} k="polos" />
    <B p={[0, 1.65, 0.06]} s={[1.7, 3.3, 0.12]} c={c} k="papan" />
    <B p={[0.62, 1.6, 0.16]} s={[0.15, 0.15, 0.1]} c="#e8c44a" k="polos" />
  </group>
);
const Window = ({ x, y = 3.4, z, w = 2.8, h = 2.0, time, side = false }) => (
  <group position={[x, y, z]} rotation={[0, side ? -Math.PI / 2 : 0, 0]}>
    <B p={[0, 0, 0]} s={[w + 0.4, h + 0.4, 0.1]} c={WHITE} k="polos" shadow={false} />
    <B p={[0, 0, 0.05]} s={[w, h, 0.04]} c={SKY[time]} k="polos" glow={time === 'malam' ? 0.5 : 0.9} shadow={false} />
    <B p={[0, 0, 0.09]} s={[0.12, h, 0.04]} c={WHITE} k="polos" shadow={false} />
    <B p={[0, 0, 0.09]} s={[w, 0.12, 0.04]} c={WHITE} k="polos" shadow={false} />
  </group>
);
const Room = ({ floor, wall, side, kind = 'papan', w = 18, wallKind = 'blok' }) => (
  <>
    <B p={[0, -0.1, 16]} s={[w, 0.2, 48]} c={floor} k={kind} />
    <B p={[0, 5, -5.2]} s={[w, 10, 0.4]} c={wall} k={wallKind} />
    <B p={[-w / 2, 5, 7.4]} s={[0.4, 10, 25.2]} c={side || shade(wall, 0.93)} k={wallKind} />
    <B p={[w / 2, 5, 7.4]} s={[0.4, 10, 25.2]} c={side || shade(wall, 0.93)} k={wallKind} />
    <B p={[0, 0.15, -4.96]} s={[w, 0.3, 0.1]} c={shade(floor, 0.75)} k="polos" />
  </>
);
const Legs = ({ x, z, w, d, h, c }) => [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => (
  <B key={i} p={[x + a * (w / 2 - 0.1), h / 2, z + b * (d / 2 - 0.1)]} s={[0.16, h, 0.16]} c={c} k="polos" />
));
const Tree = ({ x, z, s = 1 }) => (
  <group position={[x, 0, z]} scale={s}>
    <B p={[0, 1.2, 0]} s={[0.6, 2.4, 0.6]} c="#8a5a3c" />
    <B p={[0, 3.2, 0]} s={[2.6, 2.0, 2.6]} c="#4fa84a" />
    <B p={[0, 4.6, 0]} s={[1.8, 1.2, 1.8]} c="#67bf55" />
  </group>
);
const Lamp = ({ x, z, time }) => (
  <group position={[x, 0, z]}>
    <B p={[0, 2.1, 0]} s={[0.2, 4.2, 0.2]} c="#3a3d45" k="polos" />
    <B p={[0, 4.3, 0]} s={[0.5, 0.35, 0.5]} c="#fff2b3" k="polos" glow={time === 'malam' ? 1.5 : 0.1} />
    {time === 'malam' && <pointLight position={[0, 3.9, 0.3]} color="#ffd38a" intensity={18} distance={10} decay={1.6} />}
  </group>
);
const Clouds = ({ time }) => {
  const f = useCurrentFrame();
  if (time === 'malam') return null;
  return [[-30, 22, -60, 8], [4, 26, -70, 11], [34, 20, -64, 9], [-8, 30, -80, 13]].map(([x, y, z, w], i) => (
    <group key={i} position={[x + ((f * 0.02 * (i + 1)) % 20), y, z]}>
      <B p={[0, 0, 0]} s={[w, 2, 4]} c="#ffffff" k="polos" shadow={false} />
      <B p={[w * 0.15, 1.5, 0]} s={[w * 0.5, 1.6, 3.4]} c="#ffffff" k="polos" shadow={false} />
    </group>
  ));
};

// --------------------------------------------------------------------------------------------
const kamar = {
  outdoor: false,
  lamp: [0, 6, -1],
  spots: { tengah: [0, -0.8], pintu: [-5.6, -3.9], kasur: [4.6, -0.7, 1.05], kursi: [-2.6, -2.9, 0.72], jendela: [2.2, -3.8] },
  build: ({ time, sign }) => (
    <>
      <Room floor="#c08a55" wall="#f6dcc8" />
      <Door x={-5.6} z={-4.98} />
      <Window x={2.2} z={-4.98} time={time} />
      <B p={[0.5, 3.4, -4.85]} s={[0.5, 2.8, 0.1]} c="#ff8fa3" k="polos" />
      <B p={[3.9, 3.4, -4.85]} s={[0.5, 2.8, 0.1]} c="#ff8fa3" k="polos" />
      {/* bed */}
      <B p={[4.6, 0.3, -2.7]} s={[3.2, 0.6, 4.6]} c="#8a5a3c" k="papan" />
      <B p={[4.6, 0.75, -2.7]} s={[3.0, 0.3, 4.4]} c={WHITE} k="polos" />
      <B p={[4.6, 0.95, -1.9]} s={[3.1, 0.14, 2.9]} c="#8cc8f0" />
      <B p={[4.6, 1.05, -4.3]} s={[1.7, 0.32, 0.7]} c="#fff4d6" k="polos" />
      <B p={[4.6, 1.1, -4.95]} s={[3.2, 2.2, 0.2]} c="#8a5a3c" k="papan" />
      {/* desk, laptop, stool */}
      <B p={[-2.6, 1.15, -4.2]} s={[3.0, 0.16, 1.4]} c="#d9b07a" k="papan" />
      <Legs x={-2.6} z={-4.2} w={3.0} d={1.4} h={1.07} c="#b08454" />
      <B p={[-2.6, 1.27, -4.0]} s={[1.0, 0.06, 0.7]} c="#c9ced6" k="polos" />
      <B p={[-2.6, 1.62, -4.4]} s={[1.0, 0.68, 0.05]} c="#2a2f3a" k="polos" />
      <B p={[-2.6, 1.62, -4.37]} s={[0.9, 0.58, 0.02]} c="#7fd3ff" k="polos" glow={0.9} shadow={false} />
      <B p={[-1.4, 1.55, -4.5]} s={[0.3, 0.6, 0.3]} c="#fff2b3" k="polos" glow={time === 'malam' ? 1.4 : 0.15} />
      <B p={[-2.6, 0.66, -2.9]} s={[1.0, 0.12, 1.0]} c="#e0574a" k="polos" />
      <Legs x={-2.6} z={-2.9} w={1.0} d={1.0} h={0.6} c="#a33d33" />
      {/* rug, poster, plant */}
      <B p={[0, 0.02, -0.8]} s={[5, 0.04, 3.4]} c="#ffb3c7" />
      <Sign p={[-0.9, 3.7, -4.97]} w={1.4} h={1.8} text={sign || 'MIMPI\nBESAR'} bg="#ffd84a" fg="#3a2a1a" />
      <B p={[-7.4, 0.4, -4.2]} s={[0.8, 0.8, 0.8]} c="#c96f4a" />
      <B p={[-7.4, 1.25, -4.2]} s={[1.1, 0.9, 1.1]} c="#5aa64a" />
    </>
  ),
};

const kelas = {
  outdoor: false,
  lamp: [0, 6.5, -1],
  spots: { guru: [-1.6, -3.4], papan: [0, -4.1], tengah: [0, -0.8], pintu: [-7.0, -3.9], bangku1: [3.6, -1.9, 0.72, 0], bangku2: [6.2, -1.9, 0.72, 0], bangku3: [-6.2, -1.9, 0.72, 0] },
  build: ({ time, sign }) => (
    <>
      <Room floor="#e8dfcc" wall="#f5ecd2" kind="ubin" w={20} />
      <B p={[0, 0.9, -4.95]} s={[20, 1.8, 0.1]} c="#7fb39a" k="polos" />
      <B p={[0, 3.4, -5.0]} s={[7.4, 3.0, 0.08]} c="#a8714a" k="polos" />
      <Sign p={[0, 3.4, -4.94]} w={7} h={2.6} text={sign || 'MATEMATIKA\n2 + 2 = ?'} bg="#2f5a46" fg="#eef0e4" size={0.5} />
      <Door x={-7.0} z={-4.9} c="#7a4a2c" />
      <Window x={9.9} z={-1} w={5} time={time} side />
      <B p={[5.4, 5.4, -4.95]} s={[0.8, 0.8, 0.08]} c={WHITE} k="polos" />
      <B p={[5.4, 5.55, -4.9]} s={[0.06, 0.32, 0.04]} c="#222" k="polos" />
      {/* teacher desk */}
      <B p={[-4.6, 0.62, -3.6]} s={[2.6, 1.24, 1.2]} c="#a8714a" k="papan" />
      {/* student desks: the student sits behind the desk, facing the camera */}
      {[3.6, 6.2, -6.2].map((x) => (
        <group key={x}>
          <B p={[x, 1.1, -1.0]} s={[1.8, 0.12, 1.1]} c="#d9b07a" k="papan" />
          <B p={[x, 0.55, -0.55]} s={[1.6, 0.98, 0.1]} c="#b08454" k="papan" />
          <B p={[x, 0.66, -1.95]} s={[0.9, 0.12, 0.9]} c="#4a90d9" k="polos" />
          <Legs x={x} z={-1.95} w={0.9} d={0.9} h={0.6} c="#2f6ab0" />
        </group>
      ))}
    </>
  ),
};

const taman = {
  outdoor: true,
  spots: { tengah: [0, -1], kiri: [-3, -1], kanan: [3, -1], bangku: [4.5, -2.9, 0.75] },
  build: ({ time }) => {
    const r = rng(7);
    return (
      <>
        <B p={[0, -0.25, 0]} s={[90, 0.5, 90]} c="#7cc85a" k="rumput" />
        <B p={[0, 0.02, -1]} s={[90, 0.04, 3]} c="#dcc9a0" k="ubin" />
        {[[-6, -6, 1], [7.5, -7, 1.1], [-12, -10, 1.2], [13, -9, 1], [2, -15, 1.3], [-4, -18, 1.2], [20, -16, 1.4], [-20, -14, 1.3]].map(([x, z, s], i) => <Tree key={i} x={x} z={z} s={s} />)}
        <B p={[4.5, 0.68, -3.2]} s={[3, 0.14, 0.9]} c="#b0703f" k="papan" />
        <B p={[4.5, 1.3, -3.62]} s={[3, 0.9, 0.12]} c="#b0703f" k="papan" />
        <Legs x={4.5} z={-3.2} w={3} d={0.9} h={0.62} c="#5b5f66" />
        {Array.from({ length: 26 }, (_, i) => (
          <B key={'f' + i} p={[-14 + i * 1.1 + r() * 0.4, 0.2, -4.6 - r() * 0.6]} s={[0.3, 0.3, 0.3]} c={['#ff6f91', '#ffd84a', '#ffffff', '#b28dff'][i % 4]} k="polos" />
        ))}
        {Array.from({ length: 26 }, (_, i) => <B key={'p' + i} p={[-15 + i * 1.2, 0.6, -5.6]} s={[0.2, 1.2, 0.2]} c={WHITE} k="polos" />)}
        <B p={[0, 0.9, -5.6]} s={[31, 0.12, 0.1]} c={WHITE} k="polos" />
        <B p={[0, 0.5, -5.6]} s={[31, 0.12, 0.1]} c={WHITE} k="polos" />
        <Lamp x={-4} z={-3.6} time={time} />
        <B p={[-30, 4, -55]} s={[40, 8, 10]} c="#5d9e5a" shadow={false} />
        <B p={[25, 6, -60]} s={[44, 12, 10]} c="#6aa866" shadow={false} />
        <Clouds time={time} />
      </>
    );
  },
};

const Motor = ({ x, z, c = '#d9463b' }) => (
  <group position={[x, 0, z]}>
    {[-0.95, 0.95].map((dx) => <B key={dx} p={[dx, 0.45, 0]} s={[0.9, 0.9, 0.25]} c="#222226" k="polos" />)}
    <B p={[0, 0.85, 0]} s={[1.7, 0.5, 0.6]} c={c} k="polos" />
    <B p={[-0.25, 1.2, 0]} s={[1.1, 0.18, 0.56]} c="#222226" k="polos" />
    <B p={[0.85, 1.4, 0]} s={[0.14, 0.9, 0.14]} c="#9aa0a8" k="polos" />
    <B p={[0.85, 1.85, 0]} s={[0.12, 0.12, 1.0]} c="#222226" k="polos" />
    <B p={[1.0, 1.35, 0]} s={[0.12, 0.3, 0.4]} c="#fff6c2" k="polos" glow={0.6} />
  </group>
);
const House = ({ x, wall, roof, time, doorX = -1.2 }) => (
  <group position={[x, 0, -7.2]}>
    <B p={[0, 2.1, 0]} s={[7, 4.2, 4.4]} c={wall} />
    <B p={[0, 4.6, 0]} s={[7.8, 0.8, 5.0]} c={roof} k="bata" />
    <Door x={doorX} z={2.24} c="#7a4a2c" />
    <Window x={doorX + 2.8} y={2.3} z={2.24} w={1.8} h={1.4} time={time} />
  </group>
);
const jalan = {
  outdoor: true,
  spots: { tengah: [0, -1.2], kiri: [-3, -1.2], kanan: [3, -1.2], pintu1: [-5.2, -4.2], pintu2: [3.3, -4.2], motor: [6.2, -2.4, 1.2, 90] },
  build: ({ time, awan }) => (
    <>
      <B p={[0, -0.15, -6]} s={[90, 0.3, 14]} c="#cfc8bb" k="ubin" />
      <B p={[0, -0.45, 3.2]} s={[90, 0.3, 6]} c="#55575e" />
      <B p={[0, -0.15, 22]} s={[90, 0.3, 32]} c="#cfc8bb" k="ubin" />
      {Array.from({ length: 24 }, (_, i) => <B key={i} p={[-36 + i * 3, -0.29, 3.2]} s={[1.2, 0.02, 0.15]} c="#f2f2f2" k="polos" shadow={false} />)}
      <House x={-4} wall="#f2e2b0" roof="#c4523e" time={time} />
      <House x={4.5} wall="#bfe0f0" roof="#3f6fb0" time={time} />
      <House x={-12} wall="#f4c6c6" roof="#8a4a3c" time={time} />
      <House x={12.5} wall="#d9efc8" roof="#c4523e" time={time} />
      <B p={[0.6, 3.5, -3.4]} s={[0.25, 7, 0.25]} c="#8b8f96" k="polos" />
      <B p={[0.6, 6.6, -3.4]} s={[2.2, 0.15, 0.15]} c="#8b8f96" k="polos" />
      <B p={[0, 6.4, -3.4]} s={[90, 0.04, 0.04]} c="#222" k="polos" shadow={false} />
      <B p={[0, 6.7, -3.6]} s={[90, 0.04, 0.04]} c="#222" k="polos" shadow={false} />
      <Motor x={6.2} z={-2.4} />
      <Lamp x={-8} z={-3.2} time={time} />
      {awan !== false && <Clouds time={time} />}
    </>
  ),
};

const studio = {
  outdoor: false,
  lamp: [0, 6, 1],
  spots: { kursi1: [-2.2, -0.8, 0.78, 0], kursi2: [0, -0.8, 0.78, 0], kursi3: [2.2, -0.8, 0.78, 0], tengah: [0, -1] },
  build: ({ sign, accent }) => (
    <>
      <B p={[0, -0.1, 16]} s={[30, 0.2, 46]} c="#3a3b42" />
      <B p={[0, 5, -4.4]} s={[30, 10, 0.4]} c="#25272d" k="polos" />
      {Array.from({ length: 11 * 5 }, (_, i) => {
        const x = -7 + (i % 11) * 1.4, y = 1 + Math.floor(i / 11) * 1.4;
        if (y > 4.5 && Math.abs(x) < 2.2) return null;
        return <B key={i} p={[x, y, -4.15]} s={[1.25, 1.25, 0.12]} c={i % 2 ? '#33363e' : '#2c2f36'} k="polos" />;
      })}
      <Sign p={[0, 5.4, -4.05]} w={3.6} h={1.0} text={sign || 'PODCAST'} bg="#25272d" fg={accent || '#ffd84a'} glow={1.2} />
      <B p={[0, 1.1, 0.3]} s={[6.6, 0.16, 1.6]} c="#c08a55" k="papan" />
      <B p={[0, 0.52, 0.3]} s={[6.2, 1.0, 1.2]} c="#2a2b30" k="polos" />
      {[-2.2, 0, 2.2].map((x) => (
        <group key={x}>
          <B p={[x + 0.4, 1.45, 0.7]} s={[0.08, 0.6, 0.08]} c="#1c1c20" k="polos" />
          <B p={[x + 0.4, 1.85, 0.62]} s={[0.24, 0.36, 0.24]} c="#2a2a2e" k="polos" />
          <B p={[x - 0.6, 1.33, 0.75]} s={[0.24, 0.3, 0.24]} c={WHITE} k="polos" />
          <B p={[x, 0.7, -0.85]} s={[0.9, 0.1, 0.9]} c="#1c1c20" k="polos" />
        </group>
      ))}
    </>
  ),
};

// ---------- kota: city street with tall buildings, lit windows at night ----------
// Windows are painted on one texture per building face (one mesh per building, not hundreds).
const BLD = new Map();
// `lit` (scene `jendela`, 0..1): share of windows lit at night; default 0.55. 0 = a dark office block, 1 = every floor on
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
const Building = ({ x, z, w, h, d = 6, wall, time, seed = 0, lit }) => {
  const face = buildingMat(w, h, wall, time, seed, lit);
  const side = buildingMat(d, h, shade(wall, 0.85), time, seed + 1, lit);
  const top = new THREE.MeshStandardMaterial({ color: shade(wall, 0.7), roughness: 0.8 });
  return <mesh position={[x, h / 2, z]} material={[side, side, top, top, face, side]} castShadow receiveShadow><boxGeometry args={[w, h, d]} /></mesh>;
};
const Car = ({ x, z, c, time, flip = false }) => (
  <group position={[x, 0, z]} rotation={[0, flip ? Math.PI : 0, 0]}>
    <B p={[0, 0.75, 0]} s={[4.2, 0.9, 1.9]} c={c} k="polos" />
    <B p={[-0.2, 1.55, 0]} s={[2.4, 0.75, 1.7]} c={shade(c, 0.9)} k="polos" />
    <B p={[-0.2, 1.55, 0]} s={[2.2, 0.55, 1.74]} c="#2a3448" k="polos" />
    {[-1.4, 1.4].map((dx) => <B key={dx} p={[dx, 0.35, 0]} s={[0.75, 0.7, 2.0]} c="#1e1e22" k="polos" />)}
    <B p={[2.1, 0.85, 0.6]} s={[0.06, 0.22, 0.4]} c="#fff6c2" k="polos" glow={time === 'malam' ? 2 : 0.2} shadow={false} />
    <B p={[2.1, 0.85, -0.6]} s={[0.06, 0.22, 0.4]} c="#fff6c2" k="polos" glow={time === 'malam' ? 2 : 0.2} shadow={false} />
    <B p={[-2.1, 0.85, 0.6]} s={[0.06, 0.2, 0.36]} c="#ff4a4a" k="polos" glow={time === 'malam' ? 1.6 : 0.2} shadow={false} />
    <B p={[-2.1, 0.85, -0.6]} s={[0.06, 0.2, 0.36]} c="#ff4a4a" k="polos" glow={time === 'malam' ? 1.6 : 0.2} shadow={false} />
  </group>
);
const kota = {
  outdoor: true,
  spots: { tengah: [0, -1], kiri: [-3, -1], kanan: [3, -1], halte: [5.2, -3.3, 0.75, 0], jauh: [0, -3.4] },
  build: ({ time, sign, jendela, awan }) => {
    const night = time === 'malam';
    const r = rng(7);
    const walls = ['#c9c4d6', '#a9b8c9', '#d6c3b0', '#b7c2b0', '#9aa6bd', '#d0b8c4'];
    const front = [[-17, 7, 18], [-9.5, 6, 13], [-2.5, 7, 22], [5, 6, 15], [12, 8, 20], [20, 7, 14]];
    return (
      <>
        {/* sidewalk where people stand, street behind, then buildings */}
        <B p={[0, -0.15, 13]} s={[90, 0.3, 36]} c={night ? '#8d8894' : '#bdb7ad'} k="ubin" />
        <B p={[0, -0.1, -4.6]} s={[90, 0.2, 0.3]} c="#e6e1d6" k="polos" />
        <B p={[0, -0.25, -7.8]} s={[90, 0.3, 6.2]} c="#45474f" />
        {Array.from({ length: 24 }, (_, i) => <B key={'m' + i} p={[-36 + i * 3, -0.09, -7.8]} s={[1.2, 0.02, 0.15]} c="#f2f2f2" k="polos" shadow={false} />)}
        <B p={[0, -0.15, -13]} s={[90, 0.3, 4.6]} c="#bdb7ad" k="ubin" />
        {front.map(([x, w, h], i) => <Building key={'b' + i} x={x} z={-17.5} w={w} h={h} d={6} wall={walls[i % walls.length]} time={time} seed={i} lit={jendela} />)}
        {Array.from({ length: 9 }, (_, i) => <Building key={'s' + i} x={-40 + i * 10 + r() * 3} z={-34 - r() * 8} w={7 + r() * 3} h={24 + r() * 22} d={8} wall={shade(walls[i % walls.length], 0.8)} time={time} seed={20 + i} lit={jendela} />)}
        {/* neon sign on a building and a bus stop with a bench */}
        <Sign p={[-2.5, 9, -14.45]} w={5.4} h={1.4} text={sign || 'KOTA'} bg={night ? '#160f2a' : '#2b2340'} fg="#ff8fc6" glow={night ? 1.6 : 0.3} />
        <group position={[5.2, 0, -3.6]}>
          <B p={[0, 3.3, 0]} s={[4.2, 0.18, 1.8]} c="#2f3b52" k="polos" />
          <B p={[-1.95, 1.65, -0.6]} s={[0.16, 3.3, 0.16]} c="#8b8f96" k="polos" />
          <B p={[1.95, 1.65, -0.6]} s={[0.16, 3.3, 0.16]} c="#8b8f96" k="polos" />
          <B p={[0, 1.8, -0.75]} s={[3.8, 2.4, 0.06]} c={night ? '#4d6683' : '#9fd8ff'} k="polos" glow={night ? 0.06 : 0} />
          <B p={[0, 0.68, 0.1]} s={[3, 0.14, 0.8]} c="#b0703f" k="papan" />
          <Legs x={0} z={0.1} w={3} d={0.8} h={0.62} c="#5b5f66" />
          {night && <pointLight position={[0, 3.0, 0.3]} color="#cfe6ff" intensity={10} distance={7} decay={1.6} />}
        </group>
        <Car x={-9} z={-6.6} c="#e85d5d" time={time} />
        <Car x={11} z={-9} c="#f2c14e" time={time} flip />
        {[-9, 1, 11].map((x) => <Lamp key={'l' + x} x={x} z={-4.2} time={time} />)}
        {[-14, -5, 15].map((x) => (
          <group key={'t' + x} position={[x, 0, -4.2]}>
            <B p={[0, 0.4, 0]} s={[1.1, 0.8, 1.1]} c="#8b8f96" k="polos" />
            <B p={[0, 1.6, 0]} s={[0.3, 1.8, 0.3]} c="#7a4e34" />
            <B p={[0, 2.9, 0]} s={[1.6, 1.4, 1.6]} c="#4f9a4a" />
          </group>
        ))}
        {night && <B p={[18, 30, -70]} s={[4, 4, 1]} c="#fff3c8" k="polos" glow={1.4} shadow={false} />}
        {night && Array.from({ length: 40 }, (_, i) => <B key={'st' + i} p={[-60 + r() * 120, 22 + r() * 30, -80]} s={[0.25, 0.25, 0.1]} c="#ffffff" k="polos" glow={1} shadow={false} />)}
        {awan !== false && <Clouds time={time} />}
      </>
    );
  },
};

const kosong = {
  outdoor: false,
  spots: { tengah: [0, -1], kiri: [-2.5, -1], kanan: [2.5, -1] },
  build: ({ color }) => (
    <>
      <B p={[0, -0.1, 15]} s={[40, 0.2, 50]} c={color || '#f4d9e8'} k="polos" />
      <B p={[0, 8, -6]} s={[30, 16, 0.4]} c={shade(color || '#f4d9e8', 1.05)} k="polos" />
    </>
  ),
};

// ---------- hutan: a road through a dark forest at night (horror) ----------
// Dense dark trees on both sides, fog (set.fog), one old lamp that flickers, a road sign.
const DarkTree = ({ x, z, h, w }) => (
  <group position={[x, 0, z]}>
    <B p={[0, h / 2, 0]} s={[0.45 + w * 0.15, h, 0.45 + w * 0.15]} c="#2b211c" />
    <B p={[0, h + 0.6, 0]} s={[w * 1.6, 1.6 + w * 0.4, w * 1.6]} c="#1d2b22" />
    <B p={[0.2, h + 1.8, -0.1]} s={[w * 1.1, 1.2, w * 1.1]} c="#22322a" />
  </group>
);
const FlickerLamp = ({ x, z }) => {
  const f = useCurrentFrame();
  // mostly on, with short irregular drop-outs
  const on = !(f % 97 < 3 || f % 53 === 0 || (f % 211 > 150 && f % 211 < 154));
  return (
    <group position={[x, 0, z]}>
      <B p={[0, 2.1, 0]} s={[0.2, 4.2, 0.2]} c="#2f3138" k="polos" />
      <B p={[-0.5, 4.2, 0]} s={[1.1, 0.12, 0.14]} c="#2f3138" k="polos" />
      <B p={[-0.95, 4.05, 0]} s={[0.4, 0.22, 0.4]} c="#ffe2a0" k="polos" glow={on ? 1.6 : 0.05} />
      {on && <pointLight position={[-0.95, 3.7, 0.3]} color="#ffcf87" intensity={22} distance={11} decay={1.5} />}
    </group>
  );
};
const hutan = {
  outdoor: true,
  sky: '#0e1426',
  fog: ['#1a2234', 8, 46],
  spots: { tengah: [0, -2.4], kiri: [-3, -2.4], kanan: [3, -2.4], pinggir: [3.4, -5.2], dekat: [0, 0.4], jauh: [1.2, -9] },
  build: ({ time, sign }) => {
    const r = rng(7);
    const trees = [];
    for (let i = 0; i < 46; i++) {
      const z = -5.8 - r() * 22, x = -26 + r() * 52;
      if (Math.abs(x - 2.5) < 1.6 && z > -7) continue; // keep the lamp side clear
      trees.push(<DarkTree key={'t' + i} x={x} z={z} h={3.5 + r() * 4} w={1 + r() * 1.2} />);
    }
    for (let i = 0; i < 10; i++) {
      const side = i % 2 ? 1 : -1;
      trees.push(<DarkTree key={'f' + i} x={side * (6.5 + r() * 10)} z={1.5 + r() * 5} h={4 + r() * 3} w={1.2 + r()} />);
    }
    return (
      <>
        {/* cold moonlight so tree silhouettes still read against the fog */}
        <directionalLight color="#9fb2ff" intensity={0.9} position={[-10, 14, 8]} />
        <hemisphereLight args={['#5a6a9a', '#1a1a20', 0.6]} />
        <B p={[0, -0.15, 10]} s={[90, 0.3, 26]} c="#1e2419" k="rumput" />
        <B p={[0, -0.12, -2.4]} s={[90, 0.3, 4.6]} c="#2a2c32" />
        <B p={[0, -0.15, -16]} s={[90, 0.3, 22]} c="#1a2018" k="rumput" />
        {Array.from({ length: 24 }, (_, i) => <B key={'m' + i} p={[-36 + i * 3, 0.04, -2.4]} s={[1.2, 0.02, 0.14]} c="#c9c6b8" k="polos" shadow={false} />)}
        <B p={[0, 0.03, -0.2]} s={[90, 0.02, 0.1]} c="#a9a69a" k="polos" shadow={false} />
        <B p={[0, 0.03, -4.6]} s={[90, 0.02, 0.1]} c="#a9a69a" k="polos" shadow={false} />
        {trees}
        <FlickerLamp x={2.5} z={-5.0} />
        <group position={[-4.2, 0, -5.1]}>
          <B p={[0, 1.2, 0]} s={[0.12, 2.4, 0.12]} c="#8b8f96" k="polos" />
          <Sign p={[0, 2.6, 0.08]} w={3.2} h={0.8} text={sign || 'ALAS ROBAN'} bg="#1f5a3a" fg="#f2f2f2" size={0.42} glow={0.15} />
        </group>
        <B p={[-14, 26, -70]} s={[3.2, 3.2, 1]} c="#d8dcc8" k="polos" glow={0.7} shadow={false} />
        {Array.from({ length: 24 }, (_, i) => <B key={'s' + i} p={[-60 + r() * 120, 24 + r() * 26, -80]} s={[0.22, 0.22, 0.1]} c="#ffffff" k="polos" glow={0.6} shadow={false} />)}
      </>
    );
  },
};

// ---------- truk: inside a truck cab at night, seen through the windscreen ----------
// The camera looks at the driver and passenger seats from the front; behind them the rear
// window shows the forest road falling away (moving), so the cab feels like it is driving.
const TrukOutside = ({ moving }) => {
  const f = useCurrentFrame();
  const r = rng(11);
  const off = moving ? (f * 0.35) % 6 : 0;
  const out = [];
  for (let i = 0; i < 14; i++) {
    const side = i % 2 ? 1 : -1, z = -4 - ((i * 3 + off * 2 + r() * 2) % 40);
    out.push(<DarkTree key={i} x={side * (3.2 + r() * 2.5)} z={z} h={4 + r() * 3} w={1 + r()} />);
  }
  for (let i = 0; i < 8; i++) out.push(<B key={'m' + i} p={[0, -0.2, -4 - ((i * 5 + off * 2) % 40)]} s={[0.14, 0.02, 1.4]} c="#d8d4c2" k="polos" shadow={false} />);
  return <>{out}</>;
};
const truk = {
  outdoor: false,
  lamp: [0, 3.3, 0.6],
  spots: { sopir: [-0.85, -0.5, 1.05, 0], penumpang: [0.95, -0.5, 1.05, 0], tengah: [0, -0.5, 1.05, 0] },
  build: ({ moving = true }) => (
    <>
      <B p={[0, -0.25, -30]} s={[8, 0.3, 60]} c="#26282e" />
      <TrukOutside moving={moving} />
      {/* cab shell */}
      <B p={[0, 0.25, 0]} s={[5.0, 0.5, 4.0]} c="#1c1d22" />
      <B p={[0, 4.05, -0.2]} s={[5.0, 0.3, 3.8]} c="#3a3330" k="polos" />
      {/* back wall with a big rear window */}
      <B p={[0, 1.4, -1.85]} s={[5.0, 1.6, 0.2]} c="#4a3f3a" k="polos" />
      <B p={[0, 3.65, -1.85]} s={[5.0, 0.5, 0.2]} c="#4a3f3a" k="polos" />
      <B p={[-2.2, 2.9, -1.85]} s={[0.6, 2.0, 0.2]} c="#4a3f3a" k="polos" />
      <B p={[2.2, 2.9, -1.85]} s={[0.6, 2.0, 0.2]} c="#4a3f3a" k="polos" />
      {/* side walls with windows */}
      {[-1, 1].map((sx) => (
        <group key={sx}>
          <B p={[sx * 2.45, 1.2, 0]} s={[0.12, 2.0, 4.0]} c="#5a2a24" k="polos" />
          <B p={[sx * 2.45, 3.6, 0]} s={[0.12, 0.6, 4.0]} c="#5a2a24" k="polos" />
          <B p={[sx * 2.45, 2.75, -1.6]} s={[0.12, 1.4, 0.6]} c="#5a2a24" k="polos" />
          <B p={[sx * 2.4, 2.2, 1.9]} s={[0.22, 3.8, 0.22]} c="#5a2a24" k="polos" />
        </group>
      ))}
      {/* bench seat and backrest */}
      <B p={[0, 0.78, -0.55]} s={[4.4, 0.55, 1.2]} c="#6b3a2e" k="polos" />
      <B p={[0, 1.75, -1.25]} s={[4.4, 1.5, 0.35]} c="#6b3a2e" k="polos" />
      {/* dashboard, steering wheel, glowing gauges, a hanging air freshener */}
      <B p={[0, 1.35, 1.55]} s={[4.8, 0.7, 0.9]} c="#2a2a30" k="polos" />
      <B p={[-0.85, 1.72, 1.2]} s={[0.9, 0.2, 0.1]} c="#7fe0b0" k="polos" glow={0.9} shadow={false} />
      <group position={[-0.85, 1.5, 0.75]} rotation={[-1.3, 0, 0]}>
        <B p={[0, 0, 0]} s={[1.05, 0.12, 0.12]} c="#141417" k="polos" />
        <B p={[0, 0.47, 0]} s={[1.05, 0.12, 0.12]} c="#141417" k="polos" />
        <B p={[-0.47, 0.24, 0]} s={[0.12, 0.6, 0.12]} c="#141417" k="polos" />
        <B p={[0.47, 0.24, 0]} s={[0.12, 0.6, 0.12]} c="#141417" k="polos" />
        <B p={[0, -0.35, 0]} s={[0.12, 0.6, 0.12]} c="#141417" k="polos" />
      </group>
      <B p={[0.3, 3.4, 1.7]} s={[0.04, 0.5, 0.04]} c="#222" k="polos" shadow={false} />
      <B p={[0.3, 3.05, 1.7]} s={[0.28, 0.32, 0.06]} c="#3fa35a" k="polos" />
      <pointLight position={[-0.85, 1.9, 1.3]} color="#7fe0b0" intensity={3} distance={3} decay={1.5} />
    </>
  ),
};

export const SETS = { kamar, kelas, taman, jalan, kota, hutan, truk, studio, kosong };
export { SKY };
