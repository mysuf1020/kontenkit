// Detailed props of our own design, built from rounded blocks like the characters:
// a phone whose screen shows something (chat, incoming call, notification, home screen)
// and a city car. No real brand shapes or logos.
import * as THREE from 'three';
import { B, Sign, canvasTex, geo, mat, shade, tema } from './blocks.jsx';

// ---------- phone screen ----------
// `layar` (story): 'home' | 'chat' | 'telepon' | 'notif', or an object
// { jenis, nama, jam, teks, pesan: [['kiri' | 'kanan', 'isi'], ...] }.
const SCREEN = new Map();
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const FONT = '"Segoe UI", Arial, sans-serif';
const wrap = (g, text, maxW) => {
  const out = []; let line = '';
  for (const word of String(text).split(' ')) {
    const t = line ? line + ' ' + word : word;
    if (g.measureText(t).width > maxW && line) { out.push(line); line = word; } else line = t;
  }
  if (line) out.push(line);
  return out;
};
const statusBar = (g, W, jam, dark) => {
  g.fillStyle = dark ? '#ffffff' : '#1b1d22';
  g.font = `600 22px ${FONT}`; g.textAlign = 'left'; g.textBaseline = 'middle';
  g.fillText(jam, 34, 34);
  g.fillRect(W - 92, 26, 6, 16); g.fillRect(W - 82, 22, 6, 20); g.fillRect(W - 72, 18, 6, 24);
  g.strokeStyle = g.fillStyle; g.lineWidth = 2; g.strokeRect(W - 58, 22, 30, 16); g.fillRect(W - 55, 25, 20, 10);
  g.fillStyle = '#000'; g.beginPath(); g.arc(W / 2, 34, 11, 0, Math.PI * 2); g.fill(); // front camera
};
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const easeO = (k) => 1 - (1 - k) ** 3;
const DEF_PESAN = [['kiri', 'Udah makan belum?'], ['kanan', 'Udah ma'], ['kiri', 'Makan apa?'], ['kanan', 'Nasi + lauk']];
// When each chat message appears in a `shot: 'layar'` scene of `dur` seconds (shared with the
// sound cues in Voxel.jsx). The first `awal` messages are already there; a message can carry its
// own time: ['kiri', 'isi', 1.4]. `diam: true` = no animation. `lead` = typing time before each.
export const NOTIF_AT = 0.35;
export const chatTimes = (spec, dur) => {
  const s = typeof spec === 'string' ? { jenis: spec } : spec || {};
  const pesan = s.pesan || DEF_PESAN, awal = s.diam ? pesan.length : s.awal ?? 0;
  const rest = pesan.length - awal, a = 0.55, b = Math.max(a, dur - 1.1);
  const times = pesan.map((m, i) => (i < awal ? -9 : m[2] ?? (rest > 1 ? a + ((b - a) * (i - awal)) / (rest - 1) : Math.min(0.9, dur * 0.4))));
  const lead = Math.min(0.75, rest > 1 ? ((b - a) / (rest - 1)) * 0.65 : 0.45);
  return { pesan, times, lead };
};
// live = { t, dur } animates (full-frame shot); without it everything is simply shown
const drawChat = (g, s, W, H, jam, live) => {
  const { pesan, times, lead } = chatTimes(s, live ? live.dur : 0);
  const t = live ? live.t : 99;
  const top = 146, bottom = H - 92, C = tema().chat;
  g.fillStyle = C.latar; g.fillRect(0, 0, W, H);
  g.font = `400 24px ${FONT}`;
  // layout: every message that has started (typing counts) takes its slot, growing in over 0.2 s
  const items = [];
  let grown = 0, typingKiri = false;
  pesan.forEach(([sisi, isi], i) => {
    const at = live ? times[i] : -9, start = sisi === 'kiri' && at > -9 ? at - lead : at;
    if (t < start) return;
    const lines = wrap(g, isi, W * 0.6);
    const bw = Math.max(...lines.map((l) => g.measureText(l).width)) + 32, bh = lines.length * 30 + 22;
    const shown = t >= at;
    if (!shown) typingKiri = true;
    items.push({ sisi, lines, bw, bh, shown, pop: easeO(clamp01((t - at) / 0.16)), y: grown });
    grown += (bh + 14) * easeO(clamp01((t - start) / 0.2));
  });
  const scroll = Math.max(0, grown - (bottom - top));
  g.save(); g.beginPath(); g.rect(0, 132, W, bottom - 132 + 8); g.clip();
  for (const it of items) {
    const y = top + it.y - scroll;
    if (!it.shown) { // typing bubble: three bouncing dots
      g.fillStyle = '#ffffff'; rr(g, 20, y, 92, 48, 16);
      for (let d = 0; d < 3; d++) { g.fillStyle = '#9aa0a8'; g.beginPath(); g.arc(46 + d * 20, y + 24 - Math.max(0, Math.sin(t * 9 - d * 0.9)) * 6, 6, 0, Math.PI * 2); g.fill(); }
      continue;
    }
    const x = it.sisi === 'kanan' ? W - it.bw - 20 : 20, k = 0.7 + 0.3 * it.pop;
    g.save(); g.globalAlpha = it.pop;
    g.translate(it.sisi === 'kanan' ? x + it.bw : x, y + it.bh); g.scale(k, k); g.translate(-(it.sisi === 'kanan' ? x + it.bw : x), -(y + it.bh));
    g.fillStyle = it.sisi === 'kanan' ? C.kita : '#ffffff'; rr(g, x, y, it.bw, it.bh, 16);
    g.fillStyle = '#1b1d22'; g.textAlign = 'left'; g.textBaseline = 'top';
    it.lines.forEach((l, n) => g.fillText(l, x + 16, y + 11 + n * 30));
    g.restore();
  }
  g.restore();
  // header and input bar are drawn over the messages
  g.fillStyle = C.kepala; g.fillRect(0, 0, W, 132);
  statusBar(g, W, jam, true);
  g.fillStyle = '#ffd9a8'; g.beginPath(); g.arc(62, 96, 24, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#fff'; g.font = `700 26px ${FONT}`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(s.nama || 'Nyokap', 100, 88);
  g.font = `400 18px ${FONT}`; g.fillText(typingKiri ? 'sedang mengetik...' : 'online', 100, 114);
  g.fillStyle = C.latar; g.fillRect(0, H - 86, W, 86);
  g.fillStyle = '#ffffff'; rr(g, 16, H - 78, W - 100, 56, 28);
  // our own next message is typed into the input bar before it is sent
  const next = pesan.findIndex((m, i) => live && times[i] > t);
  if (next >= 0 && pesan[next][0] === 'kanan' && t >= times[next] - lead) {
    const txt = pesan[next][1], n = Math.ceil(txt.length * clamp01((t - (times[next] - lead)) / (lead * 0.85)));
    g.save(); g.beginPath(); g.rect(34, H - 78, W - 140, 56); g.clip();
    g.fillStyle = '#1b1d22'; g.font = `400 22px ${FONT}`; g.textBaseline = 'middle';
    const shown = txt.slice(0, n), over = Math.max(0, g.measureText(shown).width - (W - 150));
    g.fillText(shown, 36 - over, H - 50);
    g.restore();
  }
  g.fillStyle = C.tombol; g.beginPath(); g.arc(W - 46, H - 50, 28, 0, Math.PI * 2); g.fill();
  // our own send mark: a small paper plane, not any real app's icon
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(W - 58, H - 62); g.lineTo(W - 32, H - 50); g.lineTo(W - 58, H - 38); g.lineTo(W - 52, H - 50); g.closePath(); g.fill();
};
const drawScreen = (spec, W, H, live) => (g) => {
  const s = typeof spec === 'string' ? { jenis: spec } : spec || {};
  const jenis = s.jenis || 'home', jam = s.jam || '21:30';
  const t = live ? live.t : 99;
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  g.save(); g.beginPath(); g.roundRect(0, 0, W, H, 34); g.clip();
  if (jenis === 'chat') {
    drawChat(g, s, W, H, jam, live);
  } else if (jenis === 'telepon') {
    const grd = g.createLinearGradient(0, 0, 0, H); grd.addColorStop(0, tema().layar.telepon[0]); grd.addColorStop(1, tema().layar.telepon[1]);
    g.fillStyle = grd; g.fillRect(0, 0, W, H);
    statusBar(g, W, jam, true);
    if (live) for (let n = 0; n < 2; n++) { // rings spreading from the caller picture
      const k = (t * 0.8 + n * 0.5) % 1;
      g.strokeStyle = `rgba(255,217,168,${0.5 * (1 - k)})`; g.lineWidth = 5; g.beginPath(); g.arc(W / 2, H * 0.3, 66 + k * 60, 0, Math.PI * 2); g.stroke();
    }
    g.fillStyle = '#ffd9a8'; g.beginPath(); g.arc(W / 2, H * 0.3, 66, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `700 40px ${FONT}`; g.fillText(s.nama || 'Nyokap', W / 2, H * 0.47);
    g.font = `400 24px ${FONT}`; g.fillStyle = '#c8d3e8'; g.fillText(s.teks || 'memanggil...', W / 2, H * 0.53);
    for (const [x, c] of [[W * 0.27, '#e5484d'], [W * 0.73, '#30a46c']]) {
      g.fillStyle = c; g.beginPath(); g.arc(x, H * 0.84, 44, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#fff'; rr(g, x - 20, H * 0.84 - 8, 40, 16, 8);
    }
  } else if (jenis === 'notif') {
    const grd = g.createLinearGradient(0, 0, W, H); grd.addColorStop(0, tema().layar.notif[0]); grd.addColorStop(1, tema().layar.notif[1]);
    g.fillStyle = grd; g.fillRect(0, 0, W, H);
    statusBar(g, W, jam, true);
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `300 96px ${FONT}`; g.fillText(jam, W / 2, H * 0.22);
    g.font = `400 22px ${FONT}`; g.fillText(s.tanggal || 'Jumat, 11 Desember', W / 2, H * 0.3);
    const drop = live ? easeO(clamp01((t - NOTIF_AT) / 0.25)) : 1; // the card drops in with the notification sound
    g.save(); g.globalAlpha = drop; g.translate(0, (drop - 1) * 60);
    g.fillStyle = 'rgba(255,255,255,0.88)'; rr(g, 18, H * 0.4, W - 36, 120, 22);
    g.fillStyle = tema().chat.kepala; rr(g, 34, H * 0.4 + 16, 36, 36, 9);
    if (tema().chat.app) { g.fillStyle = '#6b6f78'; g.textAlign = 'right'; g.textBaseline = 'top'; g.font = `600 15px ${FONT}`; g.fillText(tema().chat.app.toUpperCase(), W - 34, H * 0.4 + 22); }
    g.fillStyle = '#1b1d22'; g.textAlign = 'left'; g.textBaseline = 'top';
    g.font = `700 22px ${FONT}`; g.fillText(s.nama || 'Nyokap', 82, H * 0.4 + 20);
    g.font = `400 21px ${FONT}`;
    wrap(g, s.teks || 'Pulang jam berapa?', W - 100).slice(0, 2).forEach((l, i) => g.fillText(l, 34, H * 0.4 + 62 + i * 26));
    g.restore();
  } else {
    const grd = g.createLinearGradient(0, 0, W, H); grd.addColorStop(0, tema().layar.home[0]); grd.addColorStop(1, tema().layar.home[1]);
    g.fillStyle = grd; g.fillRect(0, 0, W, H);
    statusBar(g, W, jam, true);
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `300 64px ${FONT}`; g.fillText(jam, W / 2, 120);
    const cols = ['#ff7a59', '#ffd84a', '#5bd67a', '#7aa8ff', '#c77dff', '#ff8fc6', '#4dd6c9', '#f2f2f2'];
    for (let i = 0; i < 16; i++) {
      const x = 30 + (i % 4) * 78, y = 200 + Math.floor(i / 4) * 92;
      g.fillStyle = cols[(i * 3) % cols.length]; rr(g, x, y, 58, 58, 15);
      g.fillStyle = 'rgba(255,255,255,0.55)'; rr(g, x + 12, y + 12, 34, 10, 5);
    }
    g.fillStyle = 'rgba(255,255,255,0.3)'; rr(g, 18, H - 104, W - 36, 84, 28);
    for (let i = 0; i < 4; i++) { g.fillStyle = cols[i * 2]; rr(g, 38 + i * 78, H - 92, 58, 58, 15); }
  }
  g.restore();
};
const screenMat = (spec) => {
  const key = tema().nama + JSON.stringify(spec || 'home');
  if (!SCREEN.has(key)) {
    const map = canvasTex(360, 660, drawScreen(spec, 360, 660), false);
    map.anisotropy = 8;
    SCREEN.set(key, new THREE.MeshStandardMaterial({ map, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.85, roughness: 0.35 }));
  }
  return SCREEN.get(key);
};
// Full-frame phone (`shot: 'layar'`): one canvas at three times the pixels, redrawn for the
// current time on every frame (messages arriving, typing dots, a ringing call). Unlit and
// outside the tone mapping, so text keeps its contrast.
let LIVE = null;
const liveMat = (spec, t, dur) => {
  const q = 3;
  if (!LIVE) {
    const map = canvasTex(360 * q, 660 * q, () => {}, false);
    map.anisotropy = 8;
    LIVE = { map, m: new THREE.MeshBasicMaterial({ map, toneMapped: false }) };
  }
  const g = LIVE.map.image.getContext('2d');
  g.setTransform(q, 0, 0, q, 0, 0);
  drawScreen(spec, 360, 660, { t, dur })(g);
  LIVE.map.needsUpdate = true;
  return LIVE.m;
};
const LENS = new THREE.CylinderGeometry(0.017, 0.017, 0.012, 20);
const lensMat = new THREE.MeshStandardMaterial({ color: '#0b0d12', roughness: 0.15, metalness: 0.4 });
const ringMat = new THREE.MeshStandardMaterial({ color: '#9aa1ab', roughness: 0.3, metalness: 0.6 });
const RING = new THREE.CylinderGeometry(0.021, 0.021, 0.008, 20);

// Same size as the old two-box phone (0.2 x 0.36 x 0.04), so hand poses and insert shots still fit.
// The screen faces +z; `mati` = switched off.
export const Hp = ({ color, layar, mati = false, live = null }) => {
  const body = color || '#22252e';
  return (
    <group>
      <mesh geometry={geo(0.2, 0.36, 0.04, 1, 0.03)} material={mat(body, 'polos')} castShadow />
      {/* thin bezel ring, then the screen inset in it */}
      <mesh position={[0, 0, 0.0205]} geometry={geo(0.186, 0.346, 0.002, 1, false)} material={mat('#0a0b0e', 'polos')} />
      <mesh position={[0, 0, 0.0222]} material={mati ? mat('#07080a', 'polos') : live ? liveMat(layar, live.t, live.dur) : screenMat(layar)}><planeGeometry args={[0.176, 0.336]} /></mesh>
      {/* side buttons */}
      <mesh position={[0.102, 0.08, 0]} geometry={geo(0.008, 0.06, 0.014, 1, false)} material={mat(shade(body, 1.25), 'polos')} />
      <mesh position={[0.102, 0.0, 0]} geometry={geo(0.008, 0.04, 0.014, 1, false)} material={mat(shade(body, 1.25), 'polos')} />
      <mesh position={[-0.102, 0.06, 0]} geometry={geo(0.008, 0.05, 0.014, 1, false)} material={mat(shade(body, 1.25), 'polos')} />
      {/* camera block on the back: two lenses and a flash */}
      <group position={[-0.042, 0.112, -0.021]}>
        <mesh position={[0, 0, -0.004]} geometry={geo(0.09, 0.1, 0.01, 1, 0.012)} material={mat(shade(body, 1.18), 'polos')} />
        {[0.022, -0.022].map((dy) => (
          <group key={dy} position={[0.012, dy, -0.012]} rotation={[Math.PI / 2, 0, 0]}>
            <mesh geometry={RING} material={ringMat} />
            <mesh position={[0, -0.003, 0]} geometry={LENS} material={lensMat} />
          </group>
        ))}
        <mesh position={[-0.026, 0.022, -0.01]} geometry={geo(0.014, 0.014, 0.004, 1, false)} material={mat('#fff6d8', 'polos', 0.3)} />
      </group>
    </group>
  );
};

// Full-frame phone for `shot: 'layar'`: the phone held up in one hand, in phone units
// (0.2 x 0.36). Fingers wrap the left edge, the thumb rests on the right one.
export const HpTangan = ({ color, layar, skin, t, dur }) => {
  const sk = mat(skin, 'polos'), dark = mat(shade(skin, 0.86), 'polos');
  return (
    <group>
      <Hp color={color} layar={layar} live={{ t, dur }} />
      {[-0.035, -0.075, -0.115, -0.152].map((y, i) => (
        <mesh key={y} position={[-0.108 + i * 0.002, y, 0.004]} geometry={geo(0.044, 0.034, 0.062, 1, 0.014)} material={sk} />
      ))}
      <mesh position={[0.104, -0.085, 0.01]} rotation={[0, 0, 0.16]} geometry={geo(0.046, 0.12, 0.056, 1, 0.018)} material={sk} />
      <mesh position={[0.01, -0.125, -0.05]} geometry={geo(0.22, 0.17, 0.06, 1, 0.025)} material={dark} />
      <mesh position={[0.045, -0.44, -0.07]} rotation={[0, 0, -0.1]} geometry={geo(0.13, 0.5, 0.09, 1, 0.03)} material={dark} />
    </group>
  );
};

// ---------- city car ----------
// Real-size city car (≈3.6 m long, 1.5 m tall at 0.64 m per unit), facing +x.
// Body colour `c`; lights glow at night; a plain number plate.
// Wheels are real cylinders: rounded boxes this thin can only bevel a little and read square.
const TIRE = new THREE.CylinderGeometry(0.5, 0.5, 0.46, 28);
const RIM = new THREE.CylinderGeometry(0.28, 0.28, 0.04, 24);
const HUB = new THREE.CylinderGeometry(0.09, 0.09, 0.03, 16);
const Wheel = ({ x, z }) => (
  <group position={[x, 0.5, z]} rotation={[Math.PI / 2, 0, 0]}>
    <mesh geometry={TIRE} material={mat('#1d1e22', 'polos')} castShadow />
    <mesh position={[0, Math.sign(z) * 0.23, 0]} geometry={RIM} material={mat('#c3c8cf', 'polos')} />
    <mesh position={[0, Math.sign(z) * 0.25, 0]} geometry={HUB} material={mat('#6b7079', 'polos')} />
  </group>
);
// `sorot: false` drops the headlight point light (background traffic: many lights are slow)
export const Mobil = ({ c = '#e85d5d', time, sorot = true }) => {
  const night = time === 'malam';
  const glass = '#33415a', trim = '#26272c', seam = shade(c, 0.72);
  const glassGlow = night ? 0.1 : 0.05;
  return (
    <group>
      {[[-1.8, 1.08], [-1.8, -1.08], [1.8, 1.08], [1.8, -1.08]].map(([x, z]) => <Wheel key={x + '' + z} x={x} z={z} />)}
      {/* low body with a long bonnet and a short boot */}
      <mesh position={[0, 0.94, 0]} geometry={geo(5.6, 0.86, 2.5, 1, 0.26)} material={mat(c, 'polos')} castShadow receiveShadow />
      {[-1.8, 1.8].map((x) => [1, -1].map((sd) => <B key={x + '' + sd} p={[x, 0.62, sd * 1.22]} s={[1.24, 0.3, 0.08]} c={trim} k="polos" shadow={false} />))}
      <B p={[2.8, 0.66, 0]} s={[0.16, 0.3, 2.3]} c={trim} k="polos" />
      <B p={[-2.8, 0.66, 0]} s={[0.16, 0.3, 2.3]} c={trim} k="polos" />
      {/* cabin set back from the front, roof slightly lighter */}
      <mesh position={[-0.45, 1.72, 0]} geometry={geo(2.8, 0.82, 2.2, 1, 0.32)} material={mat(c, 'polos')} castShadow />
      <mesh position={[-0.5, 2.11, 0]} geometry={geo(2.4, 0.06, 1.9, 1, 0.03)} material={mat(shade(c, 1.1), 'polos')} />
      {/* windscreen leaning back, rear window */}
      <B p={[0.97, 1.72, 0]} r={[0, 0, 0.25]} s={[0.04, 0.56, 1.86]} c={glass} k="polos" glow={glassGlow} shadow={false} />
      <B p={[-1.87, 1.72, 0]} r={[0, 0, -0.2]} s={[0.04, 0.5, 1.76]} c={glass} k="polos" glow={glassGlow} shadow={false} />
      {[1, -1].map((sd) => (
        <group key={sd}>
          <B p={[0.22, 1.76, sd * 1.1]} s={[1.1, 0.52, 0.02]} c={glass} k="polos" glow={glassGlow} shadow={false} />
          <B p={[-1.05, 1.76, sd * 1.1]} s={[1.05, 0.52, 0.02]} c={glass} k="polos" glow={glassGlow} shadow={false} />
          {/* door seams, handles, mirror, side light strip */}
          <B p={[-0.42, 0.98, sd * 1.255]} s={[0.03, 0.72, 0.02]} c={seam} k="polos" shadow={false} />
          <B p={[0.92, 0.98, sd * 1.255]} s={[0.03, 0.72, 0.02]} c={seam} k="polos" shadow={false} />
          <B p={[0.5, 1.2, sd * 1.27]} s={[0.24, 0.06, 0.04]} c={seam} k="polos" shadow={false} />
          <B p={[-0.85, 1.2, sd * 1.27]} s={[0.24, 0.06, 0.04]} c={seam} k="polos" shadow={false} />
          <B p={[0.95, 1.45, sd * 1.36]} s={[0.24, 0.18, 0.22]} c={c} k="polos" />
          <B p={[0.97, 1.45, sd * 1.47]} s={[0.18, 0.12, 0.02]} c="#9fb2c8" k="polos" shadow={false} />
          <B p={[2.55, 1.06, sd * 1.255]} s={[0.2, 0.08, 0.02]} c="#ffb347" k="polos" glow={0.4} shadow={false} />
        </group>
      ))}
      {/* front: grille, headlights, fog lights, plate; back: tail lights, plate */}
      <B p={[2.81, 1.02, 0]} s={[0.04, 0.24, 1.0]} c={trim} k="polos" shadow={false} />
      {[0.82, -0.82].map((z) => <B key={'h' + z} p={[2.8, 1.14, z]} s={[0.05, 0.22, 0.5]} c="#fff6c2" k="polos" glow={night ? 2.2 : 0.35} shadow={false} />)}
      {[0.85, -0.85].map((z) => <B key={'f' + z} p={[2.89, 0.66, z]} s={[0.04, 0.1, 0.22]} c="#fff6c2" k="polos" glow={night ? 1.2 : 0.2} shadow={false} />)}
      {[0.88, -0.88].map((z) => <B key={'t' + z} p={[-2.8, 1.14, z]} s={[0.05, 0.22, 0.44]} c="#ff3d3d" k="polos" glow={night ? 1.8 : 0.3} shadow={false} />)}
      <Sign p={[2.89, 0.66, 0]} r={[0, Math.PI / 2, 0]} w={0.9} h={0.22} text="B 2612 MS" bg="#15161a" fg="#f2f2f2" size={0.7} />
      <Sign p={[-2.89, 0.66, 0]} r={[0, -Math.PI / 2, 0]} w={0.9} h={0.22} text="B 2612 MS" bg="#15161a" fg="#f2f2f2" size={0.7} />
      {night && sorot && <pointLight position={[3.4, 1.1, 0]} color="#fff1c8" intensity={14} distance={9} decay={1.6} />}
    </group>
  );
};

// Shared bits of the bigger vehicles: lights, plate, bumpers at the body ends (x0 = front, x1 = back)
const Ends = ({ x0, x1, y = 1.1, w, night, sorot, plat }) => (
  <>
    {[1, -1].map((sd) => <B key={'h' + sd} p={[x0, y, sd * (w / 2 - 0.4)]} s={[0.06, 0.24, 0.46]} c="#fff6c2" k="polos" glow={night ? 2.2 : 0.35} shadow={false} />)}
    {[1, -1].map((sd) => <B key={'t' + sd} p={[x1, y, sd * (w / 2 - 0.34)]} s={[0.06, 0.3, 0.3]} c="#ff3d3d" k="polos" glow={night ? 1.8 : 0.3} shadow={false} />)}
    <B p={[x0 + 0.02, 0.64, 0]} s={[0.2, 0.3, w - 0.1]} c="#26272c" k="polos" />
    <B p={[x1 - 0.02, 0.64, 0]} s={[0.2, 0.3, w - 0.1]} c="#26272c" k="polos" />
    <Sign p={[x0 + 0.13, 0.64, 0]} r={[0, Math.PI / 2, 0]} w={0.9} h={0.22} text={plat} bg="#15161a" fg="#f2f2f2" size={0.7} />
    <Sign p={[x1 - 0.13, 0.64, 0]} r={[0, -Math.PI / 2, 0]} w={0.9} h={0.22} text={plat} bg="#15161a" fg="#f2f2f2" size={0.7} />
    {night && sorot && <pointLight position={[x0 + 0.6, 1.1, 0]} color="#fff1c8" intensity={14} distance={9} decay={1.6} />}
  </>
);

// ---------- angkot ----------
// City minibus (≈3.9 m long, 1.8 m tall), facing +x: short nose, tall box, the passenger door
// open on the left side (-z, traffic keeps left), a stripe and a route number. Our own livery.
export const Angkot = ({ c: c0, time, sorot = true, trayek = tema().trayek }) => {
  const c = c0 || tema().angkot;
  const night = time === 'malam', glass = '#33415a', gg = night ? 0.1 : 0.05, stripe = tema().strip;
  return (
    <group>
      {[[-1.9, 1.05], [-1.9, -1.05], [1.95, 1.05], [1.95, -1.05]].map(([x, z]) => <Wheel key={x + '' + z} x={x} z={z} />)}
      <mesh position={[-0.35, 1.62, 0]} geometry={geo(5.2, 2.2, 2.45, 1, 0.24)} material={mat(c, 'polos')} castShadow receiveShadow />
      <mesh position={[2.55, 1.02, 0]} geometry={geo(1.2, 1.0, 2.4, 1, 0.22)} material={mat(c, 'polos')} castShadow />
      <mesh position={[-0.35, 2.76, 0]} geometry={geo(4.8, 0.08, 2.1, 1, 0.03)} material={mat(shade(c, 1.12), 'polos')} />
      {/* windscreen, back window, route board on the roof edge */}
      <B p={[2.27, 2.02, 0]} r={[0, 0, 0.16]} s={[0.04, 0.9, 2.0]} c={glass} k="polos" glow={gg} shadow={false} />
      <B p={[-2.96, 2.05, 0]} s={[0.04, 0.8, 1.9]} c={glass} k="polos" glow={gg} shadow={false} />
      <Sign p={[2.3, 2.62, 0]} r={[0, Math.PI / 2, 0]} w={1.2} h={0.26} text={trayek} bg="#15161a" fg={stripe} size={0.8} glow={night ? 0.8 : 0.1} />
      {[1, -1].map((sd) => (
        <group key={sd}>
          <B p={[1.55, 2.05, sd * 1.235]} s={[0.95, 0.8, 0.02]} c={glass} k="polos" glow={gg} shadow={false} />
          <B p={[-1.75, 2.05, sd * 1.235]} s={[1.9, 0.8, 0.02]} c={glass} k="polos" glow={gg} shadow={false} />
          {[-2.35, -1.75, -1.15].map((x) => <B key={x} p={[x, 2.05, sd * 1.245]} s={[0.05, 0.8, 0.02]} c={c} k="polos" shadow={false} />)}
          <B p={[-0.35, 1.3, sd * 1.238]} s={[5.2, 0.2, 0.02]} c={stripe} k="polos" shadow={false} />
          <B p={[0.98, 1.3, sd * 1.25]} s={[0.03, 1.4, 0.02]} c={shade(c, 0.7)} k="polos" shadow={false} />
          <B p={[2.2, 1.7, sd * 1.36]} s={[0.22, 0.2, 0.22]} c="#26272c" k="polos" />
        </group>
      ))}
      {/* right side: closed panel with a window; left side: the open doorway, dark inside, a step */}
      <B p={[0.2, 2.05, 1.235]} s={[1.3, 0.8, 0.02]} c={glass} k="polos" glow={gg} shadow={false} />
      <B p={[0.2, 1.55, -1.232]} s={[1.4, 1.9, 0.03]} c="#17181c" k="polos" shadow={false} />
      <B p={[0.2, 0.62, -1.32]} s={[1.3, 0.1, 0.24]} c="#5b5f66" k="polos" />
      <B p={[-0.6, 1.1, -1.0]} s={[1.6, 0.14, 0.36]} c="#7a4a3a" k="polos" shadow={false} />
      <Ends x0={3.14} x1={-2.96} w={2.4} y={1.12} night={night} sorot={sorot} plat="D 1907 KT" />
    </group>
  );
};

// ---------- pickup ----------
// Small pickup truck (≈3.9 m), facing +x: cab in front, open bed with low sides behind.
// `muatan: false` leaves the bed empty (default: a few crates and sacks).
export const Pickup = ({ c = '#f1efe8', time, sorot = true, muatan = true }) => {
  const night = time === 'malam', glass = '#33415a', gg = night ? 0.1 : 0.05, dark = shade(c, 0.8);
  return (
    <group>
      {[[-1.75, 1.05], [-1.75, -1.05], [1.9, 1.05], [1.9, -1.05]].map(([x, z]) => <Wheel key={x + '' + z} x={x} z={z} />)}
      <B p={[-0.2, 0.72, 0]} s={[5.6, 0.3, 2.2]} c="#26272c" k="polos" />
      <mesh position={[1.75, 1.42, 0]} geometry={geo(2.5, 1.5, 2.4, 1, 0.28)} material={mat(c, 'polos')} castShadow receiveShadow />
      <mesh position={[1.45, 2.3, 0]} geometry={geo(1.7, 0.5, 2.2, 1, 0.2)} material={mat(c, 'polos')} castShadow />
      <B p={[2.33, 2.16, 0]} r={[0, 0, 0.3]} s={[0.04, 0.62, 1.9]} c={glass} k="polos" glow={gg} shadow={false} />
      <B p={[0.58, 2.22, 0]} s={[0.04, 0.46, 1.7]} c={glass} k="polos" glow={gg} shadow={false} />
      {[1, -1].map((sd) => (
        <group key={sd}>
          <B p={[1.45, 2.2, sd * 1.11]} s={[1.2, 0.48, 0.02]} c={glass} k="polos" glow={gg} shadow={false} />
          <B p={[0.72, 1.4, sd * 1.21]} s={[0.03, 1.2, 0.02]} c={dark} k="polos" shadow={false} />
          <B p={[1.2, 1.62, sd * 1.22]} s={[0.24, 0.06, 0.04]} c={dark} k="polos" shadow={false} />
          <B p={[2.25, 1.9, sd * 1.34]} s={[0.22, 0.2, 0.22]} c="#26272c" k="polos" />
          {/* bed side with ribs */}
          <B p={[-1.45, 1.3, sd * 1.14]} s={[3.1, 0.9, 0.1]} c={c} k="polos" />
          {[-2.6, -1.85, -1.1, -0.35].map((x) => <B key={x} p={[x, 1.3, sd * 1.2]} s={[0.08, 0.9, 0.04]} c={dark} k="polos" shadow={false} />)}
        </group>
      ))}
      <B p={[-1.45, 0.9, 0]} s={[3.1, 0.1, 2.2]} c={dark} k="polos" />
      <B p={[-2.98, 1.3, 0]} s={[0.1, 0.9, 2.3]} c={c} k="polos" />
      {muatan && (
        <>
          <B p={[-0.7, 1.35, -0.45]} s={[0.9, 0.8, 0.9]} c="#b98552" k="papan" />
          <B p={[-0.7, 1.3, 0.55]} s={[0.8, 0.7, 0.8]} c="#a87545" k="papan" />
          <B p={[-1.8, 1.25, 0.1]} s={[1.0, 0.6, 1.5]} c="#e6dcc0" k="polos" />
          <B p={[-1.75, 1.75, 0.05]} s={[0.9, 0.45, 1.3]} c="#d9cda8" k="polos" />
        </>
      )}
      <Ends x0={3.0} x1={-3.04} w={2.4} y={1.2} night={night} sorot={sorot} plat="B 9031 MS" />
    </group>
  );
};

// ---------- motor ----------
// Automatic scooter (≈1.85 m long, seat 0.77 m), facing +x: step-through floor, front shield
// with headlight, wide seat, grab rail, exhaust. A rider sits at seat height 1.2 over x = -0.35.
const MTIRE = new THREE.CylinderGeometry(0.42, 0.42, 0.2, 24);
const MRIM = new THREE.CylinderGeometry(0.22, 0.22, 0.22, 18);
export const Motor = ({ c = '#d9463b', time, sorot = true }) => {
  const night = time === 'malam', black = '#1d1e22', dark = shade(c, 0.8);
  const R = (p, sz, col, rad, r) => <mesh position={p} rotation={r} geometry={geo(sz[0], sz[1], sz[2], 1, rad)} material={mat(col, 'polos')} castShadow />;
  return (
    <group>
      {[-1.0, 1.05].map((x) => (
        <group key={x} position={[x, 0.42, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh geometry={MTIRE} material={mat(black, 'polos')} castShadow />
          <mesh geometry={MRIM} material={mat('#c3c8cf', 'polos')} />
        </group>
      ))}
      {/* front fender, fork, shield, handlebar with mirrors, headlight */}
      {R([1.05, 0.86, 0], [0.74, 0.14, 0.3], c, 0.06)}
      {R([0.98, 1.05, 0], [0.12, 0.9, 0.34], '#9aa1ab', 0.04, [0, 0, 0.32])}
      {R([0.74, 1.2, 0], [0.2, 1.3, 0.78], c, 0.09, [0, 0, 0.3])}
      {R([0.6, 1.92, 0], [0.34, 0.3, 0.6], c, 0.1)}
      {R([0.55, 2.02, 0], [0.1, 0.1, 1.26], black, 0.04)}
      {[1, -1].map((sd) => <group key={sd}>{R([0.5, 2.0, sd * 0.58], [0.14, 0.14, 0.24], '#3a3d45', 0.05)}{R([0.48, 2.32, sd * 0.5], [0.05, 0.2, 0.26], black, 0.02)}{R([0.5, 2.16, sd * 0.5], [0.04, 0.24, 0.04], black, false)}</group>)}
      <B p={[0.9, 1.56, 0]} r={[0, 0, 0.3]} s={[0.06, 0.26, 0.36]} c="#fff6c2" k="polos" glow={night ? 2.2 : 0.4} shadow={false} />
      {[1, -1].map((sd) => <B key={'s' + sd} p={[0.84, 1.3, sd * 0.3]} r={[0, 0, 0.3]} s={[0.05, 0.1, 0.12]} c="#ffb347" k="polos" glow={0.4} shadow={false} />)}
      {/* floor, body under the seat, seat, grab rail, tail light, plate, exhaust */}
      {R([0.12, 0.6, 0], [1.0, 0.16, 0.66], black, 0.05)}
      {R([-0.72, 0.86, 0], [1.3, 0.62, 0.7], c, 0.16)}
      {R([-0.55, 1.22, 0], [1.5, 0.2, 0.62], black, 0.09)}
      {R([-1.42, 1.22, 0], [0.34, 0.1, 0.5], '#9aa1ab', 0.04)}
      <B p={[-1.4, 0.98, 0]} s={[0.06, 0.16, 0.4]} c="#ff3d3d" k="polos" glow={night ? 1.8 : 0.3} shadow={false} />
      <Sign p={[-1.5, 0.72, 0]} r={[0, -Math.PI / 2, 0]} w={0.5} h={0.2} text="B 3412 MS" bg="#15161a" fg="#f2f2f2" size={0.6} />
      {R([-1.0, 0.5, 0.36], [0.9, 0.2, 0.2], '#8b8f96', 0.08)}
      {R([0.1, 0.22, -0.3], [0.06, 0.44, 0.06], '#3a3d45', false, [0.5, 0, 0])}
      {night && sorot && <pointLight position={[1.5, 1.4, 0]} color="#fff1c8" intensity={8} distance={7} decay={1.6} />}
    </group>
  );
};
