// Menetas (PIJAR) series sets, extracted from Sets.jsx.
import { B, Sign, mat, shade } from '../blocks.jsx';
import { ASPAL, Clouds, Door, Lamp, langitJauh, Perabot, SKY, TiangListrik, Tree } from './shared.jsx';

// ====================== PIJAR series (script/summoner/01-dunia.md): Tanjung Lampu ======================
// ---------- loket13: the lost-property counter in the old station. Shelves of labelled things, a cracked yellow timetable ----------
const BARANG13 = ['#d94a3a', '#19b5a5', '#ffd23f', '#8a5a3b', '#f28c28', '#6b7280', '#3fae6a', '#f1ead8', '#8a6a9a', '#2f6df6'];
const loket13 = {
  outdoor: false,
  lamp: [0, 6, -1],
  spots: { tengah: [0, -1.2], loket: [-0.4, -3.0], dalam: [-0.4, -4.3], rak: [4.2, -3.4], bangku: [-4.6, -1.6, 0.42, 60], pintu: [5.6, -0.6], kiri: [-2.4, -1.0], kanan: [2.4, -1.0] },
  build: ({ time }) => {
    const night = time === 'malam';
    return (
      <>
        <Room floor="#b9a98c" wall="#d8cdb4" kind="ubin" w={16} wallKind="polos" />
        <B p={[0, 0.9, -4.97]} s={[16, 1.8, 0.06]} c="#5f7f72" k="polos" shadow={false} />
        {/* the counter: a wooden front with a barred opening, the number above it */}
        <B p={[-0.4, 0.6, -3.6]} s={[5.2, 1.2, 0.5]} c="#8a5a3b" k="papan" /><B p={[-0.4, 1.24, -3.5]} s={[5.4, 0.1, 0.8]} c="#6f4529" k="polos" />
        {[-2.9, 2.1].map((x) => <B key={'tl' + x} p={[x, 2.6, -3.6]} s={[0.3, 4.0, 0.4]} c="#6f4529" k="polos" />)}
        <B p={[-0.4, 4.4, -3.6]} s={[5.3, 0.5, 0.4]} c="#6f4529" k="polos" />
        {[-2.0, -1.2, 0.4, 1.2].map((x) => <B key={'jr' + x} p={[x, 2.9, -3.6]} s={[0.07, 2.6, 0.07]} c="#c9a24a" k="polos" />)}
        <Sign p={[-0.4, 5.1, -3.5]} w={2.4} h={0.8} text="LOKET 13" bg="#1f4fc4" fg="#ffd23f" size={0.4} />
        <Sign p={[-0.4, 1.0, -3.33]} w={2.6} h={0.4} text="BARANG HILANG" bg="#6f4529" fg="#f1ead8" size={0.2} />
        <B p={[1.6, 1.36, -3.4]} s={[0.3, 0.14, 0.3]} c="#c9a24a" k="polos" glow={0.2} />
        {/* the cracked yellow timetable */}
        <B p={[-5.4, 3.9, -4.92]} s={[3.2, 2.4, 0.1]} c="#ffd23f" k="polos" glow={0.12} />
        {[0, 1, 2, 3, 4].map((i) => <B key={'jd' + i} p={[-5.4, 4.7 - i * 0.4, -4.86]} s={[2.6 - (i % 2) * 0.6, 0.12, 0.02]} c="#3a2a1c" k="polos" shadow={false} />)}
        <B p={[-4.7, 3.9, -4.85]} s={[0.05, 2.4, 0.02]} c="#3a2a1c" k="polos" r={[0, 0, 0.35]} shadow={false} /><B p={[-4.3, 3.3, -4.85]} s={[0.05, 1.0, 0.02]} c="#3a2a1c" k="polos" r={[0, 0, -0.5]} shadow={false} />
        {/* shelves of lost things, each with a paper label */}
        {[0, 1, 2, 3].map((j) => (
          <group key={'rk' + j}>
            <B p={[5.2, 0.9 + j * 1.2, -4.5]} s={[4.6, 0.1, 0.9]} c="#6f4529" k="polos" />
            {[0, 1, 2, 3, 4].map((i) => {
              const c = BARANG13[(i * 3 + j * 7) % BARANG13.length], h = 0.4 + ((i + j * 2) % 3) * 0.2;
              return <group key={i}><B p={[3.4 + i * 0.9, 0.95 + j * 1.2 + h / 2, -4.5]} s={[0.56, h, 0.5]} c={c} k="polos" /><B p={[3.4 + i * 0.9, 1.0 + j * 1.2, -4.03]} s={[0.26, 0.16, 0.02]} c="#f6f1dc" k="polos" shadow={false} /></group>;
            })}
          </group>
        ))}
        {[3.0, 7.4].map((x) => <B key={'rt' + x} p={[x, 2.6, -4.5]} s={[0.14, 5.2, 0.9]} c="#5a3a22" k="polos" />)}
        {/* a waiting bench, a clock stopped at 13 past, a pendant lamp */}
        <B p={[-4.6, 0.42, -1.6]} s={[0.9, 0.12, 3.0]} c="#8a5a3b" k="papan" />{[-2.8, -0.4].map((z) => <B key={'kb' + z} p={[-4.6, 0.2, z]} s={[0.8, 0.4, 0.14]} c="#3a3f47" k="polos" />)}
        <B p={[2.9, 4.6, -4.9]} s={[1.0, 1.0, 0.12]} c="#f6f1dc" k="polos" glow={0.2} /><B p={[2.9, 4.82, -4.82]} s={[0.05, 0.4, 0.02]} c="#222" k="polos" shadow={false} /><B p={[3.06, 4.66, -4.82]} s={[0.36, 0.05, 0.02]} c="#222" k="polos" shadow={false} />
        <B p={[0, 6.6, -1.6]} s={[0.05, 1.4, 0.05]} c="#333" k="polos" shadow={false} /><B p={[0, 5.8, -1.6]} s={[0.8, 0.3, 0.8]} c="#2f5f52" k="polos" /><B p={[0, 5.62, -1.6]} s={[0.4, 0.1, 0.4]} c="#fff1c4" k="polos" glow={1.4} shadow={false} />
        <pointLight position={[0, 5.2, -1.6]} color="#ffe2a8" intensity={night ? 60 : 26} distance={16} decay={1.6} />
        <pointLight position={[-0.4, 3, -4.4]} color="#ffd9a0" intensity={14} distance={6} decay={1.8} />
      </>
    );
  },
};

// ---------- gangpesisir: Yusuf's alley by the sea. Stepped lane, washing lines, the lighthouse beam far off ----------
const gangpesisir = {
  outdoor: true,
  spots: { tengah: [0, -1.5], tangga: [0, -4.6], atas: [0, -7.2, 1.2], kiri: [-1.6, -0.6], kanan: [1.6, -0.6], pintu: [-2.6, -2.6], lampu: [2.4, -3.2] },
  build: ({ time }) => {
    const night = time === 'malam', W = ['#e9dcc0', '#bcd3d8', '#e6c9a8', '#c9d8b8'];
    return (
      <>
        <Clouds time={time} />{langitJauh(time)}
        <B p={[0, -0.6, -60]} s={[200, 0.4, 70]} c={night ? '#12304a' : time === 'sore' ? '#4a6f96' : '#2a7fb8'} k="polos" glow={0.2} shadow={false} />
        <B p={[0, -0.15, -1]} s={[9, 0.3, 14]} c="#9a958a" k="ubin" tile={4} />
        {[0, 1, 2, 3].map((i) => <B key={'tg' + i} p={[0, 0.15 + i * 0.3, -5.4 - i * 0.7]} s={[7, 0.3 + i * 0.6, 0.7]} c={i % 2 ? '#a8a398' : '#b6b1a5'} k="polos" />)}
        <B p={[0, 0.6, -10.4]} s={[7, 1.2, 4.6]} c="#9a958a" k="polos" /><B p={[0, 1.7, -12.6]} s={[7, 0.9, 0.2]} c="#f1ead8" k="polos" />
        {[-1, 1].map((sx) => [0, 1, 2].map((i) => {
          const z = 1.5 - i * 4.4, h = 6 + ((i + (sx > 0 ? 1 : 0)) % 3) * 1.6, c = W[(i * 2 + (sx > 0 ? 1 : 0)) % 4];
          return (
            <group key={sx + '|' + i}>
              <B p={[sx * 5.5, h / 2, z]} s={[4, h, 4.2]} c={c} k="polos" />
              <B p={[sx * 5.5, h + 0.15, z]} s={[4.4, 0.3, 4.6]} c="#b5533c" k="polos" />
              <B p={[sx * 3.47, 1.4, z + 0.6]} s={[0.08, 2.4, 1.1]} c={i % 2 ? '#2f6df6' : '#7a4a2e'} k="polos" />
              <B p={[sx * 3.47, 4.0, z - 0.4]} s={[0.08, 1.2, 1.3]} c={night ? '#ffd98a' : '#5f7f92'} k="polos" glow={night ? 0.9 : 0.1} />
              <B p={[sx * 3.3, 3.2, z - 0.4]} s={[0.5, 0.1, 1.5]} c="#8a5a3b" k="polos" />
              <B p={[sx * 3.15, 3.42, z - 0.4]} s={[0.3, 0.34, 0.4]} c="#3fae6a" k="polos" />
            </group>
          );
        }))}
        {/* washing lines across the lane */}
        {[0, 1].map((j) => (
          <group key={'jm' + j}>
            <B p={[0, 4.6 + j * 0.9, -0.6 - j * 3.6]} s={[7, 0.03, 0.03]} c="#444" k="polos" shadow={false} />
            {[-2.2, -1.1, 0, 1.1, 2.2].map((x, i) => <B key={i} p={[x, 4.2 + j * 0.9 - (i % 2) * 0.1, -0.6 - j * 3.6]} s={[0.7, 0.7 + (i % 2) * 0.2, 0.05]} c={['#f6f6f2', '#2f6df6', '#ffd23f', '#d94a3a', '#f6f6f2'][(i + j) % 5]} k="polos" />)}
          </group>
        ))}
        <Lamp x={2.9} z={-3.4} time={time} />
        <B p={[-2.9, 0.4, 0.6]} s={[0.7, 0.8, 0.7]} c="#3f78c9" k="polos" /><B p={[2.8, 0.25, 1.4]} s={[0.9, 0.5, 0.6]} c="#c8372d" k="polos" />
        {/* the lighthouse far off, its lamp on at night */}
        <group position={[1.6, 0, -46]}>
          <B p={[0, 9, 0]} s={[3, 18, 3]} c="#f1ead8" k="polos" /><B p={[0, 12, 0]} s={[3.1, 2.4, 3.1]} c="#d94a3a" k="polos" /><B p={[0, 19, 0]} s={[2.2, 2, 2.2]} c="#ffe9a8" k="polos" glow={night ? 2.2 : 0.5} shadow={false} /><B p={[0, 20.4, 0]} s={[3, 0.8, 3]} c="#3a3f47" k="polos" />
          {night && <B p={[-13, 19, 0]} s={[24, 0.9, 0.9]} c="#fff1c4" k="polos" glow={1.2} r={[0, 0, 0.05]} shadow={false} />}
        </group>
      </>
    );
  },
};

// ---------- mercusuar: the foot of the lighthouse on the rocks, Bu Wening's door, the sea all round ----------
const mercusuar = {
  outdoor: true,
  spots: { tengah: [0, -1.5], pintu: [0, -3.6], kiri: [-3.4, -1.0], kanan: [3.4, -1.0], pagar: [-5.4, -2.6], batu: [5.2, -0.4, 0.5] },
  build: ({ time, clock = 0 }) => {
    const night = time === 'malam';
    const mercuGlow = night ? 0.8 + Math.max(0, Math.sin(clock * 1.8)) * 1.8 : 0.1;
    return (
      <>
        <Clouds time={time} />{langitJauh(time)}
        <B p={[0, -1.2, -20]} s={[240, 0.4, 140]} c={night ? '#12304a' : time === 'sore' ? '#4a6f96' : '#2a7fb8'} k="polos" glow={0.2} shadow={false} />
        <B p={[0, -0.4, -3]} s={[18, 0.8, 12]} c="#8d8a84" k="polos" />
        {[[-8, -6, 2.4], [8.4, -4, 2.0], [-9, 0.5, 1.6], [9, 1, 1.4], [5.2, -0.4, 1.0], [-6.4, 1.8, 1.1]].map(([x, z, s], i) => <B key={'bt' + i} p={[x, s * 0.3 - 0.2, z]} s={[s * 1.4, s, s * 1.2]} c={i % 2 ? '#77746e' : '#84817a'} k="polos" r={[0, i * 0.7, 0]} />)}
        {/* the tower: white with one red band, narrowing in steps */}
        {[0, 1, 2, 3, 4].map((i) => <B key={'mn' + i} p={[0, 2.4 + i * 4.6, -7]} s={[6.4 - i * 0.6, 4.8, 6.4 - i * 0.6]} c={i === 2 ? '#d94a3a' : '#f1ead8'} k="polos" />)}
        <B p={[0, 25.6, -7]} s={[5.4, 0.4, 5.4]} c="#3a3f47" k="polos" /><B p={[0, 27.2, -7]} s={[3, 2.8, 3]} c="#ffe9a8" k="polos" glow={mercuGlow} shadow={false} /><B p={[0, 29, -7]} s={[3.8, 0.9, 3.8]} c="#d94a3a" k="polos" />
        {night && <group position={[0, 27.2, -7]} rotation={[0, clock * 0.65, 0]}><B p={[16, 0, 0]} s={[30, 1.2, 1.2]} c="#fff1c4" k="polos" glow={1.2} shadow={false} /></group>}
        <B p={[0, 1.7, -3.76]} s={[1.6, 3.3, 0.12]} c="#2f6df6" k="polos" /><B p={[0.5, 1.6, -3.68]} s={[0.12, 0.12, 0.06]} c="#ffd23f" k="polos" glow={0.3} />
        <B p={[0, 3.7, -3.7]} s={[2.2, 0.3, 0.5]} c="#3a3f47" k="polos" /><B p={[0, 4.6, -3.74]} s={[0.9, 0.9, 0.08]} c={night ? '#ffd98a' : '#5f7f92'} k="polos" glow={night ? 0.9 : 0.1} />
        <B p={[0, 0.12, -3.2]} s={[2.4, 0.24, 1.0]} c="#a8a398" k="polos" />
        {/* a white rail along the edge, a life ring, a small bench */}
        {Array.from({ length: 7 }, (_, i) => <B key={'pg' + i} p={[-7.5 + i * 1.0, 0.6, -0.2 - i * 0.5]} s={[0.12, 1.2, 0.12]} c="#f6f6f2" k="polos" />)}
        <B p={[-4.5, 1.15, -1.7]} s={[6.4, 0.1, 0.1]} c="#f6f6f2" k="polos" r={[0, -0.46, 0]} />
        <B p={[-2.6, 2.0, -3.72]} s={[0.9, 0.9, 0.14]} c="#f28c28" k="polos" /><B p={[-2.6, 2.0, -3.66]} s={[0.4, 0.4, 0.06]} c="#f1ead8" k="polos" shadow={false} />
        <B p={[3.2, 0.45, -3.2]} s={[2.0, 0.12, 0.6]} c="#8a5a3b" k="papan" />{[2.4, 4.0].map((x) => <B key={'kb' + x} p={[x, 0.2, -3.2]} s={[0.12, 0.4, 0.5]} c="#3a3f47" k="polos" />)}
        {night && <pointLight position={[0, 4.4, -2.6]} color="#ffd98a" intensity={40} distance={12} decay={1.6} />}
      </>
    );
  },
};

// ---------- sela: where lost things gather. Grey, no horizon, things hanging in the air; only what Pijar lights has colour ----------
const sela = {
  outdoor: false,
  lamp: [0, 7, 2],
  spots: { tengah: [0, -1.5], kiri: [-3, -1.5], kanan: [3, -1.5], jauh: [0, -7], pintu: [0, -9.5] },
  build: ({ clock = 0 } = {}) => {
    let n = 13;
    const r = () => { n = (n * 9301 + 49297) % 233280; return n / 233280; };
    return (
      <>
        <B p={[0, -0.1, -10]} s={[90, 0.2, 70]} c="#8d8d8d" k="polos" />
        <B p={[0, 20, -42]} s={[160, 60, 1]} c="#a9a9a9" k="polos" glow={0.35} shadow={false} />
        {[-1, 1].map((sx) => <B key={'sd' + sx} p={[sx * 44, 20, -10]} s={[1, 60, 80]} c="#a2a2a2" k="polos" glow={0.3} shadow={false} />)}
        {Array.from({ length: 54 }, (_, i) => {
          const x = (r() - 0.5) * 44, z = -3 - r() * 30, y = 1.2 + r() * 9 + Math.sin(clock * 0.9 + i) * 0.25, s = 0.4 + r() * 1.1, g = 0.52 + r() * 0.3;
          return Math.abs(x) < 2.2 && z > -7 ? null : <B key={i} p={[x, y, z]} s={[s, s * (0.4 + r() * 1.2), s * (0.5 + r() * 0.8)]} c={shade('#b4b4b4', g + 0.3)} k="polos" r={[r() * 3, r() * 3, r() * 3]} />;
        })}
        {/* the way back: a door frame standing by itself, light behind it */}
        <B p={[-1.1, 2.2, -11]} s={[0.3, 4.4, 0.3]} c="#6e6e6e" k="polos" /><B p={[1.1, 2.2, -11]} s={[0.3, 4.4, 0.3]} c="#6e6e6e" k="polos" /><B p={[0, 4.5, -11]} s={[2.5, 0.3, 0.3]} c="#6e6e6e" k="polos" />
        <B p={[0, 2.2, -11.1]} s={[1.9, 4.2, 0.05]} c="#fff4d0" k="polos" glow={1.6} shadow={false} />
        <pointLight position={[0, 2.4, -9.6]} color="#ffe9a8" intensity={50} distance={14} decay={1.6} />
      </>
    );
  },
};
// ---------- gelap: a dark stage for creature sheets and summon tests. Nothing but floor, so the glow does the work ----------
const gelap = {
  outdoor: false,
  lamp: [0, 9, 4],
  spots: { tengah: [0, -2], kiri: [-3, -2], kanan: [3, -2] },
  build: ({ color }) => (
    <>
      <B p={[0, -0.1, -10]} s={[120, 0.2, 90]} c={color || '#1a1d26'} k="polos" />
      <B p={[0, 30, -46]} s={[200, 80, 1]} c="#0c0e14" k="polos" shadow={false} />
      {[-1, 1].map((sx) => <B key={sx} p={[sx * 60, 30, -10]} s={[1, 80, 90]} c="#0c0e14" k="polos" shadow={false} />)}
    </>
  ),
};

// ---------- PIJAR, season 1 places (world book section 13; built 13 Dec 2026 after the whole-world debate) ----------
// kamarpijar: Yusuf's room. A window on the sea, the bed, the desk where the torch used to stand.
const kamarpijar = {
  outdoor: false,
  lamp: [0, 5, 1],
  spots: { tengah: [0, -1.5], kasur: [-3.2, -3.2], meja: [3.2, -3.4], jendela: [0, -4.4], pintu: [5.2, -1.5] },
  build: ({ time, clock = 0 }) => {
    const night = time === 'malam', laut = night ? '#16385a' : time === 'sore' ? '#e8a46a' : '#8fd0f2';
    const mercuGlow = night ? 0.9 + Math.max(0, Math.sin(clock * 1.8)) * 1.8 : 0.4;
    return (
      <>
        <B p={[0, -0.1, -2]} s={[14, 0.2, 10]} c="#b98a5c" k="papan" />
        <B p={[0, 3.5, -6]} s={[14, 7, 0.3]} c="#dfe6ee" k="polos" />{[-1, 1].map((sx) => <B key={sx} p={[sx * 7, 3.5, -2]} s={[0.3, 7, 10]} c="#d3dbe5" k="polos" />)}
        <B p={[0, 0.3, -5.82]} s={[14, 0.6, 0.1]} c="#2f6df6" k="polos" />
        {/* the window: the sea, and far off the lighthouse */}
        <B p={[0, 3.6, -5.8]} s={[3.6, 2.6, 0.1]} c={laut} k="polos" glow={night ? 0.5 : 0.9} shadow={false} /><B p={[0, 2.9, -5.76]} s={[3.6, 1.2, 0.06]} c={night ? '#0f2a44' : '#2a7fb8'} k="polos" glow={0.3} shadow={false} />
        <B p={[1.1, 3.5, -5.72]} s={[0.16, 1.2, 0.04]} c="#f1ead8" k="polos" shadow={false} /><B p={[1.1, 4.16, -5.7]} s={[0.2, 0.16, 0.04]} c="#ffe9a8" k="polos" glow={mercuGlow} shadow={false} />
        {[[0, 3.6, 3.9, 0.14], [0, 3.6, 0.14, 2.9], [0, 4.98, 3.9, 0.16], [0, 2.22, 3.9, 0.16], [-1.9, 3.6, 0.16, 2.9], [1.9, 3.6, 0.16, 2.9]].map(([x, y, w, h], i) => <B key={'jd' + i} p={[x, y, -5.7]} s={[w, h, 0.12]} c="#f6f6f2" k="polos" />)}
        {[-1, 1].map((sx) => <B key={'gd' + sx} p={[sx * 2.5, 3.5, -5.6]} s={[0.8, 3.2, 0.1]} c="#2f6df6" k="polos" />)}
        {/* bed, blue blanket, yellow pillow */}
        <B p={[-4.6, 0.5, -4.2]} s={[3.2, 0.5, 3.0]} c="#8a5a3b" k="papan" /><B p={[-4.6, 0.9, -4.2]} s={[3.0, 0.36, 2.8]} c="#f3f2ee" k="polos" /><B p={[-4.6, 1.0, -3.7]} s={[3.04, 0.3, 1.8]} c="#2f6df6" k="polos" /><B p={[-4.6, 1.2, -5.2]} s={[1.6, 0.3, 0.7]} c="#ffd23f" k="polos" /><B p={[-4.6, 1.3, -5.75]} s={[3.2, 1.6, 0.2]} c="#8a5a3b" k="papan" />
        {/* desk, chair, lamp, the empty spot where the torch stood */}
        <B p={[4.4, 1.5, -5.1]} s={[3.4, 0.14, 1.4]} c="#8a5a3b" k="papan" />{[3.0, 5.8].map((x) => <B key={'km' + x} p={[x, 0.72, -5.1]} s={[0.14, 1.44, 1.2]} c="#6d4630" k="polos" />)}
        <B p={[5.4, 1.9, -5.3]} s={[0.3, 0.6, 0.3]} c="#3a3f47" k="polos" /><B p={[5.2, 2.3, -5.1]} s={[0.7, 0.24, 0.5]} c="#ffd23f" k="polos" glow={night ? 1.4 : 0.2} />
        {[3.4, 3.8, 4.2].map((x, i) => <B key={'bk' + i} p={[x, 1.86, -5.4]} s={[0.26, 0.6 - i * 0.06, 0.5]} c={['#d94a3a', '#2f6df6', '#3fae6a'][i]} k="polos" />)}
        <B p={[4.2, 0.6, -3.7]} s={[1.0, 0.14, 1.0]} c="#2f6df6" k="polos" /><B p={[4.2, 1.2, -3.26]} s={[1.0, 1.2, 0.14]} c="#2f6df6" k="polos" />{[[3.8, -4.1], [4.6, -4.1], [3.8, -3.3], [4.6, -3.3]].map(([x, z], i) => <B key={'kk' + i} p={[x, 0.3, z]} s={[0.12, 0.6, 0.12]} c="#3a3f47" k="polos" />)}
        {/* a shelf, a paper boat, a rug */}
        <B p={[-2.0, 4.6, -5.7]} s={[2.4, 0.12, 0.6]} c="#8a5a3b" k="papan" /><B p={[-2.4, 4.86, -5.7]} s={[0.7, 0.36, 0.3]} c="#f6f6f2" k="polos" /><B p={[-1.5, 4.9, -5.7]} s={[0.4, 0.5, 0.4]} c="#ffd23f" k="polos" />
        <B p={[0, 0.03, -2]} s={[4.2, 0.06, 2.8]} c="#f1ead8" k="polos" shadow={false} /><B p={[0, 0.05, -2]} s={[3.4, 0.06, 2.0]} c="#2f6df6" k="polos" shadow={false} />
        {night && <pointLight position={[4.8, 2.6, -4.2]} color="#ffd98a" intensity={22} distance={10} decay={1.6} />}
      </>
    );
  },
};

// peron: the platform of the old station. Roof on iron posts, the bell, the clock that still runs, one track.
const peron = {
  outdoor: true,
  spots: { tengah: [0, -1.5], kiri: [-3.6, -1.5], kanan: [3.6, -1.5], bangku: [4.2, -3.6], bel: [-4.6, -3.4], ujung: [9, -2] },
  build: ({ time, clock = 0 }) => {
    const night = time === 'malam';
    return (
      <>
        <Clouds time={time} />{langitJauh(time)}
        <B p={[0, -1.3, -16]} s={[200, 0.4, 120]} c={night ? '#232a33' : '#8d8a7c'} k="polos" />
        <B p={[0, -0.5, -2]} s={[44, 1.0, 9]} c="#b9b3a4" k="ubin" /><B p={[0, 0.02, 2.2]} s={[44, 0.04, 0.4]} c="#ffd23f" k="polos" shadow={false} />
        {/* the track in front of the platform edge */}
        <B p={[0, -1.05, 5]} s={[44, 0.1, 4.4]} c="#5c574e" k="polos" />{Array.from({ length: 22 }, (_, i) => <B key={'bt' + i} p={[-21 + i * 2, -0.96, 5]} s={[0.5, 0.14, 3.4]} c="#4a3526" k="papan" />)}
        {[4.1, 5.9].map((z) => <B key={'rl' + z} p={[0, -0.84, z]} s={[44, 0.16, 0.16]} c="#9aa3ab" k="polos" />)}
        {/* the station wall behind, doors and windows, the roof */}
        <B p={[0, 3.2, -6.4]} s={[44, 6.6, 0.6]} c="#e8dcc0" k="polos" /><B p={[0, 0.6, -6.06]} s={[44, 1.2, 0.1]} c="#4a5a72" k="polos" />
        {[-12, -4, 4, 12].map((x, i) => i % 2 ? <group key={'jw' + x}><B p={[x, 3.3, -6.06]} s={[2.6, 2.2, 0.1]} c={night ? '#ffd98a' : '#5f7f92'} k="polos" glow={night ? 0.8 : 0.1} /><B p={[x, 3.3, -6.0]} s={[0.12, 2.2, 0.06]} c="#f6f6f2" k="polos" /></group> : <B key={'pt' + x} p={[x, 2.2, -6.06]} s={[2.2, 4.4, 0.1]} c="#4a5a72" k="polos" />)}
        {[-14, -7, 0, 7, 14].map((x) => <group key={'tg' + x}><B p={[x, 3.4, 1.2]} s={[0.3, 6.8, 0.3]} c="#3a3f47" k="polos" /><B p={[x, 6.4, -0.4]} s={[0.2, 0.2, 3.4]} c="#3a3f47" k="polos" r={[0.3, 0, 0]} /></group>)}
        <B p={[0, 7.0, -2.4]} s={[46, 0.3, 9.4]} c="#7a2c24" k="polos" r={[0.08, 0, 0]} /><B p={[0, 6.5, 2.2]} s={[46, 0.5, 0.2]} c="#f1ead8" k="polos" />
        {/* the bell on its post, the clock, the name board, a bench, a luggage trolley */}
        <B p={[-5.6, 2.2, -4.6]} s={[0.24, 4.4, 0.24]} c="#3a3f47" k="polos" /><B p={[-5.1, 4.3, -4.6]} s={[1.2, 0.16, 0.16]} c="#3a3f47" k="polos" /><B p={[-4.7, 3.76, -4.6]} s={[0.7, 0.8, 0.7]} c="#a8843a" k="polos" glow={0.15} /><B p={[-4.7, 3.26, -4.6]} s={[0.9, 0.14, 0.9]} c="#8a6a2a" k="polos" />
        <B p={[0, 5.4, -5.9]} s={[1.5, 1.5, 0.3]} c="#3a3f47" k="polos" /><B p={[0, 5.4, -5.72]} s={[1.2, 1.2, 0.06]} c="#f6f6f2" k="polos" glow={night ? 0.7 : 0.2} /><group position={[0, 5.4, -5.66]} rotation={[0, 0, -clock * 0.25]}><B p={[0, 0.22, 0]} s={[0.07, 0.48, 0.04]} c="#1c1c1f" k="polos" /></group><group position={[0, 5.4, -5.66]} rotation={[0, 0, -clock * 0.03 - 1.1]}><B p={[0, 0.16, 0]} s={[0.08, 0.36, 0.04]} c="#1c1c1f" k="polos" /></group>
        <B p={[8, 5.2, -5.9]} s={[5.4, 1.0, 0.2]} c="#2f6df6" k="polos" /><B p={[8, 5.2, -5.78]} s={[4.6, 0.3, 0.04]} c="#f6f6f2" k="polos" shadow={false} />
        <B p={[4.2, 0.5, -5.2]} s={[2.6, 0.14, 0.7]} c="#8a5a3b" k="papan" /><B p={[4.2, 0.9, -5.5]} s={[2.6, 0.7, 0.1]} c="#8a5a3b" k="papan" />{[3.1, 5.3].map((x) => <B key={'bk' + x} p={[x, 0.24, -5.2]} s={[0.12, 0.48, 0.6]} c="#3a3f47" k="polos" />)}
        <B p={[-10.4, 0.5, -4.4]} s={[2.2, 0.14, 1.2]} c="#6d4630" k="papan" /><B p={[-10.7, 1.0, -4.4]} s={[1.0, 0.8, 0.9]} c="#8a5a3b" k="polos" /><B p={[-9.8, 0.86, -4.4]} s={[0.7, 0.56, 0.8]} c="#d94a3a" k="polos" />
        {night && [-7, 7].map((x) => <pointLight key={x} position={[x, 5.6, -1]} color="#ffd98a" intensity={34} distance={15} decay={1.6} />)}
      </>
    );
  },
};

// dermagapijar: the wooden pier. Where eggs wash up on Pasang Terang and where the ship comes in at the end.
const dermagapijar = {
  outdoor: true,
  spots: { tengah: [0, -1.5], kiri: [-2.2, -1.5], kanan: [2.2, -1.5], ujung: [0, -11], tiang: [2.6, -5], pantai: [-8, 1.5, -0.5] },
  build: ({ time, clock = 0 }) => {
    const night = time === 'malam';
    return (
      <>
        <Clouds time={time} />{langitJauh(time)}
        <B p={[0, -1.4, -30]} s={[260, 0.4, 160]} c={night ? '#0f3552' : time === 'sore' ? '#4a6f96' : '#2a7fb8'} k="polos" glow={night ? 0.45 : 0.2} shadow={false} />
        {/* Pasang Terang: the water itself shimmers and drifts softly at night */}
        {night && Array.from({ length: 26 }, (_, i) => <B key={'pt' + i} p={[((i * 37) % 60) - 30 + Math.sin(clock * 0.7 + i) * 0.8, -1.16, -6 - ((i * 53) % 40)]} s={[2 + (i % 3), 0.04, 0.3]} c="#7df9ff" k="polos" glow={0.75 + Math.sin(clock * 2.1 + i * 0.9) * 0.55} shadow={false} />)}
        <B p={[-12, -0.9, 4]} s={[30, 1.2, 12]} c="#d8c9a0" k="polos" r={[0, 0, 0.04]} />
        {/* the pier, its posts, a rope rail on one side */}
        {Array.from({ length: 18 }, (_, i) => <B key={'pp' + i} p={[0, -0.06, 2 - i * 0.9]} s={[6, 0.16, 0.82]} c={i % 2 ? '#a7744a' : '#9a6a42'} k="papan" />)}
        {[-1, 1].flatMap((sx) => [1, -3, -7, -11, -13].map((z) => <B key={sx + '|' + z} p={[sx * 2.9, -0.2, z]} s={[0.4, 2.8, 0.4]} c="#5c4030" k="polos" />))}
        {[1, -3, -7, -11].map((z) => <B key={'tl' + z} p={[-2.9, 1.0, z - 2]} s={[0.08, 0.08, 4]} c="#e8dcc0" k="polos" />)}
        {/* the lamp post, crates, a net, a mooring bollard */}
        <B p={[2.9, 2.6, -5]} s={[0.2, 3.4, 0.2]} c="#3a3f47" k="polos" /><B p={[2.5, 4.3, -5]} s={[1.0, 0.14, 0.14]} c="#3a3f47" k="polos" /><B p={[2.1, 4.0, -5]} s={[0.44, 0.5, 0.44]} c="#ffe9a8" k="polos" glow={night ? 2.2 : 0.3} shadow={false} />
        <B p={[-2.0, 0.5, -8.4]} s={[1.0, 1.0, 1.0]} c="#8a5a3b" k="papan" /><B p={[-1.9, 1.3, -8.5]} s={[0.7, 0.6, 0.7]} c="#a7744a" k="papan" /><B p={[-2.1, 0.36, -6.9]} s={[0.9, 0.7, 0.9]} c="#2f6df6" k="polos" />
        <B p={[2.0, 0.3, -11.6]} s={[0.5, 0.6, 0.5]} c="#3a3f47" k="polos" /><B p={[2.0, 0.66, -11.6]} s={[0.7, 0.16, 0.7]} c="#3a3f47" k="polos" />
        {/* boats gently bobbing on the water */}
        {[[-9, -6, 0.3, '#2f6df6'], [10, -10, -0.4, '#d94a3a'], [7, -22, 0.2, '#f1ead8']].map(([x, z, r, c], i) => <group key={'kp' + i} position={[x, -1.0 + Math.sin(clock * 1.4 + i * 1.7) * 0.12, z]} rotation={[Math.sin(clock * 1.1 + i) * 0.04, r, Math.cos(clock * 1.3 + i) * 0.05]}>
          <B p={[0, 0, 0]} s={[1.8, 0.7, 5]} c={c} k="polos" /><B p={[0, 0.3, 0]} s={[1.4, 0.3, 4.4]} c="#6d4630" k="papan" /><B p={[0, 1.4, 0.4]} s={[0.12, 2.4, 0.12]} c="#5c4030" k="polos" />
        </group>)}
        {night && <pointLight position={[2.1, 3.6, -4.6]} color="#ffd98a" intensity={34} distance={14} decay={1.6} />}
      </>
    );
  },
};

// pasarpijar: the market lane. Stalls with awnings both sides, strings of bulbs, Bima's father's cart.
const pasarpijar = {
  outdoor: true,
  spots: { tengah: [0, -1.5], kiri: [-2.4, -2.5], kanan: [2.4, -2.5], jauh: [0, -9], gerobak: [3.4, -5.2], lapak: [-3.6, -4.6] },
  build: ({ time }) => {
    const night = time === 'malam', W = ['#d94a3a', '#2f6df6', '#ffd23f', '#3fae6a', '#f28c28', '#f1ead8'];
    return (
      <>
        <Clouds time={time} />{langitJauh(time)}
        <B p={[0, -0.1, -10]} s={[60, 0.2, 60]} c={night ? '#3a3d44' : '#a9a295'} k="ubin" />
        {[-1, 1].flatMap((sx) => [0, 1, 2, 3, 4].map((i) => { const z = -1 - i * 4, c = W[(i * 2 + (sx > 0 ? 1 : 0)) % 6]; return <group key={sx + '|' + i} position={[sx * 6.4, 0, z]}>
          <B p={[0, 0.7, 0]} s={[3.2, 1.4, 3.2]} c="#8a5a3b" k="papan" /><B p={[sx * -0.2, 1.5, 0]} s={[3.4, 0.14, 3.4]} c="#a7744a" k="papan" />
          {[-1.4, 1.4].map((dz) => <B key={dz} p={[sx * -1.5, 2.2, dz]} s={[0.14, 3.0, 0.14]} c="#5c4030" k="polos" />)}
          <B p={[sx * -0.9, 3.9, 0]} s={[4.4, 0.16, 3.6]} c={c} k="polos" r={[0, 0, sx * 0.2]} /><B p={[sx * -2.9, 3.3, 0]} s={[0.1, 0.5, 3.6]} c="#f1ead8" k="polos" />
          {[-1, 0, 1].map((d) => <B key={'dg' + d} p={[sx * -0.4 + d * 0.3 * sx, 1.86, d * 0.9]} s={[0.7, 0.5, 0.7]} c={W[(i + d + 3) % 6]} k="polos" />)}
          <B p={[sx * 2.2, 3, 0]} s={[1.2, 6, 3.8]} c={i % 2 ? '#d7cdb8' : '#c9bfa8'} k="polos" />
        </group>; }))}
        {/* strings of bulbs across the lane */}
        {[-3, -9, -15].map((z) => Array.from({ length: 9 }, (_, i) => <B key={z + '|' + i} p={[-4 + i, 4.6 - Math.sin(i / 8 * Math.PI) * 0.6, z]} s={[0.22, 0.22, 0.22]} c={i % 2 ? '#ffd23f' : '#ffe9a8'} k="polos" glow={night ? 2.2 : 0.4} shadow={false} />))}
        {/* the cart: red, two wheels, an awning */}
        <group position={[3.6, 0, -6.6]} rotation={[0, -0.3, 0]}>
          <B p={[0, 1.0, 0]} s={[2.2, 1.0, 1.3]} c="#d94a3a" k="polos" /><B p={[0, 1.56, 0]} s={[2.3, 0.12, 1.4]} c="#f1ead8" k="polos" />{[-0.9, 0.9].map((x) => <B key={x} p={[x, 2.3, 0.5]} s={[0.1, 1.4, 0.1]} c="#5c4030" k="polos" />)}
          <B p={[0, 3.0, 0.2]} s={[2.5, 0.12, 1.8]} c="#ffd23f" k="polos" />{[-0.9, 0.9].map((x) => <B key={'rd' + x} p={[x, 0.45, 0.7]} s={[0.9, 0.9, 0.16]} c="#3a3f47" k="polos" />)}
        </group>
        <B p={[0, 3.4, -21.5]} s={[18, 7, 1]} c="#c9bfa8" k="polos" /><B p={[0, 2.4, -20.9]} s={[3, 4.8, 0.1]} c="#4a5a72" k="polos" />
        {night && [-3, -11].map((z) => <pointLight key={z} position={[0, 4.4, z]} color="#ffd98a" intensity={40} distance={16} decay={1.6} />)}
      </>
    );
  },
};

// bioskoptua: the old cinema. The screen still faintly lit, torn red curtains, rows of seats. Layar's egg floats here.
const bioskoptua = {
  outdoor: false,
  lamp: [0, 7, 2],
  spots: { tengah: [0, -1.5], kiri: [-3.4, -2], kanan: [3.4, -2], lorong: [0, -5], layar: [0, -9.4, 0.8], telur: [0, -7.2, 2.2] },
  build: () => (
    <>
      <B p={[0, -0.1, -5]} s={[22, 0.2, 20]} c="#3a1d22" k="polos" /><B p={[0, 0.02, -4]} s={[2.4, 0.04, 14]} c="#7a2c24" k="polos" shadow={false} />
      <B p={[0, 6, -13]} s={[22, 12, 0.4]} c="#1c1418" k="polos" />{[-1, 1].map((sx) => <B key={sx} p={[sx * 11, 6, -5]} s={[0.4, 12, 20]} c="#231920" k="polos" />)}
      {/* the stage and the screen */}
      <B p={[0, 0.4, -11]} s={[18, 0.8, 3.6]} c="#5c4030" k="papan" />
      <B p={[0, 5.2, -12.6]} s={[14.6, 7.4, 0.2]} c="#2a2228" k="polos" /><B p={[0, 5.2, -12.44]} s={[13.8, 6.6, 0.1]} c="#e9e2ee" k="polos" glow={0.55} shadow={false} />
      {[[-3, 6.4, 0.4], [2.6, 4.2, -0.3], [4.4, 7.0, 0.7]].map(([x, y, r], i) => <B key={'rb' + i} p={[x, y, -12.36]} s={[0.08, 2.2, 0.04]} c="#2a2228" k="polos" r={[0, 0, r]} shadow={false} />)}
      {/* curtains: whole on the left, in rags on the right */}
      {Array.from({ length: 5 }, (_, i) => <B key={'tk' + i} p={[-9.6 + i * 0.5, 5.0, -12.2 + (i % 2) * 0.16]} s={[0.5, 9.4, 0.2]} c={i % 2 ? '#7a1820' : '#5e1219'} k="polos" />)}
      {Array.from({ length: 5 }, (_, i) => <B key={'tn' + i} p={[9.6 - i * 0.5, 9.7 - (1.6 + (i * 7 % 4)) / 2 - (i % 2), -12.2 + (i % 2) * 0.16]} s={[0.5, 1.6 + (i * 7 % 4) * 1.4, 0.2]} c={i % 2 ? '#7a1820' : '#5e1219'} k="polos" />)}
      <B p={[0, 9.9, -12.1]} s={[20, 0.9, 0.5]} c="#7a1820" k="polos" /><B p={[0, 9.4, -12.0]} s={[20, 0.12, 0.3]} c="#c9a227" k="polos" />
      {/* seats, a few folded, a few broken */}
      {[-1, 1].flatMap((sx) => [0, 1, 2].flatMap((row) => [0, 1, 2, 3].map((i) => { const x = sx * (2.4 + i * 1.5), z = -3.4 - row * 2.2, patah = (row * 4 + i + (sx > 0 ? 1 : 0)) % 7 === 0; return <group key={sx + '|' + row + '|' + i} position={[x, 0, z]} rotation={[patah ? 0.5 : 0, 0, patah ? 0.2 : 0]}>
        <B p={[0, 0.5, 0]} s={[1.2, 0.3, 1.0]} c="#7a1820" k="polos" /><B p={[0, 1.2, 0.5]} s={[1.2, 1.4, 0.24]} c="#8a1d26" k="polos" /><B p={[0, 0.2, 0]} s={[1.0, 0.4, 0.8]} c="#2a2228" k="polos" />
      </group>; })))}
      {/* the projector's shaft from the back, dust in it */}
      <B p={[0, 8.4, -4]} s={[0.24, 0.24, 16]} c="#f4eefa" k="polos" glow={0.35} shadow={false} r={[0.1, 0, 0]} />
      {[-1, 1].map((sx) => <B key={'lp' + sx} p={[sx * 10.7, 4.2, -6]} s={[0.2, 0.7, 0.5]} c="#ffb070" k="polos" glow={0.9} shadow={false} />)}
      <pointLight position={[0, 5, -9.6]} color="#e9dcf4" intensity={38} distance={18} decay={1.5} />
    </>
  ),
};

// gudanglelang: the Lelang Sunyi's warehouse. Racks of stolen eggs in crates, a lectern under one lamp, no windows.
const gudanglelang = {
  outdoor: false,
  lamp: [0, 8, 0],
  spots: { tengah: [0, -1.5], kiri: [-3.6, -2], kanan: [3.6, -2], mimbar: [0, -7.4, 0.6], rak: [-6.4, -4], pintu: [0, 3] },
  build: () => (
    <>
      <B p={[0, -0.1, -5]} s={[30, 0.2, 24]} c="#3c3d40" k="ubin" />
      <B p={[0, 7, -14]} s={[30, 14, 0.4]} c="#2a2b2e" k="polos" />{[-1, 1].map((sx) => <B key={sx} p={[sx * 15, 7, -5]} s={[0.4, 14, 24]} c="#303134" k="polos" />)}
      {/* racks: every crate holds an egg and a number, none has a watcher */}
      {[-1, 1].flatMap((sx) => [0, 1].map((k) => <group key={sx + '|' + k} position={[sx * (8.6 + k * 3.4), 0, -6 + k * 0.6]}>
        {[0, 2.2, 4.4, 6.6].map((y) => <B key={y} p={[0, y + 0.1, 0]} s={[2.4, 0.16, 10]} c="#4a4c50" k="polos" />)}
        {[-4.8, -1.6, 1.6, 4.8].map((z) => <B key={'tg' + z} p={[0, 3.6, z]} s={[0.2, 7.2, 0.2]} c="#3a3c40" k="polos" />)}
        {[0, 1, 2].flatMap((lv) => [-3.4, -1.1, 1.2, 3.5].map((z, i) => <group key={lv + '|' + i} position={[0, lv * 2.2 + 0.2, z]}>
          <B p={[0, 0.7, 0]} s={[1.6, 1.3, 1.7]} c={(lv + i) % 3 ? '#6b5a48' : '#5c4c3c'} k="papan" />
          <B p={[sx * -0.82, 0.7, 0]} s={[0.06, 0.5, 0.5]} c={['#7df9ff', '#ffd23f', '#ff6b6b', '#7dff8a'][(lv * 4 + i) % 4]} k="polos" glow={0.9} shadow={false} />
          <B p={[sx * -0.82, 1.2, 0.5]} s={[0.05, 0.24, 0.4]} c="#f1ead8" k="polos" shadow={false} />
        </group>))}
      </group>))}
      {/* the block and the lectern, the gavel, a grey cloth */}
      <B p={[0, 0.3, -8.4]} s={[8, 0.6, 4]} c="#2a2b2e" k="polos" /><B p={[0, 0.66, -8.4]} s={[7.4, 0.12, 3.4]} c="#6e7078" k="polos" />
      <B p={[2.6, 1.5, -7.6]} s={[1.3, 1.7, 0.9]} c="#4a3526" k="papan" /><B p={[2.6, 2.4, -7.6]} s={[1.5, 0.12, 1.1]} c="#5c4030" k="papan" r={[0.25, 0, 0]} /><B p={[2.6, 2.56, -7.5]} s={[0.5, 0.16, 0.2]} c="#1c1c1f" k="polos" />
      <B p={[-1.4, 1.2, -8.6]} s={[1.2, 1.0, 1.2]} c="#8d8d8d" k="polos" />
      {/* chains from the roof, one hanging lamp */}
      {[-6, -2.4, 4.4, 7].map((x, k) => Array.from({ length: 6 + k % 3 }, (_, i) => <B key={x + '|' + i} p={[x, 13.6 - i * 0.6, -9 - (k % 2) * 2]} s={i % 2 ? [0.12, 0.6, 0.3] : [0.3, 0.6, 0.12]} c="#55585e" k="polos" />))}
      <B p={[0, 10, -7.4]} s={[0.08, 6, 0.08]} c="#1c1c1f" k="polos" /><B p={[0, 6.8, -7.4]} s={[1.6, 0.5, 1.6]} c="#3a3c40" k="polos" /><B p={[0, 6.5, -7.4]} s={[0.8, 0.3, 0.8]} c="#e8f4ff" k="polos" glow={2.2} shadow={false} />
      <pointLight position={[0, 6, -7.2]} color="#dfeaff" intensity={70} distance={17} decay={1.7} />
    </>
  ),
};

// lokersegel: the Balai Temu's corridor of sealed lockers. Grey, numbered, a red seal on every door; some glow at the seams.
const lokersegel = {
  outdoor: false,
  lamp: [0, 6, 0],
  spots: { tengah: [0, -1.5], kiri: [-1.8, -2.5], kanan: [1.8, -2.5], jauh: [0, -9], meja: [0, 2], loker: [-3.0, -4.6] },
  build: () => (
    <>
      <B p={[0, -0.1, -6]} s={[10, 0.2, 26]} c="#9a9da3" k="ubin" /><B p={[0, 7.1, -6]} s={[10, 0.2, 26]} c="#c7c9ce" k="polos" />
      <B p={[0, 3.5, -19]} s={[10, 7, 0.4]} c="#7d7f88" k="polos" /><B p={[0, 2.4, -18.76]} s={[2.4, 4.8, 0.1]} c="#5a5c66" k="polos" /><B p={[0, 5.5, -18.74]} s={[1.6, 0.5, 0.06]} c="#d94a3a" k="polos" glow={0.5} />
      {[-1, 1].flatMap((sx) => Array.from({ length: 9 }, (_, i) => [0, 1, 2].map((lv) => { const z = 4 - i * 2.5, hidup = (i * 3 + lv + (sx > 0 ? 2 : 0)) % 5 === 0; return <group key={sx + '|' + i + '|' + lv} position={[sx * 4.4, 1.2 + lv * 2.2, z]}>
        <B p={[0, 0, 0]} s={[1.0, 2.1, 2.4]} c={(i + lv) % 2 ? '#7d7f88' : '#73757e'} k="polos" />
        <B p={[sx * -0.52, 0, 0]} s={[0.06, 1.9, 2.2]} c={(i + lv) % 2 ? '#8b8d96' : '#82848d'} k="polos" />
        <B p={[sx * -0.57, 0, 0.7]} s={[0.06, 0.3, 0.3]} c="#d94a3a" k="polos" glow={0.25} /><B p={[sx * -0.57, 0.66, -0.5]} s={[0.05, 0.24, 0.6]} c="#f1ead8" k="polos" shadow={false} />
        {hidup && <B p={[sx * -0.56, -0.98, 0]} s={[0.05, 0.06, 2.1]} c={['#7dff8a', '#ffb070', '#9ad7ff'][(i + lv) % 3]} k="polos" glow={2.2} shadow={false} />}
      </group>; })))}
      {Array.from({ length: 5 }, (_, i) => <B key={'lp' + i} p={[0, 6.94, 3 - i * 5]} s={[1.6, 0.1, 0.5]} c="#f2f6ff" k="polos" glow={1.5} shadow={false} />)}
      {[2, -8].map((z) => <pointLight key={z} position={[0, 6, z]} color="#e8f0ff" intensity={44} distance={16} decay={1.6} />)}
    </>
  ),
};

// terowongan: the tunnel under the station where Lok is sealed. Brick arch, one track, the dark at the end of it.
const terowongan = {
  outdoor: false,
  lamp: [0, 6, 4],
  spots: { tengah: [0, -1.5], kiri: [-2.6, -2], kanan: [2.6, -2], jauh: [0, -12], segel: [0, -16] },
  build: () => (
    <>
      <B p={[0, -0.1, -14]} s={[16, 0.2, 60]} c="#3a3733" k="polos" />
      {Array.from({ length: 26 }, (_, i) => <B key={'bt' + i} p={[0, 0.06, 8 - i * 2]} s={[5.2, 0.16, 0.6]} c="#4a3526" k="papan" />)}
      {[-1.7, 1.7].map((x) => <B key={'rl' + x} p={[x, 0.22, -14]} s={[0.18, 0.18, 60]} c="#8a949a" k="polos" />)}
      {/* the arch, ring after ring, a few bricks lighter */}
      {Array.from({ length: 12 }, (_, i) => { const z = 6 - i * 4.4; return <group key={'lk' + i} position={[0, 0, z]}>
        {[-1, 1].map((sx) => <B key={sx} p={[sx * 6.2, 2.6, 0]} s={[1.2, 5.2, 4.4]} c={i % 2 ? '#5a4136' : '#51392f'} k="polos" />)}
        {[-1, 1].map((sx) => <B key={'m' + sx} p={[sx * 4.9, 6.2, 0]} s={[2.6, 1.3, 4.4]} c={i % 2 ? '#51392f' : '#5a4136'} k="polos" r={[0, 0, sx * -0.6]} />)}
        <B p={[0, 7.3, 0]} s={[6.4, 1.2, 4.4]} c={i % 3 ? '#4a342b' : '#5a4136'} k="polos" />
        {i % 3 === 1 && <group><B p={[-5.5, 4.2, 0]} s={[0.3, 0.5, 0.3]} c="#ffb070" k="polos" glow={1.6} shadow={false} /><pointLight position={[-4.8, 4.2, 0]} color="#ffb070" intensity={18} distance={10} decay={1.7} /></group>}
      </group>; })}
      {/* the seal: a gate of bars with the Balai's red plate, and behind it nothing you can see */}
      {Array.from({ length: 9 }, (_, i) => <B key={'jr' + i} p={[-4.4 + i * 1.1, 3.4, -20]} s={[0.24, 6.8, 0.24]} c="#55585e" k="polos" />)}
      {[1.4, 4.6].map((y) => <B key={'pl' + y} p={[0, y, -20]} s={[10, 0.3, 0.3]} c="#55585e" k="polos" />)}
      <B p={[0, 3.0, -19.8]} s={[1.6, 1.6, 0.14]} c="#d94a3a" k="polos" glow={0.5} /><B p={[0, 3.0, -19.7]} s={[0.9, 0.9, 0.06]} c="#f1ead8" k="polos" shadow={false} />
      <B p={[0, 4, -44]} s={[14, 9, 0.4]} c="#050607" k="polos" shadow={false} />
    </>
  ),
};
export const MENETAS_SETS = { loket13, gangpesisir, mercusuar, sela, gelap, kamarpijar, peron, dermagapijar, pasarpijar, bioskoptua, gudanglelang, lokersegel, terowongan };
