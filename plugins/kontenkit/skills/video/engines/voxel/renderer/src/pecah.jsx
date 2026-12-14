// Breakable things. Every prop here is a list of blocks ("pieces"), so anything that can stand in a
// scene can also break: before `at` the pieces sit together, after it each one flies off as a clean
// block, bounces once or twice and comes to rest lying flat. Where a piece is at any moment is a pure
// function of (scene time - at): no step-by-step simulation, so a render is repeatable and can be
// scrubbed. Nothing sharp, no splinters: the pieces are whole blocks.
import React from 'react';
import { B, hash, rng, shade } from './blocks.jsx';

const KAYU = '#b98552', BESI = '#5a6270';

// pieces: { o: [x, y, z] centre (from the base centre of the thing), s: [w, h, d], c, tetap?, lapis?, kaca? }
const batang = (s, n, rnd, warna) => {
  const ax = s[1] >= s[0] && s[1] >= s[2] ? 1 : s[0] >= s[2] ? 0 : 2, L = s[ax];
  const cut = [0]; for (let i = 1; i < n; i++) cut.push((i + (rnd() - 0.5) * 0.5) / n); cut.push(1);
  return cut.slice(0, -1).map((a, i) => {
    const len = (cut[i + 1] - a) * L, mid = (a + cut[i + 1]) / 2 * L, o = [0, s[1] / 2, 0], sz = [...s];
    sz[ax] = len;
    if (ax === 1) o[1] = mid; else o[ax] = mid - L / 2;
    return { o, s: sz, c: warna(i, n) };
  });
};
const kaki4 = (w, d, h, t, c, y0 = 0) => [-1, 1].flatMap((sx) => [-1, 1].map((sz) => ({ o: [sx * (w / 2 - t / 2), y0 + h / 2, sz * (d / 2 - t / 2)], s: [t, h, t], c })));

export const JENIS = {
  // held things: a bat, a wooden beam, a broom (the long axis is the largest of `s`)
  tongkat: { s: [0.2, 2.1, 0.2], c: '#d8b27a', buat: (s, c, c2, rnd) => batang(s, 4, rnd, (i) => (i === 0 ? c2 || '#2a2a2a' : c)).map((p, i) => ({ ...p, s: p.s.map((v, j) => (v < 0.5 ? v * (0.7 + i * 0.14) : v)) })) },
  balok: { s: [0.34, 2.6, 0.34], c: KAYU, buat: (s, c, c2, rnd) => batang(s, 3, rnd, (i) => shade(c, 1 - i * 0.05)) },
  sapu: { s: [0.12, 2.9, 0.12], c: '#c9a06a', buat: (s, c, c2, rnd) => [...batang([s[0], s[1] - 0.45, s[2]], 2, rnd, () => c).map((p) => ({ ...p, o: [p.o[0], p.o[1] + 0.45, p.o[2]] })), { o: [0, 0.22, 0], s: [0.9, 0.45, 0.3], c: c2 || '#d9b44a' }] },
  // school furniture
  kursi: { s: [1.0, 2.0, 1.0], c: '#c9a06a', buat: ([w, h, d], c, c2) => [
    { o: [0, 1.0, 0], s: [w, 0.12, d], c }, { o: [0, 1.0 + (h - 1.0) / 2 + 0.1, -d / 2 + 0.06], s: [w, h - 1.2, 0.12], c },
    ...kaki4(w, d, 0.94, 0.11, c2 || BESI)] },
  kursiplastik: { s: [0.95, 1.8, 0.95], c: '#3f8fd9', buat: ([w, h, d], c) => [
    { o: [0, 0.92, 0], s: [w, 0.1, d], c }, { o: [0, 0.97 + (h - 0.97) / 2, -d / 2 + 0.05], s: [w, h - 0.97, 0.1], c },
    ...kaki4(w, d, 0.87, 0.12, shade(c, 0.85))] },
  meja: { s: [1.8, 1.5, 1.1], c: '#c9a06a', buat: ([w, h, d], c, c2) => [
    { o: [-w / 4, h - 0.06, 0], s: [w / 2, 0.12, d], c }, { o: [w / 4, h - 0.06, 0], s: [w / 2, 0.12, d], c: shade(c, 0.95) },
    { o: [0, h - 0.5, 0], s: [w - 0.3, 0.08, d - 0.2], c: shade(c, 0.8) },
    ...kaki4(w, d, h - 0.12, 0.11, c2 || BESI)] },
  bangku: { s: [3.4, 0.9, 0.7], c: '#7a5536', buat: ([w, h, d], c) => [
    { o: [-w / 4, h - 0.07, 0], s: [w / 2, 0.14, d], c }, { o: [w / 4, h - 0.07, 0], s: [w / 2, 0.14, d], c: shade(c, 0.93) },
    ...kaki4(w - 0.3, d, h - 0.14, 0.14, shade(c, 0.8))] },
  krat: { s: [1.3, 0.9, 0.9], c: '#8a6a3a', buat: ([w, h, d], c) => [
    { o: [0, 0.05, 0], s: [w, 0.1, d], c: shade(c, 0.8) },
    { o: [0, h / 2, d / 2 - 0.04], s: [w, h, 0.08], c }, { o: [0, h / 2, -d / 2 + 0.04], s: [w, h, 0.08], c },
    { o: [w / 2 - 0.04, h / 2, 0], s: [0.08, h, d - 0.16], c: shade(c, 0.9) }, { o: [-w / 2 + 0.04, h / 2, 0], s: [0.08, h, d - 0.16], c: shade(c, 0.9) },
    { o: [-w / 4, h - 0.04, 0], s: [w / 2 - 0.08, 0.08, d - 0.2], c: shade(c, 1.08) }, { o: [w / 4, h - 0.04, 0], s: [w / 2 - 0.08, 0.08, d - 0.2], c: shade(c, 1.08) }] },
  pot: { s: [0.8, 1.5, 0.8], c: '#b5603c', buat: ([w, h, d], c, c2) => [
    ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => ({ o: [sx * w / 4, 0.3, sz * d / 4], s: [w / 2, 0.6, d / 2], c: (sx + sz) ? c : shade(c, 0.92) }))),
    { o: [0, 0.6 + (h - 0.6) / 2, 0], s: [w * 0.8, h - 0.6, d * 0.8], c: c2 || '#4f8a4a' }] },
  tong: { s: [1.0, 1.3, 1.0], c: '#3f6a8a', buat: ([w, h, d], c) => [
    { o: [0, h * 0.25, 0], s: [w, h * 0.5, d], c }, { o: [0, h * 0.72, 0], s: [w, h * 0.44, d], c: shade(c, 0.92) }, { o: [0, h - 0.03, 0], s: [w * 1.08, 0.08, d * 1.08], c: shade(c, 0.75) }] },
  papan: { s: [2.4, 1.6, 0.1], c: '#e9e4d6', buat: ([w, h, d], c, c2) => [0, 1, 2].map((i) => ({ o: [(i - 1) * w / 3, 1.3 + h / 2, 0], s: [w / 3, h, d], c: i === 1 ? c : shade(c, 0.95) })).concat(
    [-1, 1].map((sx) => ({ o: [sx * (w / 2 - 0.2), 0.65, 0], s: [0.1, 1.3, 0.1], c: c2 || KAYU }))) },
  // parts of a place: a pane of glass in its frame, a brick wall, a scaffold
  kaca: { s: [2.8, 2.0, 0.06], c: '#bfe4f7', buat: ([w, h, d], c, c2) => {
    const out = [], f = c2 || '#e9edf2';
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) out.push({ o: [(i - 1.5) * w / 4, 0.1 + (j + 0.5) * (h - 0.2) / 3, 0], s: [w / 4 - 0.02, (h - 0.2) / 3 - 0.02, d], c, kaca: true });
    out.push({ o: [0, 0.05, 0], s: [w + 0.2, 0.1, 0.14], c: f, tetap: true }, { o: [0, h - 0.05, 0], s: [w + 0.2, 0.1, 0.14], c: f, tetap: true },
      { o: [-w / 2 - 0.05, h / 2, 0], s: [0.1, h, 0.14], c: f, tetap: true }, { o: [w / 2 + 0.05, h / 2, 0], s: [0.1, h, 0.14], c: f, tetap: true });
    return out;
  } },
  tembok: { s: [5, 3.2, 0.5], c: '#a65a3c', buat: ([w, h, d], c) => {
    const nx = Math.max(2, Math.round(w / 0.9)), ny = Math.max(2, Math.round(h / 0.45)), bw = w / nx, bh = h / ny, out = [];
    for (let j = 0; j < ny; j++) {
      const geser = j % 2 ? bw / 2 : 0;
      for (let i = 0; i < nx + (j % 2 ? 1 : 0); i++) {
        let x0 = -w / 2 + i * bw - geser, x1 = x0 + bw;
        x0 = Math.max(x0, -w / 2); x1 = Math.min(x1, w / 2);
        if (x1 - x0 < 0.05) continue;
        out.push({ o: [(x0 + x1) / 2, (j + 0.5) * bh, 0], s: [x1 - x0 - 0.03, bh - 0.03, d], c: shade(c, 0.9 + ((i * 7 + j * 3) % 5) * 0.045), bata: true });
      }
    }
    return out;
  } },
  perancah: { s: [4, 6.6, 2], c: '#9a6a3c', buat: ([w, h, d], c, c2) => {
    const lv = Math.max(1, Math.round(h / 3.3)), lh = h / lv, out = [];
    for (let l = 0; l < lv; l++) {
      const y0 = l * lh, lapis = lv - 1 - l;
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) out.push({ o: [sx * w / 2, y0 + lh / 2, sz * d / 2], s: [0.14, lh, 0.14], c, lapis });
      for (const sz of [-1, 1]) out.push({ o: [0, y0 + lh - 0.07, sz * d / 2], s: [w, 0.12, 0.12], c: shade(c, 0.9), lapis });
      out.push({ o: [0, y0 + lh + 0.05, 0], s: [w, 0.1, d * 0.8], c: c2 || '#b98a52', lapis });
    }
    return out;
  } },
  blok: { s: [1, 1, 1], c: '#9a9a96', buat: ([w, h, d], c) => [-1, 1].flatMap((sx) => [0, 1].flatMap((j) => [-1, 1].map((sz) => ({ o: [sx * w / 4, (j + 0.5) * h / 2, sz * d / 4], s: [w / 2, h / 2, d / 2], c: shade(c, 0.9 + ((sx + j + sz + 3) % 3) * 0.06) })))) },
};

const piecesOf = (jenis, s, c, c2, id) => {
  const J = JENIS[jenis] || JENIS.blok;
  return J.buat(s || J.s, c || J.c, c2, rng(hash(id + jenis)));
};

const G = 22;
// height above the floor at time tau, with up to two bounces: [y, time it comes to rest]
const jatuh = (y0, vy, yr, tau) => {
  const segs = []; let ts = 0, y = Math.max(y0, yr), v = vy;
  for (let b = 0; b < 3; b++) {
    const vi = Math.sqrt(v * v + 2 * G * (y - yr)), tl = (v + vi) / G;
    segs.push([ts, y, v, tl]); ts += tl; v = vi * 0.3; y = yr;
    if (v < 1.4) break;
  }
  for (const [a, ys, vs, tl] of segs) if (tau < a + tl) { const u = tau - a; return [ys + vs * u - G / 2 * u * u, ts]; }
  return [yr, ts];
};

const Keping = ({ p, s, c, r, kaca, opacity = 1 }) => (kaca
  ? <mesh position={p} rotation={r}><boxGeometry args={s} /><meshStandardMaterial color={c} transparent opacity={0.42 * opacity} roughness={0.15} metalness={0.1} /></mesh>
  : <B p={p} s={s} c={c} k="polos" r={r} />);

// The thing unbroken, for a hand or anywhere a set wants it. Origin = centre of its base.
export const Utuh = ({ jenis, s, c, c2, id = 'u' }) => <>{piecesOf(jenis, s, c, c2, id).map((q, i) => <Keping key={i} p={q.o} s={q.s} c={q.c} kaca={q.kaca} />)}</>;

// `at` undefined = never breaks (a plain prop). `dari: [x, z]` = where the blow comes from (world),
// `titik: [x, y]` + `radius` = which bricks of a wall come out, `kuat` = how hard, `tahan` = seconds the
// pieces stay before they shrink away (0 = they stay), `lantai` = floor height in world units.
export const Pecah = ({ id, jenis = 'blok', p = [0, 0, 0], s, c, c2, r = 0, at, dari, titik, radius = 1.3, kuat = 1, tahan = 0, lantai = 0, t }) => {
  const ps = piecesOf(jenis, s, c, c2, id), yaw = r * Math.PI / 180, tau0 = at === undefined ? -1 : t - at;
  let dx = 0, dz = 1;
  if (dari) { const wx = p[0] - dari[0], wz = p[2] - dari[1], n = Math.hypot(wx, wz) || 1; dx = (wx * Math.cos(yaw) - wz * Math.sin(yaw)) / n; dz = (wx * Math.sin(yaw) + wz * Math.cos(yaw)) / n; }
  const yl = lantai - p[1], hit = titik || [0, (s || (JENIS[jenis] || JENIS.blok).s)[1] / 2];
  const retak = jenis === 'tembok' && at !== undefined && tau0 > -0.35 && tau0 < 0;
  return (
    <group position={p} rotation={[0, yaw, 0]}>
      {ps.map((q, i) => {
        const lepas = !q.tetap && (!q.bata || Math.hypot(q.o[0] - hit[0], q.o[1] - hit[1]) < radius);
        const tau = tau0 - (q.lapis || 0) * 0.16;
        if (!lepas || tau < 0) return <Keping key={i} p={q.o} s={q.s} c={q.c} kaca={q.kaca} />;
        const rnd = rng(hash(id + ':' + i)), sebar = (rnd() - 0.5) * 1.6, laju = (2.2 + rnd() * 2.6) * kuat;
        const vx = (dx + -dz * sebar * 0.6) * laju + q.o[0] * 0.8 * (dari ? 0.4 : 1), vz = (dz + dx * sebar * 0.6) * laju + q.o[2] * 0.8, vy = (2.5 + rnd() * 3.5) * kuat * (q.kaca ? 0.4 : 1);
        // quarter turns picked so the piece ends lying on its largest face (thinnest side up); Euler order
        // YXZ = roll, then pitch, then a free yaw, so the yaw never tips it back onto an edge
        const [w0, h0, d0] = q.s, tipis = Math.min(w0, h0, d0), putar = (rnd() - 0.5) * 2.4;
        let kx = Math.round((rnd() - 0.5) * 2) * 2, kz = Math.round((rnd() - 0.5) * 2) * 2;
        if (tipis === h0) { /* already flat */ } else if (tipis === d0) kx += rnd() < 0.5 ? 1 : -1; else kz += rnd() < 0.5 ? 1 : -1;
        const h = tipis;
        const yr = yl + h / 2, [y, T] = jatuh(q.o[1], vy, yr, tau), u = Math.min(1, tau / Math.max(0.05, T)), e = u * (2 - u);
        if (q.kaca) { const op = 1 - tau / 0.9; if (op <= 0) return null; return <Keping key={i} p={[q.o[0] + vx * tau, y, q.o[2] + vz * tau]} s={q.s} c={q.c} r={[kx * 0.8 * e + tau * 2, putar * e, kz * 0.8 * e, 'YXZ']} kaca opacity={op} />; }
        const hilang = tahan > 0 ? Math.max(0, 1 - Math.max(0, tau - T - tahan) / 0.4) : 1;
        if (hilang <= 0) return null;
        if (hilang < 1) {
          return <group key={i} position={[q.o[0] + vx * T * 0.5 * e, y, q.o[2] + vz * T * 0.5 * e]} rotation={[kx * Math.PI / 2 * e, putar * e, kz * Math.PI / 2 * e, 'YXZ']} scale={hilang}><Keping p={[0, 0, 0]} s={q.s} c={q.c} /></group>;
        }
        return <Keping key={i} p={[q.o[0] + vx * T * 0.5 * e, y, q.o[2] + vz * T * 0.5 * e]} s={q.s} c={q.c} r={[kx * Math.PI / 2 * e, putar * e, kz * Math.PI / 2 * e, 'YXZ']} />;
      })}
      {retak && [[-0.5, 0.3, 0.9, 0.5], [0.3, -0.2, 0.7, -0.7], [0.1, 0.5, 0.5, 1.3]].map(([x, y, l, a], i) => <B key={'rt' + i} p={[hit[0] + x, hit[1] + y, (s || JENIS.tembok.s)[2] / 2 + 0.02]} s={[l, 0.05, 0.02]} c="#2a1d18" k="polos" r={[0, 0, a]} shadow={false} />)}
    </group>
  );
};

// ---------- marks a blow leaves behind (this series has no blood: the place takes the damage instead) ----------
// scene `bekas: [{ jenis, p: [x, y, z], at, r, skala, c }]`. A pure function of (t - at), like everything in this file.
//   debu  : a burst of chalk dust: blocks thrown out and up from `p`, shrinking away within a second
//   retak : cracks struck into the floor at `p` (y = floor height), opening in a few frames and staying
//   lekuk : a dent punched into a wall at `p` (`r` = the wall's turn about y), with short cracks round it; stays
export const Bekas = ({ jenis = 'debu', p = [0, 0, 0], at = 0, r = 0, skala = 1, c, arah, id = 'bk', t }) => {
  const d = t - at;
  if (d < 0) return null;
  const rnd = rng(hash(id + jenis));
  if (jenis === 'debu') {
    // small and many, sprayed from the point of contact (`arah`: -1/1 = which way along x it is thrown), gone in under half a second
    const T = 0.42; if (d > T) return null;
    const k = d / T, col = c || '#f1efe6', e = 1 - Math.pow(1 - k, 2.6);
    return (
      <group position={p} scale={skala}>
        {Array.from({ length: 34 }, (_, i) => {
          const a = rnd() * Math.PI * 2, el = (rnd() - 0.35) * 1.6, v = 0.35 + rnd() * 1.0, s0 = 0.045 + rnd() * 0.07, s = s0 * (1 - k * k);
          return <B key={i} p={[Math.cos(a) * Math.cos(el) * v * e + (arah || 0) * e * 0.7, Math.sin(el) * v * e - 0.6 * k * k, Math.sin(a) * Math.cos(el) * v * e * 0.5]} s={[1, 1, 1]} scale={s} c={i % 3 ? col : '#f4f4ee'} k="polos" shadow={false} />;
        })}
      </group>
    );
  }
  const open = Math.min(1, d / 0.12), col = c || '#2a2c31';
  if (jenis === 'retak') {
    return (
      <group position={[p[0], p[1] + 0.012, p[2]]} rotation={[0, r, 0]} scale={[skala * open, skala, skala * open]}>
        <B p={[0, 0, 0]} s={[0.22, 0.02, 0.18]} c={col} k="polos" shadow={false} />
        {Array.from({ length: 7 }, (_, i) => {
          const a = (i / 7) * Math.PI * 2 + rnd() * 0.5, L = 0.9 + rnd() * 1.3, w = 0.025 + rnd() * 0.02;
          return (
            <group key={i} rotation={[0, a, 0]}>
              <B p={[L / 2, 0, 0]} s={[L, 0.02, w]} c={col} k="polos" shadow={false} />
              <group position={[L * 0.6, 0, 0]} rotation={[0, 0.7 * (i % 2 ? 1 : -1), 0]}><B p={[L * 0.22, 0, 0]} s={[L * 0.44, 0.02, w * 0.8]} c={col} k="polos" shadow={false} /></group>
            </group>
          );
        })}
      </group>
    );
  }
  // lekuk: seen from in front of the wall (local +z points out of it)
  return (
    <group position={p} rotation={[0, r, 0]} scale={[skala * open, skala * open, skala]}>
      <B p={[0, 0, 0.01]} s={[0.9, 0.9, 0.03]} c={col} k="polos" shadow={false} />
      <B p={[0, 0, 0.02]} s={[0.5, 0.5, 0.03]} c="#16171a" k="polos" shadow={false} />
      {Array.from({ length: 6 }, (_, i) => {
        const a = (i / 6) * Math.PI * 2 + rnd() * 0.6, L = 0.5 + rnd() * 0.8;
        return <group key={i} rotation={[0, 0, a]}><B p={[0.4 + L / 2, 0, 0.012]} s={[L, 0.05, 0.02]} c={col} k="polos" shadow={false} /></group>;
      })}
    </group>
  );
};
