// Paling Bawah (action) wave-3 sets + kamarkala, extracted from Sets.jsx.
import { B, Sign, shade } from '../blocks.jsx';
import { Motor } from '../aset.jsx';
import { ASPAL, Clouds, Drum, Kapur, Krat, Lamp, langitJauh, Perabot, SKY, TiangListrik, Tree } from './shared.jsx';

// toiletsekolah: the boys' toilet. Narrow, tiled, one flickering tube, three stalls. Where people get cornered.
const toiletsekolah = {
  outdoor: false,
  lamp: [0, 5.4, -1],
  spots: { tengah: [0, -1.5], pintu: [3.6, 1.2], wastafel: [-3.2, -1.2], bilik: [1.6, -4.2], sudut: [-3.4, -4.4] },
  build: ({ color, clock = 0 }) => {
    const tubeGlow = (Math.sin(clock * 23) * Math.sin(clock * 7.3) > 0.88) ? 0.5 : 1.7;
    return (
    <>
      <Kapur p={[4.8, 2.9, -3.6]} r={-1.5708} w={color} />
      <B p={[0, -0.1, -2]} s={[10, 0.2, 10]} c="#b9c4c4" k="ubin" tile={10} />
      <B p={[0, 3, -6.6]} s={[10, 6, 0.3]} c="#dfe7e4" k="ubin" tile={8} /><B p={[0, 4.9, -6.42]} s={[10, 2.2, 0.06]} c="#c8cdc6" k="polos" />
      {[-1, 1].map((sx) => <group key={sx}><B p={[sx * 5, 3, -2]} s={[0.3, 6, 10]} c="#d6dfdc" k="ubin" tile={8} /><B p={[sx * 4.82, 4.9, -2]} s={[0.06, 2.2, 10]} c="#c8cdc6" k="polos" /></group>)}
      <B p={[0, 2.0, -6.4]} s={[10, 0.16, 0.08]} c="#3f8f7a" k="polos" />
      {/* three stalls on the back wall, one door hanging open */}
      {[0, 1, 2].map((i) => <group key={'bl' + i} position={[-0.4 + i * 1.9, 0, -5.2]}>
        <B p={[-0.95, 1.9, 0]} s={[0.1, 3.8, 2.6]} c="#3f8f7a" k="polos" /><B p={[0.95, 1.9, 0]} s={[0.1, 3.8, 2.6]} c="#3f8f7a" k="polos" />
        <group position={[-0.9, 0, 1.3]} rotation={[0, i === 1 ? -1.1 : 0, 0]}><B p={[0.85, 1.9, 0]} s={[1.7, 3.3, 0.08]} c="#4fa08a" k="polos" /><B p={[1.5, 1.9, 0.06]} s={[0.1, 0.24, 0.06]} c="#c9ccd1" k="polos" /></group>
        <B p={[0, 0.4, -0.6]} s={[0.8, 0.8, 1.0]} c="#f6f6f2" k="polos" />
      </group>)}
      {/* sinks and a cracked mirror on the left wall, a mop bucket, the high window */}
      {[0, 1, 2].map((i) => <group key={'ws' + i} position={[-4.5, 0, 0.6 - i * 1.6]}><B p={[0, 1.5, 0]} s={[0.9, 0.3, 1.1]} c="#f6f6f2" k="polos" /><B p={[-0.2, 1.9, 0]} s={[0.12, 0.4, 0.12]} c="#c9ccd1" k="polos" /><B p={[-0.3, 0.7, 0]} s={[0.14, 1.4, 0.14]} c="#c9ccd1" k="polos" /></group>)}
      <B p={[-4.8, 3.3, -1]} s={[0.06, 1.8, 4.6]} c="#9fc6d4" k="polos" glow={0.15} /><B p={[-4.76, 3.5, -1.8]} s={[0.04, 1.3, 0.05]} c="#5a6a70" k="polos" r={[0.5, 0, 0]} /><B p={[-4.76, 3.1, -1.4]} s={[0.04, 0.9, 0.05]} c="#5a6a70" k="polos" r={[-0.7, 0, 0]} />
      <B p={[-3.8, 0.4, -5.6]} s={[0.8, 0.8, 0.8]} c="#e0b23a" k="polos" /><B p={[-3.5, 1.6, -5.8]} s={[0.1, 3.0, 0.1]} c="#8a5a3b" k="polos" r={[0, 0, -0.14]} />
      <B p={[2.6, 5.0, -6.4]} s={[2.4, 0.9, 0.08]} c="#cfe6f2" k="polos" glow={0.6} shadow={false} />{[1.8, 2.6, 3.4].map((x) => <B key={'jr' + x} p={[x, 5.0, -6.34]} s={[0.08, 0.9, 0.06]} c="#5a6a70" k="polos" />)}
      <B p={[4.84, 2.2, 1.2]} s={[0.08, 4.4, 2.0]} c="#3f8f7a" k="polos" />
      <B p={[0, 5.9, -2]} s={[2.4, 0.12, 0.3]} c="#f2fff8" k="polos" glow={tubeGlow} shadow={false} />
      <pointLight position={[0, 5.2, -2]} color="#e6fff2" intensity={34} distance={14} decay={1.6} />
    </>
    );
  },
};

// gor: the indoor sports hall. A basketball court, a stand down one side, banners; `color` = the home school's colour.
const gor = {
  outdoor: false,
  lamp: [0, 12, 2],
  spots: { tengah: [0, -3], kiri: [-6, -3], kanan: [6, -3], ring: [11.5, -3], tribun: [0, -10.4, 1.6], pintu: [-13, 2] },
  build: ({ color }) => {
    const c = color || '#2f6df6';
    return (
      <>
        <Kapur p={[14, 7.6, -16.3]} r={0} w={color} />
        <B p={[0, -0.1, -4]} s={[34, 0.2, 22]} c="#c98f52" k="papan" />
        {/* court lines */}
        {[[0, -3, 26, 0.14], [0, 3.9, 26, 0.14], [0, -9.9, 26, 0.14]].map(([x, z, w, d], i) => i === 0 ? null : <B key={'gl' + i} p={[x, 0.02, z]} s={[w, 0.04, d]} c="#f6f6f2" k="polos" shadow={false} />)}
        {[-13, 0, 13].map((x) => <B key={'gv' + x} p={[x, 0.02, -3]} s={[0.14, 0.04, 13.9]} c="#f6f6f2" k="polos" shadow={false} />)}
        <B p={[0, 0.015, -3]} s={[3.6, 0.03, 3.6]} c={c} k="polos" shadow={false} />
        {[-1, 1].map((sx) => <group key={sx}>
          <B p={[sx * 10.6, 0.015, -3]} s={[4.8, 0.03, 4.2]} c={c} k="polos" shadow={false} />
          <B p={[sx * 14.4, 3.2, -3]} s={[0.3, 6.4, 0.3]} c="#3a3f47" k="polos" /><B p={[sx * 13.4, 6.2, -3]} s={[2.2, 0.2, 0.2]} c="#3a3f47" k="polos" />
          <B p={[sx * 12.5, 6.4, -3]} s={[0.12, 2.0, 3.0]} c="#f6f6f2" k="polos" /><B p={[sx * 12.42, 6.0, -3]} s={[0.06, 0.9, 1.2]} c="#d94a3a" k="polos" shadow={false} /><B p={[sx * 12.0, 5.6, -3]} s={[0.8, 0.08, 0.8]} c="#f28c28" k="polos" />
        </group>)}
        {/* the stand along the back, the wall above it, high windows, banners */}
        {[0, 1, 2, 3].map((i) => <B key={'tb' + i} p={[0, 0.5 + i * 0.8, -11.6 - i * 1.2]} s={[30, 1.0 + i * 1.6, 1.2]} c={i % 2 ? '#7d8791' : '#6e7882'} k="polos" />)}
        <B p={[0, 8, -16.6]} s={[34, 16, 0.4]} c="#dcd6c8" k="polos" />{[-1, 1].map((sx) => <B key={'sd' + sx} p={[sx * 17, 8, -4]} s={[0.4, 16, 26]} c="#d2ccbe" k="polos" />)}
        {[-12, -6, 0, 6, 12].map((x) => <B key={'jd' + x} p={[x, 11.6, -16.36]} s={[4, 2.4, 0.08]} c="#cfe6f2" k="polos" glow={0.7} shadow={false} />)}
        {[-9, 0, 9].map((x, i) => <group key={'sp' + x}><B p={[x, 7.6, -16.3]} s={[4.4, 2.4, 0.08]} c={i === 1 ? c : '#f6f6f2'} k="polos" /><B p={[x, 7.6, -16.24]} s={[3.4, 0.4, 0.04]} c={i === 1 ? '#f6f6f2' : c} k="polos" shadow={false} /></group>)}
        {/* roof trusses and lamps, a scoreboard, a rack of balls */}
        {[-8, 0, 8].map((x) => <group key={'rg' + x}><B p={[x, 14.6, -4]} s={[0.4, 0.6, 26]} c="#55585e" k="polos" /><B p={[x, 14.0, -3]} s={[1.6, 0.3, 1.6]} c="#f2f6ff" k="polos" glow={1.4} shadow={false} /></group>)}
        <B p={[0, 13.4, -16.2]} s={[6, 2.4, 0.3]} c="#1c1c1f" k="polos" />{[-1.6, 1.6].map((x) => <B key={'sk' + x} p={[x, 13.4, -16.02]} s={[1.6, 1.2, 0.06]} c="#ff5a4a" k="polos" glow={1.2} shadow={false} />)}
        <B p={[-15.6, 0.9, 4]} s={[1.0, 1.8, 2.4]} c="#3a3f47" k="polos" />{[0, 1, 2].map((i) => <B key={'bl' + i} p={[-15.6, 2.0, 3.2 + i * 0.8]} s={[0.6, 0.6, 0.6]} c="#f28c28" k="polos" />)}
        {[-8, 8].map((x) => <pointLight key={x} position={[x, 12, -2]} color="#fff4e0" intensity={90} distance={30} decay={1.5} />)}
      </>
    );
  },
};

// parkiran: the school's motorbike shed. Tin roof on posts, rows of bikes, oil on the concrete, the wall behind.
const parkiran = {
  outdoor: true,
  spots: { tengah: [0, -1.5], kiri: [-5, -2], kanan: [5, -2], lorong: [0, -6.5], pos: [9.6, -1], tembok: [0, -10] },
  build: ({ time, color }) => {
    const night = time === 'malam', W = ['#d94a3a', '#1c1c1f', '#2f6df6', '#f6f6f2', '#3a3f47', '#3fae6a'];
    const motor = (x, z, c, r, k) => (
      <group key={k} position={[x, 0, z]} rotation={[0, r, 0.08]}>
        {[-0.7, 0.7].map((d) => <B key={d} p={[0, 0.38, d]} s={[0.16, 0.76, 0.76]} c="#1c1c1f" k="polos" />)}
        <B p={[0, 0.8, 0]} s={[0.4, 0.5, 1.5]} c={c} k="polos" /><B p={[0, 1.1, -0.3]} s={[0.44, 0.2, 0.9]} c="#1c1c1f" k="polos" /><B p={[0, 1.3, 0.62]} s={[0.9, 0.08, 0.1]} c="#3a3f47" k="polos" /><B p={[0, 1.14, 0.74]} s={[0.24, 0.24, 0.1]} c="#ffe9a8" k="polos" />
      </group>);
    return (
      <>
        <Kapur p={[-4, 2.6, -11.12]} r={0} w={color} />
        <Clouds time={time} />{langitJauh(time)}
        <B p={[0, -0.1, -4]} s={[60, 0.2, 40]} c={night ? '#4a4c50' : '#9a9a94'} k="polos" />
        {[[-2, -3, 1.4], [3, -5.5, 1.0], [-5, -7, 0.8]].map(([x, z, s], i) => <B key={'ol' + i} p={[x, 0.01, z]} s={[s, 0.02, s * 0.7]} c="#3a3a3c" k="polos" shadow={false} />)}
        {[-1, 1].map((sx) => <group key={sx}>
          {[-9, -6, -3].map((z) => <B key={z} p={[sx * 2.4, 2, z]} s={[0.2, 4, 0.2]} c="#55585e" k="polos" />)}{[-9, -6, -3].map((z) => <B key={'o' + z} p={[sx * 8.4, 1.7, z]} s={[0.2, 3.4, 0.2]} c="#55585e" k="polos" />)}
          <B p={[sx * 5.4, 3.9, -6]} s={[6.6, 0.12, 7.4]} c="#7a8a94" k="polos" r={[0, 0, sx * -0.1]} />
          {Array.from({ length: 6 }, (_, i) => motor(sx * (3.4 + (i % 2) * 2.6), -3.2 - Math.floor(i / 2) * 2.6 - (i % 2) * 0.4, W[(i + (sx > 0 ? 3 : 0)) % 6], sx * 1.57 + (i % 3 - 1) * 0.1, sx + '|' + i))}
        </group>)}
        {/* one bike down in the lane */}
        <group position={[0.6, 0.3, -4.4]} rotation={[0, 0.6, 1.4]}><B p={[0, 0.5, 0]} s={[0.4, 0.5, 1.5]} c="#f28c28" k="polos" />{[-0.7, 0.7].map((d) => <B key={d} p={[0, 0.1, d]} s={[0.16, 0.76, 0.76]} c="#1c1c1f" k="polos" />)}</group>
        {/* the back wall with barbed wire, the guard post, a lamp */}
        <B p={[0, 2.2, -11.4]} s={[40, 4.4, 0.5]} c="#c9c2b2" k="polos" /><B p={[0, 4.6, -11.4]} s={[40, 0.1, 0.1]} c="#55585e" k="polos" />{Array.from({ length: 20 }, (_, i) => <B key={'kw' + i} p={[-19 + i * 2, 4.6, -11.4]} s={[0.1, 0.4, 0.4]} c="#55585e" k="polos" r={[0.8, 0, 0]} />)}
        <B p={[11, 1.6, -1]} s={[2.6, 3.2, 2.6]} c="#e8dcc0" k="polos" /><B p={[11, 3.4, -1]} s={[3.2, 0.3, 3.2]} c="#7a2c24" k="polos" /><B p={[9.66, 1.9, -1]} s={[0.08, 1.2, 1.6]} c={night ? '#ffd98a' : '#5f7f92'} k="polos" glow={night ? 0.9 : 0.1} />
        <B p={[-11, 3, -2]} s={[0.24, 6, 0.24]} c="#3a3f47" k="polos" /><B p={[-10.4, 5.9, -2]} s={[1.4, 0.2, 0.4]} c="#ffe9a8" k="polos" glow={night ? 2 : 0.3} shadow={false} />
        {night && <pointLight position={[-9.6, 5.2, -2.4]} color="#ffd98a" intensity={60} distance={18} decay={1.6} />}
      </>
    );
  },
};

// sasana: a boxing gym in a shophouse. The ring in the middle, heavy bags, a mirror wall, old posters.
const sasana = {
  outdoor: false,
  lamp: [0, 8, 0],
  spots: { ring: [0, -4, 1.0], sudutbiru: [-2.2, -5.8, 1.0], sudutmerah: [2.2, -2.2, 1.0], samsak: [-7.4, -3], bangku: [6.8, -1], pintu: [8.4, 3], tengah: [0, 0.6] },
  build: ({ color }) => (
    <>
      <Kapur p={[-10.76, 3.4, -6]} r={1.5708} w={color} />
      <B p={[0, -0.1, -3]} s={[22, 0.2, 18]} c="#5a5d63" k="polos" />
      <B p={[0, 5, -12]} s={[22, 10, 0.4]} c="#8a2f28" k="polos" /><B p={[0, 1.4, -11.76]} s={[22, 2.8, 0.1]} c="#3a3f47" k="polos" />{[-1, 1].map((sx) => <B key={sx} p={[sx * 11, 5, -3]} s={[0.4, 10, 18]} c="#c9c2b2" k="polos" />)}
      {/* the ring: platform, apron, posts, three ropes each side */}
      <B p={[0, 0.5, -4]} s={[7.6, 1.0, 7.6]} c="#2b2f3a" k="polos" /><B p={[0, 1.02, -4]} s={[7.2, 0.06, 7.2]} c="#d8dde6" k="polos" /><B p={[0, 1.06, -4]} s={[2.2, 0.04, 2.2]} c="#2f6df6" k="polos" shadow={false} />
      {[[-1, -1, '#2f6df6'], [1, 1, '#d94a3a'], [-1, 1, '#f6f6f2'], [1, -1, '#f6f6f2']].map(([sx, sz, c], i) => <group key={'tg' + i}><B p={[sx * 3.5, 2.0, -4 + sz * 3.5]} s={[0.3, 2.2, 0.3]} c="#3a3f47" k="polos" /><B p={[sx * 3.3, 2.2, -4 + sz * 3.3]} s={[0.5, 1.5, 0.5]} c={c} k="polos" /></group>)}
      {[1.6, 2.2, 2.8].flatMap((y, k) => [[0, -7.5, 7, 0.08], [0, -0.5, 7, 0.08]].map(([x, z, w, d], i) => <B key={k + 't' + i} p={[x, y, z]} s={[w, 0.08, d]} c={k === 1 ? '#d94a3a' : '#f6f6f2'} k="polos" />).concat([-3.5, 3.5].map((x) => <B key={k + 's' + x} p={[x, y, -4]} s={[0.08, 0.08, 7]} c={k === 1 ? '#d94a3a' : '#f6f6f2'} k="polos" />)))}
      {/* heavy bags, a speed bag, a tyre, the mirror, posters */}
      {[[-8, -3, '#1c1c1f'], [-8, -6.4, '#7a2c24'], [-6, -9.4, '#1c1c1f']].map(([x, z, c], i) => <group key={'sm' + i}><B p={[x, 7.6, z]} s={[0.06, 4.6, 0.06]} c="#8a949a" k="polos" /><B p={[x, 3.6, z]} s={[1.0, 3.4, 1.0]} c={c} k="polos" /><B p={[x, 4.4, z]} s={[1.04, 0.2, 1.04]} c="#c9ccd1" k="polos" /></group>)}
      <B p={[-9.6, 0.4, 1.4]} s={[1.9, 0.8, 1.9]} c="#1c1c1f" k="polos" />
      <B p={[10.76, 3.2, -5]} s={[0.08, 4.6, 9]} c="#9fc6d4" k="polos" glow={0.2} />
      {[-6, -2, 2, 6].map((x, i) => <B key={'ps' + i} p={[x, 6.6, -11.74]} s={[2.2, 3.0, 0.06]} c={['#ffd23f', '#f6f6f2', '#2f6df6', '#f28c28'][i]} k="polos" />)}
      <B p={[7.4, 0.5, 0.6]} s={[3.6, 0.16, 0.8]} c="#8a5a3b" k="papan" />{[6, 8.8].map((x) => <B key={'bk' + x} p={[x, 0.24, 0.6]} s={[0.14, 0.48, 0.7]} c="#3a3f47" k="polos" />)}<B p={[6.4, 0.74, 0.6]} s={[0.5, 0.36, 0.4]} c="#d94a3a" k="polos" /><B p={[7.0, 0.74, 0.5]} s={[0.5, 0.36, 0.4]} c="#d94a3a" k="polos" />
      <B p={[0, 10.6, -4]} s={[0.08, 4, 0.08]} c="#1c1c1f" k="polos" /><B p={[0, 8.5, -4]} s={[2.6, 0.4, 2.6]} c="#3a3c40" k="polos" /><B p={[0, 8.26, -4]} s={[1.8, 0.16, 1.8]} c="#fff4d8" k="polos" glow={2} shadow={false} />
      <pointLight position={[0, 7.6, -4]} color="#fff1cf" intensity={90} distance={20} decay={1.6} />
    </>
  ),
};

// tanggadarurat: the fire stairs at the back of a block. Concrete flights round a landing, a steel door, numbers on the wall.
const tanggadarurat = {
  outdoor: false,
  lamp: [0, 7, 1],
  spots: { bordes: [0, -1.5], pintu: [-3.2, -1.2], atas: [2.4, -6.6, 3.15], bawah: [-3.0, 2.4, 0], sudut: [3.4, -1.4] },
  build: ({ color }) => (
    <>
      <Kapur p={[1.8, 5.4, -6.98]} r={0} w={color} />
      <B p={[0, -0.1, -1]} s={[9, 0.2, 6]} c="#8f9095" k="polos" />
      <B p={[0, 6, -7.2]} s={[9, 14, 0.4]} c="#a9aaae" k="polos" />{[-1, 1].map((sx) => <B key={sx} p={[sx * 4.5, 6, -2]} s={[0.4, 14, 11]} c="#9c9da2" k="polos" />)}
      {/* the flight going up on the right, the one coming down behind it on the left */}
      {Array.from({ length: 10 }, (_, i) => <B key={'nk' + i} p={[2.4, 0.15 + i * 0.15, -2.4 - i * 0.42]} s={[3.6, 0.3 + i * 0.3, 0.44]} c={i % 2 ? '#7d7e83' : '#86878c'} k="polos" />)}
      <B p={[0, 3.0, -6.6]} s={[8.6, 0.3, 1.0]} c="#7d7e83" k="polos" />
      {Array.from({ length: 10 }, (_, i) => <B key={'n2' + i} p={[-2.4, 3.3 + i * 0.3, -6.0 + i * 0.42]} s={[3.6, 0.3, 0.44]} c={i % 2 ? '#74757a' : '#7d7e83'} k="polos" />)}
      {/* rails: yellow, chipped */}
      <B p={[0.5, 2.2, -4.2]} s={[0.1, 0.1, 4.6]} c="#e0b23a" k="polos" r={[0.62, 0, 0]} />{[0, 1, 2, 3].map((i) => <B key={'rl' + i} p={[0.5, 1.2 + i * 0.88, -2.6 - i * 1.2]} s={[0.1, 1.5, 0.1]} c="#e0b23a" k="polos" />)}
      <B p={[-0.5, 5.4, -4.2]} s={[0.1, 0.1, 4.6]} c="#e0b23a" k="polos" r={[-0.62, 0, 0]} />
      {/* the steel door, the floor number, a pipe, an exit lamp, a bucket of sand */}
      <B p={[-4.26, 2.0, -1.2]} s={[0.1, 4.0, 2.2]} c="#55606e" k="polos" /><B p={[-4.2, 2.0, -0.4]} s={[0.1, 0.3, 0.12]} c="#c9ccd1" k="polos" /><B p={[-4.2, 4.5, -1.2]} s={[0.1, 0.5, 1.2]} c="#3fae6a" k="polos" glow={1.6} shadow={false} />
      <Sign p={[-1.6, 5.2, -6.96]} w={2.2} h={1.6} text="3" bg="#a9aaae" fg="#d94a3a" size={1.3} />
      <B p={[4.1, 6, -6.6]} s={[0.3, 14, 0.3]} c="#d94a3a" k="polos" /><B p={[3.9, 0.5, 0.8]} s={[0.8, 1.0, 0.8]} c="#d94a3a" k="polos" />
      <B p={[0, 8.6, -3]} s={[1.6, 0.12, 0.3]} c="#f2f6ff" k="polos" glow={1.2} shadow={false} />
      <pointLight position={[0, 7.6, -3]} color="#e8f0ff" intensity={36} distance={15} decay={1.6} />
    </>
  ),
};

// bantaran: the concrete bank of the canal. A slope down to brown water, a pipe bridge, graffiti, weeds; the city behind.
const bantaran = {
  outdoor: true,
  spots: { tengah: [0, -1.5], kiri: [-5, -1.5], kanan: [5, -1.5], bawah: [0, 2.6, -1.6], atas: [0, -6.5, 1.2], pipa: [8, -3] },
  build: ({ time, color, clock = 0 }) => {
    const night = time === 'malam';
    return (
      <>
        <Kapur p={[8, 2.4, -7.38]} r={0} w={color} />
        <Clouds time={time} />{langitJauh(time)}
        <B p={[0, -0.1, -2]} s={[70, 0.2, 6]} c="#a5a69f" k="polos" />
        {/* slope up behind to the road, slope down in front to the water */}
        <B p={[0, 0.6, -6.6]} s={[70, 0.3, 4.4]} c="#9a9b94" k="polos" r={[0.3, 0, 0]} /><B p={[0, 1.2, -11]} s={[70, 0.3, 5]} c="#6e6f6a" k="polos" />
        <B p={[0, -0.9, 2.6]} s={[70, 0.3, 4.4]} c="#9a9b94" k="polos" r={[0.38, 0, 0]} /><B p={[0, -1.8, 10]} s={[70, 0.3, 12]} c={night ? '#2a3a3a' : '#6d6a4c'} k="polos" glow={0.12} shadow={false} />
        {Array.from({ length: 8 }, (_, i) => <B key={'ri' + i} p={[(((-24 + i * 7 + clock * 1.8) % 56 + 56) % 56) - 28, -1.62, 6.2 + (i % 3) * 2.4]} s={[2.2, 0.03, 0.16]} c={night ? '#6e8c8c' : '#a8a384'} k="polos" glow={0.2} shadow={false} />)}
        {Array.from({ length: 9 }, (_, i) => <B key={'sm' + i} p={[-32 + i * 8, 0.75, -6.6]} s={[0.1, 0.06, 4.4]} c="#7d7e78" k="polos" r={[0.3, 0, 0]} shadow={false} />)}
        {/* graffiti blocks on the upper slope, weeds, a shopping trolley */}
        {[[-9, color || '#2f6df6', 3.4], [-4.6, '#f6f6f2', 2.2], [3, color || '#2f6df6', 4], [9.6, '#f6f6f2', 2.6]].map(([x, c, w], i) => <B key={'gf' + i} p={[x, 0.86, -6.4]} s={[w, 0.05, 1.6 + (i % 2)]} c={c} k="polos" r={[0.3, 0, 0]} shadow={false} />)}
        {[-14, -7.4, 1.6, 6.2, 12.8].map((x, i) => <B key={'rp' + i} p={[x, 0.24, -4.3 + (i % 2) * 0.3]} s={[0.5, 0.5 + (i % 3) * 0.2, 0.3]} c="#5f8a4a" k="polos" />)}
        <group position={[-11, 0, 0.2]} rotation={[0, 0.5, 0.5]}><B p={[0, 0.7, 0]} s={[1.4, 0.9, 0.9]} c="#8a949a" k="polos" /><B p={[0.8, 1.3, 0]} s={[0.1, 0.5, 0.9]} c="#d94a3a" k="polos" /></group>
        {/* the pipe bridge and its two piers */}
        <B p={[8, 3.4, -1]} s={[1.3, 1.3, 30]} c="#3f78c9" k="polos" />{[-8, 6].map((z) => <B key={'pr' + z} p={[8, 1.4, z]} s={[1.8, 4.6, 1.2]} c="#7d7e78" k="polos" />)}{[-6, -1, 4].map((z) => <B key={'fl' + z} p={[8, 3.4, z]} s={[1.5, 1.5, 0.3]} c="#2f5a9c" k="polos" />)}
        {/* the road rail above, lamp posts, backs of houses */}
        <B p={[0, 2.0, -9]} s={[70, 0.14, 0.14]} c="#c9ccd1" k="polos" />{Array.from({ length: 12 }, (_, i) => <B key={'pg' + i} p={[-33 + i * 6, 1.7, -9]} s={[0.14, 0.8, 0.14]} c="#c9ccd1" k="polos" />)}
        {[-12, 4].map((x) => <group key={'lj' + x}><B p={[x, 4.2, -9.6]} s={[0.2, 6, 0.2]} c="#3a3f47" k="polos" /><B p={[x, 7.1, -9]} s={[0.4, 0.2, 1.4]} c="#ffe9a8" k="polos" glow={night ? 2 : 0.3} shadow={false} />{night && <pointLight position={[x, 6.4, -8]} color="#ffd98a" intensity={50} distance={18} decay={1.6} />}</group>)}
        {[-22, -13, -3, 7, 17, 26].map((x, i) => <group key={'rm' + i}><B p={[x, 4.2 + (i % 3) * 0.8, -15]} s={[7.4, 6 + (i % 3) * 1.6, 4]} c={['#d7cdb8', '#c9bfa8', '#b9c4c4', '#e8dcc0'][i % 4]} k="polos" /><B p={[x + 1, 4.4, -12.96]} s={[1.4, 1.4, 0.06]} c={night ? '#ffd98a' : '#5f7f92'} k="polos" glow={night && i % 2 ? 0.9 : 0.05} /></group>)}
      </>
    );
  },
};

// atapparkir: the top deck of a car park at night. Painted bays, a ramp, concrete kerb, the whole city lit behind.
const atapparkir = {
  outdoor: true,
  spots: { tengah: [0, -2], kiri: [-6, -2], kanan: [6, -2], tepi: [0, -9.4], ramp: [11, -1], lampu: [-8, -6] },
  build: ({ time, color, clock = 0 }) => {
    const night = time !== 'siang' && time !== 'sore';
    return (
      <>
        <Kapur p={[13, 2, 1.02]} r={0} w={color} />
        <Clouds time={time} />{langitJauh(time)}
        <B p={[0, -0.1, -4]} s={[40, 0.2, 22]} c="#55585e" k="polos" />
        {Array.from({ length: 9 }, (_, i) => <B key={'gp' + i} p={[-16 + i * 4, 0.01, -8.6]} s={[0.14, 0.02, 4.4]} c="#f6f6f2" k="polos" shadow={false} />)}
        {[-1, 1].map((sx) => <B key={'pn' + sx} p={[sx * 4, 0.01, 1.4]} s={[0.4, 0.02, 2.4]} c="#ffd23f" k="polos" shadow={false} r={[0, sx * 0.5, 0]} />)}
        <B p={[0, 0.55, -11.4]} s={[40, 1.1, 0.5]} c="#8f9095" k="polos" /><B p={[0, 1.2, -11.4]} s={[40, 0.1, 0.1]} c="#e0b23a" k="polos" />
        {[-1, 1].map((sx) => <B key={'sd' + sx} p={[sx * 20, 0.55, -4]} s={[0.5, 1.1, 22]} c="#8f9095" k="polos" />)}
        {/* two cars, the ramp head with its striped bar, lamp posts */}
        {[[-10, '#3a3f47'], [6, '#f6f6f2']].map(([x, c], i) => <group key={'mb' + i} position={[x, 0, -8.4]}><B p={[0, 0.7, 0]} s={[2.0, 0.9, 4.2]} c={c} k="polos" /><B p={[0, 1.4, -0.2]} s={[1.8, 0.7, 2.2]} c="#2a2c31" k="polos" />{[-1, 1].flatMap((a) => [-1.3, 1.3].map((z) => <B key={a + '|' + z} p={[a * 1.0, 0.3, z]} s={[0.24, 0.6, 0.6]} c="#1c1c1f" k="polos" />))}</group>)}
        <B p={[13.4, 1.6, -1]} s={[5, 3.2, 4]} c="#7d7e83" k="polos" /><B p={[10.86, 1.3, -1]} s={[0.1, 2.6, 3.0]} c="#1c1c1f" k="polos" />{[0, 1, 2, 3].map((i) => <B key={'pl' + i} p={[10.8, 2.9, -2.2 + i * 0.8]} s={[0.1, 0.24, 0.4]} c={i % 2 ? '#1c1c1f' : '#ffd23f'} k="polos" />)}
        {[-8, 8].map((x) => <group key={'lp' + x}><B p={[x, 3.4, -6]} s={[0.24, 6.8, 0.24]} c="#3a3f47" k="polos" /><B p={[x, 6.8, -6]} s={[1.8, 0.2, 0.5]} c="#f2f6ff" k="polos" glow={night ? 2.2 : 0.3} shadow={false} />{night && <pointLight position={[x, 6, -5.6]} color="#e8f0ff" intensity={60} distance={18} decay={1.6} />}</group>)}
        {night && <pointLight position={[0, 5, 1]} color="#cfe0ff" intensity={50} distance={16} decay={1.5} />}
        {/* the city beyond the kerb, with blinking red beacons on tall towers */}
        {Array.from({ length: 14 }, (_, i) => { const h = 8 + ((i * 7) % 5) * 5, x = -45 + i * 7; return <group key={'kt' + i}><B p={[x, h / 2 - 12, -34 - (i % 3) * 6]} s={[5.4, h + 20, 5]} c={i % 2 ? '#2a3140' : '#343c4d'} k="polos" shadow={false} />{night && i % 3 === 1 && <B p={[x, h - 1.8, -34 - (i % 3) * 6]} s={[0.45, 0.45, 0.45]} c="#ff3b3b" k="polos" glow={Math.sin(clock * 3 + i) > 0.3 ? 2.4 : 0.2} shadow={false} />}{night && [0, 1, 2, 3].map((k) => <B key={k} p={[x - 1 + (k % 2) * 2, h - 13 - Math.floor(k / 2) * 3 - (i % 2), -31.4 - (i % 3) * 6]} s={[1.0, 1.4, 0.06]} c="#ffd98a" k="polos" glow={1.1} shadow={false} />)}</group>; })}
      </>
    );
  },
};

// krl: inside a commuter train carriage. Long and narrow, bench seats down both sides, hand straps, the city passing.
const krl = {
  outdoor: false,
  lamp: [0, 4.6, 0],
  spots: { tengah: [0, -1.5], kiri: [-5, -1.5], kanan: [5, -1.5], pintu: [0, -3.0], jauhkiri: [-10, -1.5], jauhkanan: [10, -1.5], duduk: [3, -3.1, 0.9] },
  build: ({ time, color, moving = true, clock = 0 }) => {
    const night = time === 'malam', luar = night ? '#10182a' : time === 'sore' ? '#f0a868' : '#9fd4f2';
    const spd = moving ? clock * 14 : 0;
    return (
      <>
        <Kapur p={[-9, 1.5, -3.96]} s={0.6} r={0} w={color} />
        <B p={[0, -0.1, -1.5]} s={[34, 0.2, 5.4]} c="#7d8791" k="polos" /><B p={[0, 0.01, -1.5]} s={[34, 0.02, 0.5]} c="#e0b23a" k="polos" shadow={false} />
        <B p={[0, 5.5, -1.5]} s={[34, 0.3, 5.4]} c="#e6e9ee" k="polos" />
        {/* the far wall: windows, doors every few metres, the seat beneath */}
        <B p={[0, 2.7, -4.3]} s={[34, 5.4, 0.3]} c="#dfe3e8" k="polos" /><B p={[0, 3.3, -4.12]} s={[34, 1.9, 0.06]} c={luar} k="polos" glow={night ? 0.25 : 0.8} shadow={false} />
        {night && Array.from({ length: 12 }, (_, i) => <B key={'lk' + i} p={[(((-16 + i * 2.9 - spd) % 34 + 34) % 34) - 17, 3.0 + (i % 3) * 0.3, -4.08]} s={[0.4, 0.3, 0.04]} c="#ffd98a" k="polos" glow={1.2} shadow={false} />)}
        {Array.from({ length: 12 }, (_, i) => <B key={'tj' + i} p={[-16.5 + i * 3, 3.3, -4.08]} s={[0.3, 2.0, 0.1]} c="#dfe3e8" k="polos" />)}
        {[-9, 0, 9].map((x) => <group key={'pt' + x}><B p={[x, 2.5, -4.1]} s={[2.6, 5.0, 0.12]} c="#c9ced6" k="polos" /><B p={[x, 3.4, -4.02]} s={[1.9, 1.7, 0.06]} c={luar} k="polos" glow={night ? 0.25 : 0.8} shadow={false} /><B p={[x, 2.5, -4.0]} s={[0.08, 5.0, 0.06]} c="#8a949a" k="polos" /></group>)}
        {[-13.6, -4.5, 4.5, 13.6].map((x) => <group key={'kr' + x}><B p={[x, 0.9, -3.6]} s={[5.6, 0.3, 1.0]} c="#2f6df6" k="polos" /><B p={[x, 1.7, -4.0]} s={[5.6, 1.4, 0.2]} c="#2a5fd6" k="polos" /><B p={[x, 0.4, -3.7]} s={[5.6, 0.8, 0.8]} c="#9aa3ab" k="polos" /></group>)}
        {/* rails overhead, straps, poles, a route map, the end doors */}
        {[-2.6, -0.4].map((z) => <B key={'rl' + z} p={[0, 4.8, z]} s={[34, 0.1, 0.1]} c="#c9ccd1" k="polos" />)}
        {Array.from({ length: 16 }, (_, i) => <group key={'pg' + i} position={[-15 + i * 2, 4.75, -2.6]} rotation={[0, 0, moving ? Math.sin(clock * 4.5 + i * 0.6) * 0.1 : 0]}><B p={[0, -0.35, 0]} s={[0.06, 0.7, 0.06]} c="#f6f6f2" k="polos" /><B p={[0, -0.79, 0]} s={[0.3, 0.3, 0.08]} c="#f6f6f2" k="polos" /></group>)}
        {[-7.6, -1.5, 1.5, 7.6].map((x) => <B key={'tg' + x} p={[x, 2.7, -2.9]} s={[0.12, 5.4, 0.12]} c="#c9ccd1" k="polos" />)}
        <B p={[4.5, 4.86, -4.1]} s={[3.4, 0.7, 0.06]} c="#f6f6f2" k="polos" /><B p={[4.5, 4.86, -4.06]} s={[3.0, 0.08, 0.04]} c="#d94a3a" k="polos" shadow={false} />
        {[-1, 1].map((sx) => <group key={'uj' + sx}><B p={[sx * 17, 2.7, -1.5]} s={[0.3, 5.4, 5.4]} c="#c9ced6" k="polos" /><B p={[sx * 16.8, 2.4, -1.5]} s={[0.1, 4.4, 1.8]} c="#8a949a" k="polos" /><B p={[sx * 16.74, 3.4, -1.5]} s={[0.06, 1.4, 1.2]} c={luar} k="polos" glow={0.4} shadow={false} /></group>)}
        {Array.from({ length: 5 }, (_, i) => <B key={'lp' + i} p={[-12 + i * 6, 5.3, -1.5]} s={[2.6, 0.1, 0.5]} c="#f6fbff" k="polos" glow={1.5} shadow={false} />)}
        {[-8, 8].map((x) => <pointLight key={x} position={[x, 4.6, -1]} color="#eef6ff" intensity={40} distance={16} decay={1.6} />)}
      </>
    );
  },
};

// bengkel: a motorbike workshop in a shophouse. Roller door up, a bike on the stand, tyres, tool board, oil drums.
const bengkel = {
  outdoor: false,
  lamp: [0, 6, 2],
  spots: { tengah: [0, -1.5], kiri: [-4.4, -2], kanan: [4.4, -2], motor: [0, -4.6], meja: [-6.4, -5.4], depan: [0, 3.5], ban: [6.6, -5.2] },
  build: ({ time, color }) => (
    <>
      <Kapur p={[0.4, 3.2, -7.96]} r={0} w={color} />
      <B p={[0, -0.1, -2]} s={[18, 0.2, 16]} c="#5a5a58" k="polos" />{[[-2, -3, 2], [2.6, -5.6, 1.3], [0.4, -0.6, 0.9]].map(([x, z, s], i) => <B key={'ol' + i} p={[x, 0.01, z]} s={[s, 0.02, s * 0.7]} c="#2e2e30" k="polos" shadow={false} />)}
      <B p={[0, 4, -8.2]} s={[18, 8, 0.4]} c="#b9b3a4" k="polos" />{[-1, 1].map((sx) => <B key={sx} p={[sx * 9, 4, -2]} s={[0.4, 8, 16]} c="#aaa598" k="polos" />)}<B p={[0, 8.1, -2]} s={[18, 0.3, 16]} c="#8f8a7e" k="polos" />
      {/* the bike on the paddock stand, front wheel off */}
      <group position={[0, 0, -4.6]} rotation={[0, 0.5, 0]}>
        <B p={[0, 0.3, -0.9]} s={[0.9, 0.6, 0.5]} c="#d94a3a" k="polos" /><B p={[0, 1.2, 0]} s={[0.5, 0.6, 1.9]} c="#2f6df6" k="polos" /><B p={[0, 1.56, -0.4]} s={[0.5, 0.2, 1.0]} c="#1c1c1f" k="polos" /><B p={[0, 0.7, -0.9]} s={[0.2, 0.9, 0.9]} c="#1c1c1f" k="polos" /><B p={[0, 1.76, 0.8]} s={[1.0, 0.1, 0.12]} c="#3a3f47" k="polos" /><B p={[0, 1.0, 0.9]} s={[0.14, 1.2, 0.14]} c="#c9ccd1" k="polos" r={[0.3, 0, 0]} />
      </group>
      <B p={[1.8, 0.45, -3.4]} s={[0.2, 0.9, 0.9]} c="#1c1c1f" k="polos" r={[0, 0.3, 0.3]} />
      {/* tool board, bench with a vice, stacked tyres, drums, a compressor, a plastic stool */}
      <B p={[-4, 4.4, -7.96]} s={[6, 3, 0.1]} c="#8a5a3b" k="papan" />{Array.from({ length: 9 }, (_, i) => <B key={'al' + i} p={[-6.4 + i * 0.6, 4.4 + (i % 3 - 1) * 0.7, -7.88]} s={[0.14, 0.8 - (i % 2) * 0.3, 0.06]} c={i % 3 ? '#c9ccd1' : '#d94a3a'} k="polos" />)}
      <B p={[-5.6, 1.4, -6.9]} s={[5, 0.2, 1.4]} c="#6d4630" k="papan" />{[-7.8, -3.4].map((x) => <B key={'km' + x} p={[x, 0.7, -6.9]} s={[0.2, 1.4, 1.2]} c="#3a3f47" k="polos" />)}<B p={[-4.2, 1.8, -6.7]} s={[0.6, 0.6, 0.5]} c="#3f78c9" k="polos" />
      {[0, 1, 2, 3].map((i) => <B key={'bn' + i} p={[7, 0.3 + i * 0.6, -6.4]} s={[1.9, 0.56, 1.9]} c="#1c1c1f" k="polos" r={[0, i * 0.3, 0]} />)}<B p={[7.6, 0.9, -3.6]} s={[0.4, 1.8, 1.8]} c="#1c1c1f" k="polos" r={[0, 0, 0.2]} />
      <Drum p={[4.6, 0, -7]} c="#3f78c9" /><Drum p={[5.8, 0, -7.2]} c="#d94a3a" />
      <B p={[-7.8, 0.6, -2]} s={[1.0, 1.2, 1.8]} c="#e0b23a" k="polos" /><B p={[-2.4, 0.4, -2.6]} s={[0.7, 0.8, 0.7]} c="#3fae6a" k="polos" />
      <Sign p={[3.4, 6.2, -7.94]} w={5} h={1.2} text="TAMBAL BAN" bg="#ffd84a" fg="#1c1c1f" size={0.6} />
      {/* the roller door, rolled up; the street outside */}
      <B p={[0, 7.4, 6]} s={[18, 1.4, 0.5]} c="#7a8a94" k="polos" />
      <B p={[0, 6.6, -3]} s={[0.06, 2.8, 0.06]} c="#1c1c1f" k="polos" /><B p={[0, 5.1, -3]} s={[0.5, 0.5, 0.5]} c="#fff1cf" k="polos" glow={2} shadow={false} />
      <pointLight position={[0, 4.8, -3]} color="#fff1cf" intensity={70} distance={18} decay={1.6} />
      {langitJauh(time)}
    </>
  ),
};

// kolamkosong: a drained public pool. A blue-tiled pit with a deep end, ladders, a diving board; people watch from the edge.
const kolamkosong = {
  outdoor: true,
  spots: { dasar: [0, -4, -2.0], dalam: [6, -4, -2.6], dangkal: [-6, -4, -1.6], tepi: [0, 1.6], papan: [11.6, -4, 2.4], tribun: [0, -11.4, 0.8], tangga: [-10.4, -1] },
  build: ({ time, color, clock = 0 }) => {
    const night = time === 'malam';
    return (
      <>
        <Kapur p={[-5, -1.4, -8.22]} r={0} w={color} />
        <Clouds time={time} />{langitJauh(time)}
        {/* the deck around the pit: four slabs, so the pit is really a hole */}
        <B p={[0, -0.2, 4.6]} s={[40, 0.4, 9]} c="#cfc8b8" k="ubin" tile={10} /><B p={[0, -0.2, -13]} s={[40, 0.4, 9]} c="#cfc8b8" k="ubin" tile={10} />
        {[-1, 1].map((sx) => <B key={sx} p={[sx * 15.5, -0.2, -4.2]} s={[9, 0.4, 8.6]} c="#cfc8b8" k="ubin" tile={8} />)}
        {/* the pit: floor sloping to the deep end, tiled walls, a dark waterline, a puddle, leaves */}
        <B p={[0, -2.5, -4.2]} s={[22, 0.3, 8.6]} c="#6fb7d6" k="ubin" tile={12} r={[0, 0, -0.05]} />
        <B p={[0, -1.3, -8.4]} s={[22, 2.6, 0.3]} c="#7cc4e2" k="ubin" tile={10} />{[-1, 1].map((sx) => <B key={'dk' + sx} p={[sx * 11, -1.3, -4.2]} s={[0.3, 2.6, 8.6]} c="#74bcda" k="ubin" tile={6} />)}
        <B p={[0, -0.5, -8.22]} s={[22, 0.16, 0.06]} c="#2f5a9c" k="polos" shadow={false} />
        {[-6, 0, 6].map((x) => <B key={'ln' + x} p={[x, -2.3 - x * 0.05, -4.2]} s={[0.2, 0.04, 8]} c="#2f5a9c" k="polos" shadow={false} />)}
        <B p={[8, -2.72, -5.6]} s={[3.4, 0.04, 2.0]} c="#3a5a4a" k="polos" shadow={false} />{[[-3, -3], [2, -6.4], [5.4, -2.6], [-7.6, -6]].map(([x, z], i) => <B key={'dn' + i} p={[x, -2.3 - x * 0.05, z]} s={[0.4, 0.06, 0.3]} c={i % 2 ? '#8a6a2a' : '#5f8a4a'} k="polos" r={[0, i, 0]} shadow={false} />)}
        {/* ladders, the diving board, lane-rope reel, a lifeguard chair */}
        {[[-10.7, -1.4], [10.7, -7]].map(([x, z], i) => <group key={'tg' + i}>{[-0.3, 0.3].map((d) => <B key={d} p={[x, -0.6, z + d]} s={[0.1, 3.2, 0.1]} c="#c9ccd1" k="polos" />)}{[0, 1, 2, 3].map((k) => <B key={k} p={[x, -2.0 + k * 0.6, z]} s={[0.1, 0.08, 0.6]} c="#c9ccd1" k="polos" />)}</group>)}
        <B p={[12.4, 1.2, -4.2]} s={[1.2, 2.4, 1.6]} c="#9aa3ab" k="polos" /><B p={[10.4, 2.5, -4.2]} s={[5, 0.2, 1.0]} c="#2f6df6" k="polos" />
        <B p={[-13.6, 2, 1]} s={[0.16, 4, 0.16]} c="#f6f6f2" k="polos" /><B p={[-13.6, 3.8, 1]} s={[1.2, 0.16, 1.2]} c="#d94a3a" k="polos" /><B p={[-13.6, 4.6, 1.5]} s={[1.2, 1.4, 0.16]} c="#d94a3a" k="polos" />
        {/* the stand behind, the wall with a faded wave, lamps */}
        {[0, 1, 2].map((i) => <B key={'tb' + i} p={[0, 0.4 + i * 0.8, -11.6 - i * 1.2]} s={[26, 0.9 + i * 1.6, 1.2]} c={i % 2 ? '#b9b3a4' : '#a9a498'} k="polos" />)}
        <B p={[0, 4, -17.6]} s={[40, 8.4, 0.5]} c="#e8f1f4" k="polos" />{Array.from({ length: 8 }, (_, i) => <B key={'om' + i} p={[-17.5 + i * 5, 4.4 + (i % 2) * 0.8, -17.3]} s={[4.6, 1.0, 0.06]} c="#7cc4e2" k="polos" />)}
        {[-14, 14].map((x) => <group key={'lp' + x}><B p={[x, 4.5, -10]} s={[0.24, 9, 0.24]} c="#3a3f47" k="polos" /><B p={[x, 9, -9.4]} s={[1.6, 0.5, 1.0]} c="#f2f6ff" k="polos" glow={night ? 2.4 : 0.3} shadow={false} />{night && <pointLight position={[x * 0.7, 8, -6]} color="#e8f4ff" intensity={110} distance={30} decay={1.5} />}</group>)}
      </>
    );
  },
};

// posronda: the neighbourhood watch post at night. A raised hut, the kentongan, a duty board, a thermos; one warm bulb.
const posronda = {
  outdoor: true,
  spots: { depan: [0, -1], bale: [0, -3.4, 0.9], kiri: [-3.4, -1.4], kanan: [3.4, -1.4], jalan: [0, 3], kentongan: [2.6, -2.6] },
  build: ({ time, color, clock = 0 }) => {
    const night = time === 'malam';
    return (
      <>
        <Kapur p={[6, 2.8, -8.16]} r={0} w={color} />
        <Clouds time={time} />{langitJauh(time)}
        <B p={[0, -0.1, 0]} s={[60, 0.2, 40]} c={night ? '#3a3d44' : '#8f8d86'} k="polos" /><B p={[0, 0.0, 5]} s={[60, 0.04, 0.3]} c="#f6f6f2" k="polos" shadow={false} />
        {/* the hut: four posts, a plank floor at knee height, half walls, a tiled roof */}
        {[[-2.4, -2.2], [2.4, -2.2], [-2.4, -4.8], [2.4, -4.8]].map(([x, z], i) => <B key={'tg' + i} p={[x, 2.2, z]} s={[0.3, 4.4, 0.3]} c="#3f8f5a" k="polos" />)}
        <B p={[0, 0.8, -3.5]} s={[5.2, 0.2, 3.0]} c="#b98552" k="papan" />{[[-2.4, -3.5, 0.2, 2.9], [2.4, -3.5, 0.2, 2.9], [0, -4.9, 5.0, 0.2]].map(([x, z, w, d], i) => <B key={'dd' + i} p={[x, 1.5, z]} s={[w, 1.2, d]} c="#f6f6f2" k="polos" />)}
        <B p={[0, 2.1, -4.86]} s={[5.0, 0.14, 0.26]} c="#3f8f5a" k="polos" />
        <B p={[0, 4.7, -3.5]} s={[6.6, 0.3, 4.4]} c="#a8452f" k="polos" /><B p={[0, 5.2, -3.5]} s={[4.4, 0.7, 2.6]} c="#993c28" k="polos" /><B p={[0, 5.8, -3.5]} s={[2.2, 0.5, 1.0]} c="#a8452f" k="polos" />
        <Sign p={[0, 4.0, -2.0]} w={3.6} h={0.7} text="POS RONDA" bg="#f6f6f2" fg="#3f8f5a" size={0.4} />
        {/* kentongan, the duty board, thermos and glasses, a draughts board, sandals */}
        <B p={[2.1, 3.0, -2.3]} s={[0.34, 1.5, 0.34]} c="#8a5a3b" k="polos" /><B p={[2.1, 3.0, -2.12]} s={[0.08, 1.0, 0.06]} c="#3a2a1c" k="polos" /><B p={[2.1, 3.9, -2.3]} s={[0.06, 0.5, 0.06]} c="#e8dcc0" k="polos" />
        <B p={[-1.0, 2.9, -4.74]} s={[1.8, 1.3, 0.06]} c="#2a2c31" k="polos" />{[0, 1, 2, 3].map((i) => <B key={'jd' + i} p={[-1.0, 3.3 - i * 0.26, -4.7]} s={[1.4, 0.06, 0.03]} c="#f6f6f2" k="polos" shadow={false} />)}
        <B p={[1.4, 1.2, -4.2]} s={[0.3, 0.6, 0.3]} c="#d94a3a" k="polos" />{[0.8, 1.0].map((x) => <B key={'gl' + x} p={[x, 1.02, -3.9]} s={[0.14, 0.22, 0.14]} c="#e8f4ff" k="polos" />)}
        <B p={[-0.6, 0.94, -3.2]} s={[0.9, 0.06, 0.9]} c="#1c1c1f" k="polos" />{[0, 1, 2, 3].map((i) => <B key={'dm' + i} p={[-0.9 + (i % 2) * 0.44, 0.98, -3.4 + Math.floor(i / 2) * 0.44]} s={[0.22, 0.04, 0.22]} c="#f6f6f2" k="polos" shadow={false} />)}
        {[-0.3, 0.1].map((x) => <B key={'sd' + x} p={[x, 0.05, -1.6]} s={[0.26, 0.08, 0.6]} c="#2f6df6" k="polos" />)}
        {/* the lane: a wall with a mural stripe, a bamboo flag pole, potted plants, a parked bicycle, houses */}
        <B p={[0, 2.0, -8.4]} s={[60, 4.0, 0.4]} c="#d7cdb8" k="polos" /><B p={[0, 1.0, -8.16]} s={[60, 0.5, 0.06]} c="#d94a3a" k="polos" /><B p={[0, 0.5, -8.16]} s={[60, 0.5, 0.06]} c="#f6f6f2" k="polos" />
        <B p={[-4.2, 3.6, -2.2]} s={[0.12, 7.2, 0.12]} c="#c9a24a" k="polos" /><B p={[-3.5, 6.6, -2.2]} s={[1.4, 0.45, 0.04]} c="#d94a3a" k="polos" /><B p={[-3.5, 6.15, -2.2]} s={[1.4, 0.45, 0.04]} c="#f6f6f2" k="polos" />
        {[4.4, 5.4, -5.6].map((x, i) => <group key={'pt' + i}><B p={[x, 0.3, -5.6]} s={[0.6, 0.6, 0.6]} c="#a8452f" k="polos" /><B p={[x, 0.9, -5.6]} s={[0.8, 0.8, 0.8]} c="#4f9a5a" k="polos" /></group>)}
        {[-18, -9, 9, 18].map((x, i) => <group key={'rm' + i}><B p={[x, 3.4, -12]} s={[8, 5, 5]} c={['#e8dcc0', '#b9c4c4', '#d7cdb8', '#c9bfa8'][i]} k="polos" /><B p={[x, 6.3, -12]} s={[8.6, 0.8, 5.6]} c="#a8452f" k="polos" /><B p={[x + 1.4, 3.6, -9.46]} s={[1.4, 1.4, 0.06]} c={night ? '#ffd98a' : '#5f7f92'} k="polos" glow={night && i % 2 ? 0.9 : 0.05} /></group>)}
        <B p={[0, 4.2, -3.2]} s={[0.24, 0.3, 0.24]} c="#ffe9a8" k="polos" glow={night ? 2.6 : 0.4} shadow={false} />
        {night && <pointLight position={[0, 3.8, -3]} color="#ffcf8a" intensity={46} distance={13} decay={1.6} />}
      </>
    );
  },
};

// rusun: the open gallery of a walk-up flat block. Long, railed, doors one side, washing overhead, the yard far below.
const rusun = {
  outdoor: true,
  spots: { tengah: [0, -1.5], kiri: [-6, -1.5], kanan: [6, -1.5], jauhkiri: [-12, -1.5], jauhkanan: [12, -1.5], pintu: [3, -2.8], tangga: [15, -1.5] },
  build: ({ time, color }) => {
    const night = time === 'malam', c0 = color || '#2f6df6', P = [c0, '#7d7f88', '#c9c2b2', c0, '#9aa3ab'];
    return (
      <>
        <Kapur p={[-5, 4.9, -3.36]} r={0} w={color} />
        <Clouds time={time} />{langitJauh(time)}
        <B p={[0, -14, 14]} s={[120, 0.4, 60]} c={night ? '#2a2d33' : '#7f8a74'} k="polos" shadow={false} />
        {/* this gallery: slab, the wall of doors and louvred windows behind, the rail in front */}
        <B p={[0, -0.2, -1.4]} s={[40, 0.4, 4.4]} c="#a9a59a" k="polos" /><B p={[0, 3.0, -3.6]} s={[40, 6.4, 0.4]} c="#d9d2bf" k="polos" /><B p={[0, 6.0, -1.4]} s={[40, 0.4, 4.4]} c="#9a968c" k="polos" />
        {Array.from({ length: 7 }, (_, i) => { const x = -15 + i * 5; return <group key={'un' + i}>
          <B p={[x, 2.1, -3.36]} s={[1.6, 4.2, 0.1]} c={P[i % 5]} k="polos" /><B p={[x + 0.5, 2.0, -3.28]} s={[0.12, 0.2, 0.08]} c="#c9ccd1" k="polos" />
          <B p={[x + 2.3, 3.0, -3.36]} s={[1.8, 1.6, 0.1]} c={night && i % 2 ? '#ffd98a' : '#5f7f92'} k="polos" glow={night && i % 2 ? 0.9 : 0.05} />{[0, 1, 2].map((k) => <B key={k} p={[x + 2.3, 2.5 + k * 0.5, -3.28]} s={[1.8, 0.08, 0.06]} c="#f6f6f2" k="polos" />)}
          <B p={[x - 1.4, 0.4, -3.0]} s={[0.7, 0.8, 0.6]} c={i % 2 ? '#a8452f' : '#3f78c9'} k="polos" />
        </group>; })}
        <B p={[0, 1.9, 0.7]} s={[40, 0.14, 0.14]} c="#3f8f7a" k="polos" /><B p={[0, 0.5, 0.7]} s={[40, 1.0, 0.16]} c="#c9c2b2" k="polos" />{Array.from({ length: 21 }, (_, i) => <B key={'jr' + i} p={[-20 + i * 2, 1.4, 0.7]} s={[0.1, 1.0, 0.1]} c="#3f8f7a" k="polos" />)}
        {/* washing on poles pushed out over the rail */}
        {[-12, -5, 4, 11].map((x, k) => <group key={'jm' + k}><B p={[x, 3.6, 1.6]} s={[0.08, 0.08, 3.4]} c="#c9a24a" k="polos" />{[0, 1, 2].map((i) => <B key={i} p={[x, 3.0, 0.9 + i * 0.9]} s={[0.06, 1.1, 0.7]} c={P[(k + i) % 5]} k="polos" />)}</group>)}
        {/* the stair core at the end, and the next block across the yard */}
        <B p={[18.6, 3, -1.4]} s={[3, 14, 5]} c="#b9b3a4" k="polos" /><B p={[17.06, 2.4, -1.4]} s={[0.1, 4.8, 2.4]} c="#3a3f47" k="polos" />
        {[0, 1, 2, 3].map((lv) => <group key={'sb' + lv}><B p={[0, -9 + lv * 6.2, 30]} s={[60, 5.6, 6]} c={lv % 2 ? '#cfc8b6' : '#d9d2bf'} k="polos" shadow={false} />{Array.from({ length: 10 }, (_, i) => <B key={i} p={[-27 + i * 6, -9 + lv * 6.2, 26.9]} s={[1.6, 1.4, 0.1]} c={night && (i + lv) % 3 === 0 ? '#ffd98a' : '#5f7f92'} k="polos" glow={night && (i + lv) % 3 === 0 ? 1 : 0.05} shadow={false} />)}</group>)}
        {[-8, 6].map((x) => <group key={'lp' + x}><B p={[x, 5.7, -1.4]} s={[1.2, 0.1, 0.3]} c="#f2f6ff" k="polos" glow={night ? 1.8 : 0.3} shadow={false} />{night && <pointLight position={[x, 5, -1]} color="#e8f0ff" intensity={34} distance={13} decay={1.6} />}</group>)}
      </>
    );
  },
};

// atapkampung: across the roofs of a packed kampung. Tiled and tin roofs at different heights, water tanks, aerials, gaps to jump.
const atapkampung = {
  outdoor: true,
  spots: { tengah: [0, -2, 0.3], kiri: [-6.4, -2.4, 1.3], kanan: [6.6, -2, -0.5], jauh: [0, -8.6, 1.7], tandon: [-9, -6, 1.3], tepi: [3, 0.6, 0.3] },
  build: ({ time, color, clock = 0 }) => {
    const night = time === 'malam';
    return (
      <>
        <Kapur p={[0, -1.2, 0.72]} r={0} w={color} />
        <Clouds time={time} />{langitJauh(time)}
        <B p={[0, -7, -10]} s={[140, 0.4, 90]} c={night ? '#22252b' : '#6e6a60'} k="polos" shadow={false} />
        {/* the roofs you can stand on: [x, top y, z, w, d, colour, kind] */}
        {[[0, 0.3, -2, 8, 6, '#a8452f'], [-7, 1.3, -3, 5.4, 6.6, '#7a8a94'], [7, -0.5, -2.4, 5.4, 6, '#993c28'], [0.6, 1.7, -9, 7.4, 6.4, '#8f9aa3'], [-8.4, 1.3, -10, 6.4, 5, '#a8452f'], [8.6, 0.8, -9.4, 6, 6, '#b3523a'], [-14, 0.2, -5, 6, 8, '#993c28'], [14.4, 0.1, -5, 6, 8, '#7a8a94']].map(([x, y, z, w, d, c], i) => <group key={'at' + i}>
          <B p={[x, y - 0.15, z]} s={[w, 0.3, d]} c={c} k="polos" /><B p={[x, y - 4, z]} s={[w - 0.6, 7.6, d - 0.6]} c={['#e8dcc0', '#d7cdb8', '#b9c4c4', '#c9bfa8'][i % 4]} k="polos" />
          {Array.from({ length: Math.floor(d) }, (_, k) => <B key={k} p={[x, y + 0.02, z - d / 2 + 0.5 + k]} s={[w, 0.04, 0.08]} c={shade(c, 0.8)} k="polos" shadow={false} />)}
        </group>)}
        {/* water tanks, aerials, a pigeon loft, washing, a plank across one gap */}
        {[[-9, 1.3, -6], [9.6, 0.8, -10.6]].map(([x, y, z], i) => <group key={'tn' + i}>{[[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]].map(([a, b], k) => <B key={k} p={[x + a, y + 0.8, z + b]} s={[0.12, 1.6, 0.12]} c="#55585e" k="polos" />)}<B p={[x, y + 2.5, z]} s={[1.7, 1.9, 1.7]} c={i ? '#f28c28' : '#2f6df6'} k="polos" /></group>)}
        {[[-2.6, 0.3, -4], [6, -0.5, -4.4], [2.6, 1.7, -11]].map(([x, y, z], i) => <group key={'an' + i}><B p={[x, y + 1.6, z]} s={[0.08, 3.2, 0.08]} c="#c9ccd1" k="polos" />{[0, 1, 2].map((k) => <B key={k} p={[x, y + 2.4 + k * 0.3, z]} s={[1.2 - k * 0.3, 0.05, 0.05]} c="#c9ccd1" k="polos" />)}</group>)}
        <B p={[-5.6, 1.9, -0.8]} s={[1.6, 1.2, 1.2]} c="#8a5a3b" k="papan" /><B p={[-5.6, 2.6, -0.8]} s={[1.9, 0.2, 1.5]} c="#3f8f5a" k="polos" />
        <B p={[3.7, 0.0, -1.6]} s={[2.4, 0.12, 0.6]} c="#b98552" k="papan" r={[0, 0, -0.34]} />
        <B p={[3.4, 2.4, -7.4]} s={[5, 0.05, 0.05]} c="#e8dcc0" k="polos" />{[0, 1, 2, 3].map((i) => <B key={'jm' + i} p={[1.6 + i * 1.2, 1.9, -7.4]} s={[0.8, 0.9, 0.05]} c={['#2f6df6', '#f6f6f2', '#d94a3a', '#e0b23a'][i]} k="polos" />)}
        {/* far off: the mosque dome and the blue water tower, so you know where you are */}
        <B p={[-30, 2, -60]} s={[8, 16, 8]} c="#e8f1f4" k="polos" shadow={false} /><B p={[-30, 11.6, -60]} s={[6, 3.4, 6]} c="#3fae6a" k="polos" shadow={false} />
        <B p={[30, 4, -62]} s={[2, 20, 2]} c="#8a949a" k="polos" shadow={false} /><B p={[30, 15, -62]} s={[6.4, 4.4, 6.4]} c="#2f6df6" k="polos" shadow={false} />
        {night && [[0, 3, -2], [-7, 4, -9]].map(([x, y, z], i) => <pointLight key={i} position={[x, y, z]} color="#ffd98a" intensity={40} distance={16} decay={1.6} />)}
      </>
    );
  },
};

// angkot: inside a city minibus. Two benches facing each other, the open side door, stickers, the back window.
const angkot = {
  outdoor: false,
  lamp: [0, 3.4, 0],
  spots: { kiri: [-1.5, -2.4, 0.7], kanan: [1.5, -2.4, 0.7], kiridalam: [-1.5, -4.4, 0.7], kanandalam: [1.5, -4.4, 0.7], pintu: [-1.9, -0.4, 0.3], tengah: [0, -2.6, 0.3] },
  build: ({ time, color }) => {
    const night = time === 'malam', luar = night ? '#10182a' : time === 'sore' ? '#f0a868' : '#9fd4f2', c = color || '#3fae6a';
    return (
      <>
        <Kapur p={[-1.2, 2.0, -6.56]} s={0.5} r={0} w={color} />
        <B p={[0, 0.15, -3]} s={[4.6, 0.3, 7.4]} c="#3a3c40" k="polos" /><B p={[0, 0.31, -3]} s={[1.2, 0.02, 7.4]} c="#5a5c60" k="polos" shadow={false} />
        <B p={[0, 4.3, -3]} s={[4.6, 0.3, 7.4]} c="#e6e9ee" k="polos" />
        {[-1, 1].map((sx) => <group key={sx}>
          <B p={[sx * 2.3, 1.2, -3.4]} s={[0.24, 2.0, 6.6]} c={c} k="polos" /><B p={[sx * 2.3, 3.9, -3]} s={[0.24, 0.6, 7.4]} c={c} k="polos" />
          <B p={[sx * 2.36, 2.9, -3.4]} s={[0.06, 1.4, 6.4]} c={luar} k="polos" glow={night ? 0.25 : 0.8} shadow={false} />{[-6, -4.4, -2.8, -1.2].map((z) => <B key={z} p={[sx * 2.28, 2.9, z]} s={[0.16, 1.4, 0.16]} c={c} k="polos" />)}
          <B p={[sx * 1.6, 1.0, -3.6]} s={[1.0, 0.3, 5.8]} c="#7a2c24" k="polos" /><B p={[sx * 2.0, 1.7, -3.6]} s={[0.24, 1.1, 5.8]} c="#8a352b" k="polos" /><B p={[sx * 1.6, 0.56, -3.6]} s={[0.9, 0.6, 5.8]} c="#2a2c31" k="polos" />
        </group>)}
        {/* the back: window and a spare tyre; the front: the driver's seat back, the dash, the windscreen */}
        <B p={[0, 1.2, -6.7]} s={[4.6, 2.0, 0.24]} c={c} k="polos" /><B p={[0, 2.9, -6.74]} s={[4.0, 1.4, 0.06]} c={luar} k="polos" glow={night ? 0.25 : 0.8} shadow={false} />
        {/* rail, stickers, the coin tin, a dangling ornament */}
        <B p={[0, 3.9, -3.4]} s={[0.08, 0.08, 6.4]} c="#c9ccd1" k="polos" />
        {[[-2.14, 3.86, -2, '#ffd23f'], [2.14, 3.86, -4.6, '#f6f6f2'], [2.14, 3.86, -2.6, '#d94a3a']].map(([x, y, z, cc], i) => <B key={'st' + i} p={[x, y, z]} s={[0.04, 0.4, 1.2]} c={cc} k="polos" shadow={false} />)}
        <B p={[0.2, 3.9, -6.4]} s={[0.04, 0.6, 0.04]} c="#1c1c1f" k="polos" /><B p={[0.2, 3.5, -6.4]} s={[0.24, 0.24, 0.24]} c="#ffd23f" k="polos" />
        <B p={[0, 4.1, -3]} s={[0.5, 0.08, 0.5]} c="#fff4d8" k="polos" glow={night ? 2 : 0.5} shadow={false} />
        <pointLight position={[0, 3.6, -3]} color="#fff1cf" intensity={night ? 16 : 10} distance={8} decay={1.6} />
      </>
    );
  },
};

// lorongrs: a district hospital corridor at night. Long, pale green, a row of plastic chairs, a trolley, one door ajar.
const lorongrs = {
  outdoor: false,
  lamp: [0, 6, 0],
  spots: { tengah: [0, -1.5], kursi: [-3.4, -3.0, 0.5], pintu: [3.6, -5], jauh: [0, -12], kiri: [-2.4, -1.5], kanan: [2.4, -1.5] },
  build: ({ time, color, clock = 0 }) => {
    const night = time === 'malam';
    return (
      <>
        <Kapur p={[-4.76, 3.4, -6]} r={1.5708} w={color} />
        <B p={[0, -0.1, -9]} s={[10, 0.2, 34]} c="#d6ddd8" k="ubin" tile={14} /><B p={[0, 0.01, -9]} s={[0.3, 0.02, 34]} c="#3fae6a" k="polos" shadow={false} />
        <B p={[0, 6.6, -9]} s={[10, 0.3, 34]} c="#eef1ee" k="polos" /><B p={[0, 3.3, -26]} s={[10, 6.6, 0.4]} c="#cfe0d6" k="polos" /><B p={[0, 2.6, -25.76]} s={[3.4, 5.2, 0.1]} c="#9fc6d4" k="polos" glow={0.5} />
        {[-1, 1].map((sx) => <group key={sx}>
          <B p={[sx * 5, 3.3, -9]} s={[0.4, 6.6, 34]} c="#e3ece6" k="polos" /><B p={[sx * 4.78, 0.9, -9]} s={[0.06, 1.8, 34]} c="#a9d1bb" k="polos" /><B p={[sx * 4.74, 1.86, -9]} s={[0.1, 0.12, 34]} c="#8a949a" k="polos" />
          {[-3, -11, -19].map((z, i) => <group key={z} position={[sx * 4.76, 0, z + (sx > 0 ? -2 : 2)]} rotation={[0, sx > 0 && i === 0 ? -0.5 * sx : 0, 0]}>
            <B p={[0, 2.3, 0]} s={[0.1, 4.6, 2.2]} c="#f6f6f2" k="polos" /><B p={[sx * -0.06, 3.5, 0]} s={[0.06, 1.0, 0.8]} c={night && i === 0 ? '#ffd98a' : '#9fc6d4'} k="polos" glow={night && i === 0 ? 1.2 : 0.2} />
            <B p={[sx * -0.06, 5.0, 0]} s={[0.06, 0.4, 1.2]} c="#2f6df6" k="polos" />
          </group>)}
        </group>)}
        {/* chairs bolted in a row, a drip stand, a trolley bed, a bin, a clock */}
        {[0, 1, 2, 3].map((i) => <group key={'kr' + i}><B p={[-4.0, 0.9, -1.8 - i * 0.9]} s={[0.8, 0.14, 0.8]} c="#3f78c9" k="polos" /><B p={[-4.4, 1.4, -1.8 - i * 0.9]} s={[0.14, 0.9, 0.8]} c="#3f78c9" k="polos" /></group>)}<B p={[-4.0, 0.45, -3.2]} s={[0.5, 0.9, 3.4]} c="#8a949a" k="polos" />
        <B p={[3.2, 2.2, -2.6]} s={[0.08, 4.4, 0.08]} c="#c9ccd1" k="polos" /><B p={[3.2, 4.2, -2.6]} s={[0.4, 0.6, 0.2]} c="#e8f4ff" k="polos" glow={0.3} /><B p={[3.2, 0.1, -2.6]} s={[0.9, 0.1, 0.9]} c="#8a949a" k="polos" />
        <B p={[2.8, 1.3, -9.6]} s={[2.0, 0.3, 4.4]} c="#f6f6f2" k="polos" /><B p={[2.8, 1.6, -11.2]} s={[1.6, 0.3, 1.0]} c="#bfe4f7" k="polos" />{[-8, -11.2].map((z) => <B key={'rd' + z} p={[2.8, 0.6, z]} s={[1.8, 1.2, 0.14]} c="#8a949a" k="polos" />)}
        <B p={[-4.3, 0.6, -8]} s={[0.8, 1.2, 0.8]} c="#e0b23a" k="polos" /><B p={[0, 5.6, -25.7]} s={[1.0, 1.0, 0.1]} c="#f6f6f2" k="polos" /><B p={[0.1, 5.7, -25.62]} s={[0.06, 0.4, 0.04]} c="#1c1c1f" k="polos" r={[0, 0, -0.5]} />
        {Array.from({ length: 6 }, (_, i) => <B key={'lp' + i} p={[0, 6.4, 3 - i * 5.4]} s={[1.6, 0.1, 0.5]} c="#f2fff8" k="polos" glow={i === 2 ? 0.3 : 1.4} shadow={false} />)}
        {[0, -14].map((z) => <pointLight key={z} position={[0, 5.6, z]} color="#e6fff2" intensity={40} distance={17} decay={1.6} />)}
      </>
    );
  },
};

// jembatanrel: the old rail bridge over the canal. A steel truss, sleepers with gaps you can see the water through.
const jembatanrel = {
  outdoor: true,
  spots: { tengah: [0, -1.5], kiri: [-7, -1.5], kanan: [7, -1.5], jauhkiri: [-14, -1.5], jauhkanan: [14, -1.5], tepi: [0, 0.4] },
  build: ({ time, color, clock = 0 }) => {
    const night = time === 'malam';
    return (
      <>
        <Clouds time={time} />{langitJauh(time)}
        <B p={[0, -9, -10]} s={[200, 0.4, 120]} c={night ? '#16303a' : time === 'sore' ? '#7a6f4c' : '#7f7a56'} k="polos" glow={0.15} shadow={false} />
        {[-1, 1].map((sx) => <B key={'tb' + sx} p={[sx * 44, -5, -10]} s={[40, 8, 120]} c="#8f8d80" k="polos" shadow={false} />)}
        {/* sleepers with gaps, two rails, the girders under them */}
        {Array.from({ length: 30 }, (_, i) => <B key={'bt' + i} p={[-29 + i * 2, -0.14, -1.5]} s={[1.0, 0.28, 4.4]} c={i % 2 ? '#4a3526' : '#553d2c'} k="papan" />)}
        {[-2.6, -0.4].map((z) => <B key={'rl' + z} p={[0, 0.1, z]} s={[60, 0.2, 0.2]} c="#9aa3ab" k="polos" />)}
        {[-3.9, 0.9].map((z) => <B key={'gd' + z} p={[0, -0.9, z]} s={[60, 1.4, 0.5]} c="#7a2c24" k="polos" />)}
        {/* the truss: verticals, diagonals, top chords, cross ties */}
        {[-3.9, 0.9].map((z) => <group key={'rg' + z}>
          <B p={[0, 6.4, z]} s={[60, 0.5, 0.5]} c="#8a352b" k="polos" />
          {Array.from({ length: 11 }, (_, i) => <B key={i} p={[-30 + i * 6, 3.2, z]} s={[0.4, 6.4, 0.4]} c="#8a352b" k="polos" />)}
          {Array.from({ length: 10 }, (_, i) => <B key={'d' + i} p={[-27 + i * 6, 3.2, z]} s={[0.3, 8.6, 0.3]} c="#7a2c24" k="polos" r={[0, 0, i % 2 ? 0.75 : -0.75]} />)}
        </group>)}
        {Array.from({ length: 11 }, (_, i) => <B key={'ik' + i} p={[-30 + i * 6, 6.4, -1.5]} s={[0.3, 0.3, 4.8]} c="#7a2c24" k="polos" />)}
        {/* stone piers, a signal, a chalk mark on one girder */}
        {[-18, 18].map((x) => <B key={'pr' + x} p={[x, -5, -1.5]} s={[4, 7.6, 6.4]} c="#9a988c" k="polos" />)}
        <B p={[11, 3, 1.5]} s={[0.24, 6, 0.24]} c="#3a3f47" k="polos" /><B p={[11, 5.6, 1.5]} s={[0.7, 1.6, 0.4]} c="#1c1c1f" k="polos" /><B p={[11, 6.0, 1.72]} s={[0.36, 0.36, 0.06]} c="#d94a3a" k="polos" glow={night ? 1.4 + Math.sin(clock * 4) * 1.0 : 0.8} shadow={false} />
        <Kapur p={[-6, -0.75, 1.17]} s={0.55} w={color} />
        {night && <pointLight position={[11, 5.4, 2.6]} color="#ff6b5a" intensity={40} distance={16} decay={1.6} />}
        {night && <pointLight position={[-6, 4, -1.5]} color="#cfe0ff" intensity={36} distance={20} decay={1.5} />}
      </>
    );
  },
};


// kamarkala: Kala's room, the secret place of the series (four-model debate, 13 Dec 2026). Almost empty, like him: a thin mattress
// on the floor, one plastic chair, a desk with the only warm light. On the wall a small board of names in black chalk with one row
// rubbed out to a dull white. A photo turned face down, an old phone with a cracked screen on the mattress, two silat mats (one
// still rolled, dusty), and on the shelf, in shadow, a jar with half a stick of blue chalk: the only blue in the room.
// No trophies, no mirror. The window is shut; one cold slit of street light comes through the vent and cuts across the board.
const kamarkala = {
  outdoor: false,
  lamp: [-2.6, 2.4, -3.6],
  spots: { tengah: [0, -1.5], kasur: [2.6, -3.4], meja: [-2.6, -3.4], papan: [0, -4.4], pintu: [4.2, 0.6], tikar: [-1.2, -0.6], rak: [3.6, -4.6] },
  build: () => (
    <>
      <B p={[0, -0.1, -2]} s={[10, 0.2, 8]} c="#5d5a55" k="polos" />
      <B p={[0, 3, -6]} s={[10, 6, 0.3]} c="#77736c" k="polos" />{[-1, 1].map((sx) => <B key={sx} p={[sx * 5, 3, -2]} s={[0.3, 6, 8]} c="#6e6a63" k="polos" />)}<B p={[0, 6.1, -2]} s={[10, 0.3, 8]} c="#5a5650" k="polos" />
      {/* the board: eight rows of names, one rubbed out; the eraser ledge */}
      <B p={[0.4, 3.4, -5.82]} s={[3.6, 2.6, 0.08]} c="#1f2422" k="polos" /><B p={[0.4, 2.02, -5.74]} s={[3.6, 0.1, 0.24]} c="#8a5a3b" k="polos" />
      {[0, 1, 2, 3].map((i) => (i === 2
        ? <B key={i} p={[0.4, 4.2 - i * 0.5, -5.77]} s={[3.0, 0.34, 0.02]} c="#9da09c" k="polos" shadow={false} />
        : <B key={i} p={[0.4 - 0.4 + i * 0.2, 4.2 - i * 0.5, -5.77]} s={[1.8 + i * 0.3, 0.16, 0.02]} c="#4a504c" k="polos" shadow={false} />))}
      <Kapur p={[1.6, 2.5, -5.77]} s={0.22} />
      <B p={[-0.6, 2.14, -5.72]} s={[0.5, 0.16, 0.2]} c="#c9a06a" k="polos" /><B p={[-0.6, 2.05, -5.72]} s={[0.5, 0.06, 0.2]} c="#3a3a3c" k="polos" />
      {/* the vent and its slit of cold light across the board; the shut window with a dark curtain */}
      <B p={[3.2, 5.2, -5.82]} s={[1.2, 0.5, 0.06]} c="#bcd3ea" k="polos" glow={1.2} shadow={false} />{[2.9, 3.2, 3.5].map((x) => <B key={x} p={[x, 5.2, -5.78]} s={[0.06, 0.5, 0.04]} c="#3a3f47" k="polos" />)}
      <B p={[-4.8, 4.86, -2.6]} s={[0.1, 0.1, 3.0]} c="#2a2c31" k="polos" />{[0, 1, 2, 3, 4, 5, 6].map((i) => <B key={'tr' + i} p={[-4.74 + (i % 2) * 0.06, 3.4, -3.8 + i * 0.4]} s={[0.1, 2.9, 0.38]} c={i % 2 ? '#34333a' : '#2a2a30'} k="polos" />)}
      {/* desk, the study lamp, the box of black chalk, the photo face down, the plastic chair */}
      <Perabot jenis="meja" p={[-3.0, 0, -4.8]} s={[2.6, 1.5, 1.2]} />
      <B p={[-3.8, 1.56, -5.0]} s={[0.4, 0.08, 0.4]} c="#2a2c31" k="polos" /><B p={[-3.8, 2.0, -5.0]} s={[0.08, 0.9, 0.08]} c="#2a2c31" k="polos" /><B p={[-3.55, 2.45, -4.9]} s={[0.6, 0.2, 0.4]} c="#2a2c31" k="polos" r={[0, 0, -0.3]} /><B p={[-3.5, 2.32, -4.9]} s={[0.4, 0.06, 0.3]} c="#ffe2a0" k="polos" glow={2.4} shadow={false} />
      <B p={[-2.6, 1.62, -4.7]} s={[0.5, 0.2, 0.34]} c="#16171a" k="polos" />{[-2.72, -2.6, -2.48].map((x) => <B key={x} p={[x, 1.75, -4.7]} s={[0.08, 0.08, 0.26]} c="#2e2f33" k="polos" />)}
      <B p={[-2.1, 1.55, -5.1]} s={[0.5, 0.06, 0.66]} c="#6d4630" k="polos" r={[0, -0.2, 0]} />
      <Perabot jenis="kursiplastik" p={[-2.8, 0, -3.4]} r={Math.PI} c="#7d7f88" />
      {/* the mattress, a folded grey blanket, the phone with the cracked screen */}
      <B p={[2.9, 0.16, -3.6]} s={[2.4, 0.32, 4.2]} c="#9a968c" k="polos" /><B p={[2.9, 0.42, -5.2]} s={[1.6, 0.26, 0.8]} c="#c9c5ba" k="polos" /><B p={[2.9, 0.42, -2.2]} s={[2.2, 0.2, 1.0]} c="#55585e" k="polos" />
      <B p={[-3.0, 1.55, -4.5]} s={[0.36, 0.05, 0.66]} c="#16171a" k="polos" r={[0, 0.3, 0]} /><B p={[-3.0, 1.58, -4.5]} s={[0.3, 0.02, 0.58]} c="#6f8196" k="polos" glow={0.9} r={[0, 0.3, 0]} shadow={false} />{[0.5, -0.4].map((a) => <B key={a} p={[-3.0, 1.595, -4.5]} s={[0.025, 0.01, 0.5]} c="#16171a" k="polos" r={[0, 0.3 + a, 0]} shadow={false} />)}
      {/* the shelf in shadow: the jar and its half stick of blue chalk; nothing else on it */}
      <B p={[4.3, 3.0, -4.9]} s={[1.0, 0.1, 1.6]} c="#4a4640" k="polos" />{[-5.5, -4.3].map((z) => <B key={z} p={[4.6, 2.7, z]} s={[0.3, 0.5, 0.08]} c="#3a3733" k="polos" />)}
      <B p={[4.2, 3.45, -4.9]} s={[0.56, 0.8, 0.56]} c="#5d6b74" k="polos" /><B p={[4.2, 3.9, -4.9]} s={[0.6, 0.1, 0.6]} c="#3a3d42" k="polos" /><B p={[4.2, 3.3, -4.6]} s={[0.16, 0.36, 0.04]} c="#2f6df6" k="polos" glow={1.1} shadow={false} /><B p={[3.89, 3.3, -4.9]} s={[0.04, 0.36, 0.16]} c="#2f6df6" k="polos" glow={1.1} shadow={false} />
      <B p={[3.7, 4.3, -5.3]} s={[0.05, 1.9, 0.05]} c="#cfe0f2" k="polos" glow={0.7} r={[0.5, 0, 0.55]} shadow={false} />
      {/* two silat mats: one down and worn, one still rolled, tied, grey with dust */}
      <B p={[-1.0, 0.04, -0.6]} s={[3.6, 0.08, 2.2]} c="#6b3f36" k="polos" /><B p={[-1.0, 0.085, -0.6]} s={[1.2, 0.01, 0.8]} c="#7a4a40" k="polos" shadow={false} />
      <B p={[-4.2, 0.36, -0.2]} s={[0.72, 0.72, 2.3]} c="#7a6a64" k="polos" />{[-0.9, 0.5].map((z) => <B key={z} p={[-4.2, 0.36, z]} s={[0.76, 0.76, 0.08]} c="#3a3733" k="polos" />)}
      {/* the door, shut */}
      <B p={[4.82, 2.1, 0.6]} s={[0.08, 4.2, 1.9]} c="#4a4640" k="polos" /><B p={[4.74, 2.0, -0.1]} s={[0.08, 0.2, 0.12]} c="#8a949a" k="polos" />
      <pointLight position={[-3.3, 2.1, -4.4]} color="#ffd9a0" intensity={22} distance={9} decay={1.7} />
      <pointLight position={[3.6, 4.4, -4.4]} color="#bcd3ea" intensity={5} distance={3.2} decay={1.4} />
    </>
  ),
};
export const AKSI_WAVE3_SETS = { toiletsekolah, gor, parkiran, sasana, tanggadarurat, bantaran, atapparkir, krl, bengkel, kolamkosong, posronda, rusun, atapkampung, angkot, lorongrs, jembatanrel, kamarkala };
