// Creatures of the PIJAR series, v2 (owner, 13 Dec 2026: "kurang serem keren" - at least half a person tall, up to
// far bigger than a person, in classes). Each is a much-loved thing that got lost and came back fierce: dark body,
// ONE glow colour, and the object it came from still readable. No gore, no skulls; fierce to rivals, gentle to its owner.
// A person is 2.7 tall. Biasa ~1.4-2, Rare ~2.7-3.5, Legend ~5, Mythical 9+. Origin = on the ground, facing +z.
import React from 'react';
import * as THREE from 'three';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { canvasTex, geo, mat, shade } from './blocks.jsx';

const HALO_TEX = new Map();
const haloTex = (hex) => {
  if (!HALO_TEX.has(hex)) {
    const t = canvasTex(128, 128, (g, W) => {
      const c = new THREE.Color(hex), r = Math.round(c.r * 255), gr = Math.round(c.g * 255), b = Math.round(c.b * 255);
      const grad = g.createRadialGradient(W / 2, W / 2, 0, W / 2, W / 2, W / 2);
      grad.addColorStop(0, `rgba(${r},${gr},${b},0.48)`);
      grad.addColorStop(0.45, `rgba(${r},${gr},${b},0.18)`);
      grad.addColorStop(1, `rgba(${r},${gr},${b},0)`);
      g.fillStyle = grad; g.fillRect(0, 0, W, W);
    }, false);
    HALO_TEX.set(hex, t);
  }
  return HALO_TEX.get(hex);
};
const DARK_MYTHICAL = new Set(['karam', 'lok', 'layar']);

const useT = () => { const f = useCurrentFrame(); const { fps } = useVideoConfig(); return f / fps; };
const K = ({ p, s, c, rad = 0.1, glow = 0, r }) => <mesh position={p} rotation={r} geometry={geo(s[0], s[1], s[2], 1, Math.min(rad, Math.min(s[0], s[1], s[2]) / 2.2))} material={mat(c, 'polos', glow)} castShadow receiveShadow />;
// a slanted, lit eye slit: the one thing every creature has
const Mt = ({ p, c, w = 0.24, h = 0.08, sisi = 1, g = 2.2 }) => <K p={p} s={[w, h, 0.05]} c={c} rad={0.02} glow={g} r={[0, 0, sisi * -0.32]} />;
const Gigi = ({ n, lebar, y, z, c, h = 0.14, bawah = false, g = 0.9 }) => Array.from({ length: n }, (_, i) => <K key={i} p={[(i - (n - 1) / 2) * (lebar / n), y, z]} s={[lebar / n * 0.6, h, 0.08]} c={c} rad={0.02} glow={g} r={[bawah ? Math.PI : 0, 0, 0]} />);

// Class = how much the thing is missed (by how many people, for how long). `kosong` = an empty creature made from
// stolen things: nobody's longing is in it, so it stands outside the ladder and has no mark.
export const KELAS = {
  kosong: { nama: 'KOSONG', warna: '#8a8a8a', cincin: 0 },
  biasa: { nama: 'BIASA', warna: '#cfcfcf', cincin: 0 },
  rare: { nama: 'RARE', warna: '#2f6df6', cincin: 1 },
  legend: { nama: 'LEGEND', warna: '#ffd23f', cincin: 2 },
  mythical: { nama: 'MYTHICAL', warna: '#7df9ff', cincin: 3 },
};

// ---------- Pijar: Yusuf's, from the torch his father gave him and he smashed (owner, 13 Dec 2026: "hewan gua naga",
// evolving, "sebelum evolusi kyk kadal kecil"). Three stages, same creature: the lens of the torch sits on its forehead
// in every stage, the cracks from the fall still leak light, navy body, yellow glow, blue spine.
//   1 kadal  - a small lizard, knee high (Biasa)
//   2 naga muda - a young wingless dragon built like a tiger, as tall as a person (Rare)
//   3 naga   - the same tiger-built dragon, three times the size, wings of light (Mythical)
// It breathes LIGHT, never fire. gaya: diam | geram | takut | senang | sorot | redup. `garis` = memories it holds. ----------
const nyalaPijar = (gaya, t, seed) => gaya === 'sorot' ? 3.2 : gaya === 'redup' ? 0.25 : gaya === 'takut' ? 0.6 + Math.abs(Math.sin(t * 11)) * 0.9 : 1.5 + Math.sin(t * 3 + seed) * 0.2;

// stage 1: a small lizard, knee high, already the same animal as the dragon it becomes: big head with the lens, blue
// paws, lit stripes, tail with a lit tip. Stubby legs set under the body so it reads as one solid creature.
const Kadal = ({ gaya = 'diam', garis = 0, seed = 0 }) => {
  const t = useT(), nyala = nyalaPijar(gaya, t, seed), geram = gaya === 'geram' || gaya === 'takut' || gaya === 'sorot', senang = gaya === 'senang';
  const liuk = (i) => Math.sin(t * (senang ? 9 : 2.2) + i * 0.8 + seed) * (senang ? 0.16 : 0.07);
  const A = '#14213d', A2 = '#1c2c4f', A3 = '#243a66', BR = '#2f6df6', KN = '#ffd23f';
  return (
    <group position={[0, senang ? Math.abs(Math.sin(t * 8)) * 0.1 : 0, 0]}>
      {[-1, 1].flatMap((sx) => [0.3, -0.3].map((z) => (
        <group key={sx + '|' + z} position={[sx * 0.25, 0, z]}>
          <K p={[sx * 0.04, 0.2, 0]} s={[0.2, 0.3, 0.22]} c={A} rad={0.07} r={[0, 0, sx * 0.25]} />
          <K p={[sx * 0.08, 0.06, 0.05]} s={[0.24, 0.12, 0.32]} c={BR} rad={0.05} />
          {[-0.07, 0, 0.07].map((d) => <K key={d} p={[sx * 0.08 + d, 0.04, 0.22]} s={[0.045, 0.06, 0.08]} c="#f6f6f2" rad={0.015} />)}
        </group>)))}
      <group position={[0, Math.sin(t * 2.4 + seed) * 0.012, 0]} rotation={[geram ? 0.12 : 0, 0, 0]}>
        <K p={[0, 0.4, 0.02]} s={[0.56, 0.4, 0.94]} c={A} rad={0.16} />
        <K p={[0, 0.25, 0.02]} s={[0.36, 0.12, 0.76]} c={A3} rad={0.05} />
        {[-1, 1].map((sx) => [0.24, 0.02, -0.2].map((z, i) => <K key={sx + '|' + z} p={[sx * 0.285, 0.42, z]} s={[0.02, 0.26 - i * 0.04, 0.05]} c={KN} rad={0.005} glow={nyala} r={[i % 2 ? 0.4 : -0.35, 0, 0]} />))}
        {[0.28, 0.06, -0.16, -0.36].map((z, i) => <K key={'sr' + z} p={[0, 0.64, z]} s={[0.07, 0.16 - i * 0.02, 0.14]} c={BR} rad={0.02} r={[-0.5, 0, 0]} />)}
        {[0, 1, 2, 3, 4, 5].map((i) => <K key={'e' + i} p={[liuk(i) * (1 + i * 0.6), 0.38 - i * 0.045 + (i > 3 ? (i - 3) * 0.06 : 0), -0.52 - i * 0.2]} s={[0.34 - i * 0.045, 0.3 - i * 0.04, 0.26]} c={i === 5 ? KN : i % 2 ? A2 : A} rad={0.07} glow={i === 5 ? nyala * 0.8 : 0} r={[0, liuk(i) * 2, 0]} />)}
        {/* neck and the big head */}
        <K p={[0, 0.5, 0.48]} s={[0.4, 0.38, 0.3]} c={A} rad={0.12} r={[-0.4, 0, 0]} />
        <group position={[0, 0.66, 0.66]} rotation={[geram ? 0.1 : -0.05, Math.sin(t * 0.9 + seed) * 0.2, senang ? Math.sin(t * 6) * 0.1 : 0]}>
          <K p={[0, 0, 0]} s={[0.62, 0.5, 0.52]} c={A2} rad={0.16} />
          <K p={[0, -0.07, 0.34]} s={[0.44, 0.3, 0.3]} c={A2} rad={0.1} />
          {[-0.07, 0.07].map((x) => <K key={x} p={[x, 0.02, 0.495]} s={[0.035, 0.03, 0.02]} c="#0c1426" rad={0.01} />)}
          <K p={[0, 0.26, 0.06]} s={[0.28, 0.07, 0.28]} c="#c99a12" rad={0.03} /><K p={[0, 0.3, 0.06]} s={[0.18, 0.06, 0.18]} c="#fff4c2" rad={0.04} glow={nyala * 1.3} />
          {[-1, 1].map((sx) => <group key={'m' + sx}>
            <K p={[sx * 0.19, 0.07, 0.265]} s={[0.17, 0.1, 0.03]} c="#0c1426" rad={0.02} r={[0, 0, sx * -0.28]} />
            <Mt p={[sx * 0.19, 0.065, 0.28]} c={KN} sisi={sx} w={0.13} h={0.05} g={nyala * 1.5} />
            {geram && <K p={[sx * 0.19, 0.16, 0.25]} s={[0.22, 0.06, 0.1]} c={A} rad={0.02} r={[0, 0, sx * -0.4]} />}
            <K p={[sx * 0.2, 0.34, -0.16]} s={[0.08, 0.08, 0.3]} c={BR} rad={0.03} r={[0.6, sx * 0.25, 0]} />
            <K p={[sx * 0.33, -0.06, 0.02]} s={[0.12, 0.12, 0.22]} c={A} rad={0.03} r={[0, 0, sx * -0.5]} />
            <K p={[sx * 0.315, 0.06, 0.0]} s={[0.015, 0.2, 0.04]} c={KN} rad={0.004} glow={nyala} r={[0.5, 0, 0]} />
            <K p={[sx * 0.3, -0.08, 0.42]} s={[0.22, 0.02, 0.02]} c={KN} rad={0.006} glow={nyala} r={[0, sx * 0.3, sx * -0.15]} />
          </group>)}
          {/* upper teeth always there, the jaw drops when it growls */}
          {geram && <Gigi n={4} lebar={0.34} y={-0.24} z={0.44} c="#fff4c2" h={0.07} bawah g={nyala * 0.6} />}
          <group position={[0, -0.2, 0.08]} rotation={[geram ? 0.38 : 0.04, 0, 0]}>
            <K p={[0, -0.05, 0.2]} s={[0.4, 0.1, 0.44]} c={A} rad={0.04} />
            {geram && <Gigi n={3} lebar={0.28} y={0.03} z={0.38} c="#fff4c2" h={0.06} g={nyala * 0.6} />}
            {geram && <K p={[0, 0.01, 0.18]} s={[0.26, 0.02, 0.3]} c={KN} rad={0.005} glow={nyala * 1.2} />}
          </group>
          {gaya === 'sorot' && <K p={[0, -0.2, 1.8]} s={[0.26, 0.26, 2.8]} c="#fff4c2" rad={0.1} glow={2.4} r={[0.1, 0, 0]} />}
          {Array.from({ length: Math.min(6, garis) }, (_, i) => <K key={'g' + i} p={[-0.315, 0.16, -0.06 - i * 0.05]} s={[0.015, 0.1, 0.03]} c="#7df9ff" rad={0.004} glow={2} />)}
          <pointLight position={[0, 0.3, 0.7]} color="#ffe9a8" intensity={nyala * 2.6} distance={gaya === 'sorot' ? 12 : 4} decay={1.5} />
        </group>
      </group>
    </group>
  );
};

// one body for stages 2 and 3 (owner, 13 Dec 2026: "jgn naga uler, mau nya naga yg kyk harimau"): a dragon built like a
// tiger. Four heavy legs, deep chest, thick neck, short broad muzzle, cheek ruffs, a long tail; the cracks of the torch
// have become lit stripes. `sk` = size (1 = shoulder at a person's chest), `sayap` = wings of light (stage 3).
const NagaMacan = ({ gaya = 'diam', garis = 0, seed = 0, sk = 1, sayap = false }) => {
  const t = useT(), nyala = nyalaPijar(gaya, t, seed), geram = gaya === 'geram' || gaya === 'takut' || gaya === 'sorot';
  const napas = Math.sin(t * 2 + seed) * 0.03, rahang = geram ? 0.6 + Math.sin(t * 13) * 0.03 : 0.1 + Math.max(0, Math.sin(t * 1.4 + seed)) * 0.08;
  const rendah = geram ? 0.16 : 0, ek = (i) => Math.sin(t * 1.8 + i * 0.6 + seed) * (0.1 + i * 0.05);
  const A = '#14213d', A2 = '#1c2c4f', A3 = '#243a66', BR = '#2f6df6', KN = '#ffd23f';
  const lari = gaya === 'lari', terbang = gaya === 'terbang';
  const ayun = (sx, depan) => terbang ? 0.85 + Math.sin(t * 3 + seed) * 0.06 : lari ? Math.sin(t * 11 + (sx > 0 ? 0 : 0.5) + (depan ? 0 : Math.PI)) * 0.7 : 0;
  const kaki = (sx, z, depan) => (
    <group key={sx + '|' + z} position={[sx * 0.56, 1.45, z]} rotation={[ayun(sx, depan), 0, 0]}><group position={[0, -1.45, 0]}>
      <K p={[0, 1.02, depan ? 0 : -0.1]} s={[0.52, 0.96, depan ? 0.66 : 0.8]} c={A} rad={0.16} r={[depan ? 0.1 : -0.25, 0, 0]} />
      <K p={[0, 0.46, depan ? 0.04 : 0.12]} s={[0.4, 0.7, 0.44]} c={A2} rad={0.12} r={[depan ? -0.08 : 0.3, 0, 0]} />
      <K p={[0, 0.13, 0.16]} s={[0.58, 0.26, 0.78]} c={BR} rad={0.1} />
      {[-0.18, 0, 0.18].map((d) => <K key={d} p={[d, 0.08, 0.58]} s={[0.1, 0.14, 0.22]} c="#f6f6f2" rad={0.03} />)}
      {/* stripes on the leg */}
      {[1.2, 0.9].map((y, i) => <K key={y} p={[sx * 0.265, y, depan ? 0 : -0.1]} s={[0.02, 0.07, 0.46 - i * 0.1]} c={KN} rad={0.005} glow={nyala} r={[0.5, 0, 0]} />)}
    </group></group>
  );
  return (
    <group scale={sk}>
      {kaki(-1, 0.86, true)}{kaki(1, 0.86, true)}{kaki(-1, -1.0, false)}{kaki(1, -1.0, false)}
      <group position={[0, napas + (lari ? Math.abs(Math.sin(t * 11)) * 0.1 : 0), 0]} rotation={[rendah + (lari ? Math.sin(t * 11) * 0.04 : 0), 0, 0]}>
        {/* deep chest, narrower waist, strong haunch */}
        <K p={[0, 1.62, 0.76]} s={[1.36, 1.3, 1.3]} c={A} rad={0.34} />
        <K p={[0, 1.6, -0.2]} s={[1.08, 1.02, 1.3]} c={A2} rad={0.28} />
        <K p={[0, 1.62, -1.02]} s={[1.26, 1.16, 1.0]} c={A} rad={0.3} />
        <K p={[0, 1.08, 0.2]} s={[0.8, 0.2, 2.2]} c={A3} rad={0.08} />
        {[-1, 1].map((sx) => <K key={'bh' + sx} p={[sx * 0.5, 2.18, 0.8]} s={[0.56, 0.46, 0.9]} c={A3} rad={0.16} r={[0, 0, sx * -0.3]} />)}
        {/* the stripes: the torch's cracks, lit */}
        {[-1, 1].map((sx) => [1.1, 0.7, 0.3, -0.15, -0.6, -1.0, -1.35].map((z, i) => (
          <K key={sx + '|' + z} p={[sx * (i < 2 || i > 4 ? 0.69 : 0.55), 1.7 + (i % 2) * 0.1, z]} s={[0.02, 0.7 - (i % 3) * 0.14, 0.08]} c={KN} rad={0.005} glow={nyala} r={[i % 2 ? 0.45 : -0.35, 0, 0]} />)))}
        {[0.9, 0.4, -0.1, -0.6, -1.1].map((z, i) => <K key={'tp' + z} p={[0, 2.26 - (i > 0 && i < 4 ? 0.14 : 0), z]} s={[0.5 - (i % 2) * 0.1, 0.02, 0.08]} c={KN} rad={0.005} glow={nyala} />)}
        {/* spine fins */}
        {[1.0, 0.5, 0.0, -0.5, -1.0].map((z, i) => <K key={'sr' + z} p={[0, 2.36 - (i > 0 && i < 4 ? 0.14 : 0), z]} s={[0.1, 0.36 - i * 0.03, 0.26]} c={BR} rad={0.03} r={[-0.55, 0, 0]} />)}
        {/* second lens in the chest (stage 3) */}
        {sayap && <group><K p={[0, 1.5, 1.42]} s={[0.56, 0.56, 0.08]} c="#c99a12" rad={0.1} /><K p={[0, 1.5, 1.46]} s={[0.36, 0.36, 0.06]} c="#fff4c2" rad={0.12} glow={nyala * 1.2} /></group>}
        {/* tail: long, held up, lit tip */}
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <K key={'e' + i} p={[ek(i) * 1.2, 1.6 + i * i * 0.035 - i * 0.05, -1.5 - i * 0.34]} s={[0.44 - i * 0.04, 0.44 - i * 0.04, 0.44]} c={i === 7 ? KN : i % 2 ? A2 : A} rad={0.1} glow={i === 7 ? nyala * 0.8 : 0} r={[-0.2 - i * 0.07, ek(i), 0]} />)}
        {[1, 3, 5].map((i) => <K key={'el' + i} p={[ek(i) * 1.2, 1.6 + i * i * 0.035 - i * 0.05, -1.5 - i * 0.34]} s={[0.46 - i * 0.04, 0.46 - i * 0.04, 0.06]} c={KN} rad={0.01} glow={nyala} r={[-0.2 - i * 0.07, ek(i), 0]} />)}
        {/* thick neck, then the head */}
        <K p={[0, 2.06, 1.42]} s={[0.86, 0.96, 0.9]} c={A} rad={0.26} r={[-0.5, 0, 0]} />
        {[-1, 1].map((sx) => <K key={'ln' + sx} p={[sx * 0.44, 2.1, 1.4]} s={[0.02, 0.5, 0.08]} c={KN} rad={0.005} glow={nyala} r={[-0.9, 0, 0]} />)}
        <group position={[0, 2.5, 1.86]} rotation={[geram ? 0.22 : 0.06, Math.sin(t * 0.6 + seed) * 0.14, 0]}>
          <K p={[0, 0, 0]} s={[1.16, 0.96, 0.96]} c={A2} rad={0.24} />
          <K p={[0, -0.12, 0.62]} s={[0.86, 0.6, 0.62]} c={A2} rad={0.16} />
          <K p={[0, 0.06, 0.94]} s={[0.5, 0.2, 0.1]} c={A3} rad={0.05} />
          {[-0.13, 0.13].map((x) => <K key={x} p={[x, 0.0, 0.96]} s={[0.08, 0.08, 0.04]} c={KN} rad={0.02} glow={nyala} />)}
          {/* the torch's lens on the forehead */}
          <K p={[0, 0.5, 0.14]} s={[0.5, 0.12, 0.5]} c="#c99a12" rad={0.06} /><K p={[0, 0.57, 0.14]} s={[0.34, 0.1, 0.34]} c="#fff4c2" rad={0.08} glow={nyala * 1.3} />
          {[-1, 1].map((sx) => <group key={'ms' + sx}>
            <K p={[sx * 0.36, 0.14, 0.49]} s={[0.3, 0.16, 0.04]} c="#0c1426" rad={0.03} r={[0, 0, sx * -0.3]} />
            <Mt p={[sx * 0.36, 0.13, 0.51]} c={KN} sisi={sx} w={0.24} h={0.08} g={nyala * 1.5} />
            <K p={[sx * 0.36, 0.3, 0.46]} s={[0.4, 0.1, 0.16]} c={A} rad={0.03} r={[0, 0, sx * -0.4]} />
            {/* round ears, horns swept back, cheek ruffs */}
            <K p={[sx * 0.46, 0.56, -0.1]} s={[0.26, 0.26, 0.12]} c={A} rad={0.1} /><K p={[sx * 0.46, 0.56, -0.04]} s={[0.12, 0.12, 0.04]} c={BR} rad={0.04} />
            <K p={[sx * 0.26, 0.7, -0.44]} s={[0.15, 0.15, 0.8]} c={BR} rad={0.06} r={[0.5, sx * 0.2, 0]} /><K p={[sx * 0.32, 1.04, -0.84]} s={[0.1, 0.1, 0.44]} c="#7fa8ff" rad={0.04} r={[0.9, sx * 0.2, 0]} />
            {[0, 1, 2].map((i) => <K key={'pp' + i} p={[sx * (0.64 + i * 0.05), -0.1 - i * 0.16, 0.1 - i * 0.05]} s={[0.3, 0.14, 0.36]} c={i === 1 ? A3 : A} rad={0.04} r={[0, 0, sx * (-0.5 - i * 0.2)]} />)}
            <K p={[sx * 0.585, 0.1, 0.0]} s={[0.02, 0.4, 0.07]} c={KN} rad={0.005} glow={nyala} r={[0.5, 0, 0]} />
            {/* whiskers of light */}
            {[0, 1].map((i) => <K key={'km' + i} p={[sx * (0.62 + i * 0.1), -0.14 - i * 0.12, 0.8]} s={[0.5, 0.03, 0.03]} c={KN} rad={0.01} glow={nyala} r={[0, sx * 0.3, sx * (-0.1 - i * 0.25)]} />)}
          </group>)}
          {[0.36, 0.14].map((z, i) => <K key={'dh' + z} p={[0, 0.49, z + 0.2]} s={[0.3 - i * 0.1, 0.02, 0.06]} c={KN} rad={0.005} glow={nyala} />)}
          <Gigi n={5} lebar={0.7} y={-0.44} z={0.86} c="#fff4c2" h={0.14} bawah g={nyala * 0.6} />
          {[-1, 1].map((sx) => <K key={'tr' + sx} p={[sx * 0.33, -0.5, 0.8]} s={[0.1, 0.34, 0.1]} c="#fff4c2" rad={0.03} glow={nyala * 0.6} />)}
          <group position={[0, -0.4, 0.1]} rotation={[rahang, 0, 0]}>
            <K p={[0, -0.1, 0.4]} s={[0.76, 0.22, 0.86]} c={A} rad={0.08} />
            <Gigi n={4} lebar={0.56} y={0.06} z={0.76} c="#fff4c2" h={0.14} g={nyala * 0.6} />
            <K p={[0, 0.02, 0.36]} s={[0.5, 0.04, 0.6]} c={KN} rad={0.01} glow={nyala * 1.2} />
            <K p={[0, -0.3, 0.66]} s={[0.26, 0.24, 0.14]} c={A3} rad={0.05} />
          </group>
          {/* the breath: light, when it flares */}
          {gaya === 'sorot' && <K p={[0, -0.5, 4.0]} s={[0.7, 0.7, 6]} c="#fff4c2" rad={0.3} glow={2.4} r={[0.14, 0, 0]} />}
          {Array.from({ length: Math.min(6, garis) }, (_, i) => <K key={'g' + i} p={[-0.585, 0.3, -0.1 - i * 0.09]} s={[0.02, 0.2, 0.05]} c="#7df9ff" rad={0.005} glow={2} />)}
          <pointLight position={[0, 0.2, 1.6]} color="#ffe9a8" intensity={nyala * 7 * sk} distance={(gaya === 'sorot' ? 14 : 7) * sk} decay={1.5} />
        </group>
        {/* wings of light: arm to a wrist, four fingers fanning out, a membrane between them with a lit scalloped edge */}
        {sayap && [-1, 1].map((sx) => {
          const WX = 1.3, WY = 1.7, JR = [[1.25, 2.5], [0.62, 3.0], [-0.05, 2.7], [-0.75, 2.2]], N = 26, a0 = 1.25, a1 = -1.75;
          const pj = (a) => { // membrane length at angle a: full at a finger, dipping between two
            for (let k = 0; k < JR.length - 1; k++) if (a <= JR[k][0] && a >= JR[k + 1][0]) { const u = (JR[k][0] - a) / (JR[k][0] - JR[k + 1][0]); return (JR[k][1] + (JR[k + 1][1] - JR[k][1]) * u) * (1 - Math.sin(u * Math.PI) * 0.2); }
            const u = (JR[3][0] - a) / (JR[3][0] - a1); return JR[3][1] * (1 - u * 0.45) * (1 - Math.sin(u * Math.PI) * 0.15);
          };
          const bl = (a, l, w, z, c, g = 0, k) => <K key={k} p={[sx * (WX + Math.cos(a) * l / 2), WY + Math.sin(a) * l / 2, z]} s={[l, w, 0.05]} c={c} rad={0.02} glow={g} r={[0, 0, sx * a]} />;
          return (
            <group key={'sy' + sx} scale={0.78} position={[sx * 0.55, 2.25, 0.6]} rotation={[0.1, sx * -0.3, sx * (terbang ? 0.15 + Math.sin(t * 5 + seed) * 0.5 : Math.sin(t * 1.6 + seed) * 0.07)]}>
              <K p={[sx * 0.45, 0.6, 0]} s={[0.3, 1.5, 0.3]} c={A} rad={0.1} r={[0, 0, sx * -0.65]} />
              <K p={[sx * 1.1, 1.45, 0]} s={[0.24, 0.9, 0.24]} c={A} rad={0.08} r={[0, 0, sx * -0.75]} />
              <K p={[sx * WX, WY, 0]} s={[0.36, 0.36, 0.34]} c={A3} rad={0.12} /><K p={[sx * WX, WY + 0.34, 0]} s={[0.12, 0.44, 0.12]} c="#fff4c2" rad={0.04} glow={nyala} />
              {Array.from({ length: N }, (_, i) => { const a = a0 + (a1 - a0) * i / (N - 1), l = pj(a); return <group key={i}>
                {bl(a, l, 0.4, -0.04, i % 2 ? '#24459a' : '#1f3a7a', 0.35)}
                <K p={[sx * (WX + Math.cos(a) * l), WY + Math.sin(a) * l, -0.04]} s={[0.4, 0.4, 0.06]} c={KN} rad={0.08} glow={0.9 + Math.sin(t * 2 + i * 0.5) * 0.3} r={[0, 0, sx * a]} />
              </group>; })}
              {JR.map(([a, l], k) => <group key={'j' + k}>{bl(a, l + 0.1, 0.16, 0.02, A, 0, 'b')}{bl(a, l * 0.8, 0.05, 0.06, KN, nyala, 'l')}</group>)}
            </group>);
        })}
      </group>
    </group>
  );
};
const Pijar = (p) => <Kadal {...p} />;
const Pijar2 = (p) => <NagaMacan {...p} sk={1} />;
const Pijar3 = (p) => <NagaMacan {...p} sk={3.2} sayap />;

// The change from one stage to the next (2.4 s from `at`): the old shape whitens and swells, one flash, the new one stands.
export const Evolusi = ({ dari = 'pijar', ke = 'pijar2', p = [0, 0, 0], r = 0, at = 0, gaya, garis, t }) => {
  const u = t - at, a = MAKHLUK[dari], b = MAKHLUK[ke];
  if (!a || !b) return null;
  const lama = u < 1.4, kilat = u > 1.0 && u < 2.0 ? 1 - Math.abs(u - 1.4) / 0.6 : 0, R = b.lebar, n = Math.round(14 + R * 5);
  return (
    <group position={p} rotation={[0, r * Math.PI / 180, 0]}>
      {lama ? <group scale={u > 0.4 ? 1 + (u - 0.4) * 0.5 : 1}><Makhluk jenis={dari} gaya={u > 0.2 ? 'sorot' : gaya} garis={garis} /></group> : <group scale={Math.min(1, 0.7 + (u - 1.4) * 0.6)}><Makhluk jenis={ke} gaya={u < 2.4 ? 'sorot' : gaya} garis={garis} aura={u > 2.4} /></group>}
      {u > 0 && u < 2.4 && Array.from({ length: n }, (_, i) => { const an = i / n * Math.PI * 2 + u * 3, v = Math.min(1, u / 1.4); return <K key={i} p={[Math.sin(an) * R * (1.4 - v * 0.6), 0.1 + v * b.tinggi * ((i % 5) / 5), Math.cos(an) * R * (1.4 - v * 0.6)]} s={[0.16 + R * 0.03, 0.16 + R * 0.03, 0.16 + R * 0.03]} c={i % 2 ? '#ffd23f' : '#2f6df6'} rad={0.04} glow={1.8} r={[an, u * 3, 0]} />; })}
      {kilat > 0 && <pointLight position={[0, b.tinggi * 0.5, R]} color="#fff4c2" intensity={(160 + b.tinggi * 40) * kilat} distance={16 + b.tinggi * 2} decay={1.4} />}
      {kilat > 0 && <K p={[0, b.tinggi * 0.45, 0]} s={[R * 1.6 * kilat + 0.2, b.tinggi * 0.9 * kilat + 0.2, R * 1.6 * kilat + 0.2]} c="#ffffff" rad={0.6} glow={3 * kilat} />}
    </group>
  );
};

// ---------- Sebelah (Biasa, wild): a single sandal. The sole has split into a jaw; it hops ----------
const Sebelah = ({ seed = 0 }) => {
  const t = useT(), y = Math.abs(Math.sin(t * 5 + seed)) * 0.5, buka = 0.25 + Math.max(0, Math.sin(t * 5 + seed + 1)) * 0.45;
  return (
    <group position={[0, y, 0]}>
      {[-0.26, 0.26].map((x) => <K key={x} p={[x, 0.3, -0.3]} s={[0.16, 0.6, 0.2]} c="#16241a" rad={0.05} r={[0.2, 0, 0]} />)}
      <group position={[0, 0.66, -0.5]} rotation={[-0.2, 0, 0]}>
        <K p={[0, -0.06, 0.6]} s={[0.76, 0.14, 1.5]} c="#16241a" rad={0.06} />
        <Gigi n={6} lebar={0.66} y={0.06} z={1.26} c="#7dff8a" h={0.14} />
        <group rotation={[-buka, 0, 0]}>
          <K p={[0, 0.08, 0.6]} s={[0.8, 0.16, 1.54]} c="#1f3526" rad={0.06} />
          <Gigi n={6} lebar={0.66} y={-0.04} z={1.3} c="#7dff8a" h={0.14} bawah />
          {/* the strap, standing up like a crest */}
          <K p={[0.2, 0.36, 0.7]} s={[0.08, 0.5, 0.1]} c="#2f7d33" rad={0.03} r={[0.3, 0, -0.4]} /><K p={[-0.2, 0.36, 0.7]} s={[0.08, 0.5, 0.1]} c="#2f7d33" rad={0.03} r={[0.3, 0, 0.4]} />
          <K p={[0, 0.52, 0.86]} s={[0.12, 0.2, 0.12]} c="#2f7d33" rad={0.03} />
          {[-1, 1].map((sx) => <Mt key={sx} p={[sx * 0.2, 0.18, 1.2]} c="#7dff8a" sisi={sx} w={0.2} />)}
        </group>
      </group>
      <pointLight position={[0, 0.8, 1]} color="#7dff8a" intensity={5} distance={4} decay={1.6} />
    </group>
  );
};

// ---------- Rintik (Biasa, wild): an umbrella blown inside out. The canopy is a mouth on three long rib legs ----------
const Rintik = ({ seed = 0 }) => {
  const t = useT(), katup = 0.5 + Math.sin(t * 2.2 + seed) * 0.28;
  return (
    <group>
      {[0, 1, 2].map((i) => { const a = i * 2.094 + 0.5; return (
        <group key={i} position={[Math.sin(a) * 0.3, 1.0, Math.cos(a) * 0.3]} rotation={[0, a, 0]}>
          <K p={[0, -0.2, 0.3]} s={[0.07, 0.9, 0.07]} c="#3d4650" rad={0.02} r={[-0.75, 0, 0]} /><K p={[0, -0.6, 0.72]} s={[0.06, 0.9, 0.06]} c="#3d4650" rad={0.02} r={[0.3, 0, 0]} />
          <K p={[0, -0.97, 0.6]} s={[0.1, 0.06, 0.2]} c="#19e0cc" rad={0.02} glow={1.2} />
        </group>); })}
      <K p={[0, 1.2, 0]} s={[0.36, 0.5, 0.36]} c="#0b3b37" rad={0.1} />
      {[0, 1, 2, 3, 4, 5].map((i) => { const a = i * 1.047; return (
        <group key={'kp' + i} position={[0, 1.36, 0]} rotation={[0, a, 0]}>
          <group rotation={[-katup, 0, 0]}>
            <K p={[0, 0.5, 0.06]} s={[0.56, 1.0, 0.05]} c={i % 2 ? '#0b3b37' : '#0f4d47'} rad={0.02} />
            <K p={[0, 1.04, 0.06]} s={[0.07, 0.2, 0.07]} c="#19e0cc" rad={0.02} glow={1.4} />
          </group>
        </group>); })}
      <K p={[0, 1.5, 0]} s={[0.22, 0.22, 0.22]} c="#19e0cc" rad={0.08} glow={2.4} />
      {[-1, 1].map((sx) => <Mt key={sx} p={[sx * 0.11, 1.22, 0.19]} c="#19e0cc" sisi={sx} w={0.12} h={0.05} />)}
      <pointLight position={[0, 1.7, 0]} color="#19e0cc" intensity={7} distance={5} decay={1.6} />
    </group>
  );
};

// ---------- Kunci (empty): a key-ring centipede of the Lelang Sunyi. No memory in it, so no colour: dead grey eyes ----------
const Kunci = ({ seed = 0 }) => {
  const t = useT(), N = 12;
  return (
    <group>
      {Array.from({ length: N }, (_, i) => {
        const a = t * 3 - i * 0.7 + seed, naik = i < 4 ? (4 - i) * 0.34 : 0;
        return (
          <group key={i} position={[Math.sin(a) * 0.28, 0.3 + naik, 1.2 - i * 0.36]} rotation={[i < 4 ? -0.6 : 0, Math.cos(a) * 0.25, 0]}>
            <K p={[0, 0, 0]} s={[0.5, 0.3, 0.32]} c={i % 2 ? '#5a5a5a' : '#474747'} rad={0.06} />
            <K p={[0, 0.2, 0]} s={[0.1, 0.16, 0.1]} c="#2e2e2e" rad={0.02} />
            {[-1, 1].map((sx) => <group key={sx} position={[sx * 0.3, -0.02, 0]} rotation={[0, 0, sx * (0.5 + Math.sin(t * 9 + i) * 0.25)]}>
              <K p={[sx * 0.16, 0, 0]} s={[0.34, 0.06, 0.07]} c="#8a8a8a" rad={0.02} /><K p={[sx * 0.3, -0.07, 0]} s={[0.06, 0.12, 0.07]} c="#8a8a8a" rad={0.01} /><K p={[sx * 0.2, -0.06, 0]} s={[0.05, 0.08, 0.07]} c="#8a8a8a" rad={0.01} />
            </group>)}
          </group>);
      })}
      <group position={[Math.sin(t * 3 + seed) * 0.28, 1.86, 1.42]}>
        <K p={[0, 0, 0]} s={[0.6, 0.44, 0.44]} c="#3a3a3a" rad={0.1} />
        <K p={[0, 0.3, -0.06]} s={[0.4, 0.3, 0.08]} c="#8a8a8a" rad={0.1} />
        {[-1, 1].map((sx) => <K key={sx} p={[sx * 0.2, -0.26, 0.2]} s={[0.07, 0.3, 0.07]} c="#a0a0a0" rad={0.02} r={[0.2, 0, sx * 0.25]} />)}
        {[-1, 1].map((sx) => <Mt key={'m' + sx} p={[sx * 0.15, 0.04, 0.23]} c="#e6e6e6" sisi={sx} w={0.16} h={0.09} g={0.45} />)}
      </group>
    </group>
  );
};

// ---------- Ompong (Rare): Uli's, from a torn leather ball. A guard dog as tall as a person, a jaw of stitches. Rolls over for Uli ----------
const Ompong = ({ gaya = 'diam', seed = 0 }) => {
  const t = useT(), senang = gaya === 'senang', buka = senang ? 0.5 : 0.22 + Math.sin(t * 2 + seed) * 0.05;
  return (
    <group position={[0, senang ? Math.abs(Math.sin(t * 6)) * 0.3 : 0, 0]}>
      {[-0.6, 0.6].flatMap((x) => [-0.5, 0.6].map((z) => <group key={x + '|' + z} position={[x, 0, z]}>
        <K p={[0, 0.4, 0]} s={[0.46, 0.8, 0.5]} c="#2a190c" rad={0.14} />
        {[-0.13, 0, 0.13].map((d) => <K key={d} p={[d, 0.08, 0.28]} s={[0.09, 0.14, 0.2]} c="#f1ead8" rad={0.03} />)}
      </group>))}
      <K p={[0, 1.5, 0]} s={[1.9, 1.7, 1.9]} c="#3a2410" rad={0.7} />
      <K p={[0.6, 2.2, 0.3]} s={[0.6, 0.4, 0.6]} c="#2a190c" rad={0.16} />
      {/* the seams, still lit */}
      {[0, 1, 2].map((i) => <K key={'sm' + i} p={[0, 1.5, 0]} s={[1.93, 0.06, 1.93]} c="#f28c28" rad={0.03} glow={1.1} r={[0.3, 0, i * 1.05 + 0.5]} />)}
      <group position={[0, 1.7, 0.86]}>
        <K p={[0, 0.2, 0.1]} s={[1.3, 0.56, 0.7]} c="#3a2410" rad={0.2} />
        <Gigi n={7} lebar={1.1} y={-0.14} z={0.42} c="#f1ead8" h={0.22} bawah g={0.3} />
        <group rotation={[buka, 0, 0]}>
          <K p={[0, -0.36, 0.08]} s={[1.2, 0.3, 0.7]} c="#2a190c" rad={0.12} />
          <Gigi n={6} lebar={1.0} y={-0.14} z={0.4} c="#f1ead8" h={0.22} g={0.3} />
          <K p={[0, -0.2, 0.1]} s={[0.9, 0.04, 0.5]} c="#f28c28" rad={0.01} glow={1.4} />
        </group>
        {[-1, 1].map((sx) => <Mt key={sx} p={[sx * 0.36, 0.3, 0.46]} c="#ffb347" sisi={sx} w={0.34} h={0.11} />)}
        {[-1, 1].map((sx) => <K key={'tl' + sx} p={[sx * 0.5, 0.7, -0.1]} s={[0.26, 0.6, 0.2]} c="#2a190c" rad={0.06} r={[-0.2, 0, sx * -0.35]} />)}
      </group>
      <K p={[0, 1.7, -1.0]} s={[0.2, 0.2, 0.6]} c="#2a190c" rad={0.08} r={[Math.sin(t * (senang ? 14 : 3)) * 0.4 + 0.5, 0, 0]} />
      <pointLight position={[0, 1.6, 1.8]} color="#ffb347" intensity={8} distance={6} decay={1.6} />
    </group>
  );
};

// ---------- Tuts (Rare): Rani's, from the piano. A cobra reared up, its hood the keyboard ----------
const Tuts = ({ seed = 0 }) => {
  const t = useT(), goy = Math.sin(t * 1.6 + seed) * 0.2;
  return (
    <group>
      {Array.from({ length: 9 }, (_, i) => { const a = i * 0.75 + t * 0.6; return <K key={'lk' + i} p={[Math.sin(a) * (1.0 - i * 0.04), 0.24, Math.cos(a) * (1.0 - i * 0.04) - 0.3]} s={[0.56, 0.44, 0.7]} c={i % 2 ? '#111111' : '#e9e6dc'} rad={0.1} r={[0, a + 1.57, 0]} />; })}
      {Array.from({ length: 6 }, (_, i) => <K key={'bd' + i} p={[goy * i * 0.2, 0.6 + i * 0.4, -0.1 + Math.sin(i * 0.6) * 0.3]} s={[0.5, 0.46, 0.46]} c={i % 2 ? '#e9e6dc' : '#111111'} rad={0.1} />)}
      <group position={[goy * 1.2, 2.9, 0.16]} rotation={[0.2, 0, goy * 0.3]}>
        {/* the hood: white keys fanned out, black keys on top */}
        {Array.from({ length: 9 }, (_, i) => { const u = i - 4; return (
          <group key={'hd' + i} position={[u * 0.22, -0.1 - Math.abs(u) * 0.05, -0.16]} rotation={[0, 0, -u * 0.07]}>
            <K p={[0, 0, 0]} s={[0.2, 1.3 - Math.abs(u) * 0.12, 0.1]} c="#e9e6dc" rad={0.02} glow={(Math.sin(t * 5 - i * 0.7) > 0.7) ? 1.4 : 0.05} />
            {i % 3 !== 2 && <K p={[0.11, 0.24, 0.07]} s={[0.1, 0.7, 0.08]} c="#111111" rad={0.02} />}
          </group>); })}
        <K p={[0, 0.16, 0.1]} s={[0.6, 0.5, 0.7]} c="#111111" rad={0.14} />
        <K p={[0, -0.12, 0.2]} s={[0.5, 0.14, 0.6]} c="#1c1c1c" rad={0.05} r={[0.25, 0, 0]} />
        {[-1, 1].map((sx) => <K key={'tr' + sx} p={[sx * 0.16, -0.14, 0.44]} s={[0.06, 0.26, 0.06]} c="#ffffff" rad={0.02} glow={1.2} />)}
        <K p={[0, -0.16, 0.6]} s={[0.07, 0.03, 0.5]} c="#ffffff" rad={0.01} glow={2.2} r={[Math.sin(t * 12) * 0.2, 0, 0]} />
        {[-1, 1].map((sx) => <Mt key={sx} p={[sx * 0.17, 0.24, 0.46]} c="#ffffff" sisi={sx} w={0.2} h={0.07} />)}
        <K p={[0, 0.46, 0.0]} s={[0.66, 0.1, 0.2]} c="#e9e6dc" rad={0.03} />
      </group>
      <pointLight position={[0, 2.8, 1.2]} color="#ffffff" intensity={7} distance={6} decay={1.6} />
    </group>
  );
};

// ---------- Lapak (Rare): Bima's, from his father's push cart. A bull: cart-pole horns, wheels for hooves, the torn awning on its back ----------
const Lapak = ({ seed = 0 }) => {
  const t = useT(), dengus = Math.sin(t * 3 + seed) * 0.04, garuk = Math.max(0, Math.sin(t * 2.4 + seed)) * 0.5;
  return (
    <group>
      {[-1, 1].flatMap((sx) => [-1, 1].map((sz) => (
        <group key={sx + '|' + sz} position={[sx * 0.78, 0, sz * 0.95]} rotation={[sz > 0 && sx > 0 ? -garuk : 0, 0, 0]}>
          <K p={[0, 0.95, 0]} s={[0.44, 0.9, 0.5]} c="#3d1511" rad={0.12} />
          <K p={[0, 0.42, 0]} s={[0.2, 0.84, 0.84]} c="#17181c" rad={0.36} /><K p={[sx * 0.11, 0.42, 0]} s={[0.05, 0.26, 0.26]} c="#d94a3a" rad={0.1} glow={0.9} />
        </group>)))}
      <K p={[0, 1.8, -0.1]} s={[1.7, 1.3, 2.5]} c="#3d1511" rad={0.26} />
      <K p={[0, 2.3, 0.7]} s={[1.9, 1.0, 1.0]} c="#4a1a14" rad={0.26} />
      {/* the awning, torn, and the cart's side planks */}
      {[-0.8, 0.8].map((x) => [-0.9, 0.3].map((z) => <K key={x + '|' + z} p={[x, 2.7, z - 0.3]} s={[0.07, 0.7, 0.07]} c="#5a3a22" rad={0.02} />))}
      {[0, 1, 2, 3].map((i) => <K key={'tn' + i} p={[-0.6 + i * 0.4, 3.08, -0.6]} s={[0.4, 0.06, 1.5 - (i % 2) * 0.4]} c={i % 2 ? '#d9d2c0' : '#8a2a20'} rad={0.02} />)}
      {[-1, 1].map((sx) => <K key={'pp' + sx} p={[sx * 0.87, 1.7, -0.2]} s={[0.05, 0.3, 2.0]} c="#5a3a22" rad={0.02} />)}
      <group position={[0, 2.0 + dengus, 1.5]} rotation={[0.3 + garuk * 0.3, 0, 0]}>
        <K p={[0, 0, 0]} s={[1.1, 1.0, 0.9]} c="#3d1511" rad={0.22} />
        <K p={[0, -0.26, 0.42]} s={[0.74, 0.46, 0.4]} c="#2a0d0a" rad={0.12} />
        {[-0.16, 0.16].map((x) => <K key={'hd' + x} p={[x, -0.26, 0.63]} s={[0.1, 0.12, 0.04]} c="#d94a3a" rad={0.03} glow={1.6} />)}
        <K p={[0, -0.5, 0.56]} s={[0.3, 0.26, 0.06]} c="#c9a24a" rad={0.1} />
        {[-1, 1].map((sx) => <Mt key={sx} p={[sx * 0.32, 0.14, 0.46]} c="#ff5a3c" sisi={sx} w={0.3} h={0.1} />)}
        {/* horns: the cart's two push poles */}
        {[-1, 1].map((sx) => <group key={'tk' + sx} position={[sx * 0.56, 0.36, 0]} rotation={[0, 0, sx * -0.9]}>
          <K p={[0, 0.4, 0]} s={[0.2, 0.9, 0.2]} c="#8a5a3b" rad={0.07} /><K p={[sx * -0.2, 0.96, 0.1]} s={[0.16, 0.6, 0.16]} c="#d9d2c0" rad={0.06} r={[0.3, 0, sx * 0.7]} />
        </group>)}
      </group>
      <K p={[0, 2.1, -1.4]} s={[0.1, 0.9, 0.1]} c="#2a0d0a" rad={0.03} r={[0.4 + Math.sin(t * 4) * 0.3, 0, 0]} />
      <pointLight position={[0, 2, 2.6]} color="#ff5a3c" intensity={8} distance={6} decay={1.6} />
    </group>
  );
};

// ---------- Kerlip (Rare): Bu Wening's, from a string of fairy lights. A sea bird that lights itself for ships that are late ----------
const Kerlip = ({ seed = 0 }) => {
  const t = useT(), kepak = Math.sin(t * 4 + seed) * 0.45, y = 2.3 + Math.sin(t * 2 + seed) * 0.2, W = ['#ffd23f', '#3fae6a', '#7df9ff', '#f6f6f2'];
  return (
    <group position={[0, y, 0]}>
      <K p={[0, 0, 0]} s={[0.8, 0.8, 1.5]} c="#0f2a1c" rad={0.26} r={[-0.3, 0, 0]} />
      <K p={[0, 0.16, 0.5]} s={[0.5, 0.2, 0.4]} c="#3fae6a" rad={0.06} glow={0.9} r={[-0.3, 0, 0]} />
      <group position={[0, 0.62, 0.82]}>
        <K p={[0, 0, 0]} s={[0.56, 0.52, 0.6]} c="#0f2a1c" rad={0.16} />
        <K p={[0, -0.06, 0.46]} s={[0.2, 0.18, 0.5]} c="#ffd23f" rad={0.04} r={[0.25, 0, 0]} /><K p={[0, -0.26, 0.66]} s={[0.12, 0.2, 0.12]} c="#ffd23f" rad={0.03} />
        {[-1, 1].map((sx) => <Mt key={sx} p={[sx * 0.2, 0.08, 0.31]} c="#7dffb0" sisi={sx} w={0.2} h={0.07} />)}
        {[0, 1, 2].map((i) => <K key={'jb' + i} p={[0, 0.34 + i * 0.05, -0.1 - i * 0.2]} s={[0.1, 0.3, 0.16]} c="#16402a" rad={0.03} r={[-0.5, 0, 0]} />)}
      </group>
      {[-1, 1].map((sx) => (
        <group key={'sy' + sx} position={[sx * 0.4, 0.2, 0.1]} rotation={[0, 0, sx * kepak]}>
          <K p={[sx * 0.7, 0, 0]} s={[1.4, 0.12, 0.9]} c="#0f2a1c" rad={0.05} />
          <group position={[sx * 1.4, 0, 0]} rotation={[0, 0, sx * kepak * 0.6]}>
            <K p={[sx * 0.6, 0, -0.1]} s={[1.3, 0.1, 0.7]} c="#16402a" rad={0.04} />
            {[0, 1, 2, 3].map((i) => <K key={'bl' + i} p={[sx * (0.2 + i * 0.3), -0.04, -0.55 - (i % 2) * 0.16]} s={[0.2, 0.06, 0.5]} c="#16402a" rad={0.02} />)}
          </group>
          {[0, 1, 2, 3, 4, 5, 6].map((i) => <K key={i} p={[sx * (0.3 + i * 0.36), -0.14 - Math.sin(i * 0.5) * 0.06, 0.4]} s={[0.14, 0.18, 0.14]} c={W[(i + (sx > 0 ? 1 : 0)) % 4]} rad={0.06} glow={1.0 + Math.sin(t * 6 - i * 1.2) * 0.9} />)}
        </group>))}
      {[0, 1, 2, 3, 4].map((i) => <K key={'ek' + i} p={[Math.sin(t * 2 + i) * 0.1, -0.4 - i * 0.26, -0.8 - i * 0.26]} s={[0.14, 0.18, 0.14]} c={W[i % 4]} rad={0.05} glow={1.0 + Math.sin(t * 5 + i * 1.7) * 0.8} />)}
      {[-0.2, 0.2].map((x) => <K key={'ck' + x} p={[x, -0.6, 0.1]} s={[0.1, 0.5, 0.1]} c="#ffd23f" rad={0.03} r={[0.4, 0, 0]} />)}
      <pointLight position={[0, -0.4, 0.6]} color="#7dffb0" intensity={9} distance={7} decay={1.6} />
    </group>
  );
};

// ---------- Stempel (Rare): Mbak Sekar's, from an office stamp. A plated rhino; the horn is the stamp's handle, the face is the die ----------
const Stempel = ({ seed = 0 }) => {
  const t = useT(), hentak = Math.max(0, Math.sin(t * 2.2 + seed)), cap = hentak * 0.12;
  return (
    <group>
      {[-0.7, 0.7].flatMap((x) => [-0.9, 0.9].map((z) => <K key={x + '|' + z} p={[x, 0.55, z]} s={[0.66, 1.1, 0.7]} c="#161e2a" rad={0.14} />))}
      <K p={[0, 1.8, -0.1]} s={[1.9, 1.5, 2.6]} c="#1f2937" rad={0.26} />
      {/* plates, like stacked forms */}
      {[-0.8, 0, 0.8].map((z, i) => <K key={'pl' + i} p={[0, 2.5 - i * 0.05, z - 0.1]} s={[2.0, 0.2, 0.76]} c="#2b3848" rad={0.05} />)}
      {[-1, 1].map((sx) => [-0.6, 0.5].map((z) => <K key={sx + '|' + z} p={[sx * 0.97, 1.7, z]} s={[0.08, 0.9, 0.9]} c="#2b3848" rad={0.03} />))}
      <group position={[0, 1.7 - cap, 1.6]} rotation={[0.15, 0, 0]}>
        <K p={[0, 0, 0]} s={[1.3, 1.2, 1.0]} c="#1f2937" rad={0.2} />
        <K p={[0, -0.2, 0.52]} s={[1.1, 0.7, 0.1]} c="#7a1820" rad={0.04} />
        <K p={[0, -0.2, 0.58]} s={[0.8, 0.09, 0.03]} c="#ff5a5a" rad={0.01} glow={1.8} />{[-0.14, 0.14].map((y) => <K key={y} p={[0, -0.2 + y * 1.4, 0.58]} s={[0.56, 0.05, 0.03]} c="#ff5a5a" rad={0.01} glow={1.2} />)}
        <K p={[0, 0.7, 0.34]} s={[0.3, 0.9, 0.3]} c="#3a2a1c" rad={0.1} r={[0.3, 0, 0]} /><K p={[0, 1.16, 0.5]} s={[0.4, 0.26, 0.4]} c="#cbd5e1" rad={0.1} glow={0.5} />
        {[-1, 1].map((sx) => <Mt key={sx} p={[sx * 0.4, 0.3, 0.52]} c="#cbd5e1" sisi={sx} w={0.3} h={0.1} />)}
        {[-1, 1].map((sx) => <K key={'tl' + sx} p={[sx * 0.56, 0.7, -0.3]} s={[0.2, 0.4, 0.12]} c="#161e2a" rad={0.05} r={[0, 0, sx * -0.3]} />)}
      </group>
      {/* the print it leaves */}
      <K p={[0.7, 0.02, 0.9]} s={[0.6, 0.03, 0.64]} c="#ff5a5a" rad={0.01} glow={hentak * 1.6} />
      <pointLight position={[0, 1.6, 2.6]} color="#cbd5e1" intensity={7} distance={6} decay={1.6} />
    </group>
  );
};

// ---------- Engsel (Legend): Pak Darto's, the door of his house. A tortoise twice a person's height; the shell is the door,
// never quite shut because someone has not come home ----------
const Engsel = ({ seed = 0 }) => {
  const t = useT(), buka = 0.03 + Math.max(0, Math.sin(t * 0.9 + seed)) * 0.07, langkah = Math.sin(t * 1.2 + seed) * 0.08;
  return (
    <group>
      {[-1, 1].flatMap((sx) => [-1, 1].map((sz) => <group key={sx + '|' + sz} position={[sx * 1.9, 0, sz * 2.2]} rotation={[sx * sz * langkah, 0, 0]}>
        <K p={[0, 0.9, 0]} s={[1.1, 1.8, 1.2]} c="#2b1a10" rad={0.26} />
        {[-0.3, 0, 0.3].map((d) => <K key={d} p={[d, 0.14, 0.66]} s={[0.2, 0.28, 0.4]} c="#d9c9a8" rad={0.06} />)}
      </group>))}
      <K p={[0, 2.1, 0]} s={[4.2, 1.5, 5.4]} c="#33200f" rad={0.4} />
      <K p={[0, 2.6, 0]} s={[3.9, 0.3, 5.1]} c="#ffb347" rad={0.06} glow={1.5} />
      {/* the door leaf, lifted on its hinges; light from inside */}
      <group position={[-2.3, 2.5, 0]} rotation={[0, 0, buka]}>
        <K p={[2.3, 0.5, 0]} s={[4.7, 0.7, 6.0]} c="#4a2c17" rad={0.12} />
        {[-1.5, 1.5].map((z) => [1.1, 3.4].map((x) => <K key={x + '|' + z} p={[x, 0.9, z]} s={[1.8, 0.14, 2.4]} c="#3a2110" rad={0.05} />))}
        <K p={[2.3, 0.88, 0]} s={[0.05, 0.05, 5.6]} c="#ffb347" rad={0.01} glow={2} /><K p={[2.3, 0.88, 0]} s={[4.3, 0.05, 0.05]} c="#ffb347" rad={0.01} glow={2} />
        <K p={[3.2, 0.88, 1.0]} s={[0.04, 0.05, 1.6]} c="#ffb347" rad={0.01} glow={2} r={[0, 0.6, 0]} />
        {/* handle: two brass horns */}
        {[-0.5, 0.5].map((z) => <K key={'gg' + z} p={[4.3, 1.2, z + 1.6]} s={[0.24, 0.9, 0.24]} c="#c9a24a" rad={0.08} glow={0.3} r={[0, 0, -0.5]} />)}
        {[-2.2, 0, 2.2].map((z) => <K key={'en' + z} p={[0.05, 0.4, z]} s={[0.4, 0.7, 0.8]} c="#1d1f24" rad={0.06} />)}
      </group>
      <group position={[0, 2.2, 3.1 + Math.sin(t * 0.7 + seed) * 0.2]} rotation={[0.1, 0, 0]}>
        <K p={[0, 0, -0.6]} s={[1.2, 1.1, 1.6]} c="#2b1a10" rad={0.3} />
        <K p={[0, 0.1, 0.5]} s={[1.7, 1.3, 1.5]} c="#33200f" rad={0.3} />
        <K p={[0, -0.36, 1.0]} s={[1.5, 0.3, 1.0]} c="#2b1a10" rad={0.1} r={[0.14, 0, 0]} />
        <K p={[0, 0.0, 1.32]} s={[0.5, 0.36, 0.3]} c="#d9c9a8" rad={0.08} r={[0.5, 0, 0]} />
        {[-1, 1].map((sx) => <Mt key={sx} p={[sx * 0.56, 0.3, 1.24]} c="#ffb347" sisi={sx} w={0.44} h={0.14} />)}
        {[-1, 1].map((sx) => <K key={'al' + sx} p={[sx * 0.56, 0.52, 1.2]} s={[0.56, 0.14, 0.2]} c="#1d1209" rad={0.04} r={[0, 0, sx * -0.3]} />)}
      </group>
      <K p={[0, 1.7, -3.1]} s={[0.5, 0.5, 1.2]} c="#2b1a10" rad={0.16} r={[0.4, 0, 0]} />
      <pointLight position={[0, 3.6, 0]} color="#ffb347" intensity={26} distance={12} decay={1.5} />
      <pointLight position={[0, 2.4, 5.4]} color="#ffb347" intensity={12} distance={8} decay={1.6} />
    </group>
  );
};

// ---------- Gudang (empty, Mythical in size only): Tuan Lirih's. Hundreds of stolen things with nothing in them, walking.
// One cold eye in the chest, chain arms. Huge but brittle: nobody's longing holds it together ----------
const Gudang = ({ seed = 0 }) => {
  const t = useT(), ayun = Math.sin(t * 0.8 + seed) * 0.04, blok = [];
  let n = 7;
  const r = () => { n = (n * 9301 + 49297) % 233280; return n / 233280; };
  for (let i = 0; i < 90; i++) {
    const y = 1.6 + r() * 6.4, lebar = 2.5 - Math.abs(y - 5.2) * 0.42, s = 0.7 + r() * 0.9;
    const bx = (r() - 0.5) * lebar * 2, bz = (r() - 0.5) * 2.4;
    blok.push(<K key={i} p={[bx, y, bz]} s={[s, 0.5 + r() * 0.9, s]} c={shade('#3a3a3a', 0.7 + r() * 0.8)} rad={0.07} r={[r() * 0.5, r() * 3, r() * 0.5]} />);
    // it is not one thing: dozens of Kosong pressed together. Every few lumps there is a face that is not looking at anything.
    if (i % 4 === 0) blok.push(<group key={'ks' + i} position={[bx, y, 1.5]}><K p={[0, 0, -0.1]} s={[0.9, 0.7, 0.3]} c="#555555" rad={0.2} />{[-0.2, 0.2].map((x) => <K key={x} p={[x, 0.06, 0.07]} s={[0.16, 0.16, 0.06]} c="#e6e6e6" rad={0.06} glow={0.5} />)}<K p={[0, -0.2, 0.07]} s={[0.3, 0.05, 0.05]} c="#1a1a1a" rad={0.02} /></group>);
    if (i % 9 === 0) blok.push(<K key={'kl' + i} p={[bx + (bx > 0 ? 1 : -1) * 0.9, y - 0.2, bz]} s={[1.5, 0.22, 0.22]} c="#6a6a6a" rad={0.08} r={[0, 0, (bx > 0 ? -1 : 1) * 0.5]} />);
  }
  const lengan = (sx) => (
    <group key={'lg' + sx} position={[sx * 3.2, 6.8, 0.2]} rotation={[Math.sin(t * 0.8 + sx) * 0.14, 0, sx * 0.22]}>
      <K p={[0, 0, 0]} s={[1.8, 1.5, 1.8]} c="#2a2a2a" rad={0.3} />
      {[0, 1, 2, 3, 4, 5].map((i) => <K key={i} p={[0, -1.1 - i * 0.72, 0]} s={i % 2 ? [0.26, 0.8, 0.7] : [0.7, 0.8, 0.26]} c="#565656" rad={0.1} />)}
      <K p={[0, -5.6, 0.2]} s={[1.6, 1.3, 1.6]} c="#2a2a2a" rad={0.26} />
      {[-0.5, 0, 0.5].map((d) => <K key={d} p={[d, -6.4, 0.5]} s={[0.3, 0.9, 0.3]} c="#1c1c1c" rad={0.08} r={[0.4, 0, 0]} />)}
    </group>);
  return (
    <group rotation={[0, 0, ayun]}>
      {[-1, 1].map((sx) => <group key={'kk' + sx}><K p={[sx * 1.5, 1.0, 0]} s={[1.7, 2.0, 2.0]} c="#242424" rad={0.26} /><K p={[sx * 1.5, 0.3, 0.6]} s={[1.9, 0.6, 2.6]} c="#1c1c1c" rad={0.16} /></group>)}
      {blok}
      {lengan(-1)}{lengan(1)}
      {/* the eye in the chest: the only light it has, and it is not its own */}
      <K p={[0, 5.4, 1.36]} s={[2.0, 1.5, 0.3]} c="#141414" rad={0.3} /><K p={[0, 5.4, 1.5]} s={[1.4, 0.9, 0.16]} c="#7df9ff" rad={0.3} glow={2.6} /><K p={[Math.sin(t * 0.6) * 0.3, 5.4, 1.6]} s={[0.3, 0.8, 0.08]} c="#0a1a1c" rad={0.08} />
      <group position={[0, 8.4, 0.3]}>
        <K p={[0, 0, 0]} s={[2.0, 1.4, 1.6]} c="#2a2a2a" rad={0.26} />
        {[-1, 1].map((sx) => <Mt key={sx} p={[sx * 0.5, 0.06, 0.82]} c="#7df9ff" sisi={sx} w={0.5} h={0.12} />)}
        {[-0.7, 0, 0.7].map((x, i) => <K key={'mk' + i} p={[x, 0.9, -0.1]} s={[0.36, 0.7 + (i % 2) * 0.5, 0.36]} c="#3a3a3a" rad={0.08} r={[0, 0, -x * 0.3]} />)}
      </group>
      <pointLight position={[0, 5.4, 3.4]} color="#7df9ff" intensity={46} distance={16} decay={1.5} />
    </group>
  );
};

// ---------- Suar (Mythical): the first lamp of the lighthouse. The town is called Tanjung Lampu and nobody remembers the
// lamp was ever there. A cracked tower that walks, a great lens, wings of light ----------
const Suar = ({ gaya = 'diam', seed = 0 }) => {
  const t = useT(), geram = gaya === 'geram', denyut = 1.8 + Math.sin(t * 1.5) * 0.5, sapu = Math.sin(t * 0.5 + seed) * (geram ? 0.25 : 0.7), N = '#0d1b3a', M = '#7a1820', T = '#e8e2d0';
  const leher = [[6.9, 1.2], [7.7, 1.8], [8.6, 2.0], [9.5, 1.7], [10.3, 1.2], [11.1, 1.0]];
  return (
    <group>
      {/* legs like stilts, the knees bend backwards */}
      {[-1, 1].map((sx) => { const up = Math.max(0, Math.sin(t * 0.9 + (sx > 0 ? 0 : 3.14) + seed)) * 0.3; return <group key={sx} position={[sx * 0.7, 0, -0.2]} rotation={[0, -Math.PI / 2, 0]}>
        <Ruas a={[0, 5.0]} b={[-0.9, 2.7 + up]} w={0.34} c={N} /><Ruas a={[-0.9, 2.7 + up]} b={[0.2, 0.2 + up]} w={0.26} c={T} /><K p={[-0.9, 2.7 + up, 0]} s={[0.5, 0.5, 0.5]} c={M} rad={0.14} />
        {[-0.5, 0, 0.5].map((a) => <K key={a} p={[0.2 + Math.cos(a) * 0.6, 0.1 + up, Math.sin(a) * 0.6]} s={[1.1, 0.16, 0.2]} c={T} rad={0.05} r={[0, -a, 0]} />)}
      </group>; })}
      {/* the body: the tower's stripes, cracked, light leaking */}
      <K p={[0, 5.8, -0.3]} s={[2.2, 2.4, 3.4]} c={N} rad={0.8} /><K p={[0, 5.8, -0.3]} s={[2.27, 0.7, 3.46]} c={M} rad={0.3} />
      {[-1, 1].flatMap((sx) => [0, 1, 2].map((i) => <K key={sx + 'rt' + i} p={[sx * 1.12, 5.4 + i * 0.5, -1.0 + i * 0.7]} s={[0.04, 1.1, 0.07]} c="#ffffff" rad={0.01} glow={denyut} r={[i % 2 ? 0.6 : -0.5, 0, 0]} />))}
      {/* wings and tail: shafts of light */}
      {[-1, 1].map((sx) => [0, 1, 2, 3].map((i) => <K key={sx + '|' + i} p={[sx * (1.5 + (geram ? i * 0.5 : 0)), 6.4 - i * 0.5 + Math.sin(t * 1.4 + i) * 0.1, -1.2 - i * 0.5]} s={[0.16, 0.3, 3.6 - i * 0.5]} c="#7df9ff" rad={0.08} glow={1.6} r={[0.3 - i * 0.12, sx * (geram ? -0.7 : -0.12), 0]} />))}
      {/* the neck, banded white and dark */}
      {leher.map(([y, z], i) => <K key={'lh' + i} p={[sapu * 0.12 * i, y, z]} s={[0.8 - i * 0.05, 1.1, 0.8 - i * 0.05]} c={i % 2 ? T : N} rad={0.24} />)}
      {/* the head is the lamp room: iron cage, red cap, one lens, and it never blinks */}
      <group position={[sapu * 0.7, 12.0, 1.1]} rotation={[geram ? 0.5 : 0.2, sapu, 0]}>
        <K p={[0, 0, 0]} s={[1.5, 1.4, 1.6]} c="#1d1f24" rad={0.3} /><K p={[0, 0.86, 0]} s={[1.8, 0.4, 1.9]} c={M} rad={0.16} />{[-0.5, 0, 0.5].map((x) => <K key={x} p={[x, 1.3 - Math.abs(x) * 0.4, -0.2]} s={[0.2, 0.7, 0.2]} c="#1d1f24" rad={0.05} r={[-0.3, 0, 0]} />)}
        <K p={[0, 0, 0.8]} s={[1.2, 1.1, 0.12]} c="#e9fbff" rad={0.5} glow={denyut * 1.5} /><K p={[0, 0, 0.87]} s={[0.16, 0.8, 0.04]} c="#05080f" rad={0.06} />
        {[-0.62, 0.62].map((x) => <K key={'jr' + x} p={[x, 0, 0.8]} s={[0.1, 1.3, 0.14]} c="#1d1f24" rad={0.03} />)}
        {/* the beak: a spike as long as a boat */}
        <K p={[0, -0.5, 2.3]} s={[0.36, 0.3, 3.2]} c="#1d1f24" rad={0.1} /><K p={[0, -0.5, 4.2]} s={[0.2, 0.18, 1.0]} c={T} rad={0.06} />
        <group position={[0, -0.7, 0.8]} rotation={[geram ? 0.3 : 0.03, 0, 0]}><K p={[0, -0.06, 1.4]} s={[0.26, 0.16, 2.9]} c="#2b2e36" rad={0.06} />{[0, 1, 2, 3, 4, 5].map((j) => <K key={j} p={[0, 0.08, 0.5 + j * 0.4]} s={[0.22, 0.16, 0.08]} c={T} rad={0.02} />)}</group>
        {/* the beam */}
        <K p={[0, 0, 9.5]} s={[0.6, 0.6, 17]} c="#e9fbff" rad={0.25} glow={1.1} />
        <pointLight position={[0, 0, 2.5]} color="#e9fbff" intensity={90} distance={30} decay={1.4} />
      </group>
    </group>
  );
};

// ---------- The seven Mythical (owner, 13 Dec 2026: "7 mythical"; panel round 5). Pijar's last form and Suar are two;
// these are the other five. Each comes from a thing the whole town misses. Dark body, one colour of light each. ----------
// a bar from (x1,y1) to (x2,y2) in the local XY plane: legs, antlers, anything jointed
const Ruas = ({ a, b, w = 0.3, c, glow = 0, z = 0, d }) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy);
  return <K p={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z]} s={[w, l + w * 0.6, d || w]} c={c} rad={w * 0.3} glow={glow} r={[0, 0, -Math.atan2(dx, dy)]} />;
};

// Karam: the anchor of the last ferry. A whale that swims through the air over the harbour; its back is the ferry's hull,
// its tail the anchor, the chain still hangs from its chest.
const Karam = ({ gaya = 'diam', seed = 0 }) => {
  const t = useT(), geram = gaya === 'geram', ny = 1.3 + Math.sin(t * 1.6 + seed) * 0.3, G = '#4fd8ff', A = '#0b1722', A2 = '#12263a';
  const liuk = (i) => Math.sin(t * 1.2 + i * 0.55 + seed) * 0.12 * i;
  const B = [[3.6, 3.0, 3.0, 3.4], [4.0, 3.4, 3.0, 0.8], [3.6, 3.0, 2.8, -1.8], [2.8, 2.4, 2.6, -4.2], [1.9, 1.7, 2.2, -6.2], [1.1, 1.1, 1.8, -7.8]];
  return (
    <group position={[0, 2.2 + Math.sin(t * 0.9 + seed) * 0.25, 0]} rotation={[Math.sin(t * 0.9 + seed) * 0.03, 0, 0]}>
      {B.map(([w, h, d, z], i) => <group key={i} position={[liuk(i), i > 2 ? (i - 2) * 0.25 : 0, z]}>
        <K p={[0, 2, 0]} s={[w, h, d]} c={i % 2 ? A2 : A} rad={Math.min(w, h) * 0.3} />
        {/* the hull on its back: planks and ribs */}
        {i < 3 && <K p={[0, 3.55, 0]} s={[2.7, 0.5, d * 1.02]} c="#3a2a22" rad={0.12} />}
        {i < 3 && [-1, 1].map((sx) => <K key={sx} p={[sx * 1.36, 3.75, 0]} s={[0.16, 0.6, d * 1.02]} c="#5a4034" rad={0.05} />)}
        {i < 3 && <K p={[0, 3.82, 0]} s={[2.4, 0.05, 0.14]} c={G} rad={0.02} glow={ny} />}{i > 2 && <K p={[0, 2 + h * 0.5, 0]} s={[0.2, 0.5, d * 0.5]} c={A2} rad={0.08} r={[-0.5, 0, 0]} />}
        {/* the pale belly, grooved */}
        {i < 4 && [-0.5, 0, 0.5].map((x) => <K key={'p' + x} p={[x * w * 0.5, 2 - h * 0.5, 0]} s={[0.1, 0.06, d * 0.9]} c={G} rad={0.02} glow={ny * 0.5} />)}
        {/* the tail is worn down to the ribs, the light shows between them */}
        {i >= 3 && [-1, 1].flatMap((sx) => [-0.3, 0, 0.3].map((dz) => <K key={sx + 'r' + dz} p={[sx * w * 0.5, 2, dz * d]} s={[0.12, h * 0.96, 0.16]} c="#e8e2d0" rad={0.04} r={[0, 0, sx * 0.12]} />))}
        {i >= 3 && [-1, 1].map((sx) => <K key={'rc' + sx} p={[sx * w * 0.49, 2, 0]} s={[0.04, h * 0.7, d * 0.8]} c={G} rad={0.01} glow={ny * 0.8} />)}
        {/* scars */}
        {i < 3 && [-1, 1].map((sx) => <K key={'lk' + sx} p={[sx * w * 0.5, 2.1 + (i - 1) * 0.3, 0]} s={[0.05, 0.1, d * 0.7]} c={G} rad={0.01} glow={ny * 0.9} r={[sx * (0.25 - i * 0.2), 0, 0]} />)}
        {i === 1 && <group position={[0, 2 + h * 0.5, 0]} rotation={[0.25, 0, 0.22]}><K p={[0, 1.5, 0]} s={[0.24, 3.2, 0.24]} c="#5a4034" rad={0.06} /><K p={[0, 2.3, 0]} s={[2.4, 0.16, 0.16]} c="#5a4034" rad={0.05} />{[-0.9, -0.3, 0.4, 1.0].map((x, k) => <K key={k} p={[x, 1.7 - k % 2 * 0.2 + Math.sin(t * 1.5 + k) * 0.05, 0.04]} s={[0.4, 1.1 + (k % 2) * 0.5, 0.04]} c="#1c2430" rad={0.02} r={[0, 0, Math.sin(t * 1.3 + k) * 0.1]} />)}</group>}
      </group>)}
      {/* the head: a blunt brow, one lamp eye a side, a long low jaw */}
      <group position={[0, 2, 5.4]}>
        <K p={[0, 0.3, 0]} s={[3.2, 2.2, 2.4]} c={A} rad={0.7} />
        {[-1, 1].map((sx) => <group key={sx}><K p={[sx * 1.6, -0.1, 0.1]} s={[0.12, 0.8, 1.0]} c="#03070c" rad={0.05} /><K p={[sx * 1.66, -0.1, 0.1]} s={[0.06, geram ? 0.1 : 0.16, 0.16]} c={G} rad={0.04} glow={ny * 2.4} /></group>)}
        <group position={[0, -0.8, -0.8]} rotation={[geram ? 0.34 : 0.06 + Math.max(0, Math.sin(t * 0.7 + seed)) * 0.08, 0, 0]}>
          <K p={[0, -0.3, 1.3]} s={[2.8, 0.6, 3.2]} c={A2} rad={0.25} />
          {Array.from({ length: 9 }, (_, i) => <K key={i} p={[(i - 4) * 0.3, 0.2 + (i % 2) * 0.12, 2.7]} s={[0.16, 0.6 + (i % 2) * 0.24, 0.12]} c="#e8e2d0" rad={0.03} glow={0.25} />)}
          {[-1, 1].flatMap((sx) => [0, 1, 2, 3, 4].map((j) => <K key={sx + 's' + j} p={[sx * 1.28, 0.2, 0.5 + j * 0.46]} s={[0.12, 0.5 + (j % 2) * 0.2, 0.16]} c="#e8e2d0" rad={0.03} glow={0.2} />))}
          <K p={[0, 0.02, 1.3]} s={[2.3, 0.06, 2.8]} c={G} rad={0.02} glow={ny * (geram ? 1.2 : 0.4)} />
        </group>
        {/* the upper lip and its teeth */}
        <K p={[0, -0.3, 1.5]} s={[3.0, 0.9, 1.5]} c={A2} rad={0.3} />
        {Array.from({ length: 9 }, (_, i) => <K key={'ga' + i} p={[(i - 4) * 0.32, -0.95, 2.18]} s={[0.16, 0.5 + (i % 2) * 0.22, 0.12]} c="#e8e2d0" rad={0.03} glow={0.25} />)}
        <pointLight position={[0, 0, 2]} color={G} intensity={ny * 10} distance={14} decay={1.5} />
      </group>
      {/* side fins */}
      {[-1, 1].map((sx) => <group key={'sp' + sx} position={[sx * 1.9, 1.2, 1.6]} rotation={[0, 0, sx * (-0.5 + Math.sin(t * 1.1 + seed) * 0.2)]}>
        <K p={[sx * 1.1, 0, -0.3]} s={[2.4, 0.26, 1.3]} c={A2} rad={0.12} /><K p={[sx * 2.3, 0, -0.7]} s={[1.0, 0.2, 0.8]} c={A} rad={0.1} />
      </group>)}
      {/* the anchor for a tail: shank, two flukes, the ring */}
      <group position={[liuk(6), 2.9, -9]} rotation={[Math.sin(t * 1.2 + seed) * 0.25, liuk(6) * 0.3, 0]}>
        <K p={[0, 0, -0.5]} s={[0.36, 0.36, 1.6]} c="#3d4652" rad={0.1} />
        {[-1, 1].map((sx) => <group key={sx}><K p={[sx * 0.9, 0, -1.3]} s={[1.9, 0.34, 0.44]} c="#3d4652" rad={0.1} r={[0, sx * 0.5, 0]} /><K p={[sx * 1.7, 0, -0.75]} s={[0.5, 0.36, 0.9]} c={G} rad={0.1} glow={ny * 0.9} r={[0, sx * -0.3, 0]} /></group>)}
      </group>
      {[[-1.3, 1.2, 4], [1.1, -1.6, 5], [0.2, -3.8, 3]].map(([x, z, n], k) => Array.from({ length: n }, (_, i) => <K key={k + 'c' + i} p={[x + Math.sin(t * 1.2 + i * 0.7 + k) * 0.08 * i, 0.5 - i * 0.42, z]} s={i % 2 ? [0.12, 0.4, 0.26] : [0.26, 0.4, 0.12]} c={i === n - 1 ? '#e8e2d0' : '#55606e'} rad={0.05} />))}
      {/* the chain still on it */}
      {[0, 1, 2, 3, 4].map((i) => <K key={'rt' + i} p={[Math.sin(t * 1.4 + i * 0.7) * 0.12 * i, 0.3 - i * 0.42, 3.2]} s={i % 2 ? [0.14, 0.4, 0.3] : [0.3, 0.4, 0.14]} c={i === 4 ? G : '#55606e'} rad={0.06} glow={i === 4 ? ny : 0} />)}
    </group>
  );
};

// Detak: the hands of the great clock on the square, stopped the night the lamp went out. Tuan Lirih's real creature (Gudang
// was the mask). A spider: the body is the clock face, the eight legs end in clock hands.
const Detak = ({ gaya = 'diam', seed = 0 }) => {
  const t = useT(), geram = gaya === 'geram', ny = 1.4 + Math.sin(t * 2 + seed) * 0.2, G = '#ff3b3b', A = '#15141a', A2 = '#24222b';
  const tik = Math.floor(t * 1) * (Math.PI / 30); // it ticks, it does not flow
  return (
    <group>
      {[-1, 1].flatMap((sx) => [0, 1, 2, 3].map((i) => {
        const a = (i - 1.5) * 0.52, angkat = Math.max(0, Math.sin(t * 2.2 + i * 1.6 + (sx > 0 ? 0 : 1.6) + seed)) * (geram ? 0.5 : 0.22);
        return (
          <group key={sx + '|' + i} rotation={[0, sx > 0 ? -a : Math.PI + a, 0]}>
            <Ruas a={[1.6, 3.2]} b={[2.9, 4.6 + angkat]} w={0.5} c={A2} />
            <Ruas a={[2.9, 4.6 + angkat]} b={[3.9, 1.4 + angkat]} w={0.4} c={A} />
            <K p={[2.9, 4.6 + angkat, 0]} s={[0.7, 0.7, 0.7]} c="#8a6a2a" rad={0.2} />
            <Ruas a={[3.9, 1.4 + angkat]} b={[4.3, angkat]} w={0.26} c={G} glow={ny} />
            <Ruas a={[3.4, 3.0 + angkat]} b={[4.0, 3.5 + angkat]} w={0.16} c="#e8e2d0" /><Ruas a={[2.2, 3.9 + angkat * 0.5]} b={[2.0, 4.7 + angkat * 0.5]} w={0.16} c="#e8e2d0" />
          </group>);
      }))}
      <group position={[0, 3.3 + Math.sin(t * 2 + seed) * 0.06, 0]} rotation={[geram ? 0.3 : 0.12, 0, 0]}>
        <K p={[0, -0.3, 0]} s={[3.9, 0.9, 3.9]} c={A} rad={0.44} />
        <K p={[0, 0.2, 0]} s={[3.5, 0.3, 3.5]} c="#d9d2c0" rad={0.14} />
        <K p={[0, 0.22, 0]} s={[3.9, 0.3, 3.9]} c="#8a6a2a" rad={0.14} r={[0, Math.PI / 4, 0]} />
        <K p={[0, 0.3, 0]} s={[3.2, 0.24, 3.2]} c="#e8e2d0" rad={0.12} />
        {Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2; return <K key={i} p={[Math.sin(a) * 1.36, 0.44, Math.cos(a) * 1.36]} s={[i % 3 ? 0.08 : 0.14, 0.05, i % 3 ? 0.26 : 0.4]} c={A} rad={0.02} r={[0, a, 0]} />; })}
        {[[0.5, -0.3, 1.7, 0.5], [-0.5, 0.6, 1.1, -0.8], [0.9, 0.7, 0.7, 1.2]].map(([x, z, l, a], i) => <K key={'rk' + i} p={[x, 0.44, z]} s={[0.07, 0.04, l]} c={A} rad={0.01} r={[0, a, 0]} />)}
        {/* the abdomen: a swollen bell, cracked, the light beating inside it */}
        <K p={[0, 0.1, -3.2]} s={[3.3, 2.8, 3.6]} c={A} rad={1.1} /><K p={[0, 0.3, -1.6]} s={[1.6, 1.2, 1.0]} c={A2} rad={0.3} />
        {[0, 1, 2, 3, 4].map((i) => <K key={'pr' + i} p={[(i - 2) * 0.62, 0.2 + Math.abs(i - 2) * -0.14, -3.2]} s={[0.07, 2.5 - Math.abs(i - 2) * 0.3, 3.3 - Math.abs(i - 2) * 0.4]} c={G} rad={0.03} glow={ny * (0.5 + Math.max(0, Math.sin(t * 6.28)) * 0.6)} />)}
        <K p={[0, -0.4, -5.1]} s={[0.4, 0.4, 0.8]} c="#e8e2d0" rad={0.1} r={[0.4, 0, 0]} />
        {/* the two hands: stopped, twitching one tick and back */}
        <group position={[0, 0.5, 0]} rotation={[0, -2.2 + (Math.sin(t * 6.28) > 0.9 ? 0.1 : 0), 0]}><K p={[0, 0, 0.6]} s={[0.16, 0.06, 1.3]} c={G} rad={0.03} glow={ny} /></group>
        <group position={[0, 0.56, 0]} rotation={[0, 0.9 + tik * 0, 0]}><K p={[0, 0, 0.45]} s={[0.22, 0.06, 0.95]} c={G} rad={0.03} glow={ny} /></group>
        <K p={[0, 0.6, 0]} s={[0.3, 0.12, 0.3]} c="#8a6a2a" rad={0.1} />
        {/* the head hangs under the front rim */}
        <group position={[0, -0.5, 2.1]}>
          <K p={[0, 0, 0]} s={[1.7, 1.1, 1.1]} c={A2} rad={0.3} />
          {[-0.5, -0.17, 0.17, 0.5].map((x, i) => <K key={x} p={[x, 0.16 - Math.abs(x) * 0.2, 0.57]} s={[0.2, geram ? 0.08 : 0.16, 0.05]} c={G} rad={0.03} glow={ny * 1.6} r={[0, 0, x > 0 ? -0.3 : 0.3]} />)}
          {[-0.62, -0.3, 0.3, 0.62].map((x) => <K key={'m2' + x} p={[x, 0.4, 0.57]} s={[0.1, 0.1, 0.05]} c={G} rad={0.04} glow={ny * 2} />)}
          {[-1, 1].map((sx) => <group key={sx} position={[sx * 0.42, -0.5, 0.5]} rotation={[geram ? -0.6 : -0.2, 0, sx * (geram ? 0.5 : 0.12)]}><K p={[0, -0.3, 0]} s={[0.3, 0.7, 0.3]} c={A} rad={0.08} /><K p={[0, -1.0, 0.06]} s={[0.18, 0.9, 0.18]} c="#e8e2d0" rad={0.05} glow={0.2} r={[0.2, 0, 0]} /></group>)}
          <pointLight position={[0, 0, 1.6]} color={G} intensity={ny * 8} distance={11} decay={1.5} />
        </group>
        {/* the pendulum under the belly */}
        <group position={[0, -0.7, -0.4]} rotation={[0, 0, Math.sin(t * 3.14) * 0.5]}><K p={[0, -0.8, 0]} s={[0.1, 1.5, 0.1]} c="#8a6a2a" rad={0.03} /><K p={[0, -1.6, 0]} s={[0.6, 0.6, 0.2]} c={G} rad={0.2} glow={ny} /></group>
      </group>
    </group>
  );
};

// Pusar: the centre pole of the night-market carousel. A stag that never stands still; its antlers are twisted poles hung
// with the carousel's lamps, the striped canopy lies across its shoulders.
const Pusar = ({ gaya = 'diam', seed = 0 }) => {
  const t = useT(), geram = gaya === 'geram', ny = 1.4 + Math.sin(t * 2.4 + seed) * 0.25, G = '#ff9a3c', A = '#1d1512', A2 = '#2e211b';
  const kaki = (sx, z, f) => { const ay = Math.sin(t * 2.6 + f + seed) * 0.16; return (
    <group key={sx + '|' + z} position={[sx * 0.6, 3.5, z]} rotation={[ay, 0, 0]}>
      <K p={[0, -0.8, 0]} s={[0.62, 1.8, 0.8]} c={A} rad={0.16} /><K p={[0, -2.3, 0.06]} s={[0.3, 1.6, 0.34]} c="#e8e2d0" rad={0.1} /><K p={[0, -1.6, 0.06]} s={[0.4, 0.3, 0.44]} c="#e8e2d0" rad={0.1} />
      <K p={[0, -3.25, 0.1]} s={[0.44, 0.44, 0.5]} c={G} rad={0.1} glow={ny * 0.6} />
    </group>); };
  const tanduk = (sx) => (
    <group position={[sx * 0.4, 0.6, -0.2]} rotation={[-0.25, 0, sx * -0.42]}>
      {Array.from({ length: 9 }, (_, i) => <K key={i} p={[0, 0.2 + i * 0.36, 0]} s={[0.26, 0.4, 0.26]} c={i % 2 ? '#d9c79a' : '#8a2a22'} rad={0.06} r={[0, i * 0.5, 0]} />)}
      {[[1.3, 1.2, 0.5], [2.2, 1.5, -0.4], [3.0, 1.1, 0.3]].map(([y, l, zz], i) => <group key={'c' + i} position={[0, y, 0]} rotation={[zz, 0, sx * -0.9]}>
        {Array.from({ length: Math.round(l / 0.3) }, (_, j) => <K key={j} p={[0, 0.15 + j * 0.3, 0]} s={[0.18, 0.32, 0.18]} c={j % 2 ? '#d9c79a' : '#8a2a22'} rad={0.05} r={[0, j * 0.5, 0]} />)}
        <K p={[0, l + 0.1, 0]} s={[0.04, 0.5, 0.04]} c="#3a3a40" rad={0.01} r={[-zz, 0, sx * 0.9 + sx * 0.42]} /><K p={[sx * -0.28, l - 0.2, 0]} s={[0.3, 0.3, 0.3]} c={G} rad={0.12} glow={ny * 1.5 + Math.sin(t * 5 + i * 2) * 0.3} />
      </group>)}
      <K p={[0, 3.5, 0]} s={[0.34, 0.34, 0.34]} c={G} rad={0.14} glow={ny * 1.6} />
    </group>);
  return (
    <group>
      {kaki(-1, 1.2, 0)}{kaki(1, 1.2, 3.1)}{kaki(-1, -1.3, 3.1)}{kaki(1, -1.3, 0)}
      <group position={[0, Math.abs(Math.sin(t * 2.6 + seed)) * 0.08, 0]}>
        <K p={[0, 4.0, 1.0]} s={[1.5, 1.7, 1.5]} c={A} rad={0.4} /><K p={[0, 3.9, -0.2]} s={[1.2, 1.3, 1.4]} c={A2} rad={0.34} /><K p={[0, 4.0, -1.2]} s={[1.4, 1.5, 1.2]} c={A} rad={0.36} />
        <K p={[0, 4.4, -1.95]} s={[0.3, 0.44, 0.3]} c={G} rad={0.1} glow={ny * 0.8} r={[0.6, 0, 0]} />
        {/* the ribs, and the lamp that burns behind them */}
        {[-1, 1].map((sx) => <group key={'rs' + sx}><K p={[sx * 0.6, 3.85, -0.2]} s={[0.03, 1.0, 1.3]} c={G} rad={0.01} glow={ny * 0.9} />{[0, 1, 2, 3, 4].map((j) => <K key={j} p={[sx * 0.64, 3.9, -0.74 + j * 0.27]} s={[0.1, 1.24, 0.12]} c="#e8e2d0" rad={0.04} r={[0.12, 0, 0]} />)}{[0, 1, 2].map((j) => <K key={'d' + j} p={[sx * 0.78, 4.0, 0.56 + j * 0.3]} s={[0.07, 1.4, 0.1]} c="#e8e2d0" rad={0.03} r={[0.12, 0, 0]} />)}</group>)}
        {[0, 1, 2, 3, 4, 5].map((j) => <K key={'tb' + j} p={[0, 4.84 - (j > 3 ? 0.1 : 0), 1.3 - j * 0.56]} s={[0.16, 0.3, 0.2]} c="#e8e2d0" rad={0.04} r={[-0.3, 0, 0]} />)}
        {/* the canopy over the shoulders: red and cream panels, a scalloped lit edge */}
        {Array.from({ length: 10 }, (_, i) => { const a = (i + 0.5) / 10 * Math.PI * 2; return <group key={'kn' + i} position={[0, 4.95, 0.6]} rotation={[0, a, 0]}>
          <K p={[0, -0.16, 0.66]} s={[0.56, 0.1, 1.1]} c={i % 2 ? '#d9c79a' : '#8a2a22'} rad={0.04} r={[0.36, 0, 0]} />
          <K p={[0, -0.44, 1.2]} s={[0.3, 0.26, 0.08]} c={G} rad={0.08} glow={ny} />
          <group position={[0, -0.5, 1.2]} rotation={[Math.sin(t * 1.4 + i) * 0.12, 0, 0]}><K p={[0, -0.5 - (i % 3) * 0.3, 0]} s={[0.24, 1.0 + (i % 3) * 0.6, 0.04]} c={i % 2 ? '#8f8468' : '#4a1410'} rad={0.02} /></group>
        </group>; })}
        {/* the long neck and the head */}
        <K p={[0, 5.3, 1.6]} s={[0.8, 2.3, 0.8]} c={A} rad={0.26} r={[0.42, 0, 0]} />
        <group position={[0, 6.5, 2.2]} rotation={[geram ? 0.5 : 0.12 + Math.sin(t * 0.8 + seed) * 0.06, Math.sin(t * 0.6 + seed) * 0.2, 0]}>
          <K p={[0, 0, 0]} s={[0.9, 0.9, 1.0]} c="#e8e2d0" rad={0.26} /><K p={[0, -0.12, 0.75]} s={[0.56, 0.44, 0.9]} c="#d9d2c0" rad={0.14} /><K p={[0, -0.02, 1.21]} s={[0.2, 0.2, 0.04]} c="#0a0606" rad={0.04} />
          <group position={[0, -0.36, 0.1]} rotation={[geram ? 0.45 : 0.08, 0, 0]}><K p={[0, -0.1, 0.6]} s={[0.44, 0.16, 1.0]} c="#d9d2c0" rad={0.05} />{[-1, 1].flatMap((sx) => [0, 1, 2, 3].map((j) => <K key={sx + 'g' + j} p={[sx * 0.2, 0.04, 0.3 + j * 0.22]} s={[0.06, 0.16, 0.08]} c="#fff8e8" rad={0.02} />))}</group>
          {[-1, 1].flatMap((sx) => [0, 1, 2, 3].map((j) => <K key={sx + 'ga' + j} p={[sx * 0.26, -0.38, 0.5 + j * 0.2]} s={[0.06, 0.16, 0.08]} c="#fff8e8" rad={0.02} />))}
          {[-1, 1].map((sx) => <group key={sx}><K p={[sx * 0.4, 0.1, 0.3]} s={[0.16, 0.4, 0.44]} c="#0a0606" rad={0.1} /><K p={[sx * 0.47, 0.1, 0.3]} s={[0.05, 0.1, 0.1]} c={G} rad={0.03} glow={ny * 2.6} /><K p={[sx * 0.56, 0.3, -0.3]} s={[0.4, 0.2, 0.1]} c={A} rad={0.05} r={[0, 0, sx * -0.5]} /></group>)}
          {tanduk(-1)}{tanduk(1)}
          <pointLight position={[0, 2, 0.5]} color={G} intensity={ny * 9} distance={13} decay={1.5} />
        </group>
      </group>
    </group>
  );
};

// Lok: the engine of the last train. An elephant: the boiler is its body, the trunk is the chimney, the ears are iron plates,
// each foot runs on a driving wheel. Sealed by the Balai Temu in the tunnel under the station.
const Lok = ({ gaya = 'diam', seed = 0 }) => {
  const t = useT(), geram = gaya === 'geram', ny = 1.4 + Math.sin(t * 1.8 + seed) * 0.25, G = '#3dffa0', A = '#14181a', A2 = '#222a2c', BS = '#4a5458';
  const roda = t * 2.2;
  const kaki = (sx, z) => (
    <group key={sx + '|' + z} position={[sx * 1.35, 0, z]}>
      <K p={[0, 2.5, 0]} s={[1.3, 2.6, 1.5]} c={A} rad={0.36} />
      <group position={[sx * 0.2, 0.95, 0]} rotation={[roda, 0, 0]}>
        <K p={[0, 0, 0]} s={[0.5, 1.9, 1.9]} c={BS} rad={0.6} /><K p={[sx * 0.1, 0, 0]} s={[0.5, 0.3, 1.5]} c={G} rad={0.06} glow={ny * 0.7} /><K p={[sx * 0.1, 0, 0]} s={[0.5, 1.5, 0.3]} c={G} rad={0.06} glow={ny * 0.7} />
      </group>
    </group>);
  return (
    <group>
      {kaki(-1, 1.7)}{kaki(1, 1.7)}{kaki(-1, -1.9)}{kaki(1, -1.9)}
      {/* coupling rods between the wheels */}
      {[-1, 1].map((sx) => <K key={'bt' + sx} p={[sx * 1.9, 0.95 + Math.sin(roda) * 0.5, -0.1 + Math.cos(roda) * 0.5]} s={[0.14, 0.2, 3.9]} c="#8a949a" rad={0.05} />)}
      <group position={[0, Math.sin(t * 4.4 + seed) * 0.04, 0]}>
        {/* the boiler, banded, the cab behind */}
        <K p={[0, 5.0, 0.4]} s={[3.6, 3.4, 4.6]} c={A} rad={1.1} />
        {[1.8, 0.4, -1.0].map((z) => <K key={z} p={[0, 5.0, z]} s={[3.68, 3.48, 0.2]} c="#8a6a2a" rad={1.1} />)}
        <K p={[0, 5.3, -2.6]} s={[3.4, 3.8, 1.9]} c={A2} rad={0.3} />
        {[-1, 1].map((sx) => <K key={'jd' + sx} p={[sx * 1.72, 5.9, -2.6]} s={[0.06, 1.0, 1.1]} c={G} rad={0.03} glow={ny * 0.8} />)}
        <K p={[0, 7.3, -2.6]} s={[3.8, 0.24, 2.3]} c={BS} rad={0.1} />
        {[2.2, 1.4, 0.6, -0.2, -1.0].map((z, i) => <K key={'dr' + z} p={[0, 6.95, z]} s={[0.24, 0.9 - (i % 2) * 0.3, 0.3]} c={BS} rad={0.06} r={[-0.3, 0, 0]} />)}
        {[-1, 1].flatMap((sx) => [[1.4, 5.6, 0.5, 1.8], [0.2, 4.6, -0.6, 1.4], [-0.6, 5.8, 0.3, 1.1]].map(([z, y, a, l], i) => <K key={sx + 'rt' + i} p={[sx * 1.83, y, z]} s={[0.05, l, 0.09]} c="#ff7a2a" rad={0.01} glow={1.2 + Math.sin(t * 7 + i * 2) * 0.5} r={[a, 0, 0]} />))}
        <K p={[0, 3.34, 0.4]} s={[2.0, 0.08, 3.2]} c="#ff7a2a" rad={0.03} glow={1.3 + Math.sin(t * 6) * 0.4} /><pointLight position={[0, 2.4, 0.4]} color="#ff7a2a" intensity={9} distance={8} decay={1.5} />
        {[-1, 1].map((sx) => [0, 1, 2, 3, 4, 5, 6].map((i) => <K key={sx + 'ch' + i} p={[sx * 1.5 + Math.sin(t * 1.5 + i * 0.6) * 0.05 * i, Math.max(0.12, 3.5 - i * 0.56), -3.6 - Math.max(0, i - 5) * 0.5]} s={i % 2 ? [0.14, 0.5, 0.3] : [0.3, 0.5, 0.14]} c="#55606e" rad={0.05} />))}
        {/* the tail: a short coupling chain and the red tail lamp gone green */}
        {[0, 1, 2].map((i) => <K key={'ek' + i} p={[Math.sin(t * 1.6 + i) * 0.1 * i, 4.3 - i * 0.5, -3.7]} s={[0.22, 0.5, 0.22]} c={i === 2 ? G : BS} rad={0.08} glow={i === 2 ? ny : 0} />)}
        {/* the head: smokebox door for a brow, a headlamp, plate ears, rail tusks, the chimney for a trunk */}
        <group position={[0, 5.2, 3.3]} rotation={[geram ? 0.2 : 0.04, Math.sin(t * 0.5 + seed) * 0.1, 0]}>
          <K p={[0, 0, 0]} s={[3.0, 3.2, 2.2]} c={A2} rad={0.8} />
          <K p={[0, 0.2, 1.12]} s={[1.9, 1.9, 0.14]} c={A} rad={0.7} /><K p={[0, 0.2, 1.2]} s={[1.3, 0.12, 0.08]} c="#8a6a2a" rad={0.03} />
          <K p={[0, 1.7, 0.8]} s={[0.8, 0.8, 0.7]} c={BS} rad={0.2} /><K p={[0, 1.7, 1.16]} s={[0.56, 0.56, 0.1]} c={G} rad={0.2} glow={ny * 2} />
          {[-1, 1].map((sx) => <group key={sx}>
            <K p={[sx * 0.95, 0.5, 1.1]} s={[0.7, 0.5, 0.1]} c="#040606" rad={0.1} r={[0, 0, sx * -0.3]} /><K p={[sx * 0.9, 0.46, 1.16]} s={[0.16, geram ? 0.1 : 0.16, 0.05]} c={G} rad={0.05} glow={ny * 2.6} />
            <group position={[sx * 1.5, 0.4, -0.3]} rotation={[0, sx * (0.5 + Math.sin(t * 1.3 + seed) * (geram ? 0.3 : 0.12)), 0]}>
              <K p={[sx * 1.1, 0, 0]} s={[2.2, 2.8, 0.2]} c={BS} rad={0.2} />
              {[[-0.9, 0.9], [0.9, 0.9], [-0.9, -0.9], [0.9, -0.9], [0, 0]].map(([x, y], i) => <K key={i} p={[sx * (1.1 + x * 0.9), y * 1.1, 0.12]} s={[0.16, 0.16, 0.08]} c="#8a949a" rad={0.05} />)}
            </group>
            <K p={[sx * 0.8, -1.3, 1.7]} s={[0.26, 0.3, 2.4]} c={G} rad={0.08} glow={ny} r={[-0.24, sx * 0.1, 0]} /><K p={[sx * 0.8, -1.5, 1.6]} s={[0.4, 0.1, 2.3]} c="#8a949a" rad={0.04} r={[-0.24, sx * 0.1, 0]} />
          </group>)}
          {[0, 1, 2, 3, 4, 5].map((i) => { const u = i / 5, by = Math.sin(t * 1.1 + i * 0.5 + seed) * 0.1 * i; return <K key={'bl' + i} p={[by, -1.0 - i * 0.72, 1.4 + Math.sin(u * 2.4) * 0.9 + (geram ? i * 0.2 : 0)]} s={[0.9 - i * 0.07, 0.8, 0.9 - i * 0.07]} c={i % 2 ? A : BS} rad={0.26} r={[0.3 - u * 0.9, 0, 0]} />; })}
          <K p={[0, -4.9, 1.9 + (geram ? 1 : 0)]} s={[0.7, 0.3, 0.7]} c="#ff7a2a" rad={0.14} glow={1.6} />
          {Array.from({ length: 6 }, (_, i) => { const a = i / 6 * Math.PI * 2; return <K key={'gt' + i} p={[Math.sin(a) * 0.34, -5.1, 1.9 + (geram ? 1 : 0) + Math.cos(a) * 0.34]} s={[0.12, 0.44, 0.12]} c="#e8e2d0" rad={0.03} />; })}
          {[-1, 1].flatMap((sx) => [0, 1].map((j) => <K key={sx + 'jw' + j} p={[sx * (0.7 + j * 0.36), -1.9, 0.9]} s={[0.16, 1.0 - j * 0.2, 0.16]} c="#8a949a" rad={0.04} r={[-0.5, 0, 0]} />))}
          {[0, 1, 2].map((i) => { const k = (t * 0.5 + i / 3) % 1; return <K key={'as' + i} p={[Math.sin(k * 5 + i) * 0.3, 2.4 + k * 3.4, 0.4 - k * 1.6]} s={[0.3 + k * 0.7, 0.3 + k * 0.7, 0.3 + k * 0.7]} c="#1a1d20" rad={0.2} />; })}
          {/* steam, when it is angry */}
          {geram && [0, 1, 2].map((i) => { const k = (t * 0.9 + i / 3) % 1; return <K key={'u' + i} p={[0, -5.2 - k * 0.6, 3.2 + k * 2.4]} s={[0.5 + k, 0.5 + k, 0.5 + k]} c="#cfe9df" rad={0.3} glow={0.5 * (1 - k)} />; })}
          <pointLight position={[0, 1.7, 2.4]} color={G} intensity={ny * 12} distance={16} decay={1.5} />
        </group>
      </group>
    </group>
  );
};

// Layar: the screen of the old cinema. A manta that glides above the roofs; its back is the screen, still showing light,
// its tail is a strip of film.
const Layar = ({ gaya = 'diam', seed = 0 }) => {
  const t = useT(), geram = gaya === 'geram', ny = 1.3 + Math.sin(t * 1.7 + seed) * 0.25, G = '#ff5ad1', A = '#17121c', A2 = '#261d2e';
  const kepak = Math.sin(t * (geram ? 3.2 : 1.7) + seed);
  return (
    <group position={[0, 4.2 + Math.sin(t * 0.8 + seed) * 0.3, 0]} rotation={[geram ? -0.18 : -0.05, 0, 0]}>
      <K p={[0, 0, 0]} s={[3.6, 0.9, 4.6]} c={A} rad={0.4} />
      {[-1.2, -0.4, 0.4, 1.2].map((x) => <K key={'gl' + x} p={[x, -0.46, 0.4]} s={[0.12, 0.05, 2.6]} c={G} rad={0.02} glow={ny * 0.9} />)}
      {/* the screen on its back, in its frame, flickering */}
      <K p={[0, 0.48, -0.1]} s={[3.2, 0.1, 3.9]} c="#3a3140" rad={0.05} /><K p={[0, 0.52, -0.1]} s={[2.9, 0.08, 3.6]} c="#f0e9f4" rad={0.04} glow={0.5 + Math.abs(Math.sin(t * 9 + seed)) * 0.25} />
      {[0, 1, 2].map((i) => { const k = (t * 0.35 + i / 3) % 1; return <K key={'gb' + i} p={[0, 0.57, 1.5 - k * 3.2]} s={[2.9, 0.02, 0.16]} c={G} rad={0.01} glow={ny * (1 - Math.abs(k - 0.5) * 2)} />; })}
      {[-1, 1].map((sx) => <group key={sx} position={[sx * 1.7, 0, 0]} rotation={[0, 0, sx * (0.1 + kepak * 0.16)]}>
        <K p={[sx * 1.3, 0, 0.1]} s={[2.8, 0.5, 3.6]} c={A2} rad={0.22} />
        <group position={[sx * 2.6, 0, 0]} rotation={[0, 0, sx * kepak * 0.2]}>
          <K p={[sx * 1.1, 0, -0.1]} s={[2.4, 0.36, 2.6]} c={A} rad={0.16} />
          <group position={[sx * 2.2, 0, -0.2]} rotation={[0, 0, sx * kepak * 0.2]}><K p={[sx * 0.8, 0, -0.3]} s={[1.8, 0.24, 1.5]} c={A2} rad={0.1} /><K p={[sx * 1.7, 0, -0.6]} s={[0.5, 0.2, 0.7]} c={G} rad={0.08} glow={ny} /></group>
          <K p={[sx * 1.1, 0.2, 1.2]} s={[2.2, 0.06, 0.1]} c={G} rad={0.02} glow={ny * 0.8} />
        </group>
        <K p={[sx * 1.3, 0.27, 1.85]} s={[2.6, 0.06, 0.1]} c={G} rad={0.02} glow={ny * 0.8} />
        {[0, 1, 2, 3, 4, 5].map((j) => <group key={'tr' + j} position={[sx * (0.3 + j * 0.44), -0.2, -1.7]} rotation={[Math.sin(t * 1.3 + j) * 0.16 - 0.2, 0, 0]}><K p={[0, -0.6 - (j % 3) * 0.3, 0]} s={[0.36, 1.2 + (j % 3) * 0.6, 0.05]} c={j % 2 ? '#4a0d1a' : '#2e0810'} rad={0.02} /></group>)}
      </group>)}
      {/* the screen is showing one eye, and it looks around */}
      <group position={[Math.sin(t * 0.7 + seed) * 0.5, 0.58, -0.1 + Math.cos(t * 0.5 + seed) * 0.5]}><K p={[0, 0, 0]} s={[1.5, 0.03, 1.5]} c={G} rad={0.7} glow={ny} /><K p={[0, 0.02, 0]} s={[0.3, 0.03, 1.2]} c="#0c0a10" rad={0.1} /></group>
      {/* under it: the mouth runs the length of the belly */}
      <K p={[0, -0.47, 0.2]} s={[1.5, 0.08, 3.4]} c="#06040a" rad={0.3} /><K p={[0, -0.5, 0.2]} s={[0.4, 0.06, 2.9]} c={G} rad={0.1} glow={ny * (geram ? 1.8 : 0.9)} />
      {[-1, 1].flatMap((sx) => Array.from({ length: 8 }, (_, j) => <K key={sx + 'gg' + j} p={[sx * 0.56, -0.62, -1.2 + j * 0.4]} s={[0.5 + (j % 2) * 0.16, 0.26, 0.14]} c="#e8e2d0" rad={0.04} r={[0, 0, sx * 0.5]} />))}
      {[-1, 1].flatMap((sx) => [0, 1, 2, 3].map((j) => <K key={sx + 'ig' + j} p={[sx * (1.2 + j * 0.06), -0.47, 1.4 - j * 0.5]} s={[0.5, 0.05, 0.1]} c={G} rad={0.02} glow={ny * 0.9} r={[0, sx * 0.4, 0]} />))}
      {[-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map((x) => <K key={'mt' + x} p={[x * 0.5, 0.16, 2.32]} s={[0.12, 0.12, 0.05]} c={G} rad={0.04} glow={ny * 2.4} />)}
      {/* the two horns of a manta, the eyes at their roots, the wide mouth under */}
      {[-1, 1].map((sx) => <group key={'cf' + sx}>
        <K p={[sx * 1.0, -0.1, 2.8]} s={[0.5, 0.5, 1.5]} c={A2} rad={0.16} r={[0.2, sx * (geram ? -0.4 : -0.1), 0]} />
        <K p={[sx * 1.82, 0.05, 1.9]} s={[0.06, 0.26, 0.5]} c={G} rad={0.03} glow={ny * 1.7} />
      </group>)}
      <K p={[0, -0.4, 2.3]} s={[1.5, geram ? 0.4 : 0.12, 0.2]} c={G} rad={0.05} glow={ny} />
      {/* the film for a tail: dark strip, lit frames */}
      {Array.from({ length: 12 }, (_, i) => { const x = Math.sin(t * 1.5 + i * 0.5 + seed) * 0.1 * i; return <group key={'fl' + i} position={[x, -Math.sin(i * 0.3) * 0.5, -2.5 - i * 0.6]} rotation={[0, Math.cos(t * 1.5 + i * 0.5 + seed) * 0.1, 0]}>
        <K p={[0, 0, 0]} s={[0.8 - i * 0.03, 0.08, 0.56]} c="#0c0a10" rad={0.02} /><K p={[0, 0.05, 0]} s={[0.46 - i * 0.02, 0.03, 0.36]} c={i % 3 === 0 ? G : '#f0e9f4'} rad={0.01} glow={i % 3 === 0 ? ny : 0.4} />
      </group>; })}
      <pointLight position={[0, -1.5, 1]} color={G} intensity={ny * 9} distance={14} decay={1.5} />
    </group>
  );
};

// ---------- Biasa: the ordinary creatures of Tanjung Lampu (owner, 13 Dec 2026: "hewan hewan biasa nya juga"). Real
// animals now that everything hatches from an egg: the ones a coast town is full of. Waist high to a person, dark, one
// colour of light, and none of them cute. gaya: diam | geram ----------
// Capit: a rock crab. One claw far bigger than the other.
const Capit = ({ gaya = 'diam', seed = 0 }) => {
  const t = useT(), geram = gaya === 'geram', ny = 1.3 + Math.sin(t * 3 + seed) * 0.2, G = '#ff7a3c', A = '#2a1414', A2 = '#3b1d1b';
  const jepit = (geram ? 0.5 : 0.2) + Math.max(0, Math.sin(t * (geram ? 9 : 2.4) + seed)) * 0.4;
  return (
    <group position={[Math.sin(t * 2.2 + seed) * 0.06, 0, 0]}>
      {[-1, 1].flatMap((sx) => [0, 1, 2].map((i) => { const a = (i - 1) * 0.5, up = Math.max(0, Math.sin(t * 7 + i * 2.1 + (sx > 0 ? 0 : 1) + seed)) * 0.1; return (
        <group key={sx + '|' + i} rotation={[0, sx > 0 ? -a : Math.PI + a, 0]}>
          <Ruas a={[0.7, 0.5]} b={[1.12, 0.72 + up]} w={0.18} c={A2} /><Ruas a={[1.12, 0.72 + up]} b={[1.4, 0.08 + up]} w={0.14} c={A} /><K p={[1.4, 0.08 + up, 0]} s={[0.1, 0.16, 0.1]} c={G} rad={0.03} glow={ny * 0.7} />
        </group>); }))}
      <group position={[0, 0.52 + Math.sin(t * 3 + seed) * 0.02, 0]} rotation={[geram ? -0.25 : -0.08, 0, 0]}>
        <K p={[0, 0, 0]} s={[1.9, 0.56, 1.3]} c={A} rad={0.2} /><K p={[0, 0.2, -0.1]} s={[1.3, 0.3, 0.9]} c={A2} rad={0.12} />
        {[-0.5, -0.17, 0.17, 0.5].map((x) => <K key={x} p={[x, 0.36, -0.1]} s={[0.12, 0.1, 0.5]} c={G} rad={0.03} glow={ny * 0.6} />)}
        {[-1, 1].map((sx) => <group key={sx}><K p={[sx * 0.3, 0.44, 0.5]} s={[0.07, 0.4, 0.07]} c={A2} rad={0.02} r={[0.2, 0, sx * -0.2]} /><K p={[sx * 0.34, 0.66, 0.54]} s={[0.15, 0.15, 0.15]} c={G} rad={0.05} glow={ny * 1.6} /></group>)}
        <Gigi n={5} lebar={0.7} y={-0.12} z={0.6} c="#fff0d8" h={0.12} bawah />
        {[[-1, 0.8], [1, 1.5]].map(([sx, k]) => (
          <group key={'cp' + sx} position={[sx * 0.8, 0.05, 0.5]} rotation={[geram ? -0.5 : -0.1, sx * -0.3, 0]}>
            <K p={[0, 0, 0.3]} s={[0.24 * k, 0.24 * k, 0.6]} c={A2} rad={0.07} />
            <group position={[0, 0, 0.7]}>
              <K p={[0, -0.12 * k, 0.26 * k]} s={[0.4 * k, 0.2 * k, 0.6 * k]} c={A} rad={0.08} />
              <group rotation={[-jepit, 0, 0]}><K p={[0, 0.12 * k, 0.26 * k]} s={[0.4 * k, 0.22 * k, 0.6 * k]} c={A} rad={0.08} /><K p={[0, 0.01, 0.3 * k]} s={[0.3 * k, 0.03, 0.44 * k]} c={G} rad={0.01} glow={ny} /></group>
            </group>
          </group>))}
        <pointLight position={[0, 0.5, 1]} color={G} intensity={ny * 2} distance={4} decay={1.5} />
      </group>
    </group>
  );
};

// Gesit: an alley cat, lean, one ear torn. Low on its legs, tail straight up when it is angry.
const Gesit = ({ gaya = 'diam', seed = 0 }) => {
  const t = useT(), geram = gaya === 'geram', ny = 1.4 + Math.sin(t * 2.6 + seed) * 0.2, G = '#b6ff5a', A = '#15171c', A2 = '#22252d';
  return (
    <group>
      {[[-1, 0.5], [1, 0.5], [-1, -0.55], [1, -0.55]].map(([sx, z], i) => <group key={i} position={[sx * 0.24, 0, z]}>
        <K p={[0, 0.6, 0]} s={[0.22, 0.56, 0.3]} c={A} rad={0.08} /><K p={[0, 0.24, 0.04]} s={[0.16, 0.44, 0.18]} c={A2} rad={0.05} /><K p={[0, 0.05, 0.1]} s={[0.22, 0.1, 0.3]} c={A} rad={0.04} />
        {[-0.06, 0.06].map((d) => <K key={d} p={[d, 0.03, 0.27]} s={[0.03, 0.05, 0.06]} c="#f6f6f2" rad={0.01} />)}
      </group>)}
      <group position={[0, geram ? 0.04 : Math.sin(t * 2.4 + seed) * 0.015, 0]} rotation={[geram ? 0.12 : 0, 0, 0]}>
        <K p={[0, 0.98, 0.3]} s={[0.56, 0.56, 0.7]} c={A} rad={0.18} /><K p={[0, 0.94, -0.3]} s={[0.46, 0.46, 0.7]} c={A2} rad={0.16} />
        {[0.35, 0.05, -0.25].map((z, i) => <K key={z} p={[0, 1.27, z]} s={[0.4, 0.02, 0.06]} c={G} rad={0.01} glow={ny * 0.8} />)}
        {geram && [0.4, 0.2, 0, -0.2].map((z) => <K key={'bl' + z} p={[0, 1.34, z]} s={[0.06, 0.16, 0.08]} c={A2} rad={0.02} r={[-0.5, 0, 0]} />)}
        {[0, 1, 2, 3, 4, 5].map((i) => { const up = geram ? 1 : 0.55; return <K key={'e' + i} p={[Math.sin(t * 3 + i * 0.6 + seed) * 0.05 * i, 1.0 + i * 0.2 * up, -0.66 - i * 0.16 * (1.3 - up)]} s={[0.14, 0.24, 0.14]} c={i === 5 ? G : A} rad={0.05} glow={i === 5 ? ny : 0} />; })}
        <group position={[0, 1.18, 0.78]} rotation={[geram ? 0.25 : 0, Math.sin(t * 0.8 + seed) * 0.25, 0]}>
          <K p={[0, 0, 0]} s={[0.62, 0.5, 0.48]} c={A2} rad={0.16} /><K p={[0, -0.1, 0.28]} s={[0.34, 0.22, 0.2]} c={A2} rad={0.07} />
          {[-1, 1].map((sx) => <group key={sx}>
            <Mt p={[sx * 0.17, 0.06, 0.25]} c={G} sisi={sx} w={0.17} h={geram ? 0.05 : 0.08} g={ny * 1.6} />
            <K p={[sx * 0.22, 0.34, -0.06]} s={[0.18, sx > 0 ? 0.26 : 0.14, 0.08]} c={A} rad={0.03} r={[0, 0, sx * -0.25]} />
            {[0, 1].map((i) => <K key={i} p={[sx * 0.34, -0.1 - i * 0.05, 0.3]} s={[0.26, 0.012, 0.012]} c="#d8d8d8" rad={0.003} r={[0, 0, sx * (0.1 - i * 0.25)]} />)}
          </group>)}
          {geram && <group><K p={[0, -0.24, 0.26]} s={[0.26, 0.12, 0.14]} c="#3a0d12" rad={0.03} />{[-0.09, 0.09].map((x) => <K key={x} p={[x, -0.2, 0.34]} s={[0.04, 0.12, 0.04]} c="#fff0d8" rad={0.01} />)}</group>}
          <pointLight position={[0, 0, 0.6]} color={G} intensity={ny * 1.6} distance={3.5} decay={1.5} />
        </group>
      </group>
    </group>
  );
};

// Cicit: a gutter rat the size of a dog. Hunched, long bare tail, two long teeth.
const Cicit = ({ gaya = 'diam', seed = 0 }) => {
  const t = useT(), geram = gaya === 'geram', ny = 1.4 + Math.sin(t * 5 + seed) * 0.3, G = '#ff5a8a', A = '#1f1b1b', A2 = '#2d2726';
  return (
    <group rotation={[0, Math.sin(t * 1.3 + seed) * 0.08, 0]}>
      {[[-1, 0.42, 0.26], [1, 0.42, 0.26], [-1, -0.4, 0.4], [1, -0.4, 0.4]].map(([sx, z, h], i) => <group key={i} position={[sx * 0.32, 0, z]}>
        <K p={[0, h * 0.6, 0]} s={[0.2, h, 0.3]} c={A} rad={0.07} /><K p={[0, 0.05, 0.14]} s={[0.2, 0.08, 0.36]} c="#6b4a4a" rad={0.03} />
        {[-0.07, 0, 0.07].map((d) => <K key={d} p={[d, 0.03, 0.34]} s={[0.025, 0.04, 0.08]} c="#f6f6f2" rad={0.01} />)}
      </group>)}
      <K p={[0, 0.74, -0.25]} s={[0.84, 0.86, 0.9]} c={A} rad={0.3} /><K p={[0, 0.62, 0.3]} s={[0.66, 0.6, 0.6]} c={A2} rad={0.22} />
      {[0, -0.25, -0.5].map((z) => <K key={z} p={[0, 1.18 - Math.abs(z + 0.25) * 0.3, z]} s={[0.08, 0.14, 0.1]} c={G} rad={0.02} glow={ny * 0.5} r={[-0.5, 0, 0]} />)}
      {Array.from({ length: 9 }, (_, i) => <K key={'e' + i} p={[Math.sin(t * 2.5 + i * 0.7 + seed) * 0.07 * i, 0.3 - Math.min(0.24, i * 0.05), -0.75 - i * 0.2]} s={[0.12 - i * 0.008, 0.12 - i * 0.008, 0.24]} c={i % 2 ? '#6b4a4a' : '#553a3a'} rad={0.04} />)}
      <group position={[0, 0.62, 0.66]} rotation={[geram ? -0.3 : 0.15, 0, 0]}>
        <K p={[0, 0, 0]} s={[0.5, 0.44, 0.5]} c={A2} rad={0.15} /><K p={[0, -0.06, 0.36]} s={[0.3, 0.26, 0.4]} c={A2} rad={0.09} /><K p={[0, -0.02, 0.58]} s={[0.1, 0.1, 0.06]} c={G} rad={0.03} glow={ny * 0.6} />
        {[-1, 1].map((sx) => <group key={sx}>
          <K p={[sx * 0.26, 0.26, -0.1]} s={[0.26, 0.26, 0.06]} c="#553a3a" rad={0.1} r={[0, sx * 0.4, 0]} />
          <K p={[sx * 0.2, 0.08, 0.2]} s={[0.09, 0.09, 0.05]} c={G} rad={0.03} glow={ny * 1.8} />
          {[0, 1, 2].map((i) => <K key={i} p={[sx * 0.3, -0.06 - i * 0.04, 0.5]} s={[0.3, 0.01, 0.01]} c="#d8d8d8" rad={0.003} r={[0, 0, sx * (0.2 - i * 0.2)]} />)}
        </group>)}
        {[-0.045, 0.045].map((x) => <K key={x} p={[x, -0.26, 0.5]} s={[0.07, geram ? 0.3 : 0.2, 0.05]} c="#ffe9a8" rad={0.01} glow={0.4} />)}
        <pointLight position={[0, 0, 0.7]} color={G} intensity={ny * 1.4} distance={3} decay={1.5} />
      </group>
    </group>
  );
};

// Lompat: a mud toad. Wide mouth, the light sits in its throat and in the warts on its back.
const Lompat = ({ gaya = 'diam', seed = 0 }) => {
  const t = useT(), geram = gaya === 'geram', ny = 1.2 + Math.sin(t * 1.8 + seed) * 0.4, G = '#e6ff4a', A = '#161f17', A2 = '#223024';
  const kembung = 1 + Math.max(0, Math.sin(t * 1.8 + seed)) * (geram ? 0.45 : 0.2);
  return (
    <group>
      {[-1, 1].map((sx) => <group key={sx}>
        <K p={[sx * 0.62, 0.34, -0.3]} s={[0.4, 0.5, 0.8]} c={A} rad={0.14} r={[0, 0, sx * -0.3]} /><K p={[sx * 0.84, 0.1, 0.1]} s={[0.22, 0.16, 0.8]} c={A2} rad={0.06} r={[0, sx * -0.4, 0]} />
        <K p={[sx * 0.42, 0.24, 0.5]} s={[0.2, 0.5, 0.22]} c={A} rad={0.07} /><K p={[sx * 0.46, 0.05, 0.66]} s={[0.3, 0.08, 0.3]} c={A2} rad={0.03} />
      </group>)}
      <K p={[0, 0.6, -0.1]} s={[1.2, 0.84, 1.2]} c={A} rad={0.36} r={[-0.2, 0, 0]} />
      {[[0.3, 1.0, -0.2], [-0.34, 0.98, 0.0], [0.05, 1.04, -0.5], [-0.2, 0.92, -0.7], [0.4, 0.9, -0.6]].map(([x, y, z], i) => <K key={i} p={[x, y, z]} s={[0.16, 0.12, 0.16]} c={G} rad={0.05} glow={ny * 0.7} />)}
      <group position={[0, 0.72, 0.5]} rotation={[geram ? -0.2 : 0, 0, 0]}>
        <K p={[0, 0.1, 0]} s={[1.24, 0.5, 0.7]} c={A2} rad={0.2} />
        {[-1, 1].map((sx) => <group key={sx}><K p={[sx * 0.4, 0.44, 0.02]} s={[0.34, 0.3, 0.34]} c={A} rad={0.12} /><K p={[sx * 0.4, 0.46, 0.2]} s={[0.24, geram ? 0.06 : 0.12, 0.04]} c={G} rad={0.02} glow={ny * 1.8} /></group>)}
        <K p={[0, -0.14, 0.33]} s={[1.14, 0.05, 0.06]} c={G} rad={0.02} glow={ny} />
        <K p={[0, -0.36, 0.14]} s={[0.84 * kembung, 0.44 * kembung, 0.5 * kembung]} c="#39502f" rad={0.2} /><K p={[0, -0.36, 0.14 + 0.26 * kembung]} s={[0.5 * kembung, 0.26 * kembung, 0.04]} c={G} rad={0.1} glow={ny * 0.8 * kembung} />
        {geram && <Gigi n={7} lebar={1.0} y={-0.2} z={0.34} c="#fff0d8" h={0.09} />}
        <pointLight position={[0, -0.3, 0.8]} color={G} intensity={ny * 2} distance={4} decay={1.5} />
      </group>
    </group>
  );
};

// Sengat: a jellyfish that drifts through the air at chest height. The bell is the dark part; everything under it is light.
const Sengat = ({ gaya = 'diam', seed = 0 }) => {
  const t = useT(), geram = gaya === 'geram', ny = 1.3 + Math.sin(t * 2 + seed) * 0.3, G = '#7df9ff', A = '#10192b', A2 = '#1b2a45';
  const denyut = 1 + Math.sin(t * (geram ? 5 : 2.2) + seed) * 0.08;
  return (
    <group position={[0, 1.5 + Math.sin(t * 1.1 + seed) * 0.16, 0]}>
      <group scale={[denyut, 2 - denyut, denyut]}>
        <K p={[0, 0.62, 0]} s={[0.66, 0.4, 0.66]} c={A2} rad={0.2} /><K p={[0, 0.4, 0]} s={[1.0, 0.5, 1.0]} c={A} rad={0.24} /><K p={[0, 0.14, 0]} s={[1.24, 0.46, 1.24]} c={A2} rad={0.22} />{[0, 1, 2, 3].map((i) => <K key={"lg" + i} p={[0, -0.5 - i * 0.26, 0]} s={[0.4 - i * 0.06, 0.3, 0.4 - i * 0.06]} c={i % 2 ? G : A2} rad={0.1} glow={i % 2 ? ny * 0.7 : 0} r={[0, i * 0.8, 0]} />)}<K p={[0, -0.1, 0]} s={[1.3, 0.24, 1.3]} c={A2} rad={0.1} />
        <K p={[0, -0.22, 0]} s={[1.34, 0.06, 1.34]} c={G} rad={0.03} glow={ny} />
        {[-1, 1].map((sx) => <Mt key={sx} p={[sx * 0.26, 0.12, 0.58]} c={G} sisi={sx} w={0.24} h={geram ? 0.05 : 0.1} g={ny * 1.8} />)}
        <K p={[0, -0.02, 0]} s={[0.5, 0.3, 0.5]} c={G} rad={0.14} glow={ny * 0.6} />
      </group>
      {Array.from({ length: 8 }, (_, i) => { const a = i / 8 * Math.PI * 2, R = 0.5, L = 5 + (i % 3) * 2; return Array.from({ length: L }, (_, j) => (
        <K key={i + '|' + j} p={[Math.sin(a) * R + Math.sin(t * 2.4 + j * 0.7 + i) * 0.05 * j, -0.36 - j * 0.2, Math.cos(a) * R + Math.cos(t * 2 + j * 0.6 + i) * 0.05 * j]} s={[0.07, 0.2, 0.07]} c={j % 2 ? G : A2} rad={0.02} glow={j % 2 ? ny * (geram ? 1.4 : 0.8) : 0} />)); })}
      <pointLight position={[0, -0.6, 0]} color={G} intensity={ny * 3} distance={5} decay={1.5} />
    </group>
  );
};

// Kokok: a kampung rooster as tall as a child's chest. Spurs, a comb like a saw, tail feathers like blades.
const Kokok = ({ gaya = 'diam', seed = 0 }) => {
  const t = useT(), geram = gaya === 'geram', ny = 1.4 + Math.sin(t * 3 + seed) * 0.2, G = '#ff4a4a', A = '#1c1512', A2 = '#2b201a';
  const patuk = geram ? Math.max(0, Math.sin(t * 8 + seed)) * 0.4 : Math.max(0, Math.sin(t * 1.4 + seed) - 0.8) * 2;
  return (
    <group>
      {[-1, 1].map((sx) => <group key={sx} position={[sx * 0.22, 0, 0]}>
        <K p={[0, 0.62, 0]} s={[0.24, 0.4, 0.3]} c={A} rad={0.08} /><K p={[0, 0.28, 0.02]} s={[0.08, 0.5, 0.08]} c="#c99a12" rad={0.02} />
        {[-0.4, 0, 0.4].map((a) => <K key={a} p={[Math.sin(a) * 0.14, 0.04, 0.1 + Math.cos(a) * 0.12]} s={[0.06, 0.06, 0.28]} c="#c99a12" rad={0.02} r={[0, a, 0]} />)}
        <K p={[0, 0.26, -0.12]} s={[0.05, 0.05, 0.22]} c={G} rad={0.015} glow={ny} r={[0.5, 0, 0]} />
      </group>)}
      <group position={[0, Math.sin(t * 3 + seed) * 0.02, 0]} rotation={[geram ? 0.2 : 0, 0, 0]}>
        <K p={[0, 1.06, 0]} s={[0.7, 0.72, 0.96]} c={A} rad={0.26} /><K p={[0, 1.2, 0.36]} s={[0.56, 0.6, 0.5]} c={A2} rad={0.2} />
        {[-1, 1].map((sx) => <K key={'sy' + sx} p={[sx * 0.38, 1.04, -0.06]} s={[0.1, 0.46, 0.8]} c={A2} rad={0.05} r={[geram ? -0.4 : 0, 0, sx * (geram ? -0.5 : -0.06)]} />)}
        {[-0.5, -0.25, 0, 0.25, 0.5].map((a, i) => <K key={'ek' + i} p={[Math.sin(a) * 0.3, 1.6 + Math.cos(a * 2) * 0.2, -0.66 - Math.cos(a) * 0.2]} s={[0.08, 0.9, 0.2]} c={i % 2 ? A2 : A} rad={0.03} r={[-0.7, 0, -a * 0.8]} />)}
        {[-0.25, 0.25].map((a, i) => <K key={'ekg' + i} p={[Math.sin(a) * 0.3, 2.0, -1.06]} s={[0.05, 0.3, 0.1]} c={G} rad={0.02} glow={ny * 0.8} r={[-0.7, 0, -a * 0.8]} />)}
        <K p={[0, 1.62, 0.5]} s={[0.36, 0.7, 0.36]} c={A2} rad={0.12} r={[0.25, 0, 0]} />
        <group position={[0, 2.02, 0.62]} rotation={[patuk, Math.sin(t * 1.1 + seed) * 0.3, 0]}>
          <K p={[0, 0, 0]} s={[0.4, 0.4, 0.44]} c={A} rad={0.12} />
          {[0.14, 0.02, -0.1].map((z, i) => <K key={z} p={[0, 0.28 + (i === 1 ? 0.06 : 0), z]} s={[0.08, 0.22, 0.12]} c={G} rad={0.02} glow={ny * 1.4} r={[-0.3, 0, 0]} />)}
          <K p={[0, -0.02, 0.32]} s={[0.14, 0.12, 0.3]} c="#c99a12" rad={0.03} /><K p={[0, -0.12, 0.28]} s={[0.1, 0.06, 0.2]} c="#8a6a2a" rad={0.02} r={[geram ? 0.4 : 0.05, 0, 0]} />
          <K p={[0, -0.3, 0.2]} s={[0.1, 0.24, 0.08]} c={G} rad={0.03} glow={ny} />
          {[-1, 1].map((sx) => <Mt key={sx} p={[sx * 0.205, 0.06, 0.1]} c="#ffd23f" sisi={sx} w={0.03} h={0.08} g={ny * 1.6} />)}
          <pointLight position={[0, 0.2, 0.5]} color={G} intensity={ny * 1.6} distance={3.5} decay={1.5} />
        </group>
      </group>
    </group>
  );
};

// ---------- Round 7 (13 Dec 2026): the creatures the whole-world debate asked for. Animal first, the nest's mark second. ----------
// Klotok (Rare): a monitor lizard that hatched in a motor boat. Plank back, a propeller at the end of its tail.
const Klotok = ({ gaya = 'diam', seed = 0 }) => {
  const t = useT(), geram = gaya === 'geram', ny = 1.3 + Math.sin(t * 2.4 + seed) * 0.2, G = '#5affd0', A = '#14201c', A2 = '#20332c', KY = '#5a4034';
  return (
    <group>
      {[[-1, 1.0, 0], [1, 1.0, 3.1], [-1, -0.9, 3.1], [1, -0.9, 0]].map(([sx, z, f], i) => { const up = Math.max(0, Math.sin(t * 3 + f + seed)) * 0.12; return <group key={i} position={[sx * 0.62, 0, z]}>
        <K p={[sx * 0.1, 0.62, 0]} s={[0.5, 0.4, 0.5]} c={A} rad={0.14} /><K p={[sx * 0.34, 0.34 + up, 0.06]} s={[0.3, 0.56, 0.34]} c={A2} rad={0.1} r={[0, 0, sx * -0.3]} />
        {[-0.14, 0, 0.14].map((d) => <K key={d} p={[sx * 0.44 + d, 0.05 + up, 0.3]} s={[0.07, 0.08, 0.34]} c="#e8e2d0" rad={0.02} />)}
      </group>; })}
      <group position={[Math.sin(t * 3 + seed) * 0.05, 0, 0]}>
        <K p={[0, 0.8, 0]} s={[1.2, 0.76, 2.6]} c={A} rad={0.3} />
        {/* the boat on its back: planks, gunwales, one thwart */}
        {[-0.3, 0, 0.3].map((x) => <K key={x} p={[x, 1.2, -0.1]} s={[0.28, 0.08, 2.3]} c={x ? KY : '#6b4c3e'} rad={0.03} />)}
        {[-1, 1].map((sx) => <K key={sx} p={[sx * 0.5, 1.28, -0.1]} s={[0.1, 0.22, 2.4]} c="#6b4c3e" rad={0.04} />)}
        {[-1, 1].map((sx) => <K key={'g' + sx} p={[sx * 0.56, 1.3, -0.1]} s={[0.03, 0.08, 2.2]} c={G} rad={0.01} glow={ny} />)}
        <K p={[0, 1.34, -0.5]} s={[1.0, 0.08, 0.26]} c={KY} rad={0.03} />
        {/* the tail, and the propeller that never quite stops */}
        {[0, 1, 2, 3, 4, 5].map((i) => <K key={'e' + i} p={[Math.sin(t * 3 + i * 0.7 + seed) * 0.08 * i, 0.72 - i * 0.07, -1.5 - i * 0.42]} s={[0.76 - i * 0.1, 0.56 - i * 0.07, 0.5]} c={i % 2 ? A2 : A} rad={0.14} />)}
        <group position={[Math.sin(t * 3 + 4 + seed) * 0.4, 0.34, -4.1]} rotation={[0, 0, t * (geram ? 22 : 7)]}>{[0, 1, 2].map((i) => <K key={i} p={[0, 0, 0]} s={[0.14, 0.9, 0.06]} c={G} rad={0.03} glow={ny} r={[0, 0, i * 2.094]} />)}</group>
        {/* the head: long, flat, the tongue tastes the air */}
        <group position={[0, 0.86, 1.6]} rotation={[geram ? -0.2 : 0, Math.sin(t * 1.2 + seed) * 0.2, 0]}>
          <K p={[0, 0, 0.3]} s={[0.84, 0.5, 1.1]} c={A2} rad={0.2} /><K p={[0, -0.04, 1.0]} s={[0.6, 0.34, 0.7]} c={A2} rad={0.14} />
          {[-1, 1].map((sx) => <Mt key={sx} p={[sx * 0.3, 0.2, 0.6]} c={G} sisi={sx} w={0.2} h={geram ? 0.05 : 0.09} g={ny * 1.7} />)}
          <group position={[0, -0.2, 0.2]} rotation={[geram ? 0.4 : 0.05, 0, 0]}><K p={[0, -0.06, 0.6]} s={[0.56, 0.14, 1.3]} c={A} rad={0.06} /><Gigi n={5} lebar={0.44} y={0.06} z={1.2} c="#fff0d8" h={0.12} /></group>
          <K p={[0, -0.14, 1.5 + Math.max(0, Math.sin(t * 5 + seed)) * 0.4]} s={[0.07, 0.03, 0.6]} c={G} rad={0.01} glow={ny} />
          <pointLight position={[0, 0.2, 1.4]} color={G} intensity={ny * 2.4} distance={5} decay={1.5} />
        </group>
      </group>
    </group>
  );
};

// Kelawar (Rare, takes over the name Rintik): a bat that hatched under a forgotten umbrella. Its wings are the panels and
// the ribs, its tail the crook handle. Hangs in the air at head height.
const Kelawar = ({ gaya = 'diam', seed = 0 }) => {
  const t = useT(), geram = gaya === 'geram', ny = 1.3 + Math.sin(t * 2 + seed) * 0.25, G = '#9ad7ff', A = '#12151f', A2 = '#1d2233';
  const kepak = Math.sin(t * (geram ? 9 : 4.5) + seed);
  return (
    <group position={[0, 2.3 + Math.sin(t * 2.2 + seed) * 0.14, 0]} rotation={[geram ? 0.3 : 0.12, 0, 0]}>
      <K p={[0, 0, 0]} s={[0.7, 0.9, 0.6]} c={A2} rad={0.24} /><K p={[0, 0.06, 0.26]} s={[0.4, 0.5, 0.14]} c="#2b3350" rad={0.1} />
      {[-1, 1].map((sx) => <group key={sx} position={[sx * 0.3, 0.3, 0]} rotation={[0, 0, sx * (0.1 + kepak * 0.45)]}>
        {[0, 1, 2, 3].map((i) => { const a = sx * (0.1 + i * 0.36), l = 1.9 - i * 0.2; return <group key={i} rotation={[0, 0, -a + sx * -1.2]}>
          <K p={[0, l / 2, 0]} s={[0.06, l, 0.06]} c="#8a949a" rad={0.02} /><K p={[sx * 0.2, l * 0.52, -0.02]} s={[0.46, l * 0.92, 0.03]} c={i % 2 ? A : A2} rad={0.03} r={[0, 0, sx * -0.18]} />
          <K p={[0, l + 0.04, 0]} s={[0.1, 0.1, 0.1]} c={G} rad={0.03} glow={ny} />
        </group>; })}
      </group>)}
      {/* the head: big ears, small face, two teeth */}
      <group position={[0, 0.66, 0.1]} rotation={[0, Math.sin(t * 0.9 + seed) * 0.3, 0]}>
        <K p={[0, 0, 0]} s={[0.6, 0.5, 0.5]} c={A} rad={0.16} /><K p={[0, -0.08, 0.28]} s={[0.2, 0.16, 0.1]} c={A2} rad={0.05} />
        {[-1, 1].map((sx) => <group key={sx}><K p={[sx * 0.26, 0.44, -0.04]} s={[0.22, 0.6, 0.08]} c={A2} rad={0.05} r={[0, 0, sx * -0.3]} /><Mt p={[sx * 0.16, 0.06, 0.26]} c={G} sisi={sx} w={0.14} h={geram ? 0.04 : 0.08} g={ny * 1.8} /><K p={[sx * 0.07, -0.24, 0.26]} s={[0.05, geram ? 0.2 : 0.12, 0.04]} c="#fff0d8" rad={0.01} /></group>)}
        <pointLight position={[0, 0, 0.6]} color={G} intensity={ny * 1.8} distance={4} decay={1.5} />
      </group>
      {/* the handle for a tail, a drop falling from it */}
      <K p={[0, -0.9, -0.06]} s={[0.08, 1.0, 0.08]} c="#5a4034" rad={0.03} /><K p={[0, -1.42, 0.1]} s={[0.08, 0.08, 0.4]} c="#5a4034" rad={0.03} /><K p={[0, -1.3, 0.28]} s={[0.08, 0.28, 0.08]} c="#5a4034" rad={0.03} />
      {[0, 1].map((i) => { const k = (t * 0.8 + i * 0.5 + seed) % 1; return <K key={'tt' + i} p={[0, -1.5 - k * 0.8, 0.28]} s={[0.07, 0.14, 0.07]} c={G} rad={0.03} glow={ny * (1 - k)} />; })}
    </group>
  );
};

// Lonceng (Legend): a water buffalo that hatched under the station bell. The bell hangs from its neck and the whole platform
// hears it. Belongs to the head of the Balai Temu.
const Lonceng = ({ gaya = 'diam', seed = 0 }) => {
  const t = useT(), geram = gaya === 'geram', ny = 1.4 + Math.sin(t * 1.8 + seed) * 0.25, G = '#ffcf5a', A = '#17161b', A2 = '#25232b', KN = '#8a6a2a';
  const ayun = Math.sin(t * (geram ? 5 : 2) + seed) * (geram ? 0.5 : 0.2);
  return (
    <group>
      {[[-1, 1.2], [1, 1.2], [-1, -1.2], [1, -1.2]].map(([sx, z], i) => <group key={i} position={[sx * 0.75, 0, z]}>
        <K p={[0, 1.5, 0]} s={[0.74, 1.4, 0.9]} c={A} rad={0.24} /><K p={[0, 0.62, 0.04]} s={[0.5, 1.0, 0.56]} c={A2} rad={0.16} /><K p={[0, 0.12, 0.1]} s={[0.62, 0.24, 0.7]} c={KN} rad={0.08} />
      </group>)}
      <group position={[0, geram ? -0.06 : Math.sin(t * 1.8 + seed) * 0.03, 0]}>
        <K p={[0, 2.6, 0.9]} s={[2.1, 2.0, 1.9]} c={A} rad={0.6} /><K p={[0, 3.3, 1.0]} s={[1.3, 0.8, 1.4]} c={A2} rad={0.36} /><K p={[0, 2.5, -0.7]} s={[1.9, 1.8, 2.0]} c={A2} rad={0.56} />
        {[0.9, 0.3, -0.3, -0.9].map((z) => <K key={z} p={[0, 3.52 - Math.abs(z) * 0.2, z + 0.3]} s={[1.5, 0.04, 0.1]} c={G} rad={0.01} glow={ny * 0.7} />)}
        {[0, 1, 2, 3].map((i) => <K key={'e' + i} p={[Math.sin(t * 2 + i + seed) * 0.08 * i, 2.7 - i * 0.44, -1.8 - i * 0.06]} s={[0.16, 0.5, 0.16]} c={i === 3 ? G : A} rad={0.05} glow={i === 3 ? ny : 0} />)}
        {/* the head, low; horns swept back wide as a doorway */}
        <group position={[0, 2.5, 2.1]} rotation={[geram ? 0.5 : 0.2, Math.sin(t * 0.6 + seed) * 0.12, 0]}>
          <K p={[0, 0, 0]} s={[1.3, 1.2, 1.2]} c={A2} rad={0.36} /><K p={[0, -0.3, 0.8]} s={[0.9, 0.8, 0.9]} c={A} rad={0.26} /><K p={[0, -0.34, 1.27]} s={[0.6, 0.3, 0.06]} c="#3a3540" rad={0.06} />
          {[-1, 1].map((sx) => <group key={sx}>
            <Mt p={[sx * 0.5, 0.12, 0.56]} c={G} sisi={sx} w={0.26} h={geram ? 0.06 : 0.1} g={ny * 1.8} />
            <K p={[sx * 0.2, -0.36, 1.3]} s={[0.1, 0.1, 0.05]} c={G} rad={0.03} glow={ny} />
            <K p={[sx * 0.8, 0.2, -0.3]} s={[0.4, 0.2, 0.3]} c={A} rad={0.08} r={[0, 0, sx * -0.3]} />
            {[0, 1, 2, 3, 4].map((i) => { const a = i * 0.36; return <K key={'t' + i} p={[sx * (0.7 + Math.sin(a) * 1.5), 0.5 + (1 - Math.cos(a)) * 1.3, -0.2 - i * 0.16]} s={[0.5 - i * 0.07, 0.44 - i * 0.06, 0.44 - i * 0.06]} c={i === 4 ? G : '#d9d2c0'} rad={0.12} glow={i === 4 ? ny : 0} r={[0, 0, sx * -a]} />; })}
          </group>)}
          {/* the bell */}
          <group position={[0, -0.8, 0.1]} rotation={[0, 0, ayun]}>
            <K p={[0, -0.2, 0]} s={[0.14, 0.4, 0.14]} c={KN} rad={0.04} /><K p={[0, -0.6, 0]} s={[0.6, 0.4, 0.6]} c={KN} rad={0.2} /><K p={[0, -0.96, 0]} s={[0.9, 0.5, 0.9]} c="#a8843a" rad={0.2} /><K p={[0, -1.2, 0]} s={[1.0, 0.08, 1.0]} c={G} rad={0.03} glow={ny * (1 + Math.abs(ayun) * 2)} />
            <K p={[-ayun * 0.5, -1.34, 0]} s={[0.2, 0.2, 0.2]} c={G} rad={0.08} glow={ny} />
          </group>
          <pointLight position={[0, -1.6, 1]} color={G} intensity={ny * 5} distance={9} decay={1.5} />
        </group>
        {/* the sound it makes, when it means it */}
        {geram && [0, 1, 2].map((i) => { const k = (t * 0.8 + i / 3) % 1, R = 1.2 + k * 4; return Array.from({ length: 14 }, (_, j) => { const a = j / 14 * Math.PI * 2; return <K key={i + '|' + j} p={[Math.sin(a) * R, 0.3 + k * 0.3, 2.2 + Math.cos(a) * R]} s={[0.4, 0.06, 0.1]} c={G} rad={0.02} glow={ny * (1 - k)} r={[0, a, 0]} />; }); })}
      </group>
    </group>
  );
};

// Jala (Legend): an octopus that hatched in a fisherman's net. The net still lies over its head; what it catches stays caught.
// Belongs to Lirih's right hand, and it is not a Kosong.
const Jala = ({ gaya = 'diam', seed = 0 }) => {
  const t = useT(), geram = gaya === 'geram', ny = 1.3 + Math.sin(t * 1.6 + seed) * 0.25, G = '#c8ff5a', A = '#151c12', A2 = '#22301c';
  return (
    <group>
      {Array.from({ length: 8 }, (_, i) => { const a = i / 8 * Math.PI * 2 + 0.39, angkat = geram && i % 2 === 0; return <group key={i} rotation={[0, a, 0]}>
        {Array.from({ length: 8 }, (_, j) => { const u = j / 7, gel = Math.sin(t * 1.8 + j * 0.7 + i + seed) * 0.16 * j * 0.3; return <K key={j} p={[gel, angkat ? 0.5 + Math.sin(u * 2.6) * 2.6 : Math.max(0.18, 1.2 - j * 0.3) + (j > 5 ? (j - 5) * 0.3 : 0), 1.0 + j * 0.56]} s={[0.56 - j * 0.05, 0.5 - j * 0.04, 0.6]} c={j % 2 ? A2 : A} rad={0.16} />; })}
        {Array.from({ length: 5 }, (_, j) => <K key={'s' + j} p={[0, angkat ? 0.26 + Math.sin(((j + 1) / 7) * 2.6) * 2.6 : Math.max(0.02, 0.96 - (j + 1) * 0.3), 1.56 + j * 0.56]} s={[0.2, 0.06, 0.2]} c={G} rad={0.06} glow={ny * 0.8} />)}
      </group>; })}
      <group position={[0, 1.2 + Math.sin(t * 1.6 + seed) * 0.08, 0]}>
        <K p={[0, 0.5, 0]} s={[2.2, 1.2, 2.2]} c={A2} rad={0.5} /><K p={[0, 2.0, -0.3]} s={[2.5, 2.4, 2.7]} c={A} rad={1.0} /><K p={[0, 3.0, -0.8]} s={[1.9, 1.5, 2.0]} c={A2} rad={0.8} />
        {/* the net over it: knots lit, a float or two still tied on */}
        {Array.from({ length: 7 }, (_, i) => <K key={'jh' + i} p={[(i - 3) * 0.4, 2.2 - Math.abs(i - 3) * 0.12, 1.08 - Math.abs(i - 3) * 0.09]} s={[0.04, 2.0, 0.04]} c="#b8b08a" rad={0.01} r={[0, 0, (i - 3) * 0.07]} />)}
        {[1.4, 1.9, 2.4, 2.9].map((y, k) => <K key={'jv' + k} p={[0, y, 1.08 - k * 0.08]} s={[2.4 - k * 0.2, 0.04, 0.04]} c="#b8b08a" rad={0.01} />)}
        {[-1.2, -0.4, 0.4, 1.2].flatMap((x, i) => [1.4, 2.4].map((y, k) => <K key={i + 'k' + k} p={[x * (1 - k * 0.1), y, 1.1 - k * 0.14]} s={[0.1, 0.1, 0.1]} c={G} rad={0.03} glow={ny} />))}
        {[-1.36, 1.3].map((x) => <K key={'pl' + x} p={[x, 1.2, 0.8]} s={[0.3, 0.3, 0.3]} c="#c2452f" rad={0.12} />)}
        {/* two eyes with a bar for a pupil, and a beak where the arms meet */}
        {[-1, 1].map((sx) => <group key={sx}><K p={[sx * 0.74, 1.3, 1.16]} s={[0.56, 0.44, 0.14]} c={G} rad={0.14} glow={ny * 1.5} /><K p={[sx * 0.74, 1.3, 1.24]} s={[0.44, geram ? 0.06 : 0.12, 0.04]} c="#06080a" rad={0.03} /><K p={[sx * 0.74, 1.6, 1.1]} s={[0.7, 0.16, 0.2]} c={A} rad={0.06} r={[0, 0, sx * (geram ? 0.4 : 0.1)]} /></group>)}
        <K p={[0, 0.2, 1.0]} s={[0.36, 0.44, 0.3]} c="#e8e2d0" rad={0.08} r={[geram ? 0.6 : 0.2, 0, 0]} />
        <pointLight position={[0, 1.4, 2.2]} color={G} intensity={ny * 5} distance={9} decay={1.5} />
      </group>
    </group>
  );
};

const besar = (C, k) => (p) => <group scale={k}><C {...p} /></group>;

// `pelana: [height, z, pose]` = where a rider sits (see `tunggang` in Voxel.jsx). No pelana = it cannot be ridden:
// too small (kadal, Sebelah, Kerlip), nothing to sit on (Rintik, Kunci), or not a mount at all (Suar).
export const MAKHLUK = {
  // Note: `pijar` ('biasa') and `pijar2` ('rare') reflect in-world apparent class for egg sizing & Balai scans, not true Mythical rank.
  pijar: { C: Pijar, kelas: 'biasa', lebar: 0.9, tinggi: 1.0, barang: 'senter' }, pijar2: { C: Pijar2, pelana: [2.2, -0.25], kelas: 'rare', lebar: 2.0, tinggi: 3.3, barang: 'senter' }, pijar3: { C: Pijar3, pelana: [7.1, -1.2], kelas: 'mythical', lebar: 6.0, tinggi: 10.5, barang: 'senter' }, sebelah: { C: Sebelah, kelas: 'biasa', lebar: 1.0, tinggi: 1.5, barang: 'sandal' },
  rintik: { C: Kelawar, kelas: 'rare', lebar: 1.3, tinggi: 2.4, barang: 'payung' }, kunci: { C: Kunci, kelas: 'kosong', lebar: 1.2, tinggi: 2.2, barang: 'gantungan kunci' },
  ompong: { C: Ompong, pelana: [1.85, -0.15], kelas: 'rare', lebar: 1.6, tinggi: 2.8, barang: 'bola' }, tuts: { C: Tuts, pelana: [3.3, 0], kelas: 'rare', lebar: 1.6, tinggi: 3.5, barang: 'piano' },
  lapak: { C: Lapak, pelana: [2.5, -0.2], kelas: 'rare', lebar: 1.9, tinggi: 3.2, barang: 'gerobak' }, kerlip: { C: Kerlip, kelas: 'rare', lebar: 2.2, tinggi: 3.4, barang: 'lampu hias' },
  stempel: { C: Stempel, pelana: [2.78, -0.2], kelas: 'rare', lebar: 1.9, tinggi: 3.2, barang: 'cap kantor' }, engsel: { C: Engsel, pelana: [4.3, -0.3, 'sit'], kelas: 'legend', lebar: 3.8, tinggi: 4.6, barang: 'pintu rumah' },
  karam: { C: besar(Karam, 1.5), pelana: [9.0, 0.9], kelas: 'mythical', lebar: 6.5, tinggi: 9.5, barang: 'jangkar feri' }, detak: { C: besar(Detak, 1.7), pelana: [6.8, -0.7, 'sit'], kelas: 'mythical', lebar: 7.5, tinggi: 8.5, barang: 'jam alun-alun' },
  pusar: { C: besar(Pusar, 1.25), pelana: [6.4, -0.5], kelas: 'mythical', lebar: 4.0, tinggi: 13, barang: 'komidi putar' }, lok: { C: Lok, pelana: [7.0, 1.4], kelas: 'mythical', lebar: 4.6, tinggi: 8, barang: 'lokomotif terakhir' },
  layar: { C: besar(Layar, 1.3), pelana: [6.3, 0.26, 'sit'], kelas: 'mythical', lebar: 6.5, tinggi: 7.5, barang: 'layar bioskop' },
  capit: { C: Capit, kelas: 'biasa', lebar: 1.6, tinggi: 1.5, barang: 'kepiting batu' }, gesit: { C: Gesit, kelas: 'biasa', lebar: 1.0, tinggi: 1.6, barang: 'kucing gang' },
  cicit: { C: Cicit, kelas: 'biasa', lebar: 1.0, tinggi: 1.3, barang: 'tikus got' }, lompat: { C: Lompat, kelas: 'biasa', lebar: 1.2, tinggi: 1.3, barang: 'kodok lumpur' },
  sengat: { C: Sengat, kelas: 'biasa', lebar: 1.1, tinggi: 2.0, barang: 'ubur-ubur' }, kokok: { C: Kokok, kelas: 'biasa', lebar: 1.0, tinggi: 2.4, barang: 'ayam jago' },
  klotok: { C: Klotok, pelana: [1.36, -0.3], kelas: 'rare', lebar: 1.6, tinggi: 1.5, barang: 'perahu motor' }, lonceng: { C: Lonceng, pelana: [3.7, 0.3], kelas: 'legend', lebar: 2.4, tinggi: 4.2, barang: 'bel stasiun' },
  jala: { C: Jala, pelana: [4.9, -0.6, 'sit'], kelas: 'legend', lebar: 5, tinggi: 5, barang: 'jaring nelayan' },
  gudang: { C: Gudang, pelana: [9.6, 0, 'sit'], kelas: 'kosong', lebar: 4.6, tinggi: 9.6, barang: 'barang curian' }, suar: { C: Suar, kelas: 'mythical', lebar: 3.6, tinggi: 11, barang: 'lampu mercusuar' },
};

// The class mark, always the same so it is learnt once: Biasa nothing, Rare one ring turning at the feet, Legend two rings and
// drifting sparks, Mythical three rings, sparks and cracked lit ground.
const Aura = ({ kelas, lebar, tinggi }) => {
  const t = useT(), k = KELAS[kelas] || KELAS.biasa;
  if (!k.cincin) return null;
  const cincin = (R, n, arah, y) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2 + t * arah; return <K key={R + '|' + i} p={[Math.sin(a) * R, y, Math.cos(a) * R]} s={[0.12 + R * 0.05, 0.06, 0.3 + R * 0.08]} c={k.warna} rad={0.02} glow={1.8} r={[0, a + 1.57, 0]} />; });
  return (
    <group>
      {cincin(lebar, Math.round(10 + lebar * 4), 0.7, 0.05)}
      {k.cincin >= 2 && cincin(lebar * 1.3, Math.round(12 + lebar * 4), -0.45, 0.05)}
      {k.cincin >= 2 && Array.from({ length: 10 }, (_, i) => { const u = (t * 0.25 + i * 0.1) % 1, a = i * 2.4; return <K key={'pc' + i} p={[Math.sin(a) * lebar * 1.1, u * tinggi, Math.cos(a) * lebar * 1.1]} s={[0.12, 0.12, 0.12]} c={k.warna} rad={0.03} glow={2 * (1 - u)} r={[a, t, 0]} />; })}
      {k.cincin >= 3 && cincin(lebar * 1.65, Math.round(14 + lebar * 4), 0.3, 0.05)}
      {k.cincin >= 3 && Array.from({ length: 9 }, (_, i) => { const a = i * 0.7 + 0.2; return <K key={'rk' + i} p={[Math.sin(a) * lebar * 1.2, 0.03, Math.cos(a) * lebar * 1.2]} s={[0.1, 0.04, lebar * (0.8 + (i % 3) * 0.3)]} c={k.warna} rad={0.01} glow={1.4 + Math.sin(t * 2 + i) * 0.5} r={[0, a + (i % 2 ? 0.3 : -0.3), 0]} />; })}
    </group>
  );
};

export const Makhluk = ({ jenis, gaya, garis, seed = 0, aura = true }) => {
  const m = MAKHLUK[jenis];
  if (!m) return null;
  const sz = Math.max(m.lebar, m.tinggi) * 1.45;
  return (
    <group>
      {DARK_MYTHICAL.has(jenis) && (
        <mesh position={[0, m.tinggi * 0.45, -m.lebar * 0.45]} renderOrder={-1}>
          <planeGeometry args={[sz, sz]} />
          <meshBasicMaterial map={haloTex(WARNA_TELUR[jenis] || '#7df9ff')} transparent depthWrite={false} toneMapped={false} />
        </mesh>
      )}
      <m.C gaya={gaya} garis={garis} seed={seed} />
      {aura && <Aura kelas={m.kelas} lebar={m.lebar} tinggi={m.tinggi} />}
    </group>
  );
};

// A summon, the same four beats every time (4 s from `at`): a ring of lit blocks on the ground sized to the creature, the
// thing's blocks rising in a spiral, the creature built from the ground up, one flash in its class colour.
export const Panggil = ({ jenis = 'pijar', p = [0, 0, 0], r = 0, at = 0, warna = '#2f6df6', gaya, garis, t }) => {
  const u = t - at, m = MAKHLUK[jenis];
  if (u < 0 || !m) return null;
  const R = m.lebar * 1.2, H = m.tinggi, kw = KELAS[m.kelas].warna;
  const cincin = Math.min(1, u / 0.6), hilang = u > 3.4 ? Math.max(0, 1 - (u - 3.4) / 0.6) : 1;
  const k = Math.max(0, Math.min(1, (u - 2.0) / 1.2)), kilat = u > 3.2 && u < 4.0 ? 1 - (u - 3.2) / 0.8 : 0, nb = Math.round(12 + H * 3), nc = Math.round(12 + R * 6);
  return (
    <group position={p} rotation={[0, r * Math.PI / 180, 0]}>
      {hilang > 0 && Array.from({ length: nc }, (_, i) => {
        const a = i / nc * Math.PI * 2 + u * 1.6;
        return <K key={'c' + i} p={[Math.sin(a) * R * cincin, 0.06, Math.cos(a) * R * cincin]} s={[0.2 * hilang, 0.08, 0.2 * hilang]} c={warna} rad={0.03} glow={1.8} />;
      })}
      {u > 0.9 && u < 3.0 && Array.from({ length: nb }, (_, i) => {
        const v = Math.min(1, (u - 0.9) / 1.6), a = i * 0.63 + u * 5, rad = R * 0.8 * (1 - v * 0.8), s = (0.16 + H * 0.03) * (1 - Math.max(0, (u - 2.4) / 0.6));
        return <K key={'b' + i} p={[Math.sin(a) * rad, 0.2 + v * H * ((i % 7) / 7), Math.cos(a) * rad]} s={[s, s, s]} c={i % 3 ? kw : warna} rad={0.04} glow={1.4} r={[a, a * 0.7, 0]} />;
      })}
      {k > 0 && <group scale={[0.6 + 0.4 * k, k, 0.6 + 0.4 * k]}><Makhluk jenis={jenis} gaya={gaya} garis={garis} aura={k >= 1} /></group>}
      {kilat > 0 && <pointLight position={[0, H * 0.6, R]} color={kw} intensity={(120 + H * 30) * kilat} distance={14 + H * 2} decay={1.4} />}
      {kilat > 0 && <K p={[0, H * 0.5, 0]} s={[R * 1.4 * kilat + 0.2, H * kilat + 0.2, R * 1.4 * kilat + 0.2]} c="#ffffff" rad={0.5} glow={3 * kilat} />}
    </group>
  );
};

// ---------- Eggs (owner, 13 Dec 2026: "mending dari telur aja deh tiap hewan"). Every creature hatches from one. The shell
// is dark, the markings are the colour of the creature inside, and the class shows before it hatches: Biasa is speckled,
// Rare has one lit band, Legend two, Mythical three and it floats. `retak` 0..1 opens the cracks. ----------
const WARNA_TELUR = { klotok: '#5affd0', lonceng: '#ffcf5a', jala: '#c8ff5a', capit: '#ff7a3c', gesit: '#b6ff5a', cicit: '#ff5a8a', lompat: '#e6ff4a', sengat: '#7df9ff', kokok: '#ff4a4a', pijar: '#ffd23f', pijar2: '#ffd23f', pijar3: '#ffd23f', sebelah: '#7dff8a', rintik: '#9ad7ff', kunci: '#9a9a9a', ompong: '#ffb070', tuts: '#f4f1ec', lapak: '#ff5a4a', kerlip: '#7dff8a',
  stempel: '#ff6b6b', engsel: '#ffd9a0', gudang: '#7df9ff', suar: '#ffffff', karam: '#4fd8ff', detak: '#ff3b3b', pusar: '#ff9a3c', lok: '#3dffa0', layar: '#ff5ad1' };
export const UKURAN_TELUR = { kosong: 1.2, biasa: 0.95, rare: 1.4, legend: 2.1, mythical: 3.3 };
export const dimensiTelur = (jenis = 'pijar') => {
  const samar = jenis === 'pijar' || jenis === 'pijar2' || jenis === 'pijar3';
  const m = MAKHLUK[jenis] || MAKHLUK.pijar, kelas = samar ? 'biasa' : m.kelas;
  const h = UKURAN_TELUR[kelas] || 1;
  return { lebar: h * 0.74, tinggi: h + (kelas === 'mythical' ? 0.62 : 0) };
};
const LAPIS_TELUR = [[0.060, 0.623, 0.16], [0.148, 0.806, 0.16], [0.236, 0.917, 0.16], [0.324, 0.978, 0.16], [0.412, 1.000, 0.16], [0.500, 0.990, 0.16], [0.588, 0.957, 0.16], [0.676, 0.897, 0.16], [0.764, 0.805, 0.16], [0.852, 0.667, 0.16], [0.940, 0.443, 0.16]];
export const Telur = ({ jenis = 'pijar', retak = 0, seed = 0, goyang = 0, terang = 0, mata = 0 }) => {
  // Pijar's egg is the strongest of the seven and does not look it (owner, 13 Dec 2026): small, speckled like a Biasa egg
  // at every stage. Its one tell is a single band that is broken, three short pieces that do not meet.
  const samar = jenis === 'pijar' || jenis === 'pijar2' || jenis === 'pijar3';
  const t = useT(), m = MAKHLUK[jenis] || MAKHLUK.pijar, kelas = samar ? 'biasa' : m.kelas, H = UKURAN_TELUR[kelas] || 1, W = H * 0.74, G = WARNA_TELUR[jenis] || KELAS[kelas].warna, pita = KELAS[kelas].cincin || 0;
  const ny = (0.9 + Math.sin(t * 2.2 + seed) * 0.25) * (1 + terang) + retak * 1.6, layang = kelas === 'mythical' ? 0.5 + Math.sin(t * 1.3 + seed) * 0.12 : 0;
  const gy = Math.sin(t * (6 + goyang * 10) + seed) * (0.03 + goyang * 0.16);
  return (
    <group position={[0, layang, 0]} rotation={[gy * 0.6, 0, gy]}>
      {LAPIS_TELUR.map(([y, w, h], i) => <K key={i} p={[0, y * H, 0]} s={[w * W, h * H * 1.25, w * W]} c="#232a40" rad={Math.min(w * W, h * H * 1.25) * 0.45} />)}
      {/* the class bands */}
      {[4, 2, 6].slice(0, pita).map((li, k) => { const [y, w] = LAPIS_TELUR[li]; return <K key={'pt' + k} p={[0, y * H, 0]} s={[w * W * 1.02, H * 0.035, w * W * 1.02]} c={G} rad={0.02} glow={ny} />; })}
      {samar && [0.4, 2.3, 4.4].map((a0) => { const [y, w] = LAPIS_TELUR[4], rr = w * W * 0.505; return <K key={'gp' + a0} p={[Math.sin(a0) * rr, y * H, Math.cos(a0) * rr]} s={[H * 0.2, H * 0.03, H * 0.03]} c={G} rad={0.01} glow={ny * 0.5} r={[0, a0, 0]} />; })}
      {/* speckles in the colour of what is inside */}
      {Array.from({ length: 9 }, (_, i) => { const a = i * 2.4 + seed, li = 1 + (i % 8), [y, w] = LAPIS_TELUR[li], rr = w * W * 0.505; return <K key={'bt' + i} p={[Math.sin(a) * rr, y * H + ((i * 7) % 5 - 2) * H * 0.02, Math.cos(a) * rr]} s={[H * 0.07, H * 0.07, H * 0.03]} c={G} rad={0.02} glow={ny * 0.7} r={[0, a, 0.78]} />; })}
      {/* cracks: zigzags that open and light up */}
      {retak > 0 && [0, 2.1, 4.2].map((a0, k) => Array.from({ length: 5 }, (_, i) => { const [y, w] = LAPIS_TELUR[2 + i], rr = w * W * 0.51, a = a0 + (i % 2 ? 0.16 : -0.16); if (retak < (k * 0.2 + i * 0.12)) return null; return <K key={k + '|' + i} p={[Math.sin(a) * rr, y * H, Math.cos(a) * rr]} s={[H * 0.03 * (1 + retak), H * 0.16, H * 0.03]} c="#fff8dc" rad={0.01} glow={1.5 + retak * 2} r={[0, a, i % 2 ? 0.6 : -0.6]} />; }))}
      {/* `mata` (0..1): a piece of shell is gone at the front and one yellow eye opens in the dark behind it */}
      {/* the shell is a stack of rounded boxes, so the eye sits on the flat side at 90 degrees, clear of the front crack: turn the egg with `r: -90` to face it to the camera */}
      {mata > 0 && (() => { const [y, w] = LAPIS_TELUR[4], z = w * W * 0.5, e = H * 0.38, kedip = mata >= 1 && (t % 1.3) > 1.2 ? 0.12 : 1, bk = Math.min(1, mata * 1.4) * kedip; return (
        <group rotation={[0, 1.5708, 0]}><group position={[0, y * H, z]} scale={[1, 1, 0.12]}>
          {/* deep boxes squashed flat: K's rounding is capped by the thinnest side, so thin boxes would stay square */}
          <K p={[0, 0, -e * 0.2]} s={[e * 1.4, e * 0.95, e * 0.5]} c="#020203" rad={e * 0.22} />
          <K p={[0, 0, -e * 0.12]} s={[e * 1.08, e * 0.62 * bk + 0.02, e * 0.5]} c="#ffb400" rad={e * 0.22} glow={0.45} />
          <K p={[0, 0, e * 0.3]} s={[e * 0.22, e * 0.58 * bk + 0.02, e * 0.3]} c="#050506" rad={e * 0.09} />
        </group></group>); })()}
      {/* `terang`: the bands glow harder and throw their colour on the ground (teasers, night exteriors) */}
      {terang > 0 && <pointLight position={[0, H * 0.45, W * 0.9]} color={G} intensity={terang * 5 * H} distance={3 + H * 2.5} decay={1.6} />}
      {(pita >= 3 || retak > 0.3) && <pointLight position={[0, H * 0.5, W]} color={G} intensity={(pita >= 3 ? 4 : 0) + retak * 10 * H} distance={4 + H * 3} decay={1.5} />}
      {kelas === 'mythical' && Array.from({ length: 8 }, (_, i) => { const a = i / 8 * Math.PI * 2 + t * 0.6; return <K key={'kl' + i} p={[Math.sin(a) * W * 1.1, H * (0.2 + (i % 4) * 0.2) + Math.sin(t * 1.5 + i) * 0.1, Math.cos(a) * W * 1.1]} s={[0.1, 0.1, 0.1]} c={G} rad={0.03} glow={ny * 1.4} />; })}
    </group>
  );
};

// Hatching (3.2 s from `at`): the egg rocks harder and its cracks open, one flash in the creature's colour, the shell flies
// apart, the creature stands up out of it.
export const Tetas = ({ jenis = 'pijar', p = [0, 0, 0], r = 0, at = 0, gaya, t }) => {
  const u = t - at, m = MAKHLUK[jenis];
  if (!m) return null;
  const H = UKURAN_TELUR[jenis.startsWith('pijar') ? 'biasa' : m.kelas] || 1, G = WARNA_TELUR[jenis] || '#ffffff', pecah = 2.0, kilat = u > pecah - 0.3 && u < pecah + 0.5 ? 1 - Math.abs(u - pecah) / 0.5 : 0, v = u - pecah;
  return (
    <group position={p} rotation={[0, r * Math.PI / 180, 0]}>
      {u < pecah && <Telur jenis={jenis} retak={Math.max(0, u / pecah)} goyang={Math.max(0, u / pecah)} />}
      {u >= pecah && <group scale={Math.min(1, 0.35 + v * 0.9)}><Makhluk jenis={jenis} gaya={v < 0.8 ? 'senang' : gaya} aura={v > 0.8} /></group>}
      {u >= pecah && v < 1.6 && Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2, d = v * (1.6 + (i % 3) * 0.6) * H, y = Math.max(0.06, H * (0.3 + (i % 4) * 0.18) + v * 2.2 * H - v * v * 3.2 * H); return <K key={'ck' + i} p={[Math.sin(a) * (H * 0.3 + d), y, Math.cos(a) * (H * 0.3 + d)]} s={[H * 0.22, H * 0.16, H * 0.05]} c={i % 3 ? '#1a1d2b' : G} rad={0.03} glow={i % 3 ? 0 : 1.2} r={[v * 5 + i, a, v * 3]} />; })}
      {kilat > 0 && <K p={[0, H * 0.5, 0]} s={[H * 1.3 * kilat + 0.1, H * 1.5 * kilat + 0.1, H * 1.3 * kilat + 0.1]} c="#ffffff" rad={0.5} glow={3 * kilat} />}
      {kilat > 0 && <pointLight position={[0, H * 0.6, H]} color={G} intensity={(60 + H * 60) * kilat} distance={8 + H * 4} decay={1.4} />}
    </group>
  );
};
