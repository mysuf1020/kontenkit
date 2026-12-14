// Hobby props with life in them: a cat (sits, walks, sleeps, is carried), fishing rods with a
// floating bobber or a fish on the line, fish, and a sport motorbike. All animated from the frame.
import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import * as THREE from 'three';
import { Sign, canvasTex, geo, mat, shade } from './blocks.jsx';

const useT = () => { const f = useCurrentFrame(); const { fps } = useVideoConfig(); return f / fps; };
// rounded block: position, size, colour, corner radius, rotation, glow
const R = (p, s, c, rad = 0.04, r, glow = 0, key) => <mesh key={key} position={p} rotation={r} geometry={geo(s[0], s[1], s[2], 1, rad)} material={mat(c, 'polos', glow)} castShadow />;

// ---------------------------------------------------------------- cat
// coat: oren (orange tabby, default), abu, hitam (tuxedo), putih, belang (calico), or a hex colour
const CORAK = {
  oren: { b: '#f0a04b', s: '#c66f28', p: '#fbe6c8' },
  abu: { b: '#9ea4ac', s: '#6d737b', p: '#eceef0' },
  hitam: { b: '#2b2b30', s: '#1a1a1e', p: '#f4f2ec' },
  putih: { b: '#f6f3ee', s: '#e2dbcf', p: '#ffffff' },
  belang: { b: '#f6f1e8', s: '#2b2b30', p: '#ffffff', o: '#e8964a' },
  // Bunda's cats: Poni = white with a dark fringe patch on the forehead; Melas = orange tabby with sad droopy brows
  poni: { b: '#f7f4ee', s: '#e3dccf', p: '#ffffff', poni: '#2e2a2a' },
  melas: { b: '#f0a04b', s: '#c66f28', p: '#fbe6c8', sedih: true },
};
// `corak+gps` adds the GPS collar Ayah built (black band, a small box with a blinking red light)
const corakOf = (c) => {
  const [n, tag] = String(c || 'oren').split('+');
  const K = CORAK[n] || { b: n, s: shade(n, 0.72), p: '#fbf3e6' };
  return tag === 'gps' ? { ...K, gps: true } : K;
};

const Mata = ({ x, y, z, tutup }) => (tutup
  ? R([x, y, z], [0.075, 0.014, 0.01], '#2a1d18', false)
  : <group>
      {R([x, y, z], [0.078, 0.086, 0.01], '#9fd46a', 0.02)}
      {R([x, y, z + 0.006], [0.026, 0.072, 0.01], '#141014', false)}
      {R([x + 0.018, y + 0.022, z + 0.012], [0.018, 0.018, 0.006], '#ffffff', false, undefined, 0.6)}
    </group>);

// head facing +z, centred on its own origin
const KepalaKucing = ({ K, t, seed, tidur }) => {
  const kedip = tidur || (t * 1.3 + seed) % 3.7 < 0.12;
  const kuping = (t + seed) % 5 < 0.18 ? 0.35 : 0;
  return (
    <group>
      {R([0, 0, 0], [0.38, 0.3, 0.32], K.b, 0.11)}
      {K.o && R([-0.09, 0.07, 0.02], [0.18, 0.15, 0.3], K.o, 0.07)}
      {R([0, -0.06, 0.15], [0.17, 0.1, 0.06], K.p, 0.04)}
      {R([0, -0.015, 0.182], [0.045, 0.032, 0.02], '#ea7d93', 0.012)}
      {R([0, -0.085, 0.18], [0.05, 0.012, 0.01], '#5a3a34', false)}
      <Mata x={-0.085} y={0.035} z={0.162} tutup={kedip} />
      <Mata x={0.085} y={0.035} z={0.162} tutup={kedip} />
      {/* sad, pleading brows: inner ends raised */}
      {K.sedih && [-1, 1].map((sx) => R([sx * 0.085, 0.098, 0.168], [0.08, 0.018, 0.01], '#5a3a26', false, [0, 0, -sx * 0.45], 0, 'br' + sx))}
      {K.poni && R([0.02, 0.1, 0.12], [0.24, 0.1, 0.1], K.poni, 0.04, [0, 0, -0.15])}
      {[-1, 1].map((sx) => [0.02, -0.02].map((dy) => (
        <mesh key={sx + '' + dy} position={[sx * 0.15, -0.05 + dy, 0.17]} rotation={[0, 0, sx * dy * 6]} geometry={geo(0.15, 0.007, 0.006, 1, false)} material={mat('#ffffff', 'polos', 0.3)} />
      )))}
      {[-1, 1].map((sx) => (
        <group key={'k' + sx} position={[sx * 0.11, 0.17, -0.01]} rotation={[0, 0, sx * (-0.28 - (sx > 0 ? kuping : 0))]}>
          {R([0, 0.04, 0], [0.11, 0.12, 0.06], K.b, 0.025)}
          {R([0, 0.035, 0.032], [0.06, 0.07, 0.01], '#f3a7b5', false)}
        </group>
      ))}
      {!K.o && !K.poni && [-0.06, 0, 0.06].map((x) => R([x, 0.13, 0.02], [0.03, 0.04, 0.26], K.s, 0.01, undefined, 0, 'st' + x))}
      {K.gps && <group position={[0, -0.17, 0]}>
        {R([0, 0, 0], [0.3, 0.05, 0.28], '#1d1d22', 0.02)}
        {R([0, -0.04, 0.15], [0.09, 0.07, 0.05], '#2b2d33', 0.015)}
        {R([0, -0.04, 0.178], [0.025, 0.025, 0.01], '#ff3030', false, undefined, (t * 2 % 1) < 0.5 ? 2.5 : 0.2)}
      </group>}
    </group>
  );
};

const Ekor = ({ K, t, seed, n = 6, up = 1 }) => {
  // a chain of segments, each bent a little more, the whole tail swaying
  let el = <group />;
  for (let i = n - 1; i >= 0; i--) {
    const bend = 0.22 * up + Math.sin(t * 2.2 + seed - i * 0.5) * 0.16;
    el = (
      <group position={[0, i ? 0.085 : 0, 0]} rotation={[bend * 0.6, 0, bend * 0.5]}>
        {R([0, 0.045, 0], [0.065, 0.1, 0.065], i % 2 && !K.o ? K.s : K.b, 0.03)}
        {el}
      </group>
    );
  }
  return el;
};

export const Kucing = ({ corak, gaya = 'duduk', seed = 0 }) => {
  const t = useT(), K = corakOf(corak);
  if (gaya === 'tidur') {
    const napas = 1 + Math.sin(t * 2) * 0.025;
    return (
      <group>
        <group scale={[1, napas, 1]}>
          {R([0, 0.13, 0], [0.62, 0.26, 0.42], K.b, 0.12)}
          {K.o && R([0.12, 0.2, 0], [0.3, 0.14, 0.4], K.o, 0.07)}
          {!K.o && [-0.15, 0, 0.15].map((x) => R([x, 0.22, 0], [0.05, 0.08, 0.43], K.s, 0.02, undefined, 0, x))}
        </group>
        <group position={[-0.28, 0.17, 0.1]} rotation={[0, 0.5, 0.25]}><KepalaKucing K={K} t={t} seed={seed} tidur /></group>
        {/* tail wrapped around the front */}
        {R([0.05, 0.05, 0.22], [0.55, 0.08, 0.08], K.b, 0.04, [0, 0.15, 0])}
        {R([-0.17, 0.06, 0.25], [0.1, 0.07, 0.1], K.p, 0.03)}
      </group>
    );
  }
  if (gaya === 'jalan' || gaya === 'berdiri') {
    // berdiri: the walking body standing still (before setting off / after arriving)
    const sw = gaya === 'berdiri' ? 0 : Math.sin(t * 9 + seed);
    return (
      <group>
        {R([0, 0.36, 0], [0.32, 0.26, 0.6], K.b, 0.11)}
        {R([0, 0.3, 0.06], [0.22, 0.1, 0.4], K.p, 0.05)}
        {!K.o && [-0.15, 0, 0.15].map((z) => R([0, 0.49, z], [0.33, 0.03, 0.06], K.s, 0.01, undefined, 0, z))}
        {K.o && R([0.08, 0.45, -0.08], [0.2, 0.12, 0.3], K.o, 0.05)}
        {[[0.1, 0.22, 1], [-0.1, 0.22, -1], [0.1, -0.2, -1], [-0.1, -0.2, 1]].map(([x, z, ph], i) => (
          <group key={i} position={[x, 0.3, z]} rotation={[sw * 0.45 * ph, 0, 0]}>
            {R([0, -0.13, 0], [0.09, 0.26, 0.09], K.b, 0.035)}
            {R([0, -0.255, 0.015], [0.1, 0.05, 0.12], K.p, 0.02)}
          </group>
        ))}
        <group position={[0, 0.55 + Math.abs(sw) * 0.015, 0.36]}><KepalaKucing K={K} t={t} seed={seed} /></group>
        <group position={[0, 0.45, -0.3]} rotation={[-0.5, 0, 0]}><Ekor K={K} t={t} seed={seed} up={0.4} /></group>
      </group>
    );
  }
  // duduk (sitting), also how a carried cat sits in the arms
  const napas = 1 + Math.sin(t * 2.4 + seed) * 0.015;
  return (
    <group>
      <group scale={[1, napas, 1]}>
        {R([0, 0.2, -0.03], [0.36, 0.38, 0.4], K.b, 0.13)}
        {R([0, 0.22, 0.165], [0.22, 0.28, 0.04], K.p, 0.06)}
        {K.o && R([0.1, 0.27, -0.06], [0.2, 0.22, 0.32], K.o, 0.07)}
        {K.o && R([-0.11, 0.18, -0.1], [0.16, 0.2, 0.26], K.s, 0.06)}
        {!K.o && [0.16, 0.26, 0.36].map((y) => R([0, y, -0.06], [0.37, 0.035, 0.3], K.s, 0.01, undefined, 0, y))}
        {[-1, 1].map((sx) => R([sx * 0.16, 0.1, -0.06], [0.12, 0.2, 0.28], K.b, 0.06, undefined, 0, 'h' + sx))}
        {[-1, 1].map((sx) => <group key={'f' + sx}>{R([sx * 0.075, 0.11, 0.13], [0.09, 0.22, 0.09], K.b, 0.035)}{R([sx * 0.075, 0.025, 0.15], [0.1, 0.05, 0.11], K.p, 0.02)}</group>)}
      </group>
      <group position={[0, 0.53, 0.04]} rotation={[0, Math.sin(t * 0.7 + seed) * 0.25, Math.sin(t * 0.5 + seed) * 0.06]}><KepalaKucing K={K} t={t} seed={seed} /></group>
      <group position={[0.15, 0.05, -0.2]} rotation={[-1.2, 0.4, 0]}><Ekor K={K} t={t} seed={seed} /></group>
    </group>
  );
};

// ---------------------------------------------------------------- fish
// jenis: mas (golden carp, default), nila (grey tilapia), lele (catfish); body along +x, head at +x
const IKAN = { mas: ['#f2a23a', '#ffd27a', '#d9772a'], nila: ['#8d9aa6', '#d9dee2', '#5f6b75'], lele: ['#4a4a44', '#8a8a7e', '#2c2c28'] };
export const IkanModel = ({ jenis = 'mas', flap = 0 }) => {
  const [b, p, s] = IKAN[jenis] || IKAN.mas;
  return (
    <group>
      {R([0, 0, 0], [0.42, 0.2, 0.11], b, 0.07)}
      {R([0, -0.05, 0], [0.36, 0.08, 0.115], p, 0.03)}
      {R([0.22, 0, 0], [0.12, 0.16, 0.1], b, 0.05)}
      {[0.03, 0.12, -0.06].map((x) => R([x, 0.03, 0.0], [0.04, 0.14, 0.117], s, 0.01, undefined, 0, x))}
      {[1, -1].map((sz) => <group key={sz}>{R([0.23, 0.035, sz * 0.052], [0.035, 0.035, 0.01], '#ffffff', 0.01)}{R([0.237, 0.035, sz * 0.057], [0.018, 0.018, 0.008], '#111111', false)}</group>)}
      {R([0.06, 0.12, 0], [0.18, 0.06, 0.02], s, 0.01, [0, 0, -0.2])}
      {jenis === 'lele' && [1, -1].map((sz) => R([0.31, -0.03, sz * 0.04], [0.14, 0.01, 0.01], s, false, [0, sz * 0.4, -0.3], 0, 'k' + sz))}
      <group position={[-0.22, 0, 0]} rotation={[0, flap, 0]}>
        {R([-0.07, 0.05, 0], [0.12, 0.09, 0.02], s, 0.02, [0, 0, 0.5])}
        {R([-0.07, -0.05, 0], [0.12, 0.09, 0.02], s, 0.02, [0, 0, -0.5])}
      </group>
    </group>
  );
};
// held: hanging by the tail from the hand, flapping now and then
export const Ikan = ({ jenis, gaya = 'gantung', seed = 0 }) => {
  const t = useT(), kibas = (t + seed) % 2.2 < 0.6 ? Math.sin(t * 22) * 0.5 : Math.sin(t * 3) * 0.08;
  if (gaya === 'tergeletak') return <group position={[0, 0.06, 0]} rotation={[Math.PI / 2, 0, 0]}><IkanModel jenis={jenis} flap={kibas * 0.4} /></group>;
  return <group rotation={[0, 0, Math.PI / 2 + kibas * 0.25]} position={[0, -0.33, 0]}><IkanModel jenis={jenis} flap={kibas} /></group>;
};
// a fish leaping out of the water every few seconds (benda on the water surface, gaya 'lompat')
export const IkanLompat = ({ jenis, seed = 0, tiap = 3.4 }) => {
  const t = useT(), k = ((t + seed) % tiap) / 0.7;
  if (k > 1) return null;
  const x = (k - 0.5) * 0.9, y = Math.sin(k * Math.PI) * 0.75 - 0.05;
  return <group position={[x, y, 0]} rotation={[0, 0, -(k - 0.5) * 2.2]}><IkanModel jenis={jenis} flap={Math.sin(t * 25) * 0.4} /></group>;
};

// ---------------------------------------------------------------- fishing rod
// Built in an upright frame (the arm's rotation is cancelled in Char.jsx), facing +z.
// gaya 'tunggu': cast out, rod leaning forward, line straight down into the water to a bobbing float.
// gaya 'strike': rod pulled up and bent, a fish fighting at the end of a short line.
export const Pancing = ({ c, gaya = 'tunggu', jenis, seed = 0, panjangTali = 3.35 }) => {
  const t = useT(), strike = gaya === 'strike', bawa = gaya === 'bawa';
  // bawa (just carrying it): rod up and a little back, a short line with the float at its end
  const a = strike ? -0.15 + Math.sin(t * 9) * 0.05 : bawa ? -0.12 : 0.95, L = 2.4;
  const rod = c || '#22324a';
  const bend = strike ? 0.55 + Math.sin(t * 9) * 0.12 : bawa ? 0.03 : 0.08;
  const base = [0, Math.cos(a) * L * 0.62, Math.sin(a) * L * 0.62];
  const tipA = a + bend, L2 = L * 0.38;
  const tip = [0, base[1] + Math.cos(tipA) * L2, base[2] + Math.sin(tipA) * L2];
  const tali = strike ? 1.25 : bawa ? 0.45 : panjangTali;
  const bob = strike || bawa ? 0 : Math.sin(t * 2.2 + seed) * 0.03 + ((t + seed) % 6 < 0.25 ? -0.08 : 0);
  return (
    <group>
      {/* grip, reel with its turning handle, butt behind the hand */}
      <group rotation={[a, 0, 0]}>
        {R([0, -0.12, 0], [0.07, 0.42, 0.07], '#c49a6c', 0.02)}
        {R([0, 0.12, -0.08], [0.13, 0.13, 0.12], '#3a3d44', 0.04)}
        <group position={[0.08, 0.12, -0.08]} rotation={[t * (strike ? 14 : 0), 0, 0]}>{R([0.02, 0.06, 0], [0.02, 0.12, 0.02], '#9aa0a8', false)}</group>
        {R([0, L * 0.31, 0], [0.04, L * 0.62, 0.04], rod, false)}
        {[0.35, 0.7, 1.05, 1.4].map((y) => R([0, y, -0.03], [0.05, 0.03, 0.05], '#c9ced6', 0.01, undefined, 0, y))}
      </group>
      <group position={base} rotation={[tipA, 0, 0]}>{R([0, L2 / 2, 0], [0.026, L2, 0.026], rod, false)}</group>
      {R([0, tip[1] - tali / 2, tip[2]], [0.012, tali, 0.012], '#eeeeee', false)}
      {strike
        ? <group position={[0, tip[1] - tali - 0.05, tip[2]]}><Ikan jenis={jenis} seed={seed} /></group>
        : <group position={[0, tip[1] - tali + bob, tip[2]]}>
            {R([0, 0.05, 0], [0.09, 0.09, 0.09], '#e8403a', 0.04)}
            {R([0, 0.105, 0], [0.065, 0.035, 0.065], '#ffffff', 0.015)}
            {R([0, 0.16, 0], [0.02, 0.08, 0.02], '#ffe14a', false, undefined, 0.4)}
          </group>}
    </group>
  );
};

// ---------------------------------------------------------------- sport motorbike
// Faces +x like the scooter. Rider: at [x - 0.3, z, 1.28, 90] with action 'ngebut'.
const BAN = new THREE.CylinderGeometry(0.46, 0.46, 0.26, 28);
const VELG = new THREE.CylinderGeometry(0.3, 0.3, 0.27, 24);
const CAKRAM = new THREE.CylinderGeometry(0.2, 0.2, 0.29, 20);
export const MotorSport = ({ c = '#c42a2a', time, sorot = true, nomor = '05', plat = 'B 2005 BM' }) => {
  const night = time === 'malam', hitam = '#16171b', abu = '#3a3d45', perak = '#c3c8cf', emas = '#d8a23a';
  return (
    <group>
      {[-1.15, 1.2].map((x) => (
        <group key={x} position={[x, 0.46, 0]}>
          <group rotation={[Math.PI / 2, 0, 0]}>
            <mesh geometry={BAN} material={mat(hitam, 'polos')} castShadow />
            <mesh geometry={VELG} material={mat(c, 'polos')} />
            <mesh geometry={CAKRAM} material={mat(perak, 'polos')} />
          </group>
          {[0, 1, 2, 3, 4].map((i) => <mesh key={i} rotation={[0, 0, i * Math.PI * 2 / 5]} position={[0, 0, 0.14]} geometry={geo(0.04, 0.5, 0.02, 1, false)} material={mat(hitam, 'polos')} />)}
        </group>
      ))}
      {/* gold upside-down fork, short front fender */}
      {[1, -1].map((sd) => R([1.0, 0.95, sd * 0.16], [0.09, 1.1, 0.09], emas, 0.03, [0, 0, 0.42], 0, 'g' + sd))}
      {R([1.2, 0.98, 0], [0.5, 0.06, 0.24], c, 0.03)}
      {/* nose fairing with twin LED eyes, tinted screen, clip-on bars and mirrors */}
      {R([0.85, 1.38, 0], [0.62, 0.42, 0.56], c, 0.14, [0, 0, -0.25])}
      {[0.14, -0.14].map((z) => R([1.13, 1.32, z], [0.06, 0.06, 0.18], '#e9f6ff', 0.02, [0, 0, -0.25], night ? 2.6 : 0.6, 'l' + z))}
      {R([0.68, 1.66, 0], [0.32, 0.2, 0.44], '#2a3340', 0.06, [0, 0, -0.6])}
      {[1, -1].map((sd) => <group key={'b' + sd}>{R([0.62, 1.48, sd * 0.36], [0.1, 0.06, 0.26], hitam, 0.02)}{R([0.68, 1.68, sd * 0.38], [0.04, 0.22, 0.04], hitam, false)}{R([0.7, 1.8, sd * 0.44], [0.06, 0.08, 0.16], hitam, 0.02)}</group>)}
      {/* tank with a white racing stripe and number, side panels */}
      {R([0.2, 1.38, 0], [0.8, 0.42, 0.6], c, 0.16)}
      {R([0.2, 1.6, 0], [0.82, 0.03, 0.14], '#fbfaf5', 0.01)}
      {[1, -1].map((sd) => R([0.35, 0.95, sd * 0.25], [1.0, 0.5, 0.08], c, 0.05, [0, 0, -0.1], 0, 's' + sd))}
      {[1, -1].map((sd) => R([0.38, 1.0, sd * 0.295], [0.8, 0.05, 0.02], '#fbfaf5', 0.01, [0, 0, -0.1], 0, 'w' + sd))}
      {[1, -1].map((sd) => <Sign key={'n' + sd} p={[0.15, 0.92, sd * 0.3]} r={[0, sd > 0 ? 0 : Math.PI, 0]} w={0.36} h={0.3} text={nomor} bg="#fbfaf5" fg={c} size={0.75} />)}
      {/* engine block and frame, chain, swingarm */}
      {R([0.25, 0.68, 0], [0.7, 0.5, 0.42], abu, 0.06)}
      {[0.08, 0.2, 0.32].map((y, i) => R([0.25, 0.5 + y, 0], [0.72, 0.03, 0.44], perak, 0.01, undefined, 0, 'f' + i))}
      {R([-0.55, 0.6, 0.18], [1.2, 0.1, 0.08], perak, 0.03, [0, 0, 0.12])}
      {R([-0.55, 0.62, -0.18], [1.2, 0.1, 0.08], perak, 0.03, [0, 0, 0.12])}
      {/* split seats, raised tail with the light, short upswept exhaust, plate */}
      {R([-0.35, 1.3, 0], [0.6, 0.14, 0.48], hitam, 0.06)}
      {R([-0.9, 1.42, 0], [0.75, 0.28, 0.46], c, 0.1, [0, 0, -0.15])}
      {R([-0.8, 1.58, 0], [0.36, 0.08, 0.36], hitam, 0.04, [0, 0, -0.15])}
      {R([-1.28, 1.48, 0], [0.06, 0.08, 0.3], '#ff3030', 0.02, undefined, night ? 2 : 0.5)}
      {R([-0.55, 0.62, 0.3], [0.6, 0.2, 0.2], perak, 0.08, [0, 0, 0.35])}
      {R([-0.85, 0.76, 0.3], [0.08, 0.18, 0.18], hitam, 0.02)}
      <Sign p={[-1.32, 1.12, 0]} r={[0, -Math.PI / 2, 0]} w={0.5} h={0.18} text={plat} bg="#15161a" fg="#f2f2f2" size={0.55} />
      {R([0.5, 0.3, -0.25], [0.05, 0.4, 0.05], abu, false, [0.5, 0, 0])}
      {night && sorot && <pointLight position={[1.6, 1.3, 0]} color="#eef6ff" intensity={10} distance={8} decay={1.6} />}
    </group>
  );
};

// ripples spreading on water (a float that moves, a fish that jumped): rings that grow and fade
const CINCIN = new THREE.RingGeometry(0.85, 1, 28);
export const Riak = ({ p, tiap = 1.6, seed = 0, besar = 1 }) => {
  const t = useT();
  return [0, 0.5].map((d) => {
    const k = ((t + seed + d * tiap) % tiap) / tiap;
    return (
      <mesh key={d} position={p} rotation={[-Math.PI / 2, 0, 0]} scale={0.1 + k * 0.6 * besar} geometry={CINCIN}>
        <meshBasicMaterial color="#e6f2f6" transparent opacity={(1 - k) * 0.55} depthWrite={false} />
      </mesh>
    );
  });
};

// ---------------------------------------------------------------- cigarette
// Built upright (the arm's rotation is cancelled in Char.jsx): a stick pointing forward out of the
// fingers, a glowing ember that brightens on a drag (`isap` 0..1), smoke puffs curling up from the tip.
export const Rokok = ({ isap = 0, seed = 0 }) => {
  const t = useT();
  return (
    <group position={[0, 0.02, 0.08]} scale={1.6}>
      {/* stick across the fingers: filter toward the body (-x), ember outward (+x) */}
      {R([0.02, 0, 0], [0.16, 0.035, 0.035], '#f6f3ec', false)}
      {R([-0.085, 0, 0], [0.05, 0.037, 0.037], '#d9893a', false)}
      {R([0.11, 0, 0], [0.02, 0.036, 0.036], '#ff6a2a', false, undefined, 1.2 + isap * 3)}
      {[0, 1, 2, 3].map((i) => {
        const k = ((t * 0.45 + seed + i / 4) % 1);
        return (
          <mesh key={i} position={[0.12 + Math.sin(k * 7 + i) * 0.06, 0.05 + k * 0.7, Math.cos(k * 5 + i) * 0.04]} scale={0.04 + k * 0.1}>
            <sphereGeometry args={[1, 8, 6]} />
            <meshBasicMaterial color="#e9ecef" transparent opacity={(1 - k) * 0.45} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};
// a puff of smoke breathed out sideways and up from the mouth (never across the face) after a drag (`k` 0..1 through the exhale)
export const Hembus = ({ k }) => (
  <group>
    {[0, 1, 2].map((i) => {
      const q = Math.min(1, Math.max(0, k * 1.3 - i * 0.15));
      if (q <= 0 || q >= 1) return null;
      return (
        <mesh key={i} position={[0.15 + q * 0.75 + i * 0.06, 0.05 + q * 0.7 + i * 0.05, 0.12 + q * 0.2]} scale={0.05 + q * 0.13}>
          <sphereGeometry args={[1, 10, 8]} />
          <meshBasicMaterial color="#eef0f2" transparent opacity={(1 - q) * 0.38} depthWrite={false} />
        </mesh>
      );
    })}
  </group>
);

// ---------------------------------------------------------------- laptop
// Ayah's laptop. `buka`: open, the screen facing its user (-z side of this group faces the person),
// lines of code scrolling; otherwise closed. The lid's back carries a "</>" sticker.
let LAYAR_KODE = null;
const kodeTex = (...a) => { const t = canvasTex(...a); t.wrapT = THREE.RepeatWrapping; return t; };
const layarKode = () => LAYAR_KODE || (LAYAR_KODE = kodeTex(256, 168, (g, w, h) => {
  g.fillStyle = '#1b1f2a'; g.fillRect(0, 0, w, h);
  const warna = ['#7fd1a0', '#79b8ff', '#f2c14e', '#e6e6e6', '#c792ea'];
  for (let i = 0; i < 22; i++) {
    const y = 8 + i * 7.4, x = 10 + ((i * 7) % 4) * 12;
    let cx = x;
    for (let j = 0; j < 1 + (i * 5) % 4; j++) { const len = 14 + ((i * 13 + j * 7) % 40); g.fillStyle = warna[(i + j) % warna.length]; g.fillRect(cx, y, len, 3.5); cx += len + 6; }
  }
}, false));
// Map screens for the GPS story: the long komplek street, the crossroads, our house (blue), Mom's house 13 doors on
// (pink), Papi's house up the cross street (green). peta1 = the red dot walks home -> Mom; peta2 = Mom -> Papi;
// rute = a week of routes: red lines joining the three houses, stops marked.
const RUMAH = { [0]: [34, 92], [1]: [206, 92], [2]: [164, 46] };
const JALUR = { peta1: [[34, 104], [150, 104], [206, 104], [206, 92]], peta2: [[206, 104], [150, 104], [150, 46], [164, 46]] };
const PETA = {};
const petaTex = (mode) => PETA[mode] || (PETA[mode] = canvasTex(256, 168, (g, w, h) => {
  g.fillStyle = '#e9efe4'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#ffffff'; g.fillRect(0, 98, w, 12); g.fillRect(144, 0, 12, h);
  g.fillStyle = '#d6dccf'; for (let i = 0; i < 14; i++) { g.fillRect(14 + i * 17, 80, 12, 12); g.fillRect(14 + i * 17, 116, 12, 12); }
  const lbl = (i, c, txt) => { const [x, y] = RUMAH[i]; g.fillStyle = c; g.fillRect(x - 9, y - 12, 18, 16); g.fillStyle = '#1b1f2a'; g.font = 'bold 11px sans-serif'; g.textAlign = 'center'; g.fillText(txt, x, y - 16); };
  lbl(0, '#2f6df6', 'RUMAH'); lbl(1, '#f0a9bf', 'MOM'); lbl(2, '#5fae5f', 'PAPI');
  if (mode === 'rute') {
    g.strokeStyle = 'rgba(230,40,40,0.85)'; g.lineWidth = 4; g.lineJoin = 'round';
    for (const k of ['peta1', 'peta2']) { g.beginPath(); JALUR[k].forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); }
    g.beginPath(); [[164, 46], [150, 46], [150, 104], [34, 104], [34, 92]].forEach(([x, y], i) => (i ? g.lineTo(x, y + 3) : g.moveTo(x, y + 3))); g.stroke();
  }
  g.fillStyle = '#1b1f2a'; g.fillRect(0, 0, w, 14); g.fillStyle = '#7fd1a0'; g.font = 'bold 10px monospace'; g.textAlign = 'left'; g.fillText(mode === 'rute' ? 'UNIT SATU - 7 HARI' : 'UNIT SATU - LIVE', 6, 10);
}, false));
const titikDi = (path, k) => {
  const seg = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i][0], p[1] - path[i][1]));
  let d = k * seg.reduce((a, b) => a + b, 0);
  for (let i = 0; i < seg.length; i++) { if (d <= seg[i]) { const u = d / seg[i]; return [path[i][0] + (path[i + 1][0] - path[i][0]) * u, path[i][1] + (path[i + 1][1] - path[i][1]) * u]; } d -= seg[i]; }
  return path[path.length - 1];
};
const pxKe = ([x, y]) => [(x / 256 - 0.5) * 0.7, (0.5 - y / 168) * 0.45];
const LayarPeta = ({ mode, t }) => {
  const k = Math.min(1, Math.max(0, (t - 0.4) / 3.2)), kk = k * k * (3 - 2 * k);
  const dots = mode === 'rute' ? [RUMAH[0], RUMAH[1], RUMAH[2]] : [titikDi(JALUR[mode] || JALUR.peta1, kk)];
  return (
    <group>
      <mesh><planeGeometry args={[0.7, 0.45]} /><meshBasicMaterial map={petaTex(mode)} toneMapped={false} /></mesh>
      {dots.map((d, i) => { const [x, y] = pxKe(d); const p = 1 + 0.3 * Math.sin(t * 6 + i); return (
        <mesh key={i} position={[x, y, 0.003]} scale={p}><circleGeometry args={[0.018, 16]} /><meshBasicMaterial color="#e62828" toneMapped={false} /></mesh>); })}
    </group>
  );
};
// 'grafik' (series keluarga ep2): Ayah's fish-activity curve over the day, peaking at 10.15
let GRAFIK = null;
const grafikTex = () => GRAFIK || (GRAFIK = canvasTex(256, 168, (g, w, h) => {
  g.fillStyle = '#1b1f2a'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#7fd1a0'; g.font = 'bold 10px monospace'; g.textAlign = 'left'; g.fillText('AKTIVITAS IKAN - SABTU', 8, 13);
  g.strokeStyle = '#3a4152'; g.lineWidth = 1;
  for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(20, 30 + i * 28); g.lineTo(w - 10, 30 + i * 28); g.stroke(); }
  g.strokeStyle = '#79b8ff'; g.lineWidth = 3; g.beginPath();
  for (let x = 20; x <= w - 10; x += 2) { const u = (x - 20) / (w - 30), y = 140 - 100 * Math.exp(-Math.pow((u - 0.6) / 0.16, 2)) - 10 * Math.sin(u * 9); x === 20 ? g.moveTo(x, y) : g.lineTo(x, y); }
  g.stroke();
  const px = 20 + 0.6 * (w - 30);
  g.strokeStyle = '#f2c14e'; g.setLineDash([4, 3]); g.beginPath(); g.moveTo(px, 26); g.lineTo(px, 150); g.stroke(); g.setLineDash([]);
  g.fillStyle = '#f2c14e'; g.font = 'bold 16px monospace'; g.textAlign = 'center'; g.fillText('10.15', px, 24 + 0);
  g.fillStyle = '#9aa0aa'; g.font = '9px monospace'; ['06', '08', '10', '12', '14'].forEach((s, i) => g.fillText(s, 20 + i * (w - 30) / 4, 162));
}, false));
export const Laptop = ({ buka = true, glow = 0.9, layar }) => {
  const t = useT();
  if (buka && layar === 'grafik') return (
    <group>
      {R([0, 0.02, 0], [0.78, 0.04, 0.52], '#9aa0aa', 0.015)}
      {R([0, 0.043, 0.07], [0.68, 0.006, 0.26], '#2a2d33', false)}
      <group position={[0, 0.04, 0.26]} rotation={[0.25, 0, 0]}><group position={[0, 0.26, 0]}>
        {R([0, 0, 0], [0.78, 0.52, 0.03], '#9aa0aa', 0.015)}
        <mesh position={[0, 0, -0.017]} rotation={[0, Math.PI, 0]}><planeGeometry args={[0.7, 0.45]} /><meshBasicMaterial map={grafikTex()} toneMapped={false} /></mesh>
        <Sign p={[0, 0, 0.018]} w={0.2} h={0.13} text="</>" bg="#2f6df6" fg="#ffffff" size={0.7} />
      </group></group>
    </group>
  );
  const peta = layar && layar !== 'kode' && layar !== 'tutup' && layar !== 'buka';
  const tex = layarKode(); if (!peta) tex.offset.y = buka ? -(t * 0.08 % 1) : 0;
  return (
    <group>
      {R([0, 0.02, 0], [0.78, 0.04, 0.52], '#9aa0aa', 0.015)}
      {buka && R([0, 0.043, 0.07], [0.68, 0.006, 0.26], '#2a2d33', false)}
      {buka && R([0, 0.043, -0.16], [0.22, 0.006, 0.12], '#7d838d', false)}
      <group position={[0, 0.04, 0.26]} rotation={[buka ? 0.25 : -Math.PI / 2, 0, 0]}>
        <group position={[0, 0.26, 0]}>
          {R([0, 0, 0], [0.78, 0.52, 0.03], '#9aa0aa', 0.015)}
          {buka && (peta
            ? <group position={[0, 0, -0.017]} rotation={[0, Math.PI, 0]}><LayarPeta mode={layar} t={t} /></group>
            : <mesh position={[0, 0, -0.017]} rotation={[0, Math.PI, 0]}><planeGeometry args={[0.7, 0.45]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>)}
          <Sign p={[0, 0, 0.018]} w={0.2} h={0.13} text="</>" bg="#2f6df6" fg="#ffffff" size={0.7} />
        </group>
      </group>
    </group>
  );
};

// ---------------------------------------------------------------- fishing contest (series keluarga, episode 2)
// Ayah's laminated table (printed, glossy plastic edge): the hours fish feed, water temperature, wind, air pressure;
// the 10.15 row marked yellow. gaya 'lingkar': 10.15 circled twice in red marker. A flat card in the xy plane facing +z
// (as benda lying on something: r [-90, 0, 0]).
const TABEL = {};
const tabelTex = (lingkar) => TABEL[lingkar ? 1 : 0] || (TABEL[lingkar ? 1 : 0] = canvasTex(384, 272, (g, w, h) => {
  g.fillStyle = '#fbfaf5'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#2f6df6'; g.fillRect(0, 0, w, 40);
  g.fillStyle = '#ffffff'; g.font = 'bold 22px sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle';
  g.fillText('JAM IKAN MAKAN', 14, 21);
  g.font = 'bold 14px sans-serif'; g.textAlign = 'right'; g.fillText('2 THN', w - 12, 21);
  const cols = [[14, 'JAM'], [104, 'SUHU'], [194, 'ANGIN'], [290, 'hPa']];
  g.fillStyle = '#1b1f2a'; g.font = 'bold 15px sans-serif'; g.textAlign = 'left';
  cols.forEach(([x, s]) => g.fillText(s, x, 56));
  const rows = [['06.00', '27.1', 'TL 2', '1009'], ['07.00', '27.6', 'TL 2', '1010'], ['08.00', '28.3', 'T 3', '1010'], ['09.00', '28.9', 'T 3', '1011'],
    ['10.15', '29.4', 'T 2', '1011'], ['11.00', '30.2', 'TG 4', '1010'], ['12.00', '31.0', 'TG 4', '1009']];
  rows.forEach((r, i) => {
    const y = 80 + i * 26;
    if (r[0] === '10.15') { g.fillStyle = '#ffd84a'; g.fillRect(6, y - 12, w - 12, 24); }
    g.fillStyle = i % 2 ? '#e8eefc' : 'rgba(0,0,0,0)'; if (r[0] !== '10.15' && i % 2) g.fillRect(6, y - 12, w - 12, 24);
    g.fillStyle = '#1b1f2a'; g.font = (r[0] === '10.15' ? 'bold ' : '') + '16px monospace';
    r.forEach((s, j) => g.fillText(s, cols[j][0], y + 1));
  });
  g.strokeStyle = '#c9d3e6'; g.lineWidth = 1.5;
  [94, 184, 280].forEach((x) => { g.beginPath(); g.moveTo(x, 46); g.lineTo(x, h - 8); g.stroke(); });
  if (lingkar) {
    g.strokeStyle = '#e02a2a'; g.lineWidth = 4;
    for (const [rx, ry, rot] of [[62, 19, -0.06], [68, 22, 0.05]]) { g.beginPath(); g.ellipse(44, 80 + 4 * 26 + 1, rx, ry, rot, 0, Math.PI * 2); g.stroke(); }
  }
}, false));
export const Tabel = ({ gaya }) => (
  <group>
    {/* the laminate: a slightly larger clear, glossy sheet round the printed card */}
    <mesh position={[0, 0, -0.004]} geometry={geo(0.58, 0.42, 0.008, 1, 0.02)} castShadow><meshStandardMaterial color="#eef4fb" roughness={0.15} metalness={0.05} /></mesh>
    <mesh position={[0, 0, 0.002]}><planeGeometry args={[0.54, 0.38]} /><meshStandardMaterial map={tabelTex(gaya === 'lingkar')} roughness={0.2} /></mesh>
  </group>
);
// marker pen (black barrel, blue cap) and a stick thermometer (glass, red column, a clip): both along +y
export const Spidol = () => (
  <group>
    {R([0, 0, 0], [0.05, 0.2, 0.05], '#1d1e22', 0.02)}
    {R([0, 0.12, 0], [0.056, 0.07, 0.056], '#2f6df6', 0.02)}
  </group>
);
export const Termometer = () => (
  <group>
    {R([0, 0.05, 0], [0.035, 0.34, 0.035], '#e9f2f8', 0.015)}
    {R([0, 0.02, 0.012], [0.012, 0.22, 0.01], '#e02a2a', false)}
    {R([0, -0.13, 0], [0.05, 0.05, 0.05], '#e02a2a', 0.022)}
    {R([0, 0.2, 0], [0.045, 0.05, 0.045], '#2f6df6', 0.015)}
  </group>
);
// a plastic bucket with water; gaya 'penuh' = several fish, 'satu' = one tiny fish, otherwise just water
export const Ember = ({ c = '#2f6df6', gaya }) => {
  const t = useT();
  return (
    <group>
      {R([0, 0.3, 0], [0.6, 0.6, 0.6], c, 0.12)}
      {R([0, 0.58, 0], [0.52, 0.04, 0.52], '#4e93a3', 0.04)}
      {R([0, 0.75, 0], [0.62, 0.03, 0.03], '#c9ced6', false, [0, 0, 0])}
      {gaya === 'penuh' && [[0.05, 0.4, 0.3, 'mas'], [-0.1, -0.8, -0.2, 'nila'], [0.1, 2.0, 0.15, 'nila'], [-0.05, 1.2, -0.3, 'mas']].map(([x, ry, rz, j], i) => (
        <group key={i} position={[x, 0.63 + (i % 2) * 0.03, (i - 1.5) * 0.08]} rotation={[0, ry, rz + Math.sin(t * 3 + i) * 0.08]} scale={0.7}><IkanModel jenis={j} flap={Math.sin(t * 8 + i) * 0.3} /></group>
      ))}
      {gaya === 'satu' && <group position={[0, 0.61, 0]} rotation={[0, 0.6, 0]} scale={0.28}><IkanModel jenis="nila" flap={Math.sin(t * 10) * 0.4} /></group>}
    </group>
  );
};
// a rod resting in a stick holder on the bank, line down to a float on the water (the float sits `turun` below the
// holder top: the benda's own y + 0.55 for the pond of set pemancingan). gaya 'tarik': the rod bends down hard, the float is
// pulled under and the water splashes.
export const Joran = ({ c = '#22324a', gaya, turun = 1.05 }) => {
  const t = useT(), tarik = gaya === 'tarik';
  const n = 8, L = 2.6, base = 0.95, bend = tarik ? 0.03 + Math.sin(t * 11) * 0.004 : 0.004;
  const seg = []; let p = [0, 0.5, 0], a = base;
  for (let i = 0; i < n; i++) {
    const l = L / n, q = [0, p[1] + Math.cos(a) * l, p[2] + Math.sin(a) * l];
    seg.push(<mesh key={i} position={[0, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2]} rotation={[a, 0, 0]} geometry={geo(0.035 - i * 0.002, l + 0.01, 0.035 - i * 0.002, 1, false)} material={mat(c, 'polos')} />);
    p = q; a += bend * (i + 1);
  }
  const fy = 0.5 - turun - (tarik ? 0.12 : 0) + (tarik ? 0 : Math.sin(t * 2.2) * 0.025), tali = p[1] - fy;
  return (
    <group>
      {R([0, 0.3, -0.1], [0.06, 0.7, 0.06], '#7a5334', 0.02)}
      {R([0, 0.62, -0.02], [0.12, 0.06, 0.16], '#7a5334', 0.02)}
      <group rotation={[base, 0, 0]} position={[0, 0.5, 0]}>{R([0, -0.12, 0], [0.07, 0.42, 0.07], '#c49a6c', 0.02)}{R([0, 0.12, -0.08], [0.13, 0.13, 0.12], '#3a3d44', 0.04)}</group>
      {seg}
      {R([0, p[1] - tali / 2, p[2]], [0.012, tali, 0.012], '#eeeeee', false)}
      {!tarik && <group position={[0, fy, p[2]]}>
        {R([0, 0.05, 0], [0.09, 0.09, 0.09], '#e8403a', 0.04)}
        {R([0, 0.105, 0], [0.065, 0.035, 0.065], '#ffffff', 0.015)}
        {R([0, 0.16, 0], [0.02, 0.08, 0.02], '#ffe14a', false, undefined, 0.4)}
      </group>}
      {tarik && <Riak p={[0, fy + 0.13, p[2]]} tiap={0.7} besar={1.4} />}
      {tarik && [0, 1, 2, 3, 4].map((i) => { const k = ((t * 1.6 + i / 5) % 1); return (
        <mesh key={'c' + i} position={[Math.sin(i * 2.4) * 0.3 * k, fy + 0.13 + Math.sin(k * Math.PI) * 0.4, p[2] + Math.cos(i * 2.4) * 0.3 * k]} scale={0.05 * (1 - k) + 0.01}>
          <sphereGeometry args={[1, 8, 6]} /><meshBasicMaterial color="#e6f2f6" transparent opacity={0.8 * (1 - k)} depthWrite={false} />
        </mesh>); })}
    </group>
  );
};
// a handful of Papi's bait (brown crumbly lumps); gaya 'remah' = a few crumbs (on a palm, stuck to a pocket)
const UMPAN = ['#7a5534', '#8e6a3e', '#a07a48', '#6a4a2c'];
export const Umpan = ({ gaya }) => (gaya === 'remah'
  ? <group>{[[0, 0, 0], [0.07, 0.01, 0.04], [-0.06, 0, 0.05], [0.03, 0.01, -0.06], [-0.04, 0.02, -0.03]].map((p, i) => R(p, [0.045, 0.035, 0.045], UMPAN[i % 4], 0.012, undefined, 0, i))}</group>
  : <group scale={1.5}>{[[0, 0, 0], [0.08, 0.04, 0.02], [-0.07, 0.03, 0.03], [0.02, 0.08, -0.03], [-0.02, -0.04, 0.05], [0.05, -0.03, -0.05]].map((p, i) => R(p, [0.11, 0.09, 0.1], UMPAN[i % 4], 0.035, undefined, 0, i))}</group>);
// bait tossed underhand: lumps fly in an arc along +z and drop into the water, a splash of rings where they land.
// One toss every `tiap` s from the scene start, in step with the 'lempar' pose (release at 0.95 s of each cycle).
// gaya 'jarak,turun' = how far forward and how far down the lumps travel (default 2.2 forward, 1.9 down)
export const Tabur = ({ gaya, tiap = 2.4 }) => {
  const t = useT(), [D, H] = String(gaya || '2.2,1.9').split(',').map(Number), c = (t % tiap) - 0.95;
  const k = c / 0.75;
  return (
    <group>
      {k >= 0 && k <= 1 && [0, 1, 2, 3, 4, 5].map((i) => {
        const kk = Math.min(1, k * (1 + i * 0.04)), sp = (i - 2.5) * 0.06 * kk;
        return <group key={i} position={[sp, 0.55 * Math.sin(kk * Math.PI * 0.9) - H * kk * kk, D * kk + (i % 3) * 0.05 * kk]}>{R([0, 0, 0], [0.12, 0.1, 0.12], UMPAN[i % 4], 0.035)}</group>;
      })}
      {c > 0.75 && c < 1.9 && <Riak p={[0, -H + 0.03, D]} tiap={1.2} besar={1.2} />}
    </group>
  );
};
// tiered food carrier: gaya 'buka' = the three tiers set out side by side (rice, fried fish, vegetables)
export const Rantang = ({ c = '#2f6df6', gaya }) => {
  const isi = ['#f6f3ea', '#d98a3a', '#5f9e4a'];
  if (gaya === 'buka') return (
    <group>
      {[-0.42, 0, 0.42].map((x, i) => <group key={x} position={[x, 0, 0]}>
        {R([0, 0.1, 0], [0.36, 0.2, 0.36], c, 0.06)}
        {R([0, 0.2, 0], [0.3, 0.03, 0.3], isi[i], 0.04)}
      </group>)}
    </group>
  );
  return (
    <group>
      {[0, 1, 2].map((i) => <group key={i}>{R([0, 0.1 + i * 0.22, 0], [0.36, 0.2, 0.36], c, 0.06)}{R([0, 0.205 + i * 0.22, 0], [0.37, 0.02, 0.37], '#c9ced6', 0.01)}</group>)}
      {R([0, 0.7, 0], [0.06, 0.22, 0.4], '#c9ced6', 0.02)}
    </group>
  );
};
// the judges' clipboard: gaya 'skor' (Papi 5, Ayah 1), 'seri' (RESULT: SERI), otherwise a blank score sheet. Faces +z.
const PAPAN = {};
const papanTex = (g0) => PAPAN[g0 || '-'] || (PAPAN[g0 || '-'] = canvasTex(200, 260, (g, w, h) => {
  g.fillStyle = '#fbfaf5'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#1b1f2a'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = 'bold 26px sans-serif'; g.fillText('SKOR', w / 2, 34);
  g.fillStyle = '#2f6df6'; g.fillRect(20, 54, w - 40, 3);
  g.fillStyle = '#1b1f2a'; g.font = 'bold 24px sans-serif'; g.textAlign = 'left';
  if (g0 === 'skor') { g.fillText('PAPI', 22, 96); g.fillText('AYAH', 22, 146); g.textAlign = 'right'; g.fillStyle = '#e02a2a'; g.font = 'bold 34px sans-serif'; g.fillText('5', w - 26, 96); g.fillText('1', w - 26, 146); }
  if (g0 === 'seri') { g.fillText('JUMLAH: PAPI', 18, 96); g.fillText('TERBESAR: AYAH', 18, 136); g.textAlign = 'center'; g.fillStyle = '#e02a2a'; g.font = 'bold 40px sans-serif'; g.fillText('SERI', w / 2, 200); }
}, false));
export const Papan = ({ gaya }) => (
  <group>
    {R([0, 0, 0], [0.4, 0.52, 0.025], '#8a5a3c', 0.02)}
    <mesh position={[0, -0.02, 0.014]}><planeGeometry args={[0.34, 0.44]} /><meshStandardMaterial map={papanTex(gaya)} roughness={0.7} /></mesh>
    {R([0, 0.24, 0.025], [0.16, 0.06, 0.03], '#c9ced6', 0.01)}
  </group>
);
// a small home printer pushing out a sheet (the sheet slides out over the first 2.5 s of the scene)
export const Printer = ({ c = '#e9edf2' }) => {
  const t = useT(), k = Math.min(1, t / 2.5);
  return (
    <group>
      {R([0, 0.16, 0], [0.7, 0.32, 0.5], c, 0.06)}
      {R([0, 0.33, -0.1], [0.6, 0.04, 0.26], '#3a3d44', 0.02)}
      {R([0.25, 0.28, 0.24], [0.08, 0.04, 0.02], '#5bd67a', false, undefined, (t * 2 % 1) < 0.5 ? 1.5 : 0.3)}
      <group position={[0, 0.22, 0.25 + k * 0.22]} rotation={[-Math.PI / 2 + 0.15, 0, 0]}><mesh geometry={geo(0.44, 0.44 * k + 0.01, 0.006, 1, false)} material={mat('#fbfaf5', 'polos', 0.1)} /></group>
    </group>
  );
};
// a basin of bait dough on the kitchen table, being stirred
export const Baskom = ({ c = '#c9ced6' }) => (
  <group>
    {R([0, 0.12, 0], [0.7, 0.24, 0.7], c, 0.12)}
    {R([0, 0.22, 0], [0.6, 0.04, 0.6], '#8e6a3e', 0.08)}
    {R([0.12, 0.25, -0.05], [0.16, 0.05, 0.14], '#6a4a2c', 0.03)}
  </group>
);
// wooden spoon, along +y (handle down)
export const SendokKayu = () => (
  <group>
    {R([0, 0, 0], [0.04, 0.4, 0.04], '#b8864f', 0.015)}
    {R([0, 0.24, 0], [0.11, 0.14, 0.04], '#b8864f', 0.03)}
  </group>
);
// cooler box: white body, blue lid; a laminated table can lie on the lid (top at y 0.72)
export const Cooler = ({ c = '#2f6df6' }) => (
  <group>
    {R([0, 0.33, 0], [0.9, 0.62, 0.55], '#e9edf2', 0.08)}
    {R([0, 0.67, 0], [0.94, 0.1, 0.59], c, 0.04)}
    {[-0.47, 0.47].map((x) => R([x, 0.5, 0], [0.04, 0.08, 0.2], '#3a3d44', 0.01, undefined, 0, x))}
  </group>
);
// dining table for the family dinner: long top on four legs (top at y 0.95), plates, a rice bowl, a fish dish, glasses.
// Faces +z (diners sit behind it on the -z side).
export const MejaMakan = ({ c = '#b98552' }) => (
  <group>
    {R([0, 0.9, 0], [3.6, 0.1, 1.1], c, 0.03)}
    {[[-1.7, -0.45], [1.7, -0.45], [-1.7, 0.45], [1.7, 0.45]].map(([x, z]) => R([x, 0.44, z], [0.1, 0.88, 0.1], '#8a5a3c', 0.02, undefined, 0, x + '' + z))}
    {[-1.2, -0.4, 0.4, 1.2].map((x) => <group key={x}>{R([x, 0.965, -0.25], [0.38, 0.03, 0.38], '#fbfaf5', 0.04)}{R([x + 0.25, 1.02, -0.05], [0.1, 0.14, 0.1], '#cfe6f2', 0.03)}</group>)}
    {R([0, 1.0, 0.22], [0.5, 0.1, 0.32], '#fbfaf5', 0.05)}
    <group position={[0, 1.08, 0.22]} rotation={[Math.PI / 2, 0, 0]} scale={0.9}><IkanModel jenis="mas" /></group>
    {R([-0.8, 1.04, 0.25], [0.3, 0.16, 0.3], '#fbfaf5', 0.08)}
    {R([-0.8, 1.13, 0.25], [0.26, 0.05, 0.26], '#f6f3ea', 0.08)}
    {R([0.8, 1.0, 0.25], [0.32, 0.08, 0.26], '#5f9e4a', 0.05)}
  </group>
);
// a phone held out showing a blurry photo of a big carp (Papi's "three kilo" picture). Faces +z.
let FOTO = null;
const fotoTex = () => FOTO || (FOTO = canvasTex(180, 320, (g, w, h) => {
  g.fillStyle = '#7fae9a'; g.fillRect(0, 0, w, h);
  g.filter = 'blur(7px)';
  g.fillStyle = '#5c8f7d'; g.fillRect(0, h * 0.62, w, h);
  g.fillStyle = '#e6d8b8'; g.fillRect(w * 0.18, h * 0.12, w * 0.5, h * 0.5);
  g.fillStyle = '#f2a23a'; g.beginPath(); g.ellipse(w * 0.5, h * 0.55, w * 0.36, h * 0.12, -0.25, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#d9772a'; g.beginPath(); g.moveTo(w * 0.12, h * 0.62); g.lineTo(w * 0.02, h * 0.54); g.lineTo(w * 0.04, h * 0.72); g.fill();
  g.filter = 'none';
}, false));
export const HpFoto = () => (
  <group>
    {R([0, 0, 0], [0.36, 0.64, 0.04], '#1b1d22', 0.04)}
    <mesh position={[0, 0, 0.022]}><planeGeometry args={[0.32, 0.58]} /><meshStandardMaterial map={fotoTex()} emissive="#ffffff" emissiveMap={fotoTex()} emissiveIntensity={0.6} roughness={0.4} /></mesh>
  </group>
);
// a folding fishing chair like the two of set pemancingan (seat top at y 0.74: sit on it with seat 0.78)
export const KursiLipat = ({ c = '#3f7a4a' }) => (
  <group>
    {R([0, 0.7, 0], [1.0, 0.08, 0.9], c, 0.03)}
    {R([0, 1.25, -0.45], [1.0, 1.0, 0.08], c, 0.03)}
    {[-0.45, 0.45].map((dx) => <group key={dx}>{R([dx, 0.35, 0], [0.05, 0.75, 0.05], '#9aa0a8', false, [0.35, 0, 0])}{R([dx, 0.35, 0], [0.05, 0.75, 0.05], '#9aa0a8', false, [-0.35, 0, 0])}</group>)}
  </group>
);
