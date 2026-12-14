// Built-in voxel sets. Scale: 1 unit ≈ 0.64 m. Characters are 2.7 units (1.7 m); doors 3.3 (2.1 m),
// tables 1.1-1.2 (0.7-0.75 m), seats 0.7-0.78 (0.45-0.5 m), a motorbike 1.8 (1.15 m).
// The camera looks from +z toward -z; the free stage area is roughly x -4..4, z -3..1.
// `spots` are named marks a story can use with `at:` (x, z, seat height for sitting, facing in degrees).
import { useCurrentFrame } from 'remotion';
import * as THREE from 'three';
import { B, Sign, canvasTex, cuacaNow, geo, hash, mat, rng, shade, tema } from './blocks.jsx';
import { Angkot, Mobil, Motor, Pickup } from './aset.jsx';
import { Char, pose } from './Char.jsx';
import { Utuh } from './pecah.jsx';
import { IkanLompat, IkanModel, Kucing, Riak } from './hobi.jsx';
import { Building, SKY, goyang } from './sets/shared.jsx';
import { MENETAS_SETS } from './sets/menetas.jsx';
import { AKSI_SETS, WILAYAH } from './sets/aksi.jsx';
import { AKSI_WAVE3_SETS } from './sets/aksi-wave3.jsx';
export { WILAYAH };

export { SKY, goyang };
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
    {/* the walls go on above 10: a far wide shot used to look over the top into black */}
    <B p={[0, 15, -5.2]} s={[w, 10, 0.4]} c={wall} k={wallKind} shadow={false} />
    <B p={[-w / 2, 15, 7.4]} s={[0.4, 10, 25.2]} c={side || shade(wall, 0.93)} k={wallKind} shadow={false} />
    <B p={[w / 2, 15, 7.4]} s={[0.4, 10, 25.2]} c={side || shade(wall, 0.93)} k={wallKind} shadow={false} />
    <B p={[0, 0.15, -4.96]} s={[w, 0.3, 0.1]} c={shade(floor, 0.75)} k="polos" />
  </>
);
const Legs = ({ x, z, w, d, h, c }) => [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => (
  <B key={i} p={[x + a * (w / 2 - 0.1), h / 2, z + b * (d / 2 - 0.1)]} s={[0.16, h, 0.16]} c={c} k="polos" />
));
// A tree leans and shakes with the wind of the scene's weather (cuacaNow().angin).

const Tree = ({ x, z, s = 1 }) => (
  <group position={[x, 0, z]} scale={s}>
    <B p={[0, 1.2, 0]} s={[0.6, 2.4, 0.6]} c="#8a5a3c" />
    <group position={[0, 2.3, 0]} rotation={[0, 0, goyang(x)]}>
      <B p={[0, 0.9, 0]} s={[2.6, 2.0, 2.6]} c="#4fa84a" />
      <B p={[0, 2.3, 0]} s={[1.8, 1.2, 1.8]} c="#67bf55" />
    </group>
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
  const f = useCurrentFrame(), abu = cuacaNow().awan, k = 1 + cuacaNow().angin * 4;
  if (time === 'malam') return null;
  // grey weather: more, lower clouds in the weather's grey, pushed faster by the wind
  const list = abu ? [[-30, 18, -60, 12], [4, 21, -70, 15], [34, 17, -64, 13], [-8, 25, -80, 18], [18, 23, -75, 14], [-22, 27, -85, 16]] : [[-30, 22, -60, 8], [4, 26, -70, 11], [34, 20, -64, 9], [-8, 30, -80, 13]];
  const c = abu || '#ffffff';
  return list.map(([x, y, z, w], i) => (
    <group key={i} position={[x + ((f * 0.02 * k * (i + 1)) % 20), y, z]}>
      <B p={[0, 0, 0]} s={[w, 2, 4]} c={c} k="polos" shadow={false} />
      <B p={[w * 0.15, 1.5, 0]} s={[w * 0.5, 1.6, 3.4]} c={c} k="polos" shadow={false} />
    </group>
  ));
};

// --------------------------------------------------------------------------------------------
// The channel's mark, drawn here (no image file): a block face with wavy hair, glasses and a
// small moustache on the purple ground, MYSUF under it. Posters and stickers in the sets use it.
const MASKOT = new Map();
const maskotTex = () => MASKOT.get(tema().nama) || MASKOT.set(tema().nama, canvasTex(256, 256, (g, W, H) => {
  const r = (x, y, w, h, rad, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, rad); g.fill(); };
  r(0, 0, W, H, 18, tema().utama);
  r(74, 62, 108, 104, 16, '#b07650');
  r(66, 40, 124, 44, 18, '#1b1513');
  [[70, 34], [104, 28], [140, 30], [166, 38]].forEach(([x, y]) => r(x, y, 34, 26, 11, '#1b1513'));
  g.strokeStyle = '#1b1513'; g.lineWidth = 6;
  [[84, 98], [134, 98]].forEach(([x, y]) => { g.beginPath(); g.roundRect(x, y, 38, 28, 8); g.stroke(); });
  g.beginPath(); g.moveTo(122, 110); g.lineTo(134, 110); g.stroke();
  r(98, 108, 9, 9, 4, '#1b1513'); r(149, 108, 9, 9, 4, '#1b1513');
  r(108, 138, 40, 6, 3, '#1b1513');
  g.strokeStyle = '#7a3b2e'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.arc(128, 144, 14, 0.25, Math.PI - 0.25); g.stroke();
  g.fillStyle = '#ffd84a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 44px "Segoe UI Black", "Arial Black", sans-serif'; g.fillText('MYSUF', W / 2, 212);
}, false)).get(tema().nama);

// A lived-in bedroom. Colours of the bedding come from `color` (blanket).
const kamar = {
  outdoor: false,
  lamp: [0, 6, -1],
  spots: { tengah: [0, -0.8], pintu: [-5.6, -3.9], kasur: [4.6, -0.7, 1.05], rebah: [4.6, -2.05, 1.02, 0], kursi: [-2.6, -2.9, 0.72], jendela: [2.2, -3.8] },
  build: ({ time, sign, color }) => {
    const T = tema(), night = time === 'malam', sel = color || T.selimut, wood = '#8a5a3c';
    return (
      <>
        <Room floor="#c08a55" wall={T.kamarDinding} />
        <Door x={-5.6} z={-4.98} />
        <Plane p={[-5.6, 4.6, -4.95]} w={0.9} h={0.9} map={clockTex} />
        <Window x={2.2} z={-4.98} time={time} />
        {/* curtains on a rod, gathered at both sides */}
        <B p={[2.2, 4.95, -4.82]} s={[4.4, 0.1, 0.12]} c="#6b4a2f" k="polos" />
        {[0.45, 0.8, 3.6, 3.95].map((x, i) => <B key={x} p={[x, 3.35, -4.84 + (i % 2) * 0.05]} s={[0.4, 3.1, 0.1]} c={T.gorden[i % 2]} k="polos" />)}
        {/* string of small lights over the bed (they glow at night) */}
        {Array.from({ length: 11 }, (_, i) => {
          const x = 3.0 + i * 0.56, y = 5.75 - Math.sin((i / 10) * Math.PI) * 0.35;
          return <B key={'l' + i} p={[x, y, -4.9]} s={[0.14, 0.14, 0.1]} c={T.lampuHias[i % 3]} k="polos" glow={night ? 2.2 : 0.3} shadow={false} />;
        })}
        {night && <pointLight position={[5.6, 5.2, -4.2]} color="#ffd9a0" intensity={6} distance={7} decay={1.6} />}
        {/* bed: frame with feet, mattress, fitted sheet edge, blanket with a turned-down fold, pillow, bolster, headboard */}
        <B p={[4.6, 0.34, -2.7]} s={[3.3, 0.5, 4.7]} c={wood} k="papan" />
        {[[3.1, -0.5], [6.1, -0.5]].map(([x, z]) => <B key={x} p={[x, 0.3, z]} s={[0.3, 0.6, 0.3]} c={shade(wood, 0.8)} k="polos" />)}
        <Rb p={[4.6, 0.76, -2.7]} s={[3.1, 0.36, 4.5]} c={WHITE} rad={0.1} />
        <Rb p={[4.6, 0.93, -1.75]} s={[3.2, 0.18, 2.7]} c={sel} rad={0.08} />
        <Rb p={[4.6, 0.98, -3.2]} s={[3.2, 0.16, 0.5]} c={shade(sel, 1.25)} rad={0.07} />
        <B p={[4.6, 0.6, -0.42]} s={[3.2, 0.5, 0.06]} c={sel} k="polos" />
        <Rb p={[4.6, 1.08, -4.25]} s={[1.9, 0.34, 0.8]} c="#fff4d6" rad={0.15} />
        <Rb p={[3.42, 1.14, -2.5]} s={[0.5, 0.46, 2.3]} c={T.guling} rad={0.22} />
        <B p={[4.6, 1.3, -4.95]} s={[3.3, 2.6, 0.2]} c={wood} k="papan" />
        <B p={[4.6, 2.66, -4.95]} s={[3.5, 0.14, 0.3]} c={shade(wood, 0.8)} k="polos" />
        {/* bedside table: lamp, alarm clock, glass, a phone on its charger; slippers on the floor */}
        <B p={[7.3, 0.6, -4.3]} s={[1.3, 1.2, 1.2]} c="#d9b07a" k="papan" />
        <B p={[7.3, 0.75, -3.68]} s={[1.05, 0.4, 0.04]} c="#b08454" k="polos" shadow={false} />
        <B p={[7.3, 0.75, -3.65]} s={[0.2, 0.08, 0.06]} c="#e8c44a" k="polos" shadow={false} />
        <B p={[7.55, 1.5, -4.5]} s={[0.14, 0.6, 0.14]} c="#8b8f96" k="polos" />
        <Rb p={[7.55, 2.0, -4.5]} s={[0.6, 0.5, 0.6]} c="#fff2b3" rad={0.12} glow={night ? 1.6 : 0.15} />
        {night && <pointLight position={[7.3, 2.2, -3.9]} color="#ffd38a" intensity={10} distance={8} decay={1.6} />}
        <Rb p={[6.95, 1.38, -4.4]} s={[0.36, 0.36, 0.2]} c="#e5484d" rad={0.08} />
        <B p={[6.95, 1.38, -4.29]} s={[0.24, 0.24, 0.02]} c="#fbfaf5" k="polos" shadow={false} />
        <B p={[7.1, 1.33, -3.9]} s={[0.14, 0.26, 0.14]} c="#dfeff2" k="polos" />
        <B p={[7.55, 1.23, -3.95]} s={[0.2, 0.04, 0.36]} c="#22252e" k="polos" />
        <B p={[7.75, 1.22, -4.3]} s={[0.03, 0.03, 0.7]} c="#f4f1ea" k="polos" shadow={false} />
        {[2.35, 2.7].map((x) => <B key={x} p={[x, 0.06, -1.0]} s={[0.26, 0.1, 0.56]} c={T.sandal} k="polos" />)}
        {/* wardrobe against the side wall with a jacket hanging on its door, laundry basket under the window */}
        <B p={[8.2, 2.7, -1.2]} s={[1.3, 5.4, 3.2]} c="#b98552" k="papan" />
        <B p={[7.54, 2.7, -1.2]} s={[0.03, 5.2, 0.05]} c="#8a5a3c" k="polos" shadow={false} />
        {[-1.45, -0.95].map((z) => <B key={z} p={[7.52, 2.6, z]} s={[0.06, 0.5, 0.08]} c="#e8c44a" k="polos" shadow={false} />)}
        <B p={[7.48, 3.4, -2.1]} s={[0.16, 1.5, 0.9]} c="#2f3b52" k="polos" />
        <Rb p={[1.6, 0.5, -4.4]} s={[0.9, 1.0, 0.8]} c="#e6dcc0" rad={0.1} />
        <B p={[1.55, 1.05, -4.4]} s={[0.7, 0.2, 0.6]} c="#e2604a" k="polos" />
        <B p={[1.8, 1.12, -4.3]} s={[0.4, 0.16, 0.4]} c="#f4f1ea" k="polos" />
        {/* desk: laptop, lamp, books, mug, pencil cup; chair with a backrest and a bag beside it */}
        <B p={[-2.6, 1.15, -4.2]} s={[3.0, 0.16, 1.4]} c="#d9b07a" k="papan" />
        <Legs x={-2.6} z={-4.2} w={3.0} d={1.4} h={1.07} c="#b08454" />
        <B p={[-3.6, 0.75, -4.2]} s={[0.8, 0.7, 1.2]} c="#c9a06a" k="papan" />
        <B p={[-2.6, 1.27, -4.0]} s={[1.0, 0.06, 0.7]} c="#c9ced6" k="polos" />
        <B p={[-2.6, 1.62, -4.4]} s={[1.0, 0.68, 0.05]} c="#2a2f3a" k="polos" />
        <B p={[-2.6, 1.62, -4.37]} s={[0.9, 0.58, 0.02]} c="#7fd3ff" k="polos" glow={0.9} shadow={false} />
        <B p={[-1.4, 1.55, -4.5]} s={[0.3, 0.6, 0.3]} c="#fff2b3" k="polos" glow={night ? 1.4 : 0.15} />
        {[['#e5484d', 0], ['#3f8fd9', 0.13], ['#30a46c', 0.26]].map(([c, y]) => <B key={c} p={[-3.7, 1.3 + y, -4.3]} s={[0.7 - y, 0.12, 0.5]} c={c} k="polos" />)}
        <B p={[-1.75, 1.36, -3.85]} s={[0.22, 0.26, 0.22]} c="#fbfaf5" k="polos" />
        <B p={[-3.1, 1.38, -4.6]} s={[0.2, 0.3, 0.2]} c="#3a3d45" k="polos" />
        {[['#ffd84a', -3.14], ['#e5484d', -3.06]].map(([c, x]) => <B key={c} p={[x, 1.62, -4.6]} s={[0.04, 0.3, 0.04]} c={c} k="polos" shadow={false} />)}
        <B p={[-2.6, 0.66, -2.9]} s={[1.0, 0.12, 1.0]} c={T.kursi} k="polos" />
        <Legs x={-2.6} z={-2.9} w={1.0} d={1.0} h={0.6} c={shade(T.kursi, 0.7)} />
        <B p={[-2.6, 1.25, -3.36]} s={[1.0, 1.1, 0.12]} c={T.kursi} k="polos" />
        <Rb p={[-0.75, 0.42, -4.3]} s={[0.7, 0.84, 0.4]} c="#2f3b52" rad={0.12} />
        <B p={[-0.75, 0.5, -4.08]} s={[0.4, 0.3, 0.04]} c="#4a5a7a" k="polos" shadow={false} />
        {/* wall shelf over the desk: books, a small trophy, a cactus */}
        <B p={[-3.4, 3.2, -4.75]} s={[2.0, 0.1, 0.5]} c="#b08454" k="papan" />
        {[['#3f8fd9', 0.56], ['#f2c14e', 0.48], ['#e86f8f', 0.6], ['#5bbf7a', 0.5]].map(([c, h], i) => <B key={c} p={[-4.15 + i * 0.17, 3.25 + h / 2, -4.75]} s={[0.14, h, 0.36]} c={c} k="polos" />)}
        <B p={[-3.2, 3.33, -4.75]} s={[0.26, 0.16, 0.26]} c="#3a3d45" k="polos" />
        <B p={[-3.2, 3.58, -4.75]} s={[0.2, 0.36, 0.2]} c="#e8c44a" k="polos" />
        <B p={[-2.7, 3.38, -4.75]} s={[0.26, 0.26, 0.26]} c="#c96f4a" k="polos" />
        <Rb p={[-2.7, 3.7, -4.75]} s={[0.2, 0.42, 0.2]} c="#4f9a4a" rad={0.08} />
        {/* rug, poster, a second small poster, plant */}
        <B p={[0, 0.02, -0.8]} s={[5, 0.04, 3.4]} c={T.karpet[0]} />
        <B p={[0, 0.03, -0.8]} s={[4.4, 0.04, 2.8]} c={T.karpet[1]} k="polos" shadow={false} />
        <Sign p={[-0.9, 3.7, -4.97]} w={1.4} h={1.8} text={sign || 'MIMPI\nBESAR'} bg={T.poster[0]} fg={T.poster[1]} />
        {/* the channel's own mark: a mascot poster, and a mascot sticker on the wardrobe */}
        {T.nama !== 'netral' ? <Plane p={[-0.9, 5.35, -4.96]} w={1.0} h={1.0} map={maskotTex()} /> : <Plane p={[-0.9, 5.3, -4.96]} w={1.0} h={0.8} map={PICS[0]} />}
        {T.nama !== 'netral' && <mesh position={[7.53, 3.9, -0.5]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[0.6, 0.6]} /><meshStandardMaterial map={maskotTex()} roughness={0.8} /></mesh>}
        <B p={[-7.4, 0.4, -4.2]} s={[0.8, 0.8, 0.8]} c="#c96f4a" />
        <B p={[-7.4, 1.25, -4.2]} s={[1.1, 0.9, 1.1]} c="#5aa64a" />
        <B p={[-7.25, 1.95, -4.2]} s={[0.7, 0.6, 0.7]} c="#67bf55" />
      </>
    );
  },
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

// ---------- background life: traffic and passers-by ----------
// Extras are plain block people in mixed colours; they only ever appear far behind the cast.
const EXTRAS = [
  { hair: 'pendek', hairColor: '#1c1512', shirt: '#4f8fd9', pants: '#2a2a30' },
  { hair: 'bob', hairColor: '#2a1c14', shirt: '#f2c14e', skirt: '#5b3a4a' },
  { hair: 'pendek', hairColor: '#3a2a1c', shirt: '#5bbf7a', pants: '#3d4a66', skin: 'gelap' },
  { hair: 'bob', hairColor: '#1c1512', shirt: '#e86f8f', pants: '#2f3440', skin: 'terang' },
  { hair: 'pendek', hairColor: '#2a1c14', shirt: '#f4f1ea', pants: '#4a3a2c' },
];
const VEH = { mobil: Mobil, angkot: Angkot, pickup: Pickup, motor: Motor };
// lanes: [{ z, dir: 1 | -1 (toward +x / -x), v: units per second, list: [[jenis, warna], ...] }].
// `clock` is the video time in seconds, so traffic keeps flowing across cuts within one set.
const Traffic = ({ clock, time, lanes, span = 48 }) => lanes.flatMap((ln, li) => ln.list.map(([jenis, c], i) => {
  const V = VEH[jenis], gap = span / ln.list.length;
  const x = (((clock * ln.v + i * gap + (ln.off || 0)) % span) + span) % span - span / 2;
  return (
    <group key={li + '-' + i} position={[ln.dir * x, 0, ln.z]} rotation={[0, ln.dir > 0 ? 0 : Math.PI, 0]}>
      <V c={c} time={time} sorot={false} />
      {jenis === 'motor' && <Char def={EXTRAS[(li + i) % EXTRAS.length]} x={-0.35} z={0} rotY={Math.PI / 2} P={pose('drive', clock, 0, i)} seat={1.2} />}
    </group>
  );
}));
// people walking along a pavement: z, how many, speed; alternate directions
const Walkers = ({ clock, z, n = 4, span = 44, v = 1.5 }) => Array.from({ length: n }, (_, i) => {
  const dir = i % 2 ? -1 : 1, sp = v * (0.85 + (i % 3) * 0.14);
  const x = (((clock * sp + i * (span / n) + i * 3.7) % span) + span) % span - span / 2;
  return <Char key={i} def={EXTRAS[i % EXTRAS.length]} x={dir * x} z={z + (i % 2 ? 0.7 : -0.5)} rotY={dir * Math.PI / 2} P={pose('walk', clock, (clock * sp) / 0.5 * Math.PI, i)} />;
});

// A neighbourhood house: stacked pitched roof with a ridge, orange water tank on a stand, awning
// over the window, planter with bushes, AC unit, porch lamp (lit at night), house number.
// Street houses. `gaya` picks the build so a row of houses does not look like copies:
//   biasa  - one storey, stacked pitched roof (the old house)
//   mysuf  - the family home: biasa plus a low fence with a gate gap, door canopy,
//            mailbox, potted bougainvillea, house-style water tank and a big number plate
//   tingkat- two storeys with a balcony and a clothesline of laundry
//   datar  - flat-roof minimalist house: slatted wood panel, roll-up garage door, parapet
//   kayu   - wooden house on low posts with steps, shutters and a hanging bird cage
const House = (props) => {
  const { gaya = 'biasa' } = props;
  if (gaya === 'tingkat') return <RumahTingkat {...props} />;
  if (gaya === 'datar') return <RumahDatar {...props} />;
  if (gaya === 'kayu') return <RumahKayu {...props} />;
  return <RumahBiasa {...props} />;
};

// Lamp, number, AC: the small things every house front carries.
const Teras = ({ doorX, y = 0, no, night }) => (
  <>
    <B p={[doorX - 1.5, y + 3.3, 2.3]} s={[0.3, 0.36, 0.2]} c="#fff2b3" k="polos" glow={night ? 1.6 : 0.1} shadow={false} />
    {night && <pointLight position={[doorX - 1.2, y + 3.0, 3.2]} color="#ffd9a0" intensity={9} distance={7} decay={1.6} />}
    {no && <Sign p={[doorX + 1.2, y + 3.0, 2.24]} w={0.5} h={0.4} text={no} bg="#fbfaf5" fg="#2a2a30" size={0.7} />}
  </>
);
const Atap = ({ roof, y = 0, w = 1 }) => (
  <>
    <B p={[0, y + 4.35, 0]} s={[7.9 * w, 0.3, 5.2]} c={shade(roof, 0.8)} k="polos" />
    {[[7.6, 4.8, 4.75], [6.2, 3.6, 5.3], [4.6, 2.2, 5.8]].map(([a, d, h]) => <B key={h} p={[0, y + h, 0]} s={[a * w, 0.6, d]} c={roof} k="bata" />)}
    <B p={[0, y + 6.2, 0]} s={[3.4 * w, 0.24, 0.5]} c={shade(roof, 0.75)} k="polos" />
  </>
);
const Tandon = ({ x = 2.2, y = 6.4, c = '#f2913d' }) => (
  <>
    <B p={[x, y, -1.2]} s={[1.3, 1.6, 1.3]} c="#8b8f96" k="polos" />
    <Rb p={[x, y + 1.5, -1.2]} s={[1.5, 1.5, 1.5]} c={c} rad={0.45} />
    <Rb p={[x, y + 2.32, -1.2]} s={[0.6, 0.2, 0.6]} c={shade(c, 0.85)} rad={0.08} />
  </>
);

const RumahBiasa = ({ x, wall, roof, time, doorX = -1.2, no = '7', door = '#7a4a2c', gaya }) => {
  const night = time === 'malam', trim = shade(wall, 0.8), T = tema(), khas = gaya === 'mysuf';
  const gapL = doorX - 1.2, gapR = doorX + 1.2;
  return (
    <group position={[x, 0, -7.2]}>
      <B p={[0, 2.1, 0]} s={[7, 4.2, 4.4]} c={wall} />
      <B p={[0, 0.4, 2.22]} s={[7, 0.8, 0.06]} c={trim} k="bata" shadow={false} />
      <B p={[0, 4.35, 0]} s={[7.9, 0.3, 5.2]} c={shade(roof, 0.8)} k="polos" />
      {[[7.6, 4.8, 4.75], [6.2, 3.6, 5.3], [4.6, 2.2, 5.8]].map(([w, d, y]) => <B key={y} p={[0, y, 0]} s={[w, 0.6, d]} c={roof} k="bata" />)}
      <B p={[0, 6.2, 0]} s={[3.4, 0.24, 0.5]} c={shade(roof, 0.75)} k="polos" />
      <Door x={doorX} z={2.24} c={door} />
      <B p={[doorX, 0.1, 2.9]} s={[2.4, 0.2, 1.2]} c="#d8d2c4" k="polos" />
      <Window x={doorX + 2.8} y={2.3} z={2.24} w={1.8} h={1.4} time={time} />
      <B p={[doorX + 2.8, 3.3, 2.6]} r={[0.35, 0, 0]} s={[2.5, 0.1, 0.9]} c={roof} k="polos" />
      <B p={[doorX + 2.8, 0.35, 2.75]} s={[2.4, 0.7, 0.7]} c="#b98552" k="bata" />
      {[-0.75, 0, 0.75].map((dx) => <B key={dx} p={[doorX + 2.8 + dx, 0.95, 2.75]} s={[0.66, 0.6, 0.6]} c={dx ? '#4f9a4a' : '#67bf55'} />)}
      <Teras doorX={doorX} no={khas ? null : no} night={night} />
      <Rb p={[doorX > 0 ? -2.8 : 2.9, 3.4, 2.45]} s={[1.1, 0.7, 0.4]} c="#e9edf2" rad={0.08} />
      <Tandon c={khas ? T.kuning : '#f2913d'} />
      {khas && <>
        {/* door canopy: slanted roof sheet in the house colour with a yellow edge */}
        <B p={[doorX, 3.95, 2.95]} r={[0.28, 0, 0]} s={[2.8, 0.12, 1.6]} c={T.utama} k="polos" />
        <B p={[doorX, 3.72, 3.74]} s={[2.8, 0.12, 0.08]} c={T.kuning} k="polos" />
        {/* big number plate */}
        <Sign p={[doorX + 1.38, 2.75, 2.26]} w={0.62} h={0.5} text={no} bg={T.kuning} fg="#1d1d20" size={0.75} />
        {/* low fence along the front, open at the door */}
        {[[-3.5, gapL], [gapR, 3.5]].map(([a, b]) => b - a > 0.2 && (
          <group key={a}>
            <B p={[(a + b) / 2, 0.25, 3.7]} s={[b - a, 0.5, 0.3]} c={T.krem} k="bata" />
            <B p={[(a + b) / 2, 1.15, 3.7]} s={[b - a, 0.08, 0.08]} c={T.utama} k="polos" />
            <B p={[(a + b) / 2, 0.8, 3.7]} s={[b - a, 0.08, 0.08]} c={T.utama} k="polos" />
            {Array.from({ length: Math.max(1, Math.round((b - a) / 0.35)) }, (_, i) => (
              <B key={i} p={[a + (i + 0.5) * (b - a) / Math.max(1, Math.round((b - a) / 0.35)), 0.85, 3.7]} s={[0.06, 0.7, 0.06]} c={T.utama} k="polos" shadow={false} />
            ))}
          </group>
        ))}
        {/* gate pillars with yellow caps; the right one carries the mailbox */}
        {[gapL, gapR].map((px) => (
          <group key={px}>
            <B p={[px, 0.75, 3.7]} s={[0.5, 1.5, 0.5]} c={T.krem} k="bata" />
            <B p={[px, 1.56, 3.7]} s={[0.62, 0.12, 0.62]} c={T.kuning} k="polos" />
          </group>
        ))}
        <Rb p={[gapR, 1.12, 3.99]} s={[0.42, 0.34, 0.14]} c={T.kuning} rad={0.05} />
        <B p={[gapR, 1.2, 4.07]} s={[0.26, 0.04, 0.02]} c="#1d1d20" k="polos" shadow={false} />
        {/* bougainvillea in a pot at the corner, climbing the wall */}
        <Pot p={[-3.0, 0, 3.0]} s={1.1} />
        {[[-3.0, 1.3, 3.0, 0.8], [-3.1, 2.0, 2.6, 0.7], [-2.7, 2.6, 2.4, 0.55], [-3.2, 2.9, 2.35, 0.5]].map(([bx, by, bz, r], i) => (
          <Rb key={i} p={[bx, by, bz]} s={[r, r, r]} c={i % 2 ? '#e4559a' : '#f27ab4'} rad={r * 0.35} />
        ))}
        <B p={[doorX, 0.22, 3.2]} s={[1.3, 0.04, 0.7]} c={T.utama} k="polos" shadow={false} />
      </>}
    </group>
  );
};

const RumahTingkat = ({ x, wall, roof, time, doorX = -1.2, no = '7', door = '#7a4a2c' }) => {
  const night = time === 'malam', trim = shade(wall, 0.8), up = 3.8;
  const baju = ['#e5484d', '#ffd84a', '#3f8fd9', '#fbfaf5', '#67bf55'];
  return (
    <group position={[x, 0, -7.2]}>
      <B p={[0, 2.1, 0]} s={[7, 4.2, 4.4]} c={wall} />
      <B p={[0, 0.4, 2.22]} s={[7, 0.8, 0.06]} c={trim} k="bata" shadow={false} />
      <B p={[0, 4.3, 0.2]} s={[7.2, 0.24, 4.8]} c={shade(wall, 0.85)} k="polos" />
      <B p={[0, 4.2 + up / 2, -0.3]} s={[6.4, up, 3.8]} c={shade(wall, 1.04)} />
      <Door x={doorX} z={2.24} c={door} />
      <B p={[doorX, 0.1, 2.9]} s={[2.4, 0.2, 1.2]} c="#d8d2c4" k="polos" />
      <Window x={doorX + 2.9} y={2.3} z={2.24} w={1.8} h={1.4} time={time} />
      <Teras doorX={doorX} no={no} night={night} />
      {/* balcony: slab, glass door, rail, and laundry drying on a line */}
      <B p={[0, 4.45, 2.0]} s={[6.4, 0.18, 1.2]} c={shade(wall, 0.8)} k="polos" />
      <Window x={-1.4} y={6.0} z={1.62} w={1.5} h={2.4} time={time} />
      <Window x={1.8} y={6.3} z={1.62} w={1.6} h={1.2} time={time} />
      <B p={[0, 5.5, 2.58]} s={[6.4, 0.1, 0.1]} c="#3a3b42" k="polos" />
      {Array.from({ length: 17 }, (_, i) => <B key={i} p={[-3.1 + i * 0.39, 5.0, 2.58]} s={[0.06, 0.9, 0.06]} c="#3a3b42" k="polos" shadow={false} />)}
      <B p={[0.6, 6.9, 2.2]} s={[4.4, 0.03, 0.03]} c="#d8d2c4" k="polos" shadow={false} />
      {baju.map((c, i) => <B key={i} p={[-1.2 + i * 0.9, 6.5, 2.2]} s={[0.6, i % 2 ? 0.7 : 0.55, 0.05]} c={c} k="polos" />)}
      <Atap roof={roof} y={up - 0.2} w={0.92} />
      <Rb p={[2.9, 3.4, 2.45]} s={[1.1, 0.7, 0.4]} c="#e9edf2" rad={0.08} />
    </group>
  );
};

const RumahDatar = ({ x, wall, roof, time, doorX = -1.2, no = '7', door = '#3a3b42' }) => {
  const night = time === 'malam', kayu = '#a56a3e';
  return (
    <group position={[x, 0, -7.2]}>
      <B p={[0, 2.4, 0]} s={[7, 4.8, 4.4]} c={wall} />
      <B p={[0, 4.95, 0.2]} s={[7.6, 0.3, 5.0]} c={roof} k="polos" />
      <B p={[0, 5.4, 0]} s={[7.0, 0.6, 4.4]} c={shade(wall, 0.92)} k="polos" />
      {/* roll-up garage door on the right */}
      <B p={[1.7, 1.6, 2.22]} s={[3.4, 3.2, 0.08]} c="#9aa0a8" k="polos" />
      {Array.from({ length: 10 }, (_, i) => <B key={i} p={[1.7, 0.2 + i * 0.32, 2.28]} s={[3.4, 0.04, 0.04]} c="#7d838c" k="polos" shadow={false} />)}
      <B p={[1.7, 0.06, 3.4]} s={[3.6, 0.12, 2.2]} c="#b8b2a6" k="ubin" />
      {/* slatted wood panel around the door, the house's accent */}
      <B p={[doorX, 2.4, 2.21]} s={[2.6, 4.8, 0.06]} c={kayu} k="polos" />
      {Array.from({ length: 8 }, (_, i) => <B key={i} p={[doorX - 1.15 + i * 0.33, 2.4, 2.27]} s={[0.12, 4.8, 0.08]} c={shade(kayu, 0.82)} k="polos" shadow={false} />)}
      <Door x={doorX} z={2.3} c={door} />
      <Sign p={[doorX + 1.0, 4.1, 2.32]} w={0.5} h={0.4} text={no} bg="#1d1d20" fg="#fbfaf5" size={0.7} />
      <B p={[doorX, 4.2, 2.35]} s={[1.0, 0.12, 0.18]} c="#fff2b3" k="polos" glow={night ? 1.8 : 0.1} shadow={false} />
      {night && <pointLight position={[doorX, 3.8, 3.2]} color="#ffe2b0" intensity={8} distance={6} decay={1.6} />}
      <B p={[1.7, 3.9, 2.24]} s={[3.0, 0.5, 0.06]} c={SKY[time]} k="polos" glow={night ? 0.5 : 0.9} shadow={false} />
      <Pot p={[-3.0, 0, 2.8]} s={0.9} c="#3a3b42" />
      <Rb p={[-3.0, 1.4, 2.8]} s={[0.5, 1.4, 0.5]} c="#4f9a4a" rad={0.2} />
    </group>
  );
};

const RumahKayu = ({ x, wall, roof, time, doorX = -1.2, no = '7', door = '#6a3f24' }) => {
  const night = time === 'malam', kayu = wall || '#b5794a', gelap = shade(kayu, 0.7), lift = 0.7;
  return (
    <group position={[x, 0, -7.2]}>
      {[-3.2, -1.1, 1.1, 3.2].map((px) => <B key={px} p={[px, lift / 2, 1.8]} s={[0.36, lift, 0.36]} c={gelap} k="polos" />)}
      <B p={[0, lift + 0.1, 0.3]} s={[7.2, 0.2, 4.8]} c={gelap} k="papan" />
      <B p={[0, lift + 0.2 + 1.9, 0]} s={[7, 3.8, 4.4]} c={kayu} k="papan" />
      <Atap roof={roof} y={lift - 0.4} />
      <group position={[0, lift + 0.2, 0]}>
        <Door x={doorX} z={2.24} c={door} />
        <Window x={doorX + 2.8} y={2.1} z={2.24} w={1.6} h={1.3} time={time} />
        {[-1.15, 1.15].map((d) => <B key={d} p={[doorX + 2.8 + d, 2.1, 2.32]} s={[0.55, 1.6, 0.08]} c="#4f8a5a" k="papan" />)}
        <Teras doorX={doorX} y={-0.3} no={no} night={night} />
      </group>
      {[0, 1, 2].map((i) => <B key={i} p={[doorX, 0.12 + i * 0.22, 3.4 - i * 0.35]} s={[1.8, 0.2, 0.4]} c={gelap} k="papan" />)}
      {/* bird cage hanging from the eave */}
      <B p={[2.6, 4.1, 2.9]} s={[0.03, 0.7, 0.03]} c="#3a2a1a" k="polos" shadow={false} />
      <Rb p={[2.6, 3.55, 2.9]} s={[0.55, 0.5, 0.55]} c="#d9b26a" rad={0.2} />
      <B p={[2.6, 3.5, 2.9]} s={[0.16, 0.14, 0.12]} c="#ffd84a" k="polos" shadow={false} />
    </group>
  );
};
const jalan = {
  outdoor: true,
  spots: { tengah: [0, -1.2], kiri: [-3, -1.2], kanan: [3, -1.2], pintu1: [-5.2, -4.2], pintu2: [3.3, -4.2], motor: [6.2, -2.4, 1.2, 90] },
  build: ({ time, awan }) => (
    <>
      <B p={[0, -0.15, -6]} s={[90, 0.3, 14]} c="#cfc8bb" k="ubin" />
      <B p={[0, -0.45, 3.2]} s={[90, 0.3, 6]} c="#55575e" />
      <B p={[0, -0.15, 22]} s={[90, 0.3, 32]} c="#cfc8bb" k="ubin" />
      {Array.from({ length: 24 }, (_, i) => <B key={i} p={[-36 + i * 3, -0.29, 3.2]} s={[1.2, 0.02, 0.15]} c="#f2f2f2" k="polos" shadow={false} />)}
      {/* the first house is the family home: it wears the house style */}
      <House x={-4} gaya="mysuf" wall={tema().rumahDinding} roof={tema().rumahAtap} door={tema().rumahPintu} time={time} no="26" />
      <House x={4.5} gaya="datar" wall="#e6e3dc" roof="#3a3b42" time={time} no="24" />
      <House x={-12} gaya="tingkat" wall="#f4c6c6" roof="#8a4a3c" time={time} no="28" />
      <House x={12.5} gaya="kayu" wall="#b5794a" roof="#5f8a4a" time={time} no="22" />
      <B p={[0.6, 3.5, -3.4]} s={[0.25, 7, 0.25]} c="#8b8f96" k="polos" />
      <B p={[0.6, 6.6, -3.4]} s={[2.2, 0.15, 0.15]} c="#8b8f96" k="polos" />
      <B p={[0, 6.4, -3.4]} s={[90, 0.04, 0.04]} c="#222" k="polos" shadow={false} />
      <B p={[0, 6.7, -3.6]} s={[90, 0.04, 0.04]} c="#222" k="polos" shadow={false} />
      <group position={[6.2, 0, -2.4]}><Motor time={time} /></group>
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
const kota = {
  outdoor: true,
  spots: { tengah: [0, -1], kiri: [-3, -1], kanan: [3, -1], halte: [5.2, -3.3, 0.75, 0], jauh: [0, -3.4] },
  build: ({ time, sign, jendela, awan, ramai, clock = 0 }) => {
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
        {/* ground-floor shops on the far side: awning, lit window, door, name board */}
        {front.map(([x, w], i) => {
          const [nama, c] = [['FOTOKOPI', '#3f8fd9'], ['KOPI', '#8a5a3c'], ['TOKO', '#e5484d'], ['LAUNDRY', '#30a46c'], ['APOTEK', '#2f7d6d'], ['BAKSO', '#f2913d']][i % 6];
          return (
            <group key={'r' + i} position={[x, 0, -14.46]}>
              <B p={[0, 1.9, 0]} s={[w - 0.5, 3.8, 0.08]} c="#f4efe4" k="polos" shadow={false} />
              <B p={[-w * 0.14, 1.75, 0.06]} s={[w * 0.5, 2.3, 0.04]} c={night ? '#ffe9b0' : '#bfe4f7'} k="polos" glow={night ? 1.1 : 0.25} shadow={false} />
              <B p={[w * 0.28, 1.5, 0.06]} s={[1.5, 3.0, 0.06]} c={shade(c, 0.75)} k="polos" shadow={false} />
              <B p={[0, 3.5, 0.75]} r={[0.3, 0, 0]} s={[w - 0.4, 0.1, 1.6]} c={c} k="polos" />
              <Sign p={[0, 4.35, 0.08]} w={Math.min(w - 1, 4.4)} h={0.8} text={nama} bg={c} fg="#fbfaf5" size={0.66} glow={night ? 0.9 : 0} />
            </group>
          );
        })}
        {/* food cart with its seller, power pole with wires, bins and bollards */}
        <group position={[1.9, 0, -11.4]}>
          <B p={[0, 1.0, 0]} s={[2.4, 1.1, 1.2]} c={tema().gerobak} k="papan" />
          <B p={[0, 2.0, -0.1]} s={[2.2, 1.0, 1.0]} c="#bfe4f7" k="polos" glow={night ? 0.5 : 0.1} shadow={false} />
          <B p={[0, 2.9, 0]} s={[2.8, 0.14, 1.6]} c="#e5484d" k="polos" />
          {[-1.1, 1.1].map((dx) => <B key={dx} p={[dx, 2.0, 0.5]} s={[0.1, 1.8, 0.1]} c="#8b8f96" k="polos" />)}
          {[-0.8, 0.8].map((dx) => <B key={'w' + dx} p={[dx, 0.4, 0.62]} s={[0.8, 0.8, 0.14]} c="#1d1e22" k="polos" />)}
          <Sign p={[0, 1.0, 0.62]} w={2.0} h={0.5} text={tema().gerobakNama} bg="#fbfaf5" fg="#e5484d" size={0.6} />
          {night && <pointLight position={[0, 2.5, 0.6]} color="#fff0c8" intensity={8} distance={6} decay={1.6} />}
          <Char def={EXTRAS[4]} x={0.2} z={-1.1} rotY={0} P={pose('fold', clock, 0, 3)} />
        </group>
        <B p={[-5.4, 4.5, -10.9]} s={[0.3, 9, 0.3]} c="#6b5a4a" k="polos" />
        <B p={[-5.4, 8.4, -10.9]} s={[2.6, 0.16, 0.16]} c="#6b5a4a" k="polos" />
        {[-1.1, 1.1].map((dx) => <B key={'k' + dx} p={[10, 8.3, -10.9 + dx * 0]} s={[90, 0.04, 0.04]} c="#22232a" k="polos" shadow={false} />)}
        <B p={[10, 8.1, -11.3]} s={[90, 0.04, 0.04]} c="#22232a" k="polos" shadow={false} />
        {[[-7, '#30a46c'], [-6.2, '#f2913d']].map(([bx, c]) => <group key={bx}><Rb p={[bx, 0.55, -4.0]} s={[0.7, 1.1, 0.7]} c={c} rad={0.1} /><B p={[bx, 1.14, -4.0]} s={[0.76, 0.1, 0.76]} c="#26272c" k="polos" /></group>)}
        {[-3, 3.2, 8.4].map((bx) => <group key={'bo' + bx}><Rb p={[bx, 0.45, -4.35]} s={[0.26, 0.9, 0.26]} c="#f2c14e" rad={0.1} /><B p={[bx, 0.7, -4.35]} s={[0.28, 0.12, 0.28]} c="#26272c" k="polos" shadow={false} /></group>)}
        {/* neon sign on a building and a bus stop with a bench */}
        <Sign p={[-2.5, 9, -14.45]} w={5.4} h={1.4} text={sign || 'KOTA'} bg={night ? '#160f2a' : '#2b2340'} fg="#ff8fc6" glow={night ? 1.6 : 0.3} />
        <group position={[5.2, 0, -3.6]}>
          <B p={[0, 3.3, 0]} s={[4.2, 0.18, 1.8]} c="#2f3b52" k="polos" />
          <Sign p={[-1.3, 3.65, 0.4]} w={1.3} h={0.5} text="HALTE" bg={tema().utama} fg="#fbfaf5" size={0.6} />
          <B p={[-1.95, 1.65, -0.6]} s={[0.16, 3.3, 0.16]} c="#8b8f96" k="polos" />
          <B p={[1.95, 1.65, -0.6]} s={[0.16, 3.3, 0.16]} c="#8b8f96" k="polos" />
          <B p={[0, 1.8, -0.75]} s={[3.8, 2.4, 0.06]} c={night ? '#4d6683' : '#9fd8ff'} k="polos" glow={night ? 0.06 : 0} />
          <B p={[0, 0.68, 0.1]} s={[3, 0.14, 0.8]} c="#b0703f" k="papan" />
          <Legs x={0} z={0.1} w={3} d={0.8} h={0.62} c="#5b5f66" />
          {night && <pointLight position={[0, 3.0, 0.3]} color="#cfe6ff" intensity={10} distance={7} decay={1.6} />}
        </group>
        {/* the street is alive by default (`ramai: false` = two parked cars, nobody walking) */}
        {ramai === false ? (
          <>
            <group position={[-3.6, 0, -6.4]} rotation={[0, Math.PI, 0]}><Mobil c="#e85d5d" time={time} /></group>
            <group position={[6.5, 0, -9.3]}><Mobil c="#f2c14e" time={time} /></group>
          </>
        ) : (
          <>
            <Traffic clock={clock} time={time} lanes={[
              { z: -6.4, dir: -1, v: 6.5, off: 9, list: [['mobil', '#e85d5d'], ['motor', '#3f8fd9'], ['angkot'], ['motor', '#2a2a30']] },
              { z: -9.3, dir: 1, v: 5.6, off: 30, list: [['pickup', '#f1efe8'], ['mobil', '#f2c14e'], ['motor', '#d9463b'], ['mobil', '#7fbf8f']] },
            ]} />
            <Walkers clock={clock} z={-12.6} n={night ? 3 : 5} />
          </>
        )}
        {[-9, 1, 11].map((x) => <Lamp key={'l' + x} x={x} z={-4.2} time={time} />)}
        {[-14, -5, 15].map((x) => (
          <group key={'t' + x} position={[x, 0, -4.2]}>
            <B p={[0, 0.4, 0]} s={[1.1, 0.8, 1.1]} c="#8b8f96" k="polos" />
            <B p={[0, 1.6, 0]} s={[0.3, 1.8, 0.3]} c="#7a4e34" />
            <group position={[0, 2.3, 0]} rotation={[0, 0, goyang(x)]}><B p={[0, 0.6, 0]} s={[1.6, 1.4, 1.6]} c="#4f9a4a" /></group>
          </group>
        ))}
        {/* zebra crossing, a pedestrian light that cycles red-green, a street name sign */}
        {Array.from({ length: 6 }, (_, i) => <B key={'z' + i} p={[-1.2, -0.08, -5.4 - i * 0.96]} s={[2.6, 0.02, 0.5]} c="#f2f2f2" k="polos" shadow={false} />)}
        <group position={[-3.6, 0, -4.4]}>
          <B p={[0, 1.7, 0]} s={[0.16, 3.4, 0.16]} c="#3a3d45" k="polos" />
          <Rb p={[0, 3.7, 0.05]} s={[0.5, 1.1, 0.36]} c="#26272c" rad={0.06} />
          {(() => { const ph = (clock % 8) / 8, merah = ph < 0.5; return (<>
            <B p={[0, 3.95, 0.24]} s={[0.28, 0.28, 0.04]} c={merah ? '#ff4a4a' : '#5a2020'} k="polos" glow={merah ? 2 : 0} shadow={false} />
            <B p={[0, 3.45, 0.24]} s={[0.28, 0.28, 0.04]} c={!merah ? '#4aff7a' : '#1f4a2a'} k="polos" glow={!merah ? 2 : 0} shadow={false} />
          </>); })()}
        </group>
        <group position={[9.6, 0, -4.4]}>
          <B p={[0, 1.8, 0]} s={[0.12, 3.6, 0.12]} c="#8b8f96" k="polos" />
          <Sign p={[0.7, 3.4, 0.08]} w={1.7} h={0.45} text="JL. MELATI" bg="#1f7a4a" fg="#fbfaf5" size={0.6} />
        </group>
        {/* drain grates along the curb, a manhole on the sidewalk */}
        {Array.from({ length: 14 }, (_, i) => <B key={'dr' + i} p={[-19 + i * 3, 0.005, -4.35]} s={[0.9, 0.02, 0.3]} c="#3a3b40" k="polos" shadow={false} />)}
        <mesh position={[3.4, 0.01, -2.6]}><cylinderGeometry args={[0.45, 0.45, 0.02, 20]} /><meshStandardMaterial color="#5a5c62" roughness={0.6} metalness={0.3} /></mesh>
        {/* upstairs life: AC units on the facades, water tanks, antennas and dishes on the roofs */}
        {front.map(([x, w, h], i) => {
          const q = rng(40 + i);
          return (
            <group key={'up' + i}>
              {Array.from({ length: 3 }, (_, j) => <Rb key={j} p={[x - w / 2 + 0.9 + q() * (w - 1.8), 6.2 + j * 2.6 + q() * 1.2, -14.35]} s={[0.9, 0.55, 0.32]} c="#e9edf2" rad={0.06} />)}
              <B p={[x + w * 0.22, h + 0.5, -17.5]} s={[1.0, 1.0, 1.0]} c="#8b8f96" k="polos" />
              <Rb p={[x + w * 0.22, h + 1.5, -17.5]} s={[1.2, 1.2, 1.2]} c={['#f2913d', '#3f8fd9', '#e9edf2'][i % 3]} rad={0.35} />
              <B p={[x - w * 0.25, h + 1.3, -16.5]} s={[0.06, 2.6, 0.06]} c="#5b5f66" k="polos" />
              <B p={[x - w * 0.25, h + 2.3, -16.5]} s={[1.2, 0.05, 0.05]} c="#5b5f66" k="polos" />
              {i % 2 === 0 && <mesh position={[x + w * 0.05, h + 0.7, -15.6]} rotation={[-0.9, 0, 0]}><cylinderGeometry args={[0.6, 0.15, 0.2, 18]} /><meshStandardMaterial color="#d8dbe0" roughness={0.5} /></mesh>}
            </group>
          );
        })}
        {/* billboard on the roof of the 15-high building: our own made-up chat app */}
        <group position={[5, 15, -15.2]}>
          {[-2, 2].map((dx) => <B key={dx} p={[dx, 1.2, -0.6]} s={[0.18, 2.4, 0.18]} c="#5b5f66" k="polos" />)}
          <B p={[0, 3.6, -0.5]} s={[6.2, 2.8, 0.2]} c="#2a2b30" k="polos" />
          <Sign p={[0, 3.6, -0.38]} w={5.8} h={2.4} text={'NGOBROL\nchat keluarga'} bg={tema().utama} fg="#fbfaf5" size={0.5} glow={night ? 0.9 : 0} />
          {night && <pointLight position={[0, 2.0, 1.2]} color="#ffffff" intensity={14} distance={6} decay={1.6} />}
        </group>
        {night && <B p={[18, 30, -70]} s={[4, 4, 1]} c="#fff3c8" k="polos" glow={1.4} shadow={false} />}
        {night && Array.from({ length: 40 }, (_, i) => <B key={'st' + i} p={[-60 + r() * 120, 22 + r() * 30, -80]} s={[0.25, 0.25, 0.1]} c="#ffffff" k="polos" glow={1} shadow={false} />)}
        {awan !== false && <Clouds time={time} />}
      </>
    );
  },
};

// Fishing pond (kolam pemancingan). The water lies between the camera and the bank, so people
// fishing face the camera and cast toward it: their faces stay in view. Folding chairs on the bank,
// buckets, a bamboo gazebo (saung) with its own seat, a board, fish jumping, ripples.
const KOLAM = { siang: '#4e93a3', sore: '#7a7f8c', malam: '#1d2a3f' };
const pemancingan = {
  outdoor: true,
  spots: { kursi1: [-1.8, -0.9, 0.78, 0], kursi2: [1.8, -0.9, 0.78, 0], tepi1: [-1.8, -0.5], tepi2: [1.8, -0.5], tengah: [0, -1.4], saung: [-6.4, -4.6, 1.05, 20], jalan: [4.8, -3.2] },
  build: ({ time, sign, awan }) => {
    const night = time === 'malam', bambu = '#c7a35a', atap = '#8a6a3a';
    return (
      <>
        {/* bank, its stone edge, the pond in front, reeds and lily pads */}
        <B p={[0, -0.15, -12]} s={[90, 0.3, 24.6]} c="#8fbf6a" k="rumput" />
        <B p={[0, -0.32, 0.45]} s={[90, 0.64, 0.5]} c="#a59a86" k="bata" />
        <B p={[0, -0.95, 12]} s={[90, 0.3, 24]} c="#33525c" />
        <mesh position={[0, -0.55, 12]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[90, 23]} />
          <meshStandardMaterial color={KOLAM[time] || KOLAM.siang} roughness={0.12} metalness={0.25} transparent opacity={0.92} />
        </mesh>
        {[[-6.5, 2.4], [-4.4, 4.8], [5.6, 2.0], [7.8, 4.2], [-9, 1.6], [10, 1.4]].map(([x, z], i) => (
          <mesh key={'t' + i} position={[x, -0.53, z]} rotation={[-Math.PI / 2, 0, i]}><circleGeometry args={[0.5, 14, 0.4, Math.PI * 1.8]} /><meshStandardMaterial color="#5f9e4a" roughness={0.6} /></mesh>
        ))}
        {[-5.5, 7.2].map((x) => <group key={'f' + x} position={[x, -0.45, 2.4]}><B p={[0, 0.1, 0]} s={[0.2, 0.12, 0.2]} c="#ffd2e2" k="polos" /><B p={[0, 0.18, 0]} s={[0.1, 0.06, 0.1]} c="#ffd84a" k="polos" /></group>)}
        {[-11, -10.2, -9.6, 9.4, 10.3, 11].map((x, i) => <B key={'r' + i} p={[x, 0.1, 0.25 + (i % 2) * 0.3]} s={[0.12, 1.4 + (i % 3) * 0.3, 0.12]} c="#6f9a44" k="polos" />)}
        <Riak p={[-3.2, -0.53, 3.2]} tiap={2.2} seed={0.3} />
        <Riak p={[3.9, -0.53, 5.0]} tiap={2.6} seed={1.4} />
        <group position={[4.2, -0.55, 4.6]}><IkanLompat jenis="mas" seed={1.2} tiap={5.2} /></group>
        <group position={[-5.2, -0.55, 6]} rotation={[0, 0.6, 0]}><IkanLompat jenis="nila" seed={3.1} tiap={6.4} /></group>
        {/* folding chairs, a bucket with the catch, a cooler, coffee in a thermos */}
        {[-1.8, 1.8].map((x) => (
          <group key={'k' + x} position={[x, 0, -0.9]}>
            <B p={[0, 0.7, 0]} s={[1.0, 0.08, 0.9]} c="#3f7a4a" k="polos" />
            <B p={[0, 1.25, -0.45]} s={[1.0, 1.0, 0.08]} c="#3f7a4a" k="polos" />
            {[-0.45, 0.45].map((dx) => <B key={dx} p={[dx, 0.35, 0]} s={[0.05, 0.75, 0.05]} c="#9aa0a8" k="polos" r={[0.35, 0, 0]} />)}
            {[-0.45, 0.45].map((dx) => <B key={'b' + dx} p={[dx, 0.35, 0]} s={[0.05, 0.75, 0.05]} c="#9aa0a8" k="polos" r={[-0.35, 0, 0]} />)}
          </group>
        ))}
        <group position={[-3.0, 0, -0.4]}>
          <Rb p={[0, 0.3, 0]} s={[0.6, 0.6, 0.6]} c="#3f8fd9" rad={0.12} />
          <Rb p={[0, 0.58, 0]} s={[0.52, 0.06, 0.52]} c="#4e93a3" rad={0.04} />
          <group position={[0.05, 0.64, 0]} rotation={[0, 0.4, 0.3]} scale={0.8}><IkanModel jenis="mas" /></group>
          <group position={[-0.08, 0.66, 0.05]} rotation={[0, -0.8, -0.2]} scale={0.75}><IkanModel jenis="nila" /></group>
        </group>
        <group position={[3.1, 0, -0.5]}>
          <Rb p={[0, 0.32, 0]} s={[0.9, 0.62, 0.55]} c="#e9edf2" rad={0.08} />
          <Rb p={[0, 0.66, 0]} s={[0.94, 0.1, 0.59]} c="#3f8fd9" rad={0.04} />
          <Rb p={[0.15, 0.95, 0.05]} s={[0.22, 0.5, 0.22]} c="#c42a2a" rad={0.06} />
          <Rb p={[-0.2, 0.8, 0.08]} s={[0.16, 0.18, 0.16]} c="#f4efe4" rad={0.04} />
        </group>
        {/* bamboo gazebo with a thatched roof and a raised floor to sit on */}
        <group position={[-6.4, 0, -5.2]}>
          <B p={[0, 0.95, 0]} s={[3.6, 0.2, 2.6]} c={bambu} k="papan" />
          {[[-1.6, -1.1], [1.6, -1.1], [-1.6, 1.1], [1.6, 1.1]].map(([x, z]) => <B key={x + '' + z} p={[x, 1.9, z]} s={[0.18, 3.8, 0.18]} c={bambu} k="polos" />)}
          {[[4.6, 3.6, 3.9], [3.4, 2.6, 4.4], [2.0, 1.5, 4.85]].map(([w, d, y]) => <B key={y} p={[0, y, 0]} s={[w, 0.5, d]} c={atap} k="papan" />)}
          <B p={[0, 0.45, 1.4]} s={[1.6, 0.14, 0.5]} c={bambu} k="papan" />
          {night && <><B p={[0, 3.4, 0]} s={[0.3, 0.4, 0.3]} c="#fff2b3" k="polos" glow={1.8} /><pointLight position={[0, 3.2, 0.6]} color="#ffd9a0" intensity={22} distance={10} decay={1.5} /></>}
        </group>
        <group position={[-6.4, 1.05, -4.0]}><Kucing corak="oren" gaya="tidur" seed={2} /></group>
        {/* board on two posts, bamboo fence, trees, a lamp post */}
        <group position={[3.6, 0, -5.4]}>
          {[-1.4, 1.4].map((x) => <B key={x} p={[x, 1.4, 0]} s={[0.16, 2.8, 0.16]} c="#6b5a4a" k="polos" />)}
          <Sign p={[0, 2.6, 0.1]} w={3.4} h={0.9} text={sign || 'PEMANCINGAN'} bg="#1f6f4a" fg="#fbfaf5" size={0.62} />
        </group>
        {Array.from({ length: 30 }, (_, i) => <B key={'p' + i} p={[-15 + i, 0.8, -8.5]} s={[0.14, 1.6, 0.14]} c={bambu} k="polos" />)}
        <B p={[0, 1.2, -8.5]} s={[30, 0.1, 0.1]} c={bambu} k="polos" />
        <Tree x={-11} z={-6} s={1.3} /><Tree x={9.5} z={-7} s={1.5} /><Tree x={13} z={-4} s={1.1} />
        <Lamp x={6.6} z={-2.6} time={time} />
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
  build: ({ time, sign, clock = 0 }) => {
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
        {Array.from({ length: 10 }, (_, i) => <B key={'kn' + i} p={[-9 + i * 2 + Math.sin(clock * 0.9 + i) * 0.6, 1.4 + (i % 3) * 0.7 + Math.sin(clock * 1.6 + i * 1.4) * 0.3, -4 - (i % 4) * 2.5]} s={[0.09, 0.09, 0.09]} c="#cfe8b4" k="polos" glow={0.9 + Math.sin(clock * 3 + i) * 0.4} shadow={false} />)}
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


// ---------- ruangtamu: an Indonesian living room ----------
// Sofa against the back wall (three seats), coffee table with a jar of cookies and tea,
// TV on a low cabinet, standing fan, wall clock, framed pictures, window with curtains, door.
const tvTex = canvasTex(256, 144, (g, W, H) => {
  const grd = g.createLinearGradient(0, 0, 0, H); grd.addColorStop(0, '#7cc6ff'); grd.addColorStop(1, '#d8f0ff');
  g.fillStyle = grd; g.fillRect(0, 0, W, H);
  g.fillStyle = '#6cbf5a'; g.beginPath(); g.ellipse(70, 150, 120, 60, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#4fa84a'; g.beginPath(); g.ellipse(200, 160, 120, 70, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#ffe27a'; g.beginPath(); g.arc(200, 38, 18, 0, Math.PI * 2); g.fill();
  g.fillStyle = 'rgba(0,0,0,0.55)'; g.fillRect(0, H - 22, W, 22);
  g.fillStyle = '#fff'; g.font = '700 13px Arial'; g.fillText('BERITA SORE', 10, H - 7);
}, false);
const clockTex = canvasTex(128, 128, (g) => {
  g.fillStyle = '#fbfaf5'; g.beginPath(); g.arc(64, 64, 60, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#2b2b30'; g.lineWidth = 7; g.stroke();
  g.fillStyle = '#2b2b30';
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.fillRect(64 + Math.sin(a) * 46 - 3, 64 - Math.cos(a) * 46 - 3, 6, 6); }
  g.lineCap = 'round'; g.lineWidth = 6; g.beginPath(); g.moveTo(64, 64); g.lineTo(64 + 22, 64 - 14); g.stroke();
  g.lineWidth = 4; g.beginPath(); g.moveTo(64, 64); g.lineTo(64 - 8, 64 - 40); g.stroke();
}, false);
const pictureTex = (a, b, c) => canvasTex(96, 72, (g, W, H) => {
  g.fillStyle = a; g.fillRect(0, 0, W, H);
  g.fillStyle = b; g.beginPath(); g.moveTo(0, H); g.lineTo(W * 0.35, H * 0.35); g.lineTo(W * 0.7, H); g.fill();
  g.fillStyle = c; g.beginPath(); g.moveTo(W * 0.4, H); g.lineTo(W * 0.72, H * 0.5); g.lineTo(W, H); g.fill();
}, false);
const PICS = [pictureTex('#bfe4f7', '#5aa36a', '#3f7d52'), pictureTex('#ffd9b0', '#e0875a', '#b5603e')];
const Plane = ({ p, w, h, map, glow = 0 }) => (
  <mesh position={p}><planeGeometry args={[w, h]} /><meshStandardMaterial map={map} transparent alphaTest={0.5} emissive={glow ? '#ffffff' : '#000000'} emissiveMap={glow ? map : null} emissiveIntensity={glow} roughness={0.8} /></mesh>
);
const ruangtamu = {
  outdoor: false,
  lamp: [0, 6.2, -1],
  spots: { tengah: [0, -0.6], sofa1: [0, -3.75, 0.75, 0], sofa2: [1.6, -3.75, 0.75, 0], sofa3: [3.2, -3.75, 0.75, 0], tv: [-3.0, -2.8], pintu: [7.6, -4.2], jendela: [6.0, -3.8] },
  build: ({ time, color, clock = 0 }) => {
    const T = tema(), sofa = color || T.sofa, sofaDark = shade(sofa, 0.85);
    const frames = [[0.3, 3.55, 0.9, 1.1, 0], [1.6, 3.7, 1.2, 0.9, 1], [2.9, 3.55, 0.9, 1.1, 0]];
    return (
      <>
        <Room floor="#e6d6bb" wall={T.tamuDinding} kind="ubin" />
        {/* painted wall up to the cornice, white above; wainscot and rail below */}
        <B p={[0, 8.4, -4.96]} s={[18, 3.6, 0.06]} c="#f6f3ea" k="polos" shadow={false} />
        <B p={[0, 6.6, -4.9]} s={[18, 0.22, 0.18]} c="#f6f3ea" k="polos" shadow={false} />
        <B p={[0, 0.75, -4.97]} s={[18, 1.5, 0.06]} c={T.tamuBawah} k="polos" shadow={false} />
        <B p={[0, 1.52, -4.93]} s={[18, 0.08, 0.1]} c={T.tamuRel} k="polos" shadow={false} />
        <Door x={7.6} z={-4.98} c="#8a5a3c" />
        {/* breeze-block vent above the door and window */}
        {Array.from({ length: 12 }, (_, i) => <B key={'v' + i} p={[4.6 + (i % 6) * 0.5 + (i > 5 ? 2.6 : 0), 5.75, -4.93]} s={[0.4, 0.4, 0.08]} c="#f6f3ea" k="polos" shadow={false} />)}
        <Window x={5.6} z={-4.98} w={2.0} h={2.2} y={3.3} time={time} />
        <B p={[4.3, 3.35, -4.82]} s={[0.5, 3.1, 0.1]} c={T.tamuGorden} k="polos" />
        <B p={[6.9, 3.35, -4.82]} s={[0.5, 3.1, 0.1]} c={T.tamuGorden} k="polos" />
        <B p={[5.6, 4.95, -4.82]} s={[3.4, 0.12, 0.14]} c="#6b4a2f" k="polos" />
        {/* sofa: base, three seat cushions, back cushions, arms */}
        <B p={[1.6, 0.3, -3.95]} s={[4.9, 0.6, 1.4]} c={sofaDark} k="polos" />
        {[0, 1.6, 3.2].map((x) => (
          <group key={x}>
            <B p={[x, 0.67, -3.85]} s={[1.54, 0.18, 1.2]} c={sofa} k="polos" />
            <B p={[x, 1.25, -4.42]} s={[1.5, 0.95, 0.34]} c={sofa} k="polos" />
          </group>
        ))}
        <B p={[1.6, 1.15, -4.7]} s={[4.9, 1.5, 0.3]} c={sofaDark} k="polos" />
        <B p={[-0.95, 0.75, -3.95]} s={[0.36, 0.95, 1.4]} c={sofaDark} k="polos" />
        <B p={[4.15, 0.75, -3.95]} s={[0.36, 0.95, 1.4]} c={sofaDark} k="polos" />
        <B p={[0.5, 1.05, -4.22]} s={[0.55, 0.5, 0.2]} c={T.bantal[0]} k="polos" />
        <B p={[3.65, 1.05, -4.22]} s={[0.55, 0.5, 0.2]} c={T.bantal[1]} k="polos" />
        {/* pictures above the sofa */}
        {frames.map(([x, y, w, h, k]) => (
          <group key={'f' + x}>
            <B p={[x, y, -4.95]} s={[w, h, 0.06]} c="#6b4a2f" k="polos" shadow={false} />
            <Plane p={[x, y, -4.91]} w={w - 0.18} h={h - 0.18} map={PICS[k]} />
          </group>
        ))}
        {/* rug, coffee table with a cookie jar and two glasses of tea */}
        <B p={[1.2, 0.02, -1.8]} s={[5.6, 0.04, 3.0]} c={T.tamuKarpet[0]} k="polos" shadow={false} />
        <B p={[1.2, 0.03, -1.8]} s={[5.0, 0.04, 2.4]} c={T.tamuKarpet[1]} k="polos" shadow={false} />
        <B p={[1.6, 0.6, -1.9]} s={[2.4, 0.12, 1.1]} c="#8a5a3c" k="papan" />
        <Legs x={1.6} z={-1.9} w={2.4} d={1.1} h={0.55} c="#6b4a2f" />
        <B p={[1.6, 0.2, -1.9]} s={[2.1, 0.06, 0.9]} c="#6b4a2f" k="polos" />
        <B p={[1.0, 0.86, -1.95]} s={[0.36, 0.4, 0.36]} c="#dfeff2" k="polos" />
        <B p={[1.0, 0.8, -1.95]} s={[0.3, 0.24, 0.3]} c="#d9a05b" k="polos" />
        <B p={[1.0, 1.1, -1.95]} s={[0.4, 0.1, 0.4]} c="#d9463b" k="polos" />
        {[1.9, 2.3].map((x) => (
          <group key={x}>
            <B p={[x, 0.83, -1.75]} s={[0.18, 0.34, 0.18]} c="#f4efe4" k="polos" />
            <B p={[x, 0.86, -1.75]} s={[0.15, 0.24, 0.15]} c="#a8582e" k="polos" />
          </group>
        ))}
        {/* TV cabinet with drawers, TV, clock above */}
        <B p={[-3.0, 0.55, -4.45]} s={[2.9, 1.1, 1.0]} c="#a8714a" k="papan" />
        {[-3.7, -2.3].map((x) => <B key={x} p={[x, 0.55, -3.94]} s={[1.25, 0.8, 0.04]} c="#bf8a5e" k="polos" />)}
        {[-3.7, -2.3].map((x) => <B key={'k' + x} p={[x, 0.75, -3.9]} s={[0.3, 0.06, 0.06]} c="#e8c44a" k="polos" shadow={false} />)}
        <B p={[-3.0, 1.15, -4.55]} s={[0.6, 0.1, 0.4]} c="#26272c" k="polos" />
        <B p={[-3.0, 1.95, -4.6]} s={[2.5, 1.5, 0.12]} c="#1b1c20" k="polos" />
        <Plane p={[-3.0, 1.98, -4.53]} w={2.3} h={1.3} map={tvTex} glow={0.75} />
        <Plane p={[-3.0, 4.0, -4.95]} w={1.0} h={1.0} map={clockTex} />
        {/* standing fan beside the TV, oscillating and spinning */}
        <group position={[-5.1, 0, -3.9]} rotation={[0, 0.5, 0]}>
          <B p={[0, 0.06, 0]} s={[0.9, 0.12, 0.9]} c="#e9edf2" k="polos" />
          <B p={[0, 1.0, 0]} s={[0.12, 1.8, 0.12]} c="#e9edf2" k="polos" />
          <group position={[0, 2.1, 0.1]} rotation={[0, Math.sin(clock * 1.1) * 0.45, 0]}>
            <B p={[0, 0, 0]} s={[1.1, 1.1, 0.3]} c="#9fd0e8" k="polos" />
            <group position={[0, 0, 0.17]} rotation={[0, 0, clock * 14]}>
              <B p={[0, 0, 0]} s={[0.85, 0.18, 0.04]} c="#e9edf2" k="polos" />
              <B p={[0, 0, 0]} s={[0.18, 0.85, 0.04]} c="#e9edf2" k="polos" />
            </group>
            <B p={[0, 0, 0.2]} s={[0.22, 0.22, 0.06]} c="#3f86b0" k="polos" />
          </group>
        </group>
        {/* plant between sofa and window */}
        <B p={[4.75, 0.4, -4.5]} s={[0.7, 0.8, 0.7]} c="#c96f4a" />
        <B p={[4.75, 1.3, -4.5]} s={[0.9, 1.0, 0.9]} c="#4f9a4a" />
        <B p={[4.75, 2.0, -4.5]} s={[0.6, 0.6, 0.6]} c="#67bf55" />
      </>
    );
  },
};

// rounded block with its own corner radius (gas cylinder, fridge, jars)
const Rb = ({ p, s: z, c, rad = 0.1, glow = 0, r }) => <mesh position={p} rotation={r} geometry={geo(z[0], z[1], z[2], 1, rad)} material={mat(c, 'polos', glow)} castShadow receiveShadow />;
// the green 3 kg gas cylinder found in every kitchen and stall
const Gas = ({ p }) => (
  <group position={p}>
    <Rb p={[0, 0.55, 0]} s={[0.9, 0.9, 0.9]} c="#7fc24a" rad={0.3} />
    <Rb p={[0, 0.08, 0]} s={[0.7, 0.16, 0.7]} c="#5f9a36" rad={0.06} />
    <Rb p={[0, 1.08, 0]} s={[0.56, 0.2, 0.56]} c="#5f9a36" rad={0.08} />
    <Rb p={[0, 1.06, 0]} s={[0.16, 0.28, 0.16]} c="#c9a23a" rad={0.05} />
  </group>
);
const Pot = ({ p, s = 1, c = '#c96f4a' }) => (
  <group position={p} scale={s}>
    <B p={[0, 0.35, 0]} s={[0.7, 0.7, 0.7]} c={c} />
    <B p={[0, 1.15, 0]} s={[0.95, 0.9, 0.95]} c="#4f9a4a" />
    <B p={[0.1, 1.8, 0]} s={[0.6, 0.6, 0.6]} c="#67bf55" />
  </group>
);

// ---------- dapur: a home kitchen ----------
const dapur = {
  outdoor: false,
  lamp: [0, 6.2, -1],
  spots: { tengah: [0, -0.4], kompor: [-1.2, -3.3, undefined, 180], cuci: [-4.0, -3.3, undefined, 180], kulkas: [5.6, -3.0], meja1: [0.2, -1.2, 0.75, 90], meja2: [3.6, -1.2, 0.75, -90] },
  build: ({ time, color }) => {
    const T = tema(), cab = color || T.kabinet, cabD = shade(cab, 0.85), top = '#ece7dc';
    return (
      <>
        <Room floor="#e9e2d3" wall="#f6eedb" kind="ubin" />
        {/* tiled splashback, lower cabinets with doors, worktop */}
        <B p={[-1.4, 2.35, -4.97]} s={[9.2, 1.9, 0.06]} c="#dfeef0" k="ubin" shadow={false} />
        <B p={[-1.4, 0.68, -4.4]} s={[9.2, 1.36, 1.2]} c={cab} k="polos" />
        {Array.from({ length: 7 }, (_, i) => (
          <group key={i}>
            <B p={[-5.3 + i * 1.3, 0.72, -3.79]} s={[1.16, 1.1, 0.04]} c={cabD} k="polos" shadow={false} />
            <B p={[-4.85 + i * 1.3, 1.05, -3.75]} s={[0.08, 0.26, 0.05]} c="#e9edf2" k="polos" shadow={false} />
          </group>
        ))}
        <B p={[-1.4, 1.42, -4.38]} s={[9.4, 0.12, 1.3]} c={top} k="polos" />
        {/* sink with tap, dish rack with plates */}
        <B p={[-4.0, 1.46, -4.3]} s={[1.5, 0.06, 0.9]} c="#b9c0c8" k="polos" />
        <B p={[-4.0, 1.44, -4.3]} s={[1.2, 0.08, 0.66]} c="#8e959e" k="polos" shadow={false} />
        <B p={[-4.0, 1.85, -4.72]} s={[0.1, 0.7, 0.1]} c="#c9ced6" k="polos" />
        <B p={[-4.0, 2.16, -4.52]} s={[0.1, 0.1, 0.46]} c="#c9ced6" k="polos" />
        <B p={[-2.75, 1.56, -4.45]} s={[0.9, 0.08, 0.7]} c="#d9dde2" k="polos" />
        {[-3.05, -2.85, -2.65, -2.45].map((x) => <B key={x} p={[x, 1.86, -4.45]} s={[0.05, 0.5, 0.5]} c="#fbfaf5" k="polos" />)}
        {/* two-burner stove with a wok and a pot */}
        <B p={[-1.2, 1.56, -4.3]} s={[1.9, 0.16, 0.95]} c="#2c2e34" k="polos" />
        {[-1.65, -0.75].map((x) => <B key={x} p={[x, 1.66, -4.3]} s={[0.56, 0.05, 0.56]} c="#17181c" k="polos" />)}
        {[-1.65, -0.75].map((x) => <B key={'k' + x} p={[x, 1.56, -3.81]} s={[0.16, 0.12, 0.05]} c="#d9463b" k="polos" shadow={false} />)}
        <Rb p={[-1.65, 1.8, -4.3]} s={[0.9, 0.22, 0.9]} c="#3a3d45" rad={0.1} />
        <B p={[-1.65, 1.88, -4.3]} s={[0.7, 0.06, 0.7]} c="#e0a24e" k="polos" shadow={false} />
        <B p={[-2.3, 1.82, -4.3]} s={[0.5, 0.07, 0.1]} c="#1d1e22" k="polos" />
        <Rb p={[-0.75, 1.92, -4.3]} s={[0.62, 0.46, 0.62]} c="#c9ced6" rad={0.08} />
        <B p={[-0.75, 2.18, -4.3]} s={[0.66, 0.06, 0.66]} c="#aab0b8" k="polos" />
        {/* rice cooker, spice jars, kettle */}
        <Rb p={[1.0, 1.82, -4.35]} s={[0.78, 0.66, 0.78]} c="#fbfaf5" rad={0.2} />
        <B p={[1.0, 1.72, -3.95]} s={[0.3, 0.16, 0.04]} c="#e86f8f" k="polos" shadow={false} />
        {[['#d9463b', 1.95], ['#f2c14e', 2.3], ['#5bbf7a', 2.65]].map(([c, x]) => (
          <group key={x}><Rb p={[x, 1.68, -4.6]} s={[0.24, 0.4, 0.24]} c="#f4efe4" rad={0.06} /><B p={[x, 1.92, -4.6]} s={[0.26, 0.08, 0.26]} c={c} k="polos" /></group>
        ))}
        {/* wall cupboards, hanging utensils, window over the sink */}
        <B p={[0.4, 4.6, -4.6]} s={[5.6, 1.5, 0.8]} c={cab} k="polos" />
        {[-1.7, -0.3, 1.1, 2.5].map((x) => <B key={x} p={[x, 4.6, -4.19]} s={[1.3, 1.3, 0.04]} c={cabD} k="polos" shadow={false} />)}
        <B p={[-1.2, 3.55, -4.9]} s={[2.4, 0.06, 0.08]} c="#8b8f96" k="polos" shadow={false} />
        {[[-2.0, '#c9ced6', 0.7], [-1.5, '#8a5a3c', 0.6], [-1.0, '#c9ced6', 0.75], [-0.5, '#1d1e22', 0.55]].map(([x, c, h]) => <B key={x} p={[x, 3.5 - h / 2, -4.88]} s={[0.12, h, 0.04]} c={c} k="polos" shadow={false} />)}
        <Window x={-4.2} z={-4.98} w={2.0} h={1.5} y={4.4} time={time} />
        <Plane p={[3.9, 5.0, -4.95]} w={1.0} h={1.0} map={clockTex} />
        {/* fridge with magnets, gas cylinder, water gallon on a stand */}
        <Rb p={[5.6, 1.6, -4.3]} s={[1.7, 3.2, 1.5]} c="#dfe6ea" rad={0.12} />
        <B p={[5.6, 2.25, -3.54]} s={[1.62, 0.03, 0.02]} c="#aeb7be" k="polos" shadow={false} />
        <B p={[4.95, 2.7, -3.52]} s={[0.07, 0.5, 0.06]} c="#8e959e" k="polos" shadow={false} />
        <B p={[4.95, 1.5, -3.52]} s={[0.07, 0.8, 0.06]} c="#8e959e" k="polos" shadow={false} />
        {[['#ff8fc6', 5.6, 2.8], ['#ffd84a', 5.95, 2.6], ['#7aa8ff', 5.75, 1.7]].map(([c, x, y]) => <B key={c} p={[x, y, -3.53]} s={[0.16, 0.16, 0.03]} c={c} k="polos" shadow={false} />)}
        <Gas p={[3.75, 0, -3.3]} />
        <B p={[7.6, 0.5, -4.3]} s={[0.9, 1.0, 0.9]} c="#fbfaf5" k="polos" />
        <Rb p={[7.6, 1.55, -4.3]} s={[0.8, 1.1, 0.8]} c="#9fd0e8" rad={0.22} />
        <B p={[7.6, 2.15, -4.3]} s={[0.3, 0.14, 0.3]} c="#3f86b0" k="polos" />
        {/* dining table: food cover, plates, two stools */}
        <B p={[1.9, 1.12, -1.2]} s={[2.4, 0.12, 1.5]} c="#b98552" k="papan" />
        <Legs x={1.9} z={-1.2} w={2.4} d={1.5} h={1.06} c="#8a5a3c" />
        <Rb p={[1.9, 1.48, -1.25]} s={[1.0, 0.56, 1.0]} c={T.tudung} rad={0.26} />
        <B p={[1.9, 1.8, -1.25]} s={[0.16, 0.12, 0.16]} c="#fbfaf5" k="polos" />
        {[1.05, 2.75].map((x) => <B key={x} p={[x, 1.21, -1.0]} s={[0.46, 0.05, 0.46]} c="#fbfaf5" k="polos" />)}
        {[0.2, 3.6].map((x) => (
          <group key={x}><B p={[x, 0.7, -1.2]} s={[0.8, 0.1, 0.8]} c={T.bangku} k="polos" /><Legs x={x} z={-1.2} w={0.8} d={0.8} h={0.66} c="#8b8f96" /></group>
        ))}
      </>
    );
  },
};

// ---------- teras: the front porch of a house ----------
const teras = {
  outdoor: true,
  spots: { tengah: [0.6, -1.2], kursi1: [-3.3, -3.4, 0.75, 25], kursi2: [-0.7, -3.4, 0.75, -25], pintu: [3.2, -3.9], pagar: [7.2, -0.6], jalan: [0, 2.4] },
  build: ({ time, color, awan }) => {
    const T = tema(), wall = color || T.rumahDinding, night = time === 'malam';
    return (
      <>
        {/* yard, tiled porch one step up, the street in front */}
        <B p={[0, -0.15, 2]} s={[90, 0.3, 40]} c="#9cc47a" />
        <B p={[0, -0.12, 8]} s={[90, 0.3, 7]} c="#55575e" />
        <B p={[0, 0.0, -2.9]} s={[13, 0.3, 5.4]} c="#d8c7a8" k="ubin" />
        <B p={[0, -0.05, 0.1]} s={[4, 0.2, 0.7]} c="#c2b08f" k="polos" />
        {/* house front: wall, door, window with a grille, roof over the porch on two posts */}
        <B p={[0, 3.2, -5.8]} s={[15, 6.4, 0.5]} c={wall} />
        <B p={[0, 0.6, -5.52]} s={[15, 1.2, 0.08]} c={shade(wall, 0.78)} k="bata" shadow={false} />
        <Door x={3.2} z={-5.5} c={T.rumahPintu} />
        <Sign p={[4.7, 3.0, -5.52]} w={0.6} h={0.5} text={T.noRumah || '26'} bg={T.kuning} fg="#2a2a30" size={0.7} />
        <Window x={-1.9} z={-5.5} w={3.2} h={2.0} y={2.9} time={time} />
        {[-3.1, -2.5, -1.9, -1.3, -0.7].map((x) => <B key={x} p={[x, 2.9, -5.38]} s={[0.07, 2.0, 0.05]} c="#3a3d45" k="polos" shadow={false} />)}
        <B p={[0, 6.2, -2.9]} s={[14, 0.3, 6.2]} c={T.rumahAtap} k="bata" />
        <B p={[0, 6.9, -4.8]} s={[15.4, 1.1, 3.4]} c={shade(T.rumahAtap, 0.9)} k="bata" />
        {[-6.2, 6.2].map((x) => <B key={x} p={[x, 3.1, -0.6]} s={[0.4, 6.0, 0.4]} c="#fbfaf5" k="polos" />)}
        <B p={[1.2, 5.5, -3.0]} s={[0.4, 0.4, 0.4]} c="#fff2b3" k="polos" glow={night ? 1.6 : 0.1} shadow={false} />
        {night && <pointLight position={[1.2, 5.0, -3.0]} color="#ffd9a0" intensity={30} distance={14} decay={1.5} />}
        {/* two rattan chairs and a small table with a glass of tea and a jar of crackers */}
        {[[-3.3, 0.3], [-0.7, -0.3]].map(([x, ry]) => (
          <group key={x} position={[x, 0.15, -3.6]} rotation={[0, ry, 0]}>
            <B p={[0, 0.6, 0]} s={[1.3, 0.16, 1.2]} c="#c79a5b" k="papan" />
            <B p={[0, 1.3, -0.55]} s={[1.3, 1.5, 0.16]} c="#c79a5b" k="papan" />
            {[-0.6, 0.6].map((a) => <B key={a} p={[a, 0.95, 0]} s={[0.14, 0.14, 1.2]} c="#a87545" k="polos" />)}
            <Legs x={0} z={0} w={1.3} d={1.2} h={0.55} c="#a87545" />
            <B p={[0, 0.72, 0.05]} s={[1.05, 0.12, 0.95]} c={T.kursiTeras} k="polos" />
          </group>
        ))}
        <B p={[-2.0, 0.95, -3.3]} s={[1.0, 0.1, 1.0]} c="#a87545" k="papan" />
        <Legs x={-2.0} z={-3.3} w={1.0} d={1.0} h={0.9} c="#8a5a3c" />
        <B p={[-2.2, 1.18, -3.3]} s={[0.18, 0.34, 0.18]} c="#f4efe4" k="polos" />
        <B p={[-2.2, 1.22, -3.3]} s={[0.15, 0.24, 0.15]} c="#a8582e" k="polos" />
        <Rb p={[-1.75, 1.22, -3.35]} s={[0.36, 0.44, 0.36]} c="#dfeff2" rad={0.08} />
        <B p={[-1.75, 1.48, -3.35]} s={[0.38, 0.08, 0.38]} c="#d9463b" k="polos" />
        {/* doormat, sandals, potted plants, a birdcage hanging from the roof */}
        <B p={[3.2, 0.17, -4.7]} s={[1.6, 0.04, 0.9]} c={T.utama} k="polos" shadow={false} />
        {[[4.4, '#3f8fd9'], [4.75, '#3f8fd9'], [5.2, '#e86f8f'], [5.5, '#e86f8f']].map(([x, c]) => <B key={x} p={[x, 0.19, -4.9]} s={[0.22, 0.08, 0.5]} c={c} k="polos" />)}
        <Pot p={[5.9, 0.15, -1.2]} />
        <Pot p={[-5.6, 0.15, -4.6]} s={1.25} c="#e6dcc0" />
        <Pot p={[-4.9, 0.15, -1.0]} s={0.8} c="#3f86b0" />
        <B p={[-4.6, 5.3, -1.6]} s={[0.04, 1.5, 0.04]} c="#3a3d45" k="polos" shadow={false} />
        <B p={[-4.6, 4.2, -1.6]} s={[0.8, 0.9, 0.8]} c="#c79a5b" k="papan" />
        <B p={[-4.6, 4.2, -1.18]} s={[0.6, 0.6, 0.04]} c="#3a2a1c" k="polos" shadow={false} />
        {/* fence at both sides with a gate post, mailbox number plate, a tree in the yard */}
        {[-1, 1].map((sd) => (
          <group key={sd}>
            {Array.from({ length: 12 }, (_, i) => <B key={i} p={[sd * 8.4, 1.0, -5 + i * 0.75]} s={[0.14, 2.0, 0.14]} c={T.utama} k="polos" />)}
            <B p={[sd * 8.4, 1.75, -0.9]} s={[0.1, 0.12, 9]} c={T.utama} k="polos" />
            <B p={[sd * 8.4, 0.45, -0.9]} s={[0.1, 0.12, 9]} c={T.utama} k="polos" />
            <B p={[sd * 8.4, 1.3, 3.6]} s={[0.6, 2.6, 0.6]} c={T.krem} k="bata" />
            <B p={[sd * 8.4, 2.66, 3.6]} s={[0.74, 0.14, 0.74]} c={T.kuning} k="polos" />
            {/* the same low front fence as the house seen from the street: brick base, blue rails, open in the middle */}
            {/* only on the outer stretches, so a wide 9:16 shot of the porch is not blocked */}
            <B p={[sd * 6.4, 0.3, 3.6]} s={[3.6, 0.6, 0.3]} c={T.krem} k="bata" />
            {[0.95, 1.4].map((y) => <B key={y} p={[sd * 6.4, y, 3.6]} s={[3.6, 0.08, 0.08]} c={T.utama} k="polos" />)}
            {Array.from({ length: 10 }, (_, i) => <B key={'v' + i} p={[sd * (4.8 + i * 0.36), 1.05, 3.6]} s={[0.06, 0.8, 0.06]} c={T.utama} k="polos" shadow={false} />)}
            <B p={[sd * 4.4, 0.85, 3.6]} s={[0.55, 1.7, 0.55]} c={T.krem} k="bata" />
            <B p={[sd * 4.4, 1.76, 3.6]} s={[0.68, 0.12, 0.68]} c={T.kuning} k="polos" />
          </group>
        ))}
        <Sign p={[8.4, 2.0, 3.92]} w={0.6} h={0.5} text={T.noRumah || '26'} bg={T.kuning} fg="#1d1d20" size={0.75} />
        <Rb p={[4.4, 1.25, 3.92]} s={[0.46, 0.36, 0.16]} c={T.kuning} rad={0.05} />
        <B p={[4.4, 1.32, 4.01]} s={[0.28, 0.04, 0.02]} c="#1d1d20" k="polos" shadow={false} />
        {/* bougainvillea climbing the left porch post, the yellow water tank on the roof */}
        <Pot p={[-6.6, 0.15, -0.1]} s={0.9} />
        {[[-6.4, 1.6, 0.0, 0.8], [-6.1, 2.6, -0.3, 0.7], [-6.4, 3.6, -0.5, 0.75], [-5.9, 4.6, -0.6, 0.65], [-6.3, 5.4, -0.8, 0.7], [-5.5, 5.7, -1.0, 0.55]].map(([bx, by, bz, r], i) => (
          <Rb key={'bg' + i} p={[bx, by, bz]} s={[r, r, r]} c={i % 2 ? '#e4559a' : '#f27ab4'} rad={r * 0.35} />
        ))}
        <B p={[4.8, 8.2, -6.0]} s={[1.3, 1.6, 1.3]} c="#8b8f96" k="polos" />
        <Rb p={[4.8, 9.7, -6.0]} s={[1.5, 1.5, 1.5]} c={T.kuning} rad={0.45} />
        <Tree x={11.5} z={-3} s={1.2} />
        <Tree x={-12} z={-6} s={1.4} />
        {awan !== false && <Clouds time={time} />}
      </>
    );
  },
};

// ---------- warung: a neighbourhood stall ----------
// The seller stands inside behind the counter (spot `penjual`), buyers in front or on the bench.
const RENCENG = ['#e5484d', '#ffd84a', '#30a46c', '#3f8fd9', '#ff8fc6', '#f2913d', '#8e6fd9'];
const warung = {
  outdoor: true,
  spots: { tengah: [0.8, -1.0], beli: [0, -3.0, undefined, 180], penjual: [0, -5.7], bangku1: [4.3, -2.6, 0.75, -20], bangku2: [5.6, -2.6, 0.75, -20], kiri: [-3.4, -1.4] },
  build: ({ time, sign, color, awan }) => {
    const T = tema(), wall = color || T.warung, night = time === 'malam';
    return (
      <>
        <B p={[0, -0.15, 0]} s={[90, 0.3, 30]} c="#c9bfae" k="ubin" />
        <B p={[0, -0.12, 9]} s={[90, 0.3, 8]} c="#55575e" />
        {/* the stall: side walls, back wall with shelves, counter front with a wide opening */}
        <B p={[0, 2.6, -7.6]} s={[8, 5.2, 0.3]} c={shade(wall, 0.7)} k="polos" />
        {[-3.85, 3.85].map((x) => <B key={x} p={[x, 2.6, -6.0]} s={[0.3, 5.2, 3.4]} c={wall} />)}
        <B p={[0, 0.75, -4.4]} s={[8, 1.5, 0.3]} c={wall} />
        <B p={[0, 4.6, -4.4]} s={[8, 1.2, 0.3]} c={wall} />
        {[-3.4, 3.4].map((x) => <B key={x} p={[x, 2.8, -4.4]} s={[1.2, 2.6, 0.3]} c={wall} />)}
        <B p={[0, 1.56, -4.25]} s={[5.8, 0.12, 0.9]} c="#b98552" k="papan" />
        <B p={[0, 5.3, -6.0]} s={[8.6, 0.2, 3.8]} c="#8a8f96" k="polos" />
        {[1.6, 2.7, 3.8].map((y) => <B key={y} p={[0, y, -7.3]} s={[7, 0.1, 0.5]} c="#8a5a3c" k="papan" />)}
        {Array.from({ length: 33 }, (_, i) => {
          const row = Math.floor(i / 11), x = -3.0 + (i % 11) * 0.6, h = 0.5 + ((i * 7) % 4) * 0.1;
          return <B key={i} p={[x, 1.65 + row * 1.1 + h / 2, -7.3]} s={[0.42, h, 0.36]} c={RENCENG[(i * 3 + row) % RENCENG.length]} k="polos" />;
        })}
        {night && <pointLight position={[0, 4.4, -5.8]} color="#fff0c8" intensity={26} distance={12} decay={1.5} />}
        <B p={[0, 5.0, -5.8]} s={[1.6, 0.1, 0.16]} c="#fffbe8" k="polos" glow={night ? 2 : 0.3} shadow={false} />
        {/* strings of sachets hanging in the opening, jars and a tray of eggs on the counter */}
        {Array.from({ length: 7 }, (_, i) => Array.from({ length: 4 }, (_, n) => (
          <B key={i + '-' + n} p={[-2.4 + i * 0.8, 3.72 - n * 0.3, -4.2]} s={[0.26, 0.26, 0.05]} c={RENCENG[(i + n * 2) % RENCENG.length]} k="polos" shadow={false} />
        )))}
        {[[-2.3, '#f2c14e'], [-1.7, '#e0875a'], [-1.1, '#f4efe4']].map(([x, c]) => (
          <group key={x}><Rb p={[x, 1.9, -4.2]} s={[0.46, 0.56, 0.46]} c="#dfeff2" rad={0.1} /><B p={[x, 1.84, -4.2]} s={[0.38, 0.36, 0.38]} c={c} k="polos" shadow={false} /><B p={[x, 2.22, -4.2]} s={[0.48, 0.1, 0.48]} c="#d9463b" k="polos" /></group>
        ))}
        <B p={[2.1, 1.68, -4.2]} s={[0.9, 0.1, 0.6]} c="#b0a48c" k="polos" />
        {Array.from({ length: 8 }, (_, i) => <Rb key={i} p={[1.78 + (i % 4) * 0.21, 1.8, -4.32 + Math.floor(i / 4) * 0.24]} s={[0.17, 0.2, 0.17]} c="#e8c9a0" rad={0.07} />)}
        {/* banner, striped awning on two poles */}
        <Sign p={[0, 4.6, -4.24]} w={6.4} h={0.9} text={sign || T.warungNama} bg={T.warungPapan[0]} fg={T.warungPapan[1]} size={0.7} glow={night ? 0.5 : 0} />
        {Array.from({ length: 10 }, (_, i) => <B key={i} p={[-4.05 + i * 0.9, 5.0 - 0.0, -3.0]} r={[0.28, 0, 0]} s={[0.9, 0.08, 2.9]} c={T.tenda[i % 2]} k="polos" />)}
        {[-4.2, 4.2].map((x) => <B key={x} p={[x, 2.3, -1.7]} s={[0.14, 4.6, 0.14]} c="#8b8f96" k="polos" />)}
        {/* drinks fridge, bottle crates, gas cylinders, bench and a small table */}
        <Rb p={[-5.3, 1.7, -4.6]} s={[1.6, 3.4, 1.3]} c="#d9463b" rad={0.1} />
        <B p={[-5.3, 1.75, -3.93]} s={[1.3, 2.6, 0.04]} c="#bfe4f7" k="polos" glow={night ? 0.7 : 0.25} shadow={false} />
        {[0.9, 1.7, 2.5].map((y) => Array.from({ length: 4 }, (_, i) => <B key={y + '-' + i} p={[-5.75 + i * 0.3, y, -3.9]} s={[0.18, 0.5, 0.04]} c={RENCENG[(i + Math.round(y * 2)) % RENCENG.length]} k="polos" shadow={false} />))}
        {[0, 1].map((n) => <B key={n} p={[-3.2, 0.3 + n * 0.58, -3.6]} s={[1.1, 0.54, 0.8]} c={n ? '#e5484d' : '#3f8fd9'} k="polos" />)}
        <Gas p={[-6.9, 0, -3.6]} /><Gas p={[-7.9, 0, -3.9]} />
        <B p={[5.0, 0.7, -2.6]} s={[3.0, 0.14, 0.8]} c="#b0703f" k="papan" />
        <Legs x={5.0} z={-2.6} w={3.0} d={0.8} h={0.64} c="#8a5a3c" />
        <B p={[5.0, 1.0, -1.2]} s={[1.6, 0.1, 0.9]} c="#b98552" k="papan" />
        <Legs x={5.0} z={-1.2} w={1.6} d={0.9} h={0.95} c="#8a5a3c" />
        <Tree x={9.5} z={-6} s={1.3} />
        <House x={-14} gaya="tingkat" wall="#f4c6c6" roof="#8a4a3c" time={time} />
        <House x={15} gaya="kayu" wall="#b5794a" roof="#5f8a4a" time={time} />
        <Lamp x={7.6} z={-4.6} time={time} />
        {awan !== false && <Clouds time={time} />}
      </>
    );
  },
};

// ---------- kantor: an open office ----------
const monTex = canvasTex(256, 160, (g, W, H) => {
  g.fillStyle = '#f4f6fa'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#3f6fb0'; g.fillRect(0, 0, W, 22);
  for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#dfe6f2' : '#c9d6ea'; g.fillRect(12, 34 + i * 20, 90 + ((i * 37) % 60), 10); }
  ['#5bbf7a', '#f2c14e', '#e86f8f', '#3f8fd9'].forEach((c, i) => { g.fillStyle = c; g.fillRect(176 + i * 18, 130 - (20 + ((i * 29) % 60)), 12, 20 + ((i * 29) % 60)); });
}, false);
const Desk = ({ x }) => (
  <group position={[x, 0, -2.3]}>
    <B p={[0, 1.12, 0]} s={[3.4, 0.12, 1.5]} c="#e9e2d3" k="papan" />
    {[-1.6, 1.6].map((a) => <B key={a} p={[a, 0.55, 0]} s={[0.12, 1.1, 1.4]} c="#c9ced6" k="polos" />)}
    <B p={[-1.0, 0.6, -0.1]} s={[0.9, 1.0, 1.2]} c="#c9ced6" k="polos" />
    {/* monitor off to one side so it never hides the face, keyboard, mouse, mug, papers */}
    <group position={[1.35, 0, -0.3]} rotation={[0, Math.PI - 0.75, 0]} scale={0.85}>
      <B p={[0, 1.24, 0]} s={[0.6, 0.06, 0.4]} c="#26272c" k="polos" />
      <B p={[0, 1.5, 0]} s={[0.1, 0.5, 0.1]} c="#26272c" k="polos" />
      <B p={[0, 2.05, 0]} s={[1.6, 1.0, 0.1]} c="#1b1c20" k="polos" />
      <Plane p={[0, 2.05, 0.06]} w={1.46} h={0.86} map={monTex} glow={0.7} />
    </group>
    <B p={[0.55, 1.21, -0.45]} s={[0.9, 0.05, 0.32]} c="#3a3d45" k="polos" />
    <B p={[-0.2, 1.21, -0.45]} s={[0.16, 0.06, 0.24]} c="#3a3d45" k="polos" />
    <B p={[-1.1, 1.33, 0.3]} s={[0.22, 0.3, 0.22]} c="#e86f8f" k="polos" />
    <B p={[-0.5, 1.2, 0.35]} s={[0.6, 0.04, 0.8]} c="#fbfaf5" k="polos" />
    <B p={[-0.44, 1.23, 0.33]} r={[0, 0.2, 0]} s={[0.6, 0.03, 0.8]} c="#f4efe4" k="polos" />
    {/* chair behind the desk */}
    <B p={[0, 0.7, -1.0]} s={[1.0, 0.14, 1.0]} c="#3d5a99" k="polos" />
    <B p={[0, 1.5, -1.48]} s={[1.0, 1.4, 0.16]} c="#3d5a99" k="polos" />
    <B p={[0, 0.35, -1.0]} s={[0.14, 0.6, 0.14]} c="#26272c" k="polos" />
    <B p={[0, 0.06, -1.0]} s={[0.9, 0.1, 0.9]} c="#26272c" k="polos" />
  </group>
);
const kantor = {
  outdoor: false,
  lamp: [0, 6.4, -1],
  spots: { tengah: [0, -0.4], meja1: [-2.6, -3.3, 0.75, 0], meja2: [2.6, -3.3, 0.75, 0], galon: [6.6, -3.4], papan: [-6.4, -3.6], pintu: [7.9, -4.2] },
  build: ({ time, sign, color }) => (
    <>
      <Room floor={color || '#8f9bb0'} wall="#f1f1ee" kind="polos" />
      {/* window wall with blinds behind the desks, low partition */}
      {[-3.4, 1.0].map((x) => (
        <group key={x}>
          <Window x={x} z={-4.98} w={3.6} h={2.6} y={4.3} time={time} />
          {Array.from({ length: 9 }, (_, i) => <B key={i} p={[x, 5.5 - i * 0.3, -4.86]} s={[3.6, 0.14, 0.06]} c="#fbfaf5" k="polos" shadow={false} />)}
        </group>
      ))}
      <B p={[-1.2, 1.3, -4.5]} s={[9.6, 2.6, 0.16]} c="#b9c4d6" k="polos" />
      <B p={[-1.2, 2.62, -4.5]} s={[9.7, 0.08, 0.22]} c="#8e959e" k="polos" />
      {[['#ffd84a', -3.6, 2.0], ['#ff8fc6', -3.2, 2.15], ['#9fd8ff', 1.6, 2.05], ['#b6f0a8', 2.0, 1.85]].map(([c, x, y]) => <B key={c} p={[x, y, -4.4]} s={[0.3, 0.3, 0.02]} c={c} k="polos" shadow={false} />)}
      <Desk x={-2.6} />
      <Desk x={2.6} />
      {/* AC, clock, whiteboard */}
      <Rb p={[5.2, 6.6, -4.75]} s={[2.4, 0.7, 0.5]} c="#fbfaf5" rad={0.12} />
      <B p={[5.2, 6.3, -4.5]} s={[2.0, 0.06, 0.04]} c="#c9ced6" k="polos" shadow={false} />
      <Plane p={[5.2, 5.2, -4.95]} w={0.9} h={0.9} map={clockTex} />
      <B p={[-6.9, 3.4, -4.9]} s={[3.2, 2.2, 0.1]} c="#c9ced6" k="polos" />
      <Sign p={[-6.9, 3.4, -4.83]} w={3.0} h={2.0} text={sign || 'TARGET Q4'} bg="#fbfaf5" fg="#3f6fb0" size={0.3} />
      {/* water dispenser, printer on a cabinet, plant, bin, door */}
      <B p={[6.6, 0.9, -4.4]} s={[0.9, 1.8, 0.9]} c="#fbfaf5" k="polos" />
      <Rb p={[6.6, 2.35, -4.4]} s={[0.8, 1.1, 0.8]} c="#9fd0e8" rad={0.22} />
      {[['#3f8fd9', 6.42], ['#e5484d', 6.78]].map(([c, x]) => <B key={c} p={[x, 1.4, -3.92]} s={[0.14, 0.14, 0.08]} c={c} k="polos" shadow={false} />)}
      <B p={[-5.4, 0.7, -3.9]} s={[1.6, 1.4, 1.0]} c="#c9ced6" k="polos" />
      <Rb p={[-5.4, 1.72, -3.9]} s={[1.3, 0.64, 0.9]} c="#e9edf2" rad={0.08} />
      <B p={[-5.4, 1.68, -3.42]} s={[0.9, 0.04, 0.3]} c="#fbfaf5" k="polos" />
      <Pot p={[4.9, 0, -4.2]} c="#fbfaf5" />
      <Rb p={[-0.1, 0.4, -4.0]} s={[0.6, 0.8, 0.6]} c="#3a3d45" rad={0.08} />
      <Door x={7.9} z={-4.98} c="#c9ced6" />
    </>
  ),
};

export const SETS = { kamar, kelas, taman, jalan, kota, hutan, truk, studio, kosong, ruangtamu, dapur, teras, warung, kantor, pemancingan };

// ---------- kos: Baim's narrow boarding room (series keluarga ep. 3), added for that episode ----------
// Shiny white tiles, a low bed with a dark gap under it (the cat hides there), the helmet on a wall shelf, a book rack,
// a cooking corner on the left (one-burner stove, pot, chopped onions, small gas can), the door (no. 4) in the left wall.
const kos = {
  outdoor: false,
  lamp: [0, 6, -1],
  spots: { tengah: [0, -0.8], kasur: [2.2, -1.35, 1.0, 0], kasur2: [3.6, -1.35, 1.0, 0], masak: [-3.4, -2.6, undefined, -30], rak: [-1.4, -3.2], pintu: [-4.6, -1.0, undefined, 60],
    lantai1: [-2.4, 0.2, 0.25, 0], lantai2: [-0.8, 0.4, 0.25, 0], lantai3: [0.8, 0.4, 0.25, 0], lantai4: [2.4, 0.2, 0.25, 0] },
  build: ({ time, color }) => {
    const wall = color || '#cfdff5', night = time === 'malam', bed = '#6b4a2f';
    return (
      <>
        <Room floor="#eeece6" wall={wall} kind="ubin" w={12} />
        <Window x={0.4} z={-4.98} w={2.0} h={1.5} y={3.6} time={time} />
        {[-0.2, 1.0].map((x) => <B key={x} p={[x, 3.6, -4.9]} s={[0.07, 1.5, 0.05]} c="#3a3d45" k="polos" shadow={false} />)}
        {/* the door to the corridor in the left wall, its number plate */}
        <Door x={-5.95} z={-1.8} side c="#2f6df6" />
        <Sign p={[-5.88, 3.8, -1.8]} w={0.5} h={0.45} text="4" bg="#ffd84a" fg="#1d1d20" size={0.8} r={[0, Math.PI / 2, 0]} />
        {/* low bed: wooden frame on short legs, a dark gap under it, mattress, blue blanket, yellow pillow */}
        <B p={[3.0, 0.27, -3.3]} s={[2.9, 0.54, 2.6]} c="#0d0e12" k="polos" shadow={false} />
        <B p={[3.0, 0.63, -2.9]} s={[3.1, 0.18, 3.7]} c={bed} k="papan" />
        {[[1.55, -1.15], [4.45, -1.15], [1.55, -4.65], [4.45, -4.65]].map(([x, z]) => <B key={x + ':' + z} p={[x, 0.27, z]} s={[0.2, 0.54, 0.2]} c={shade(bed, 0.8)} k="polos" />)}
        <Rb p={[3.0, 0.88, -2.9]} s={[2.9, 0.34, 3.5]} c={WHITE} rad={0.1} />
        <Rb p={[3.0, 1.06, -2.2]} s={[2.95, 0.14, 2.0]} c="#2f6df6" rad={0.06} />
        <Rb p={[3.0, 1.12, -4.2]} s={[1.6, 0.3, 0.7]} c="#ffd84a" rad={0.13} />
        {/* plastic drawers with folded clothes stacked on top */}
        <B p={[5.2, 0.9, -4.3]} s={[1.0, 1.8, 0.9]} c="#e9edf2" k="polos" />
        {[0.45, 0.95, 1.45].map((y) => <B key={y} p={[5.2, y, -3.84]} s={[0.8, 0.06, 0.04]} c="#9aa6b5" k="polos" shadow={false} />)}
        {[['#2f6df6', 1.88], ['#1d1d20', 2.0], ['#ffd84a', 2.12], ['#c42a2a', 2.24]].map(([c, y]) => <B key={c} p={[5.2, y, -4.3]} s={[0.8, 0.11, 0.7]} c={c} k="polos" />)}
        {/* book rack (motorbike service manuals), the helmet on a shelf above it, wiped clean */}
        <B p={[-1.4, 0.8, -4.55]} s={[1.6, 1.6, 0.7]} c="#b08454" k="papan" />
        {[0.55, 1.3].map((y) => <B key={y} p={[-1.4, y, -4.2]} s={[1.4, 0.06, 0.1]} c="#8a5a3c" k="polos" shadow={false} />)}
        {[['#c42a2a', 0.5], ['#3a3d45', 0.56], ['#ffd84a', 0.46], ['#2f6df6', 0.52], ['#e9edf2', 0.48]].map(([c, h], i) => <B key={c} p={[-1.95 + i * 0.26, 0.62 + h / 2, -4.45]} s={[0.2, h, 0.4]} c={c} k="polos" />)}
        <B p={[-1.4, 2.5, -4.75]} s={[1.6, 0.1, 0.5]} c="#8a5a3c" k="papan" />
        <Rb p={[-1.4, 2.8, -4.7]} s={[0.5, 0.46, 0.5]} c="#c42a2a" rad={0.18} />
        <B p={[-1.4, 2.82, -4.45]} s={[0.38, 0.18, 0.06]} c="#1b1d22" k="polos" glow={0.3} />
        <Sign p={[2.6, 3.7, -4.96]} w={1.1} h={1.4} text={'RIDE\nSAFE'} bg="#1d1d20" fg="#ffd84a" />
        {/* cooking corner: low table, one-burner stove with a pot, cutting board with chopped onions, small gas can */}
        <B p={[-4.2, 0.6, -4.1]} s={[2.0, 0.1, 1.2]} c="#d9b07a" k="papan" />
        <Legs x={-4.2} z={-4.1} w={2.0} d={1.2} h={0.55} c="#b08454" />
        <B p={[-4.7, 0.74, -4.1]} s={[0.8, 0.18, 0.7]} c="#2a2d33" k="polos" />
        <B p={[-4.7, 0.84, -4.1]} s={[0.4, 0.03, 0.4]} c="#8b8f96" k="polos" shadow={false} />
        <Rb p={[-4.7, 1.06, -4.1]} s={[0.62, 0.42, 0.62]} c="#c9ced6" rad={0.12} />
        <B p={[-4.7, 1.3, -4.1]} s={[0.66, 0.06, 0.66]} c="#9aa1ab" k="polos" />
        <B p={[-4.7, 1.36, -4.1]} s={[0.12, 0.08, 0.12]} c="#1d1d20" k="polos" />
        <B p={[-3.7, 0.67, -4.0]} s={[0.7, 0.04, 0.5]} c="#e6cfa3" k="polos" />
        {[[-3.85, -4.05, '#b6658f'], [-3.7, -3.95, '#f4efe4'], [-3.55, -4.1, '#b6658f'], [-3.62, -3.88, '#f4efe4']].map(([x, z, c]) => <B key={x + ':' + z} p={[x, 0.72, z]} s={[0.1, 0.06, 0.1]} c={c} k="polos" shadow={false} />)}
        <Rb p={[-5.5, 0.35, -3.0]} s={[0.5, 0.7, 0.5]} c="#5fae5f" rad={0.2} />
        {/* doormat inside the door, a ceiling lamp */}
        <B p={[-5.2, 0.02, -1.8]} s={[0.9, 0.04, 1.4]} c="#ffd84a" k="polos" shadow={false} />
        <Rb p={[0, 6.3, -1.5]} s={[0.7, 0.3, 0.7]} c="#fff2b3" rad={0.1} glow={night ? 1.6 : 0.4} />
        {night && <pointLight position={[0, 5.6, -1.5]} color="#ffe2b0" intensity={14} distance={12} decay={1.5} />}
      </>
    );
  },
};

// ---------- koslorong: the corridor in front of the kos rooms (doors 3, 4, 5) ----------
// A tiled walkway under a roof, a plastic chair by door 4, the "no smoking" notice on the wall, sandals by the doors.
const koslorong = {
  outdoor: true,
  spots: { tengah: [0, -1.4], pintu4: [0, -3.9], kursi: [2.9, -3.6, 0.75, 0], kiri: [-2.6, -1.6], kanan: [2.6, -1.6], tembok: [4.6, -3.6] },
  build: ({ time, color, awan }) => {
    const wall = color || '#f3efe4', night = time === 'malam';
    return (
      <>
        <B p={[0, -0.15, 4]} s={[60, 0.3, 30]} c="#b9b3a6" />
        <B p={[0, 0.0, -2.6]} s={[24, 0.3, 5.0]} c="#dcd6ca" k="ubin" />
        <B p={[0, 3.3, -5.4]} s={[24, 6.6, 0.5]} c={wall} />
        <B p={[0, 0.5, -5.12]} s={[24, 1.0, 0.08]} c="#9fb4d6" k="polos" shadow={false} />
        {[[-5.4, '3'], [0, '4'], [5.4, '5']].map(([x, n]) => (
          <group key={n}>
            <Door x={x} z={-5.1} c="#2f6df6" />
            <Sign p={[x, 3.95, -5.08]} w={0.55} h={0.5} text={n} bg="#ffd84a" fg="#1d1d20" size={0.8} />
            <Window x={x - 2.0} z={-5.1} w={1.2} h={1.0} y={2.6} time={time} />
            <B p={[x + 1.25, 0.2, -4.6]} s={[0.22, 0.08, 0.5]} c={n === '4' ? '#c42a2a' : '#3a3d45'} k="polos" />
            <B p={[x + 1.55, 0.2, -4.6]} s={[0.22, 0.08, 0.5]} c={n === '4' ? '#c42a2a' : '#3a3d45'} k="polos" />
          </group>
        ))}
        {/* no smoking notice */}
        <Sign p={[1.95, 3.5, -5.1]} w={1.4} h={0.9} text={'DILARANG\nMEROKOK'} bg="#fbfaf5" fg="#c42a2a" size={0.46} />
        {/* blue plastic chair by door 4 */}
        <group position={[2.9, 0.15, -3.6]}>
          <B p={[0, 0.6, 0]} s={[0.9, 0.1, 0.9]} c="#3f8fd9" k="polos" />
          <B p={[0, 1.15, -0.42]} s={[0.9, 1.0, 0.08]} c="#3f8fd9" k="polos" />
          <Legs x={0} z={0} w={0.9} d={0.9} h={0.55} c="#2f6fb5" />
        </group>
        {/* roof over the walkway on posts at the far ends, a lamp */}
        <B p={[0, 6.6, -3.0]} s={[24, 0.3, 5.4]} c="#8a5a3c" k="papan" />
        {[-9.6, 9.6].map((x) => <B key={x} p={[x, 3.3, -0.6]} s={[0.4, 6.6, 0.4]} c="#fbfaf5" k="polos" />)}
        <Rb p={[0, 6.2, -3.2]} s={[0.4, 0.3, 0.4]} c="#fff2b3" rad={0.1} glow={night ? 1.6 : 0.2} />
        {night && <pointLight position={[0, 5.6, -3.0]} color="#ffd9a0" intensity={24} distance={14} decay={1.5} />}
        <Pot p={[-8.2, 0.15, -4.4]} s={1.1} />
        {awan !== false && <Clouds time={time} />}
      </>
    );
  },
};

// ---------- kosgerbang: the kos seen from the street, its iron gate open in the middle ----------
// Two-storey building behind a small front yard (room for a parked motorbike), a "KOS" board, a low blue fence with
// the gate slid aside; the family stands on the street side (z > -2.6) with the fence behind them.
const kosgerbang = {
  outdoor: true,
  spots: { gerbang: [0, -3.0], depan: [0, -1.0], kiri: [-2.4, -1.2], kanan: [2.4, -1.2], parkir: [3.6, -5.2], halaman: [-1.6, -5.0] },
  build: ({ time, color, awan }) => {
    const wall = color || '#f3efe4', night = time === 'malam', biru = '#2f6df6';
    return (
      <>
        <B p={[0, -0.15, 6]} s={[80, 0.3, 30]} c="#55575e" />
        <B p={[0, -0.05, -0.4]} s={[80, 0.2, 3.6]} c="#c9c3b6" k="ubin" />
        <B p={[0, -0.02, -5.2]} s={[18, 0.3, 5.0]} c="#d8d2c4" k="ubin" />
        {/* the building: two floors of rooms */}
        <B p={[0, 4.2, -8.0]} s={[18, 8.4, 0.5]} c={wall} />
        <B p={[0, 4.25, -7.6]} s={[18, 0.3, 1.4]} c="#8a5a3c" k="papan" />
        {[-6, -2, 2, 6].map((x) => (
          <group key={x}>
            <Door x={x} z={-7.7} c={biru} />
            <Window x={x} z={-7.7} w={1.6} h={1.2} y={6.2} time={time} />
          </group>
        ))}
        <B p={[0, 8.7, -7.6]} s={[19, 0.6, 1.6]} c="#8a5a3c" k="bata" />
        <Sign p={[0, 9.6, -7.7]} w={3.2} h={1.0} text="KOS PUTRA" bg={biru} fg="#ffd84a" size={0.6} />
        {/* the low front fence and posts, the gate slid aside to the left */}
        {[-1, 1].map((sd) => (
          <group key={sd}>
            <B p={[sd * 5.6, 0.25, -2.8]} s={[8.0, 0.5, 0.3]} c="#fbf6ea" k="bata" />
            {[0.9, 1.6].map((y) => <B key={y} p={[sd * 5.6, y, -2.8]} s={[8.0, 0.08, 0.08]} c={biru} k="polos" />)}
            {Array.from({ length: 20 }, (_, i) => <B key={i} p={[sd * (1.9 + i * 0.4), 1.0, -2.8]} s={[0.06, 1.0, 0.06]} c={biru} k="polos" shadow={false} />)}
            <B p={[sd * 1.65, 1.1, -2.8]} s={[0.5, 2.2, 0.5]} c="#fbf6ea" k="bata" />
            <B p={[sd * 1.65, 2.25, -2.8]} s={[0.62, 0.12, 0.62]} c="#ffd84a" k="polos" />
          </group>
        ))}
        <group position={[-3.4, 0, -3.1]}>
          {[0.3, 1.8].map((y) => <B key={y} p={[0, y, 0]} s={[3.2, 0.1, 0.1]} c={shade(biru, 0.8)} k="polos" />)}
          {Array.from({ length: 9 }, (_, i) => <B key={i} p={[-1.5 + i * 0.375, 1.05, 0]} s={[0.07, 1.5, 0.07]} c={shade(biru, 0.8)} k="polos" shadow={false} />)}
        </group>
        <Pot p={[-7.2, 0, -5.8]} s={1.1} />
        <Pot p={[7.4, 0, -6.2]} s={0.9} c="#3f86b0" />
        <Lamp x={8.6} z={-1.2} time={time} />
        {night && <pointLight position={[0, 4.0, -6.5]} color="#ffd9a0" intensity={20} distance={14} decay={1.5} />}
        <Tree x={-11} z={-5} s={1.2} />
        {awan !== false && <Clouds time={time} />}
      </>
    );
  },
};

Object.assign(SETS, { kos, koslorong, kosgerbang });

// ---------- mobilkabin: inside a family car by day, seen through the windscreen (series keluarga ep. 3) ----------
// Front row (sopir, depan) and a raised back row (belakang1, belakang2) so the back seats show over the front
// backrests; through the rear window the street (houses, trees, poles) falls away. `color` = the car's body colour.
const KabinLuar = ({ moving }) => {
  const f = useCurrentFrame();
  const r = rng(23);
  const off = moving ? (f * 0.3) % 48 : 0;
  const out = [];
  for (let i = 0; i < 12; i++) {
    const side = i % 2 ? 1 : -1, z = -5 - ((i * 4 + off + r() * 2) % 48);
    const c = ['#f3efe4', '#cfe0f5', '#f6e7b8', '#e9d9cf'][i % 4];
    out.push(<B key={'h' + i} p={[side * (6 + r() * 2), 1.8, z]} s={[3, 3.6, 3]} c={c} />);
    out.push(<B key={'t' + i} p={[side * (3.6 + r()), 2.2, z - 2]} s={[1.4, 1.8, 1.4]} c="#5aa64a" />);
  }
  for (let i = 0; i < 10; i++) out.push(<B key={'m' + i} p={[0, -0.2, -4 - ((i * 5 + off) % 48)]} s={[0.14, 0.02, 1.6]} c="#f4f4f0" k="polos" shadow={false} />);
  return <>{out}</>;
};
const mobilkabin = {
  outdoor: false,
  lamp: [0, 3.4, 1.2],
  spots: { sopir: [-0.85, -0.2, 1.05, 0], depan: [0.95, -0.2, 1.05, 0], belakang1: [-0.9, -2.2, 1.45, 0], belakang2: [0.9, -2.2, 1.45, 0] },
  build: ({ color, moving = true }) => {
    const body = color || '#2f6df6', jok = '#3a3d45';
    return (
      <>
        <B p={[0, -0.25, -30]} s={[10, 0.3, 64]} c="#55575e" />
        <B p={[0, 8, -60]} s={[120, 30, 1]} c="#9fd8ff" k="polos" shadow={false} />
        <KabinLuar moving={moving} />
        <B p={[0, 0.25, -1.2]} s={[5.0, 0.5, 5.4]} c="#2a2c31" />
        <B p={[0, 4.35, -1.3]} s={[5.0, 0.3, 5.2]} c="#e6e2d8" k="polos" />
        {/* rear window frame, side doors in the body colour with window openings */}
        <B p={[0, 1.6, -3.95]} s={[5.0, 1.8, 0.2]} c={body} k="polos" />
        {[-2.2, 2.2].map((x) => <B key={x} p={[x, 3.3, -3.95]} s={[0.6, 2.0, 0.2]} c={body} k="polos" />)}
        {[-1, 1].map((sx) => (
          <group key={sx}>
            <B p={[sx * 2.45, 1.3, -1.2]} s={[0.12, 2.2, 5.4]} c={body} k="polos" />
            <B p={[sx * 2.45, 4.0, -1.2]} s={[0.12, 0.5, 5.4]} c={body} k="polos" />
            <B p={[sx * 2.45, 3.1, -1.25]} s={[0.12, 1.5, 0.3]} c={body} k="polos" />
            <B p={[sx * 2.4, 2.2, 1.45]} s={[0.22, 4.0, 0.22]} c={shade(body, 0.8)} k="polos" />
          </group>
        ))}
        {/* back bench (raised), front seats with backrests, dashboard and wheel */}
        <B p={[0, 1.15, -2.3]} s={[4.4, 0.6, 1.2]} c={jok} k="polos" />
        <B p={[0, 2.2, -3.0]} s={[4.4, 1.6, 0.35]} c={jok} k="polos" />
        {[-0.85, 0.95].map((x) => (
          <group key={x}>
            <B p={[x, 0.78, -0.25]} s={[1.5, 0.5, 1.2]} c={jok} k="polos" />
            <B p={[x, 1.55, -0.95]} s={[1.5, 1.3, 0.3]} c={shade(jok, 1.2)} k="polos" />
          </group>
        ))}
        <B p={[0, 1.3, 1.55]} s={[4.8, 0.7, 0.9]} c="#2a2a30" k="polos" />
        <group position={[-0.85, 1.5, 0.95]} rotation={[-1.3, 0, 0]}>
          <B p={[0, 0, 0]} s={[1.0, 0.12, 0.12]} c="#141417" k="polos" />
          <B p={[0, 0.45, 0]} s={[1.0, 0.12, 0.12]} c="#141417" k="polos" />
          <B p={[-0.45, 0.22, 0]} s={[0.12, 0.56, 0.12]} c="#141417" k="polos" />
          <B p={[0.45, 0.22, 0]} s={[0.12, 0.56, 0.12]} c="#141417" k="polos" />
        </group>
        <B p={[0.3, 3.7, 1.4]} s={[0.04, 0.5, 0.04]} c="#222" k="polos" shadow={false} />
        <B p={[0.3, 3.35, 1.4]} s={[0.3, 0.3, 0.06]} c="#ffd84a" k="polos" />
      </>
    );
  },
};
Object.assign(SETS, { mobilkabin });

// ---------- warungbatas: the border stall (no fighting here). The family series' `warung` plus a chalk line that
// splits the ground and one bench standing across it. A set of its own, so `warung` itself never changes. ----------
const warungbatas = {
  ...SETS.warung,
  spots: { ...SETS.warung.spots, yusuf: [-0.8, -1.6, 0.75, 0], apip: [0.8, -1.6, 0.75, 0], tamukiri: [-3.0, 0.8], tamukanan: [3.0, 0.8] },
  build: (o) => (
    <>
      {SETS.warung.build({ ...o, sign: o.sign || 'WARUNG TENGAH' })}
      {Array.from({ length: 9 }, (_, i) => <B key={'gk' + i} p={[(i % 2) * 0.03, 0.012, 2.6 - i * 0.78]} s={[0.16 + (i % 3) * 0.03, 0.02, 0.6]} c="#f1efe6" k="polos" glow={0.25} shadow={false} />)}
      <Perabot jenis="bangku" p={[0, 0, -1.6]} s={[3.2, 0.9, 0.7]} />
      {[-1.2, 1.2].map((x) => <group key={'es' + x}><B p={[x, 1.1, -1.6]} s={[0.24, 0.4, 0.24]} c="#e0a526" k="polos" /><B p={[x, 1.33, -1.6]} s={[0.26, 0.06, 0.26]} c="#f4f4f0" k="polos" /></group>)}
      <Sign p={[-4.2, 3.2, -1.6]} w={1.7} h={1.1} text={'DI SINI\nNGGAK ADA\nBERANTEM'} bg="#c9a06a" fg="#2a2018" size={0.62} />
      <group position={[-6.4, 0, 0.2]} rotation={[0, 0.5, 0]}><Motor c="#2b3a55" /></group>
    </>
  ),
};

// ---------- kosyusuf: Yusuf's rented room in the action series. Bare, cold, a stopover: a floor mattress, one taped
// box he never opened, and the red signal lamp of the tracks blinking through the window. ----------
Object.assign(SETS, { warungbatas });
Object.assign(SETS, AKSI_SETS, MENETAS_SETS, AKSI_WAVE3_SETS);
