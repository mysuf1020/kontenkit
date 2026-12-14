// Voxel story composition: one three.js stage per scene (set, lights, characters, camera),
// with 2D overlays on top (title card, word-by-word subtitles, handle) and the audio.
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Char, DIM, HEIGHT, Prop, pose, skinOf } from './Char.jsx';
import { HpTangan, NOTIF_AT, chatTimes } from './aset.jsx';
import { SETS, SKY } from './Sets.jsx';
import { B, hash, rng, setCuacaNow, setLook, setTema } from './blocks.jsx';
import { Cuaca2D, Cuaca3D, cuacaOf, cuesCuaca } from './cuaca.jsx';
import { Bekas, Pecah } from './pecah.jsx';
import { dimensiTelur, Evolusi, Makhluk, MAKHLUK, Panggil, Telur, Tetas } from './makhluk.jsx';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (k) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
const lerp = (a, b, k) => a + (b - a) * k;
const RAD = Math.PI / 180;
const FONT = '"Segoe UI Black", "Arial Black", "Segoe UI", sans-serif';

const LIGHT = {
  siang: { hemi: ['#eef6ff', '#c8b496', 1.0], sun: ['#fff1dc', 1.9, [8, 14, 10]], fill: 0.45 },
  sore: { hemi: ['#ffd9b8', '#8a6a7a', 0.8], sun: ['#ffa25a', 1.7, [-12, 7, 8]], fill: 0.4 },
  malam: { hemi: ['#6c7bc4', '#20202a', 0.45], sun: ['#9fb4ff', 0.5, [6, 12, 6]], fill: 0.25 },
};

// ---------- characters at time t ----------
const spot = (set, v) => (typeof v === 'string' ? set.spots[v] : v);
// where a creature is at time t: `p`, or on its way from `p` to `ke` during `go: [from, to]` (default: the whole scene)
const posMakhluk = (b, t, dur) => {
  if (!b.ke) return b.p;
  const [s, e] = b.go || [b.in || 0, b.out ?? dur], k = clamp((t - s) / Math.max(0.01, e - s));
  return [lerp(b.p[0], b.ke[0], k), lerp(b.p[1], b.ke[1], k), lerp(b.p[2], b.ke[2], k)];
};
export const resolveChars = (sc, set, cast, t) => {
  const list = (sc.chars || []).filter((c) => t >= (c.in || 0) && t < (c.out ?? sc.dur));
  return list.map((c0) => {
    // `tunggang: i` seats the character on creature i of this scene (its saddle, its heading), wherever it goes
    let c = c0;
    if (c0.tunggang != null) {
      const b = (sc.makhluk || [])[c0.tunggang];
      if (!b) throw new Error(`tunggang: ${c0.tunggang} tapi scene ini tidak punya makhluk ke-${c0.tunggang}`);
      const pl = (MAKHLUK[b.jenis] || {}).pelana;
      if (!pl) throw new Error(`makhluk "${b.jenis}" tidak bisa dinaiki (tidak punya pelana)`);
      const k = b.skala || 1, p = posMakhluk(b, t, sc.dur), ry = (b.r || 0) * Math.PI / 180;
      c = { ...c0, at: [p[0] + Math.sin(ry) * pl[1] * k, p[2] + Math.cos(ry) * pl[1] * k], to: undefined, seat: p[1] + pl[0] * k, face: b.r || 0, action: c0.action || pl[2] || 'tunggang' };
    }
    const def = cast[c.name];
    if (!def) throw new Error(`unknown character "${c.name}" (add it to story.cast)`);
    const a = c.at != null ? spot(set, c.at) : [c.x ?? 0, c.z ?? -1];
    if (!a) throw new Error(`unknown spot "${c.at}" in set "${sc.set}" (ada: ${Object.keys(set.spots).join(', ')})`);
    let x = a[0], z = a[1], moving = false, walked = 0, dir = null, arrived = null;
    const seat = c.seat ?? a[2];
    if (c.to != null) {
      const b = spot(set, c.to);
      if (!b) throw new Error(`unknown spot "${c.to}" in set "${sc.set}"`);
      const [s, e] = c.go || [c.in || 0, c.out ?? sc.dur];
      const k = clamp((t - s) / Math.max(0.01, e - s));
      x = lerp(a[0], b[0], k); z = lerp(a[1], b[1], k);
      moving = k > 0 && k < 1;
      if (k >= 1) arrived = t - e;
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      walked = len * k;
      if (len > 0.01) dir = Math.atan2(b[0] - a[0], b[1] - a[1]);
    }
    let action = c.action || (seat != null ? 'sit' : 'idle');
    if (c.to != null) action = moving ? (c.action === 'run' ? 'run' : 'walk') : (c.then || (seat != null ? 'sit' : 'idle'));
    if (seat != null && action === 'idle') action = 'sit';
    // acting timeline: do: [[time, action, mood?, look?], ...] or [{ t, aksi, mood, lihat, pegang }]
    // changes what the character does inside one shot; poses blend over BLEND seconds
    let mood = c.mood || 'biasa', look = c.lihat, prop = c.pegang || null, layar = c.layar, abu = c.abu ?? def.abu, hangus = c.hangus ?? def.hangus, lirik = c.lirik || null, reaksi = c.reaksi || null, prev = null, blendK = 1;
    if (Array.isArray(c.do) && c.do.length && !moving) {
      const steps = c.do.map((d) => (Array.isArray(d) ? { t: d[0], aksi: d[1], mood: d[2], lihat: d[3] } : d)).sort((p, q) => p.t - q.t);
      let k = -1;
      steps.forEach((st, i) => { if (t >= st.t) k = i; });
      // every field carries over from earlier steps; a step only changes what it names
      let since = 0;
      for (let i = 0; i <= k; i++) {
        const st = steps[i];
        if (st.aksi && st.aksi !== action) { prev = action; action = st.aksi; since = st.t; }
        if (st.mood) mood = st.mood;
        if (st.lihat !== undefined) look = st.lihat;
        if (st.pegang !== undefined) prop = st.pegang;
        if (st.layar !== undefined) layar = st.layar;
        if (st.abu !== undefined) abu = st.abu;
        if (st.hangus !== undefined) hangus = st.hangus;
        if (st.lirik !== undefined) lirik = st.lirik;
        if (st.reaksi !== undefined) reaksi = st.reaksi;
      }
      // a punch, a kick or the hit itself snaps into place; everything else eases over BLEND
      if (prev) blendK = clamp((t - since) / (CEPAT.has(action) ? 0.09 : BLEND));
    }
    // dorong: [[t, dx, dz, dur?, hop?], ...]: shoves on top of the position (a lunge, a knock-back, a flying kick). Each
    // one eases out over `dur` seconds and stays; `hop` lifts the figure along an arc for that time.
    let hop = 0;
    for (const [T, dx, dz, dd = 0.25, hh = 0] of c.dorong || []) {
      if (t < T) continue;
      const k = clamp((t - T) / dd), e = 1 - (1 - k) * (1 - k);
      x += dx * e; z += dz * e; hop += hh * Math.sin(Math.PI * k);
    }
    return { c, def, x, z, hop, seat, moving, walked, dir, arrived, action, prev, blendK, mood, look, prop, layar, abu, hangus, lirik, reaksi, faceDeg: a[3] };
  });
};

const BLEND = 0.3;
// fight moves (series action) that must land at once
const CEPAT = new Set(['pukul', 'pukulkiri', 'upper', 'tendang', 'tangkis', 'kena', 'hook', 'terbang', 'seruduk', 'terpental', 'sundul', 'elak', 'lariat',
  'jab', 'merunduk', 'beruntun', 'sapuan', 'tebas', 'tendangtinggi', 'kapak', 'tendangrendah', 'banting', 'siku', 'lutut', 'lurus', 'telapak', 'tangkap', 'belok', 'hantampalu', 'jatuhan']);
// `hantam: t` or `[t, ...]` on a scene: the seconds at which a blow lands. 0..1 right after each, for the camera kick.
const hantamK = (sc, t) => [].concat(sc.hantam ?? []).reduce((a, T) => Math.max(a, t >= T && t < T + 0.4 ? 1 - (t - T) / 0.4 : 0), 0);
// blend two poses (joint angles) with an eased factor, so action changes never snap
const mixPose = (A, Bp, k) => {
  const e = ease(k), m = (a, b) => a + (b - a) * e;
  return { y: m(A.y, Bp.y), tilt: m(A.tilt, Bp.tilt), lean: m(A.lean, Bp.lean), hx: m(A.hx, Bp.hx), hy: m(A.hy, Bp.hy), lie: m(A.lie || 0, Bp.lie || 0), tumbang: e > 0.5 ? Bp.tumbang : A.tumbang,
    lL: m(A.lL, Bp.lL), lR: m(A.lR, Bp.lR), aL: [m(A.aL[0], Bp.aL[0]), m(A.aL[1], Bp.aL[1])], aR: [m(A.aR[0], Bp.aR[0]), m(A.aR[1], Bp.aR[1])], sit: e > 0.5 ? Bp.sit : A.sit, saku: e > 0.5 ? Bp.saku : A.saku, joran: e > 0.5 ? Bp.joran : A.joran, isap: m(A.isap || 0, Bp.isap || 0), hembus: e > 0.5 ? Bp.hembus : A.hembus, ngetik: e > 0.5 ? Bp.ngetik : A.ngetik };
};

const talking = (c, t) => {
  if (!c.talk) return false;
  if (c.talk === true) return true;
  return c.talk.some(([s, e]) => t >= s && t < e);
};
const talkSpan = (c, t, dur) => {
  if (!c.talk) return null;
  if (c.talk === true) return [0, dur];
  return c.talk.find(([s, e]) => t >= s && t < e) || null;
};
const KAMERA_PRESETS = {
  hero: { angle: -16, high: -4 },
  samping: { angle: 28, high: 4 },
  sampingKiri: { angle: -28, high: 4 },
  dramatis: { angle: 18, high: -3, gulir: -3 },
  atas: { angle: 14, high: 30 },
};

// ---------- camera ----------
// deterministic "handheld" sway: sum of slow sines, a few centimetres
const sway = (t, s) => Math.sin(t * 1.3 + s) * 0.6 + Math.sin(t * 2.9 + s * 2) * 0.3 + Math.sin(t * 5.3 + s * 3) * 0.1;

// Landscape (16:9) only: a title card goes to one side of the frame and the camera puts the
// characters/object on the other, so the card never sits on a face. 1 = card right (default),
// -1 = card left: used when the other characters of the scene stand right of the framed one
// (`on`), so the card does not land on them either. 0 = centred card: portrait, no title, or
// nothing to frame (an empty street, a city wide).
export const titleAside = (sc, aspect) => {
  const cs = sc.chars || [];
  if (!(aspect > 1 && sc.title && (cs.length || (sc.benda || []).length || sc.shot === 'titik' || sc.shot === 'insert'))) return 0;
  // over the shoulder: the card covers the back of the near head, on the `sisi` side
  if (sc.shot === 'ots' && cs.length > 1) return sc.sisi === 'kiri' ? -1 : 1;
  const on = sc.on ? [].concat(sc.on) : ['insert', 'ots'].includes(sc.shot) && cs.length ? [cs[0].name] : cs.map((c) => c.name);
  const set = SETS[sc.set || 'kosong'];
  const xOf = (c) => (c.at != null ? (set && spot(set, c.at)) || [0] : [c.x ?? 0])[0];
  const avg = (l) => l.reduce((a, c) => a + xOf(c), 0) / l.length;
  const me = cs.filter((c) => on.includes(c.name)), rest = cs.filter((c) => !on.includes(c.name));
  return me.length && rest.length && avg(rest) > avg(me) ? -1 : 1;
};
// hip height of a character as drawn by Char: anyone on a seat sits (whatever the action), `sit*`
// actions without a seat use Char's default seat
const hipOf = (ch) => ((ch.seat != null && !ch.moving) || ch.action.startsWith('sit') ? ch.seat ?? 0.7 : DIM.leg) * (ch.def.scale || 1);
// camera distance factor of a `move` for the landscape-only branches (same curves as below)
const moveMul = (move, k, t) => (move === 'push' ? lerp(1.06, 0.95, k) : move === 'pull' ? lerp(0.95, 1.06, k)
  : move === 'zoom' ? lerp(1.12, 0.86, ease(clamp(t / 0.5))) : 1);

const Camera = ({ sc, set, chars, t, aspect }) => {
  const { camera } = useThree();
  const camP = (sc.kamera && (set?.cams?.[sc.kamera] || KAMERA_PRESETS[sc.kamera])) || null;
  const roll = sc.gulir ?? camP?.gulir ?? 0;
  // `layar` keeps the scene's own framing; LayarHp below holds the phone up in front of it
  const shot = (sc.shot === 'layar' ? null : sc.shot) || (chars.length ? 'medium' : 'wide');
  const hand = sc.goyang ?? shot !== 'wide';
  const amp = hand ? (sc.goyang === 'kuat' ? 0.06 : 0.025) : 0;
  const land = aspect > 1;
  const aside = titleAside(sc, aspect);
  const vfov = sc.lensa || 40;
  // sx (landscape only): slide camera and target sideways together so the subject lands at sx
  // (-1 = left edge .. 1 = right edge of the frame); angle and distance stay as they are
  const finish = (px, py, pz, lx, ly, lz, sx = 0) => {
    if (land && sx) {
      const dx = lx - px, dz = lz - pz, L = Math.hypot(dx, dz) || 1;
      const s = -sx * Math.hypot(dx, ly - py, dz) * Math.tan((vfov / 2) * RAD) * aspect;
      px += (-dz / L) * s; lx += (-dz / L) * s; pz += (dx / L) * s; lz += (dx / L) * s;
    }
    // a landed blow (`hantam`) kicks the camera hard for a few frames
    const hk = hantamK(sc, t);
    // `lensa`: field of view (default 40; 55-65 = a wide lens pushed in close, for fights). A blow punches the lens in a little.
    camera.fov = vfov - hk * (sc.lensa ? 5 : 0); camera.near = 0.05; camera.far = 260;
    px += Math.sin(t * 95) * hk * 0.16; py += Math.cos(t * 81) * hk * 0.13;
    camera.position.set(px + sway(t, 1) * amp, py + sway(t, 2) * amp, pz);
    camera.lookAt(lx + sway(t, 3) * amp * 0.5, ly + sway(t, 4) * amp * 0.5, lz);
    // `gulir`: the camera rolled on its own axis, in degrees (a canted frame)
    if (roll) camera.rotateZ(roll * RAD + Math.sin(t * 70) * hk * 0.03);
    camera.updateProjectionMatrix();
    return null;
  };
  const byName = (n) => chars.find((ch) => ch.c.name === n);
  const headOf = (ch) => [ch.x, HEIGHT - DIM.head / 2 - (ch.action.startsWith('sit') ? DIM.leg - (ch.seat ?? 0.75) : 0), ch.z];
  const kk = ease(clamp(t / Math.max(0.1, sc.dur)));
  const tgt = byName(Array.isArray(sc.on) ? sc.on[0] : sc.on) || chars[0];
  if (land && shot === 'ots' && tgt && (byName(sc.dari) || chars.find((ch) => ch !== tgt))) {
    // landscape: the wide frame put the near head in the middle, over the target's face. The
    // camera steps further aside, so the two heads are ~20 degrees apart, and turns (no sideways
    // slide: that would move the near head more than the far face) so the target's face sits at
    // 0.4 of the half-width, the back of the near head beside it toward the other edge.
    const from = byName(sc.dari) || chars.find((ch) => ch !== tgt);
    const [hx, hy, hz] = headOf(tgt), [fx, fy, fz] = headOf(from);
    const dx = hx - fx, dz = hz - fz, L = Math.hypot(dx, dz) || 1, ux = dx / L, uz = dz / L;
    const back = (1.4 - kk * 0.1) * moveMul(sc.move || 'static', kk, t), off = 2.4;
    // that far aside, one shoulder can end up behind the target's back: take the side whose
    // camera sees the target's face within ~60 degrees (the asked `sisi` when it does)
    const sees = (s) => {
      const ex = fx - ux * back + uz * off * s - hx, ez = fz - uz * back - ux * off * s - hz;
      return (ex * Math.sin(tgt.rotY || 0) + ez * Math.cos(tgt.rotY || 0)) / (Math.hypot(ex, ez) || 1);
    };
    const want = sc.sisi === 'kiri' ? -1 : 1, side = sees(want) < 0.5 && sees(-want) > sees(want) ? -want : want;
    const cx = fx - ux * back + uz * off * side, cy = fy + 0.35, cz = fz - uz * back - ux * off * side;
    const vx = hx - cx, vz = hz - cz, turn = -side * Math.atan(0.4 * Math.tan(20 * RAD) * aspect);
    const lx = cx + vx * Math.cos(turn) + vz * Math.sin(turn), lz = cz - vx * Math.sin(turn) + vz * Math.cos(turn);
    return finish(cx, cy, cz, lx, hy - 0.1, lz);
  }
  if (shot === 'ots' && tgt) {
    // over the shoulder of `dari`, looking at the target's face
    const from = byName(sc.dari) || chars.find((ch) => ch !== tgt);
    const [hx, hy, hz] = headOf(tgt);
    if (from) {
      const [fx, fy, fz] = headOf(from);
      const dx = hx - fx, dz = hz - fz, L = Math.hypot(dx, dz) || 1, ux = dx / L, uz = dz / L;
      // shoulder and back of the head sit at the frame edge, the target's face in the middle
      // (the head is between camera and target, so it needs a wide sideways offset to clear the middle)
      const side = sc.sisi === 'kiri' ? -1 : 1, back = 1.5 - kk * 0.1, off = 1.25;
      return finish(fx - ux * back + uz * off * side, fy + 0.35, fz - uz * back - ux * off * side, hx, hy - 0.1, hz);
    }
  }
  if (land && shot === 'insert' && tgt) {
    // landscape: the wider frame showed the lap with a small object and half a face. Aim between
    // the chest and the right hand (found from the arm pose, like Char draws it) and keep the
    // top of the frame under the chin: chest + object, no cut face.
    const k = tgt.def.scale || 1, ry = tgt.rotY || 0, hip = hipOf(tgt);
    const seed = (hash(tgt.c.name) % 100) / 10;
    const P = pose(tgt.action, t + seed, tgt.walked / 0.5 * Math.PI, seed);
    const [ax, az0] = P.aR;
    const x1 = 0.86 * Math.sin(az0), y1 = -0.86 * Math.cos(az0);
    const ly = y1 * Math.cos(ax) - 0.12 * Math.sin(ax), lz = y1 * Math.sin(ax) + 0.12 * Math.cos(ax);
    const hx = (DIM.w / 2 + 0.15 + x1) * k, hy = hip + (DIM.body - 0.1) * k + ly * k, hz = lz * k;
    const chin = hip + DIM.body * k, mm = moveMul(sc.move || 'push', kk, t);
    let d, e, py, side, fwd;
    if (hy > chin - 0.22 * k) {
      // a hand at chin height (held out, raised) cannot be shown without the face: the whole head
      // comes in, from well under the hand (the object stays above the subtitles) to over the hair
      const bottom = hy - 0.6 * k, top = chin + 1.25 * k;
      py = (top + bottom) / 2; d = (top - bottom) / 2 / Math.tan(20 * RAD) * mm; e = 0.3; side = hx * 0.5; fwd = hz * 0.7;
    } else {
      // looking down onto the hand from above: the top edge of the frame, at the depth of the
      // face (hz - 0.5 behind the hand), stays at the chin
      d = 1.15 * mm; e = 0.35; side = hx * 0.9; fwd = hz;
      const up = Math.tan(20 * RAD - Math.atan(e / d));
      py = Math.min(hy - 0.1 * k, chin + 0.06 * k - e - (d + hz - 0.5 * k) * up);
    }
    const px = tgt.x + Math.cos(ry) * side + Math.sin(ry) * fwd, pz = tgt.z - Math.sin(ry) * side + Math.cos(ry) * fwd;
    const azc = ry + (sc.angle || 0) * RAD + (sc.move === 'orbit' ? lerp(-6, 6, kk) * RAD : 0);
    return finish(px + Math.sin(azc) * d, py + e, pz + Math.cos(azc) * d, px, py, pz, -0.3 * aside);
  }
  if (shot === 'insert' && tgt) {
    // close-up of what the character holds (right hand, in front of the body)
    const ry = tgt.rotY || 0, side = 0.45, fwd = 0.6;
    const px = tgt.x + Math.cos(ry) * side + Math.sin(ry) * fwd, pz = tgt.z - Math.sin(ry) * side + Math.cos(ry) * fwd;
    const py = tgt.action.startsWith('sit') ? 1.3 : 1.6;
    const d = lerp(1.6, 1.35, kk), az = ry + (sc.angle || 0) * RAD;
    return finish(px + Math.sin(az) * d, py + 0.7, pz + Math.cos(az) * d, px, py, pz);
  }
  if (shot === 'titik' && sc.titik) {
    // close-up of any point in the set (an object on a bench, a door...)
    const [px, py, pz] = sc.titik, j = sc.jarak || 1, d = lerp(1.9, 1.6, kk) * j, az = (sc.angle || 0) * RAD;
    // `tinggi`: how far above the point the camera sits (default half of `jarak`): low for a hero angle, high to look down on a crowd
    return finish(px + Math.sin(az) * d, py + (sc.tinggi ?? 0.5 * j), pz + Math.cos(az) * d, px, py, pz, -0.3 * aside);
  }
  if (tgt && tgt.action === 'rebah' && shot !== 'wide') {
    // someone asleep in bed is framed from above the foot of the bed: close = the face on the
    // pillow, medium = the whole sleeper
    const ry = tgt.rotY || 0, h = (tgt.seat ?? 0.7) + 0.5, close = shot === 'close';
    const along = close ? 2.15 : 1.35, d = (close ? 2.5 : 4.3) * moveMul(sc.move || 'push', kk, t);
    const lx = tgt.x - Math.sin(ry) * along, lz = tgt.z - Math.cos(ry) * along;
    const az = ry + ((sc.angle ?? -28) * RAD), el = (sc.high ?? (close ? 52 : 44)) * RAD;
    return finish(lx + Math.sin(az) * Math.cos(el) * d, h + Math.sin(el) * d, lz + Math.cos(az) * Math.cos(el) * d, lx, h, lz);
  }
  const on = sc.on ? (Array.isArray(sc.on) ? sc.on : [sc.on]) : null;
  const pick = on ? chars.filter((ch) => on.includes(ch.c.name)) : chars;
  const xs = pick.map((p) => p.x), zs = pick.map((p) => p.z);
  const cx0 = xs.length ? (Math.min(...xs) + Math.max(...xs)) / 2 : 0;
  const cz0 = zs.length ? (Math.min(...zs) + Math.max(...zs)) / 2 : -1;
  let span = xs.length ? Math.max(...xs) - Math.min(...xs) + 1.4 : 4;
  // a scene with only objects (no characters) is framed on those objects, not on the middle of the set
  const things = !xs.length && Array.isArray(sc.benda) ? sc.benda.flatMap((b) => [b.p, b.ke].filter(Boolean)) : [];
  let ox = null, oz = null;
  if (things.length) {
    const bx = things.map((p) => p[0]), bz = things.map((p) => p[2]);
    ox = (Math.min(...bx) + Math.max(...bx)) / 2; oz = bz.reduce((a, b) => a + b, 0) / bz.length;
    span = Math.max(...bx) - Math.min(...bx) + 0.6;
  }
  let cx = ox ?? cx0, cz = oz ?? cz0;
  // Include active creatures & eggs in auto-framing so tall Mythicals (10-13u) are not chopped off in 9:16
  const creatures = [];
  if (shot !== 'close') {
    for (const b of sc.makhluk || []) {
      if (t >= (b.in || 0) && t < (b.out ?? sc.dur)) {
        const m = MAKHLUK[b.jenis], k = b.skala || 1, p = posMakhluk(b, t, sc.dur);
        if (m) creatures.push({ x: p[0], y: p[1], z: p[2], w: m.lebar * k, h: m.tinggi * k });
      }
    }
    for (const b of sc.panggil || []) {
      if (t >= (b.at || 0)) {
        const m = MAKHLUK[b.jenis || 'pijar'], p = b.p || [0, 0, 0];
        if (m) creatures.push({ x: p[0], y: p[1], z: p[2], w: m.lebar, h: m.tinggi });
      }
    }
    for (const b of sc.evolusi || []) {
      if (t >= (b.at || 0)) {
        const m = MAKHLUK[b.ke || 'pijar2'], p = b.p || [0, 0, 0];
        if (m) creatures.push({ x: p[0], y: p[1], z: p[2], w: m.lebar, h: m.tinggi });
      }
    }
    for (const b of sc.telur || []) {
      if (t >= (b.in || 0) && t < (b.out ?? sc.dur)) {
        const d = dimensiTelur(b.jenis), k = b.skala || 1, p = b.p || [0, 0, 0];
        creatures.push({ x: p[0], y: p[1], z: p[2], w: d.lebar * k, h: d.tinggi * k });
      }
    }
    for (const b of sc.tetas || []) {
      if (t >= (b.at || 0)) {
        const m = MAKHLUK[b.jenis || 'pijar'], p = b.p || [0, 0, 0];
        if (m) creatures.push({ x: p[0], y: p[1], z: p[2], w: m.lebar, h: m.tinggi });
      }
    }
  }
  let creatureTop = 0;
  if (creatures.length && !on) {
    const minX = Math.min(...xs, ...creatures.map((c) => c.x - c.w * 0.5));
    const maxX = Math.max(...xs, ...creatures.map((c) => c.x + c.w * 0.5));
    const allZ = [...zs, ...creatures.map((c) => c.z)];
    cx = (minX + maxX) / 2;
    cz = allZ.reduce((a, b) => a + b, 0) / allZ.length;
    span = Math.max(span, maxX - minX + 0.8);
    creatureTop = Math.max(...creatures.map((c) => c.y + c.h));
  }
  const sitting = pick.length && pick.every((p) => p.action.startsWith('sit'));
  const drop = sitting ? DIM.leg - (pick[0].seat ?? 0.75) : 0;
  const headY = HEIGHT - DIM.head / 2 - drop;
  const short = aspect < 1;
  // scene `skala` (opt-in, e.g. 0.7): frame a close/medium for child-sized characters (cast scale); 1 = unchanged
  const ks = sc.skala || 1;
  let visH, visW, ty;
  if (shot === 'ecu') { visH = 1.65 * ks; visW = (short ? 1.25 : 1.5) * ks; ty = (headY - 0.08) * ks; }
  else if (shot === 'close') { visH = 3.0 * ks; visW = (short ? 2.0 : 2.4) * ks; ty = (headY - (short ? 0.22 : 0.1)) * ks; }
  else if (shot === 'rendah') { visH = Math.max(3.5 * ks, creatureTop ? creatureTop + 0.8 : 0); visW = span + (short ? 1.1 : 1.5) * ks; ty = creatureTop ? creatureTop / 2 : (HEIGHT - drop - 1.45) * ks; }
  else if (shot === 'medium') { visH = Math.max(4.0 * ks, creatureTop ? creatureTop + 0.8 : 0); visW = span + (short ? 1.25 : 1.6) * ks; ty = creatureTop ? creatureTop / 2 : (HEIGHT - drop - 1.55) * ks; }
  else { visH = Math.max(6.2, creatureTop ? creatureTop + 1.0 : 0); visW = short ? Math.max(span + (sc.title ? 2.2 : things.length ? 1.6 : 2.5), sc.title ? 3.6 : things.length ? 3.4 : 5.0) : Math.max(span + 5, 12); ty = creatureTop ? creatureTop / 2 : 2.0; }
  if (land && pick.length && !creatureTop) {
    // landscape: a medium is waist up (the 4.0 frame above is a small full body in empty space);
    // with several characters it runs from just under the lowest hip to above the highest hair
    const hips = pick.map(hipOf), low = Math.min(...hips) - 0.4;
    const high = Math.max(...pick.map((p, i) => hips[i] + 2.6 * (p.def.scale || 1)));
    if (shot === 'medium' || shot === 'rendah') { visH = high - low; visW = span + 1.6; ty = (high + low) / 2; }
    // a wide with a title card becomes a full shot: the characters stand beside the card
    else if ((shot === 'wide' || shot === 'atas') && aside) { visH = 4.4; visW = span + 1.6; ty = Math.min(...hips) + 0.62; }
  }
  const tv = Math.tan((vfov / 2) * RAD), th = tv * aspect;
  let dist = Math.max(visH / 2 / tv, visW / 2 / th);
  if (short && shot !== 'close' && shot !== 'ecu' && !creatureTop) {
    // portrait: the characters fill the middle of the frame (no empty floor under them);
    // the subtitles sit right under the feet, a title card stays clear above the hair
    const frameH = 2 * dist * tv, top = things.length ? 1.1 : (HEIGHT - drop + 0.25) * (shot === 'medium' || shot === 'rendah' ? ks : 1);
    // wide: the feet stand on the lower third, the set fills the frame above the heads
    ty = (shot === 'medium' || shot === 'rendah') ? top / 2 - frameH * 0.045 : things.length ? top / 2 + frameH * 0.06 : frameH * 0.18;
    // a title card needs clear air above the hair (hair top sits at 0.5 - k of the frame height); long titles wrap to two lines
    if (sc.title) ty = Math.max(ty, top - frameH * (String(sc.title).length > 11 ? 0.08 : 0.12));
  }
  // portrait hook: the words take the top of the frame, so the subject sits a little lower
  if (sc.hook && short && shot !== 'wide' && shot !== 'atas') ty += visH * 0.075;
  let sx = 0;
  if (aside) {
    // the subject (half-width g of the frame) goes beside the card, which starts 0.12 past the middle;
    // a group too wide for that is framed looser first. Measured before the move, so a push
    // grows the subject in place instead of sliding it.
    let g = (span / 2 + 0.3) / (dist * th); // + 0.3: a nearer or walking character looks wider
    if (g > 0.38) { dist *= g / 0.38; g = 0.38; }
    sx = aside * Math.min(-0.36, -0.16 - g);
  }
  const k = ease(clamp(t / Math.max(0.1, sc.dur)));
  const move = sc.move || (sc.hook ? 'zoom' : shot === 'wide' || shot === 'atas' ? 'orbit' : 'push'); // a hook lands with a punch-in
  let az = (sc.angle ?? camP?.angle ?? set?.cam?.angle ?? 0) * RAD, tx = cx;
  if (move === 'push' || move === 'track') dist *= lerp(1.04, 0.96, k);
  if (move === 'pull') dist *= lerp(0.95, 1.06, k);
  if (move === 'orbit') az += lerp(-6, 6, k) * RAD;
  if (move === 'pan') tx += lerp(-1, 1, k) * visW * 0.08;
  if (move === 'zoom') dist *= lerp(1.12, 0.86, ease(clamp(t / 0.5))); // quick punch-in on the cut
  if (move === 'whip') az += lerp(-28, 0, ease(clamp(t / 0.28))) * RAD;
  if (move === 'snap') {
    const st = sc.snapAt ?? sc.dur * 0.45;
    if (t >= st) dist *= lerp(1, 0.78, ease(clamp((t - st) / 0.14)));
  }
  const el = (sc.high ?? camP?.high ?? set?.cam?.high ?? (shot === 'atas' ? 32 : shot === 'rendah' ? -4 : shot === 'wide' ? 9 : 4)) * RAD;
  return finish(tx + dist * Math.sin(az) * Math.cos(el), ty + dist * Math.sin(el), cz + dist * Math.cos(az) * Math.cos(el), tx, ty, cz, sx);
};

// `shot: 'layar'`: the phone fills the frame so the audience can read it, the scene dimmed
// behind. Rendered after Camera, so the camera pose of this frame is already set.
// Screen content: scene `layar`, else the `layar` of the character `on` (or the first one).
const LayarHp = ({ sc, chars, t, aspect }) => {
  const { camera } = useThree();
  const on = Array.isArray(sc.on) ? sc.on[0] : sc.on;
  const tgt = chars.find((ch) => ch.c.name === on) || chars[0];
  const d = 0.35, fh = 2 * d * Math.tan(20 * RAD), port = aspect < 1;
  const S = Math.min((0.64 * fh * aspect) / 0.2, (0.7 * fh) / 0.36);
  const k = sc.cut ? 1 : ease(clamp(t / 0.3)); // slides up into frame; on a hard cut it is already there
  const y = (port ? 0.1 : 0.06) * fh - (1 - k) * fh + Math.sin(t * 1.1) * 0.004;
  return (
    <group position={camera.position.toArray()} quaternion={camera.quaternion.toArray()}>
      <mesh position={[0, 0, -d - 0.14]}>
        <planeGeometry args={[4, 4]} />
        <meshBasicMaterial color="#0c0a14" transparent opacity={0.62} depthWrite={false} />
      </mesh>
      <pointLight position={[0.1, 0.15, 0]} intensity={0.25} distance={0.9} decay={1.2} />
      <group position={[0, y, -d]} rotation={[0, Math.sin(t * 0.9) * 0.025, -0.035 + Math.sin(t * 0.7) * 0.008]} scale={S}>
        <HpTangan color={tgt?.c.warnaBenda ?? tgt?.def.warnaBenda} layar={sc.layar ?? tgt?.layar} skin={skinOf(tgt?.def.skin)} t={t} dur={sc.dur} />
      </group>
    </group>
  );
};

// "Z z z" drifting up from a sleeper's head, always turned to the camera
let ZTEX = null;
const Zzz = ({ ch, t }) => {
  const { camera } = useThree();
  if (!ZTEX) {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d');
    g.font = '900 104px "Segoe UI Black", "Arial Black", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = 14; g.strokeStyle = '#1a1420'; g.lineJoin = 'round'; g.strokeText('Z', 64, 68); g.fillStyle = '#ffffff'; g.fillText('Z', 64, 68);
    ZTEX = new THREE.CanvasTexture(c); ZTEX.colorSpace = THREE.SRGBColorSpace;
  }
  const lie = ch.action === 'rebah', ry = ch.rotY || 0;
  const hx = ch.x - (lie ? Math.sin(ry) * 2.2 : 0), hz = ch.z - (lie ? Math.cos(ry) * 2.2 : 0);
  const hy = lie ? (ch.seat ?? 0.7) + 0.9 : HEIGHT - (ch.seat != null ? DIM.leg - ch.seat : 0);
  return [0, 1, 2].map((i) => {
    const k = (t * 0.45 + i / 3) % 1, s = 0.22 + k * 0.34;
    return (
      <mesh key={i} position={[hx + 0.5 + k * 0.7 + Math.sin(k * 6 + i) * 0.08, hy + 0.2 + k * 1.5, hz + 0.3]} quaternion={camera.quaternion.toArray()} scale={s} renderOrder={5}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={ZTEX} transparent opacity={Math.min(1, k * 5) * (1 - k) * 1.2} depthWrite={false} toneMapped={false} />
      </mesh>
    );
  });
};

// ---------- particles ----------
const Fx = ({ type, t }) => {
  const r = rng(hash(type));
  const n = type === 'hujan' ? 140 : type === 'burung' ? 7 : type === 'kupu' ? 9 : 46;
  const out = [];
  for (let i = 0; i < n; i++) {
    const x0 = (r() - 0.5) * 16, z0 = -4 + r() * 6, sp = 0.6 + r() * 0.8, ph = r() * 10;
    if (type === 'hujan') {
      const y = 9 - ((t * 14 * sp + ph * 3) % 10);
      out.push(<B key={i} p={[x0, y, z0]} s={[0.04, 0.5, 0.04]} c="#bcd8ff" k="polos" shadow={false} />);
    } else if (type === 'burung') {
      // small flock crossing the sky left to right, wings flapping
      const span = 34, x = ((t * 2.4 * sp + ph * 3.4) % span) - span / 2;
      const y = 4.6 + r() * 2.4 + Math.sin(t * 1.3 + ph) * 0.3, z = -4.5 - r() * 4;
      const flap = Math.sin(t * 14 * sp + ph) * 0.9, c = ['#3d3a4a', '#f4f1ea', '#5b6f9a'][i % 3];
      out.push(
        <group key={i} position={[x, y, z]} rotation={[0, Math.PI / 2, 0]} scale={1.5}>
          <B p={[0, 0, 0]} s={[0.22, 0.2, 0.5]} c={c} k="polos" shadow={false} />
          <B p={[0, 0.08, 0.3]} s={[0.17, 0.17, 0.17]} c={c} k="polos" shadow={false} />
          <B p={[0, 0.06, 0.43]} s={[0.06, 0.05, 0.1]} c="#f2a33a" k="polos" shadow={false} />
          <group position={[0.11, 0.05, 0]} rotation={[0, 0, flap]}><B p={[0.22, 0, 0]} s={[0.44, 0.03, 0.26]} c={c} k="polos" shadow={false} /></group>
          <group position={[-0.11, 0.05, 0]} rotation={[0, 0, -flap]}><B p={[-0.22, 0, 0]} s={[0.44, 0.03, 0.26]} c={c} k="polos" shadow={false} /></group>
        </group>,
      );
    } else if (type === 'kupu') {
      // butterflies drifting around the characters at chest/head height
      // they stay beside the characters (|x| > 1.5), never flying through a face
      const x = (i % 2 ? 1 : -1) * (1.7 + r() * 1.8 + Math.sin(t * 0.7 * sp + ph) * 0.4), y = 1.6 + r() * 1.8 + Math.sin(t * 1.9 + ph) * 0.35;
      const z = -0.2 + r() * 1.6 + Math.cos(t * 0.6 + ph) * 0.8, flap = 0.25 + Math.abs(Math.sin(t * 16 + ph)) * 1.1;
      const c = ['#ffb3d1', '#ffd84a', '#9fd8ff', '#c8a8ff'][i % 4];
      out.push(
        <group key={i} position={[x, y, z]} rotation={[0, Math.sin(t + ph) * 1.2, 0]} scale={0.8}>
          <B p={[0, 0, 0]} s={[0.04, 0.04, 0.2]} c="#3a2e3a" k="polos" shadow={false} />
          <group rotation={[0, 0, flap]}><B p={[0.11, 0, 0]} s={[0.2, 0.02, 0.24]} c={c} k="polos" glow={0.25} shadow={false} /></group>
          <group rotation={[0, 0, -flap]}><B p={[-0.11, 0, 0]} s={[0.2, 0.02, 0.24]} c={c} k="polos" glow={0.25} shadow={false} /></group>
        </group>,
      );
    } else if (type === 'confetti') {
      const y = 8 - ((t * 2.2 * sp + ph) % 9);
      out.push(<B key={i} p={[x0 + Math.sin(t * 2 + ph) * 0.4, y, z0]} r={[t * 3 + ph, t * 2, 0]} s={[0.14, 0.14, 0.03]} c={['#ff6f91', '#ffd84a', '#5ad1ff', '#8ee07a'][i % 4]} k="polos" shadow={false} />);
    } else {
      // hati / bintang: float up and fade by shrinking
      const life = (t * 0.45 * sp + ph) % 1;
      const s = Math.sin(life * Math.PI) * (type === 'hati' ? 0.22 : 0.12);
      const c = type === 'hati' ? '#ff7aa2' : '#fff3a8';
      out.push(
        <group key={i} position={[x0 * 0.6, 0.5 + life * 6, z0]} scale={s * 4}>
          <B p={[-0.12, 0.05, 0]} s={[0.22, 0.22, 0.12]} c={c} k="polos" glow={0.5} shadow={false} />
          {type === 'hati' && <B p={[0.12, 0.05, 0]} s={[0.22, 0.22, 0.12]} c={c} k="polos" glow={0.5} shadow={false} />}
          {type === 'hati' && <B p={[0, -0.12, 0]} s={[0.22, 0.22, 0.12]} r={[0, 0, Math.PI / 4]} c={c} k="polos" glow={0.5} shadow={false} />}
        </group>,
      );
    }
  }
  return out;
};

// Detak time-freeze helper: `beku: [t0, t1]` or `beku: t0` freezes world animations at `t0` while camera keeps moving
const bekuAt = (sc, t) => {
  if (sc.beku == null) return null;
  const [t0, t1] = Array.isArray(sc.beku) ? sc.beku : [sc.beku, Infinity];
  return t >= t0 && t < t1 ? t0 : null;
};

// ---------- one scene in 3D ----------
const Stage = ({ sc, story, env, fromFrame }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const frozenT = bekuAt(sc, t);
  const tAnim = frozenT ?? t;
  const set = SETS[sc.set || 'kosong'];
  if (!set) throw new Error(`unknown set "${sc.set}" (pilih: ${Object.keys(SETS).join(', ')})`);
  const time = sc.time || story.time || 'siang';
  const L = LIGHT[time] || LIGHT.siang;
  const chars = resolveChars(sc, set, story.cast || {}, tAnim);
  const gf = frozenT != null ? fromFrame + Math.round(frozenT * fps) : fromFrame + frame;
  // scene `langit`: sky colour override (a flat grey day); `awan: false` hides the drifting clouds (jalan, kota)
  // `cuaca` (weather) greys the sky, dims the light and brings the fog in
  const cu = cuacaOf(sc, story);
  setCuacaNow({ angin: cu?.angin || 0, t: tAnim, awan: cu?.awan || null });
  const sky = sc.langit || (cu?.sky && set.outdoor ? cu.sky[time] : null) || set.sky || SKY[time];
  // fog: per set (hutan is thick), `kabut` 0..1 on a scene pulls it closer
  const [fogC0, fogN, fogF] = set.fog || [sky, 45, 120];
  const fogC = cu?.sky && !set.fog ? sky : fogC0;
  const kab = clamp(sc.kabut ?? cu?.kabut ?? 0);
  const lk = cu?.light ?? 1;
  const halus = (story.look || 'halus') !== 'piksel';
  return (
    <>
      <color attach="background" args={[set.outdoor ? sky : '#111216']} />
      {set.outdoor && <fog attach="fog" args={[fogC, fogN * (1 - kab * 0.7), fogF * (1 - kab * 0.6)]} />}
      <hemisphereLight args={[L.hemi[0], L.hemi[1], L.hemi[2] * (halus ? 1.25 : 1) * (0.4 + 0.6 * lk)]} />
      <directionalLight color={L.sun[0]} intensity={L.sun[1] * lk * lk} position={L.sun[2]} castShadow
        shadow-mapSize-width={halus ? 4096 : 2048} shadow-mapSize-height={halus ? 4096 : 2048} shadow-bias={halus ? -0.0008 : -0.0004} shadow-normalBias={halus ? 0.06 : 0} shadow-radius={halus ? 6 : 1}
        shadow-camera-left={-16} shadow-camera-right={16} shadow-camera-top={16} shadow-camera-bottom={-16} shadow-camera-far={60} />
      <directionalLight color="#ffffff" intensity={L.fill * (0.5 + 0.5 * lk)} position={[0, 4, 12]} />
      {!set.outdoor && set.lamp && <pointLight position={set.lamp} color={time === 'malam' ? '#ffd9a0' : '#fff6e8'} intensity={time === 'malam' ? 30 : 12} distance={22} decay={1.4} />}
      {/* `lampu: [x, y, z]` on a scene: a warm porch-lamp point light, so faces stay readable in outdoor night shots */}
      {sc.lampu && <pointLight position={sc.lampu} color="#ffd9a0" intensity={sc.lampuKuat ?? 26} distance={16} decay={1.4} />}
      {(() => {
        const lights = [];
        for (const [idx, b] of (sc.makhluk || []).entries()) {
          if (!b.lampu || lights.length >= 2) continue;
          const on = tAnim >= (b.in || 0) && tAnim < (b.out ?? sc.dur);
          const m = MAKHLUK[b.jenis], k = b.skala || 1, p = posMakhluk(b, tAnim, sc.dur);
          const base = typeof b.lampu === 'number' ? b.lampu : (b.lampu?.kuat ?? 28);
          const col = b.lampu?.warna || '#7df9ff';
          const pulse = 0.88 + Math.sin(tAnim * 2.5 + idx) * 0.12;
          lights.push(<pointLight key={'ml' + idx} position={[p[0], p[1] + (m ? m.tinggi * 0.45 * k : 1.5), p[2] + 0.6]} color={col} intensity={on ? base * pulse : 0} distance={14} decay={1.4} />);
        }
        for (const [idx, b] of (sc.telur || []).entries()) {
          if (!b.lampu || lights.length >= 2) continue;
          const on = tAnim >= (b.in || 0) && tAnim < (b.out ?? sc.dur);
          const p = b.p || [0, 0, 0];
          const base = typeof b.lampu === 'number' ? b.lampu : (b.lampu?.kuat ?? 22);
          const col = b.lampu?.warna || '#ffd84a';
          const pulse = 0.88 + Math.sin(tAnim * 3.0 + idx) * 0.12;
          lights.push(<pointLight key={'tl' + idx} position={[p[0], p[1] + 0.7, p[2] + 0.4]} color={col} intensity={on ? base * pulse : 0} distance={10} decay={1.4} />);
        }
        return lights;
      })()}
      {set.build({ time, sign: sc.sign || story.sign, accent: story.accent, color: sc.color, moving: sc.jalan !== false, jendela: sc.jendela, awan: sc.awan, ramai: sc.ramai, sorot: sc.sorot, clock: gf / fps })}
      {chars.map((ch, i) => {
        const others = chars.filter((o) => o !== ch);
        let rotY = 0;
        const f = ch.c.face;
        const look = (o) => Math.atan2(o.x - ch.x, o.z - ch.z);
        // walking or running always faces where it goes: a `face` meant for the standing pose used to
        // turn the body sideways to the path (a crab walk). `miring: true` keeps the old behaviour.
        // On arrival the body turns from the path to its standing direction over 0.3 s.
        if (ch.moving && ch.dir != null && !ch.c.miring) rotY = ch.dir;
        else if (typeof f === 'number') rotY = f * RAD;
        else if (f === 'kiri') rotY = -70 * RAD;
        else if (f === 'kanan') rotY = 70 * RAD;
        else if (f === 'belakang') rotY = Math.PI;
        else if (f === 'kamera') rotY = 0;
        else if (typeof f === 'string' && others.find((o) => o.c.name === f)) rotY = look(others.find((o) => o.c.name === f)) * 0.6;
        else if (ch.moving && ch.dir != null) rotY = ch.dir;
        else if (ch.faceDeg != null) rotY = ch.faceDeg * RAD;
        else if (others.length && !ch.action.startsWith('sit')) {
          const near = others.reduce((a, b) => (Math.hypot(b.x - ch.x, b.z - ch.z) < Math.hypot(a.x - ch.x, a.z - ch.z) ? b : a));
          rotY = look(near) * 0.6; // three-quarter view: toward the partner, still showing the face
        }
        if (!ch.moving && ch.dir != null && ch.arrived != null && ch.arrived < 0.3 && !ch.c.miring) {
          const d = Math.atan2(Math.sin(rotY - ch.dir), Math.cos(rotY - ch.dir));
          rotY = ch.dir + d * ease(ch.arrived / 0.3);
        }
        ch.rotY = rotY; // the camera's insert/ots shots need the facing
        const seed = (hash(ch.c.name) % 100) / 10;
        const P1 = pose(ch.action, tAnim + seed, ch.walked / 0.5 * Math.PI, seed);
        const P = ch.prev && ch.blendK < 1 ? mixPose(pose(ch.prev, tAnim + seed, 0, seed), P1, ch.blendK) : P1;
        if (ch.hop) P.y += ch.hop;
        // head turns toward what the character looks at (a name, 'kamera', or degrees)
        if (ch.look != null) {
          const o = typeof ch.look === 'string' ? others.find((q) => q.c.name === ch.look) : null;
          const want = ch.look === 'kamera' ? 0 : typeof ch.look === 'number' ? ch.look * RAD : o ? look(o) : rotY;
          let d = want - rotY; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
          P.hy += clamp(d, -0.9, 0.9);
        } else if ((sc.dengar ?? story.dengar) === true && ch.c.dengar !== false && (sc.grade || story.grade) !== 'horor' && frozenT == null && !ch.def.hantu && !ch.moving && !['diam', 'rebah', 'tidur'].includes(ch.action)) {
          // Opt-in listener micro-reaction: glance slightly toward single active speaker after 0.4s + subtle nod near end
          const speakers = others.filter((o) => talking(o.c, tAnim));
          if (speakers.length === 1) {
            const sp = speakers[0], span = talkSpan(sp.c, tAnim, sc.dur);
            if (span && tAnim >= span[0] + 0.4) {
              let d = look(sp) - rotY; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
              const kIn = ease(clamp((tAnim - span[0] - 0.4) / 0.25));
              P.hy += clamp(d, -0.44, 0.44) * kIn;
              if (span[1] - span[0] > 1.5 && tAnim >= span[1] - 0.55 && tAnim < span[1] - 0.1) {
                P.hx += Math.sin(((tAnim - (span[1] - 0.55)) / 0.45) * Math.PI) * 0.14;
              }
            }
          }
        }
        // small weight shift so a standing character is never frozen
        if (!ch.moving) P.tilt += Math.sin(tAnim * 1.1 + seed) * 0.015;
        // any action on a seat keeps the legs seated (nod, think, point... while sitting)
        if (ch.seat != null && !ch.moving && !P.sit && !P.lie) { P.sit = true; P.lL = P.lR = -1.57; P.y = 0; P.lean = 0; }
        let mouth = 0;
        if (talking(ch.c, tAnim)) {
          if (env && env.length) { const v = env[Math.min(env.length - 1, gf - (gf % 2))] || 0; mouth = v > 0.5 ? 2 : v > 0.14 ? 1 : 0; }
          else { const g = gf - (gf % 2); const v = Math.abs(Math.sin(g * 0.9 + seed) * Math.sin(g * 0.37 + 1)); mouth = v > 0.55 ? 2 : v > 0.2 ? 1 : 0; }
        }
        const blink = ch.action === 'tidur' || ch.action === 'rebah' || (gf + Math.floor(seed * 13)) % 107 < 4;
        return <Char key={ch.c.name + i} def={ch.def} x={ch.x} z={ch.z} rotY={rotY} P={P} mood={ch.mood} mouth={mouth} blink={blink} seat={ch.seat ?? 0.7} prop={ch.prop} layar={ch.layar} propColor={ch.c.warnaBenda ?? ch.def.warnaBenda} selimut={ch.c.selimut} ikan={ch.c.ikan} abu={ch.abu} hangus={ch.hangus} lirik={ch.lirik} reaksi={ch.reaksi} seed={seed} />;
      })}
      {(sc.benda || []).filter((b) => tAnim >= (b.in || 0) && tAnim < (b.out ?? Infinity)).map((b, i) => {
        // `ke` + `go: [mulai, selesai]`: the object moves (a truck driving past)
        const [s0, s1] = b.go || [0, sc.dur], k = b.ke ? clamp((tAnim - s0) / Math.max(0.01, s1 - s0)) : 0;
        const p = b.ke ? b.p.map((v, j) => lerp(v, b.ke[j], k)) : b.p;
        // `skala: [x, y, z]` stretches the object, `nyala` makes kubus/bola/kertas glow (a lit window, a traffic light)
        // a walking cat faces where it is going (its body is modelled along +z) and only steps while it actually moves
        const kucingJalan = b.ke && b.jenis === 'kucing';
        const rot = b.r ? b.r.map((v) => v * RAD) : kucingJalan ? [0, Math.atan2(b.ke[0] - b.p[0], b.ke[2] - b.p[2]), 0] : [0, 0, 0];
        const gaya = b.gaya || (kucingJalan ? (k > 0 && k < 1 ? 'jalan' : 'berdiri') : undefined);
        return <group key={'bd' + i} position={p} rotation={rot} scale={b.skala || [1, 1, 1]}><Prop type={b.jenis} color={b.warna} glow={b.nyala || 0} layar={b.layar} time={sc.time} gaya={gaya} jenis={b.ikan} seed={i * 1.7} /></group>;
      })}
      {/* `pecah: [{ id, jenis, p, s, c, r, at, dari, kuat }]`: things that can break (see pecah.jsx); no `at` = a plain prop */}
      {/* PIJAR series: `makhluk: [{ jenis, p, r, gaya, garis }]` = creatures standing in the scene, `panggil: [{ jenis, p, at, warna }]` = a summon */}
      {(sc.makhluk || []).filter((b) => tAnim >= (b.in || 0) && tAnim < (b.out ?? Infinity)).map((b, i) => <group key={'mk' + i} position={posMakhluk(b, tAnim, sc.dur)} rotation={[0, (b.r || 0) * RAD, 0]} scale={b.skala || 1}><Makhluk jenis={b.jenis} gaya={b.gaya} garis={b.garis} seed={i * 1.3} /></group>)}
      {(sc.panggil || []).map((b, i) => <Panggil key={'pg' + i} {...b} t={tAnim} />)}
      {(sc.evolusi || []).map((b, i) => <Evolusi key={'ev' + i} {...b} t={tAnim} />)}
      {(sc.telur || []).filter((b) => tAnim >= (b.in || 0) && tAnim < (b.out ?? Infinity)).map((b, i) => <group key={'tl' + i} position={b.p} rotation={[0, (b.r || 0) * RAD, 0]} scale={b.skala || 1}><Telur jenis={b.jenis} retak={b.retak || 0} goyang={b.goyang || 0} terang={b.terang || 0} mata={typeof b.mata === 'object' ? Math.max(0, Math.min(1, (tAnim - b.mata[0]) / (b.mata[1] || 0.25))) : b.mata || 0} seed={i * 1.7} /></group>)}
      {(sc.tetas || []).map((b, i) => <Tetas key={'tt' + i} {...b} t={tAnim} />)}
      {(sc.pecah || []).map((b, i) => <Pecah key={'pc' + i} {...b} id={b.id || 'pc' + i} t={tAnim} />)}
      {(sc.bekas || []).map((b, i) => <Bekas key={'bk' + i} {...b} id={b.id || 'bk' + i} t={tAnim} />)}
      {chars.filter((ch) => (ch.action === 'rebah' ? ch.c.zzz !== false : ch.action === 'tidur' && ch.c.zzz)).map((ch) => <Zzz key={'z' + ch.c.name} ch={ch} t={tAnim} />)}
      {(Array.isArray(sc.fx) ? sc.fx : sc.fx ? [sc.fx] : []).map((type) => <Fx key={type} type={type} t={tAnim} />)}
      {cu && <Cuaca3D cfg={cu} t={tAnim} outdoor={set.outdoor} />}
      <Camera sc={sc} set={set} chars={chars} t={t} aspect={width / height} />
      {sc.shot === 'layar' && <LayarHp sc={sc} chars={chars} t={t} aspect={width / height} />}
    </>
  );
};

// ---------- 2D overlays ----------
const Title = ({ sc, accent, W, H, t }) => {
  const u = Math.min(W, H) / 1080;
  const k = ease(clamp(t / 0.45));
  const pop = 1 + Math.sin(clamp(t / 0.45) * Math.PI) * 0.08;
  const stroke = `${10 * u}px #1a1420`;
  // landscape with something to frame: the card fills one side, the camera keeps the characters
  // on the other (see titleAside); it stays above the subtitle line
  const side = titleAside(sc, W / H);
  const box = side ? { left: W * (side > 0 ? 0.44 : 0.02), right: W * (side > 0 ? 0.02 : 0.44), width: 'auto', height: 'auto', paddingBottom: H * 0.12 } : null;
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: W < H ? 'flex-start' : 'center', paddingTop: W < H ? H * 0.16 : 0, ...box }}>
      <div style={{ transform: `scale(${(0.6 + 0.4 * k) * pop}) rotate(-2deg)`, opacity: k, textAlign: 'center', padding: `0 ${60 * u}px` }}>
        <div style={{ fontFamily: FONT, fontSize: (String(sc.title).length > 16 ? 96 : 124) * u, lineHeight: 1.02, color: '#fff', WebkitTextStroke: stroke, paintOrder: 'stroke fill', textShadow: `0 ${12 * u}px 0 ${accent}` }}>{sc.title}</div>
        {sc.subtitle && <div style={{ marginTop: 26 * u, display: 'inline-block', padding: `${10 * u}px ${28 * u}px`, background: accent, color: '#1a1420', fontFamily: FONT, fontSize: 44 * u, borderRadius: 4 * u }}>{sc.subtitle}</div>}
      </div>
    </AbsoluteFill>
  );
};

// Opening hook (`hook: 'Gaji *900 ribu* di Jakarta'`): the first two seconds decide whether the
// viewer stays. Big words slam in one by one over the shot (keywords in the accent colour), with
// a short flash on the first frame; gone after `hookDur` (default 2.2 s or the scene).
const Hook = ({ sc, accent, W, H, t }) => {
  const u = Math.min(W, H) / 1080, port = W < H;
  const end = Math.min(sc.dur, sc.hookDur ?? 2.2);
  if (t >= end) return null;
  const raw = String(sc.hook).replace(/\s+/g, ' ').trim().split(' ');
  let key = false;
  const items = raw.map((w) => {
    const open = w.startsWith('*'), close = /\*[.,!?…]*$/.test(w);
    const it = { w: w.replace(/\*/g, ''), key: key || open };
    key = (key || open) && !close;
    return it;
  });
  // long hooks shrink so they stay on two lines and off the face
  const len = raw.join(' ').length, fs = (len > 32 ? 78 : len > 22 ? 92 : len > 14 ? 110 : 132) * u * (port ? 1 : 0.8);
  const out = clamp((end - t) / 0.18);
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(10,6,20,0.55) 0%, rgba(10,6,20,0) 46%)' }} />
      {t < 0.14 && <AbsoluteFill style={{ background: '#fff', opacity: (1 - t / 0.14) * 0.55 }} />}
      <div style={{ position: 'absolute', left: W * 0.06, right: W * 0.06, top: H * (port ? 0.085 : 0.06), textAlign: 'center', fontFamily: FONT, fontSize: fs, lineHeight: 1.04, transform: 'rotate(-2deg)' }}>
        {items.map((it, i) => {
          const k = clamp((t - 0.04 - i * 0.11) / 0.13), sl = 1 + (1 - ease(k)) * 0.9;
          return <span key={i} style={{ display: 'inline-block', margin: `0 ${14 * u}px`, opacity: k > 0 ? 1 : 0, transform: `scale(${sl})`, color: it.key ? accent : '#fff', WebkitTextStroke: `${14 * u}px #1a1420`, paintOrder: 'stroke fill', textShadow: `0 ${10 * u}px 0 #1a1420` }}>{it.w}</span>;
        })}
      </div>
    </AbsoluteFill>
  );
};

// Menetas 2D HUD: 6-zone ash status card (`sc.zonaAbu: { pinjaman: [...], hangus: [...], label? }`)
const ZonaAbuCard = ({ cfg, W, H, t }) => {
  const u = Math.min(W, H) / 1080, port = W < H;
  const k = ease(clamp((t - 0.08) / 0.25));
  const pinj = new Set(cfg.pinjaman || []), hang = new Set(cfg.hangus || []);
  const total = new Set([...pinj, ...hang]).size;
  const label = cfg.label || `ZONA ABU: ${total}/6`;
  const box = (zone, x, y, w, h) => {
    const isH = hang.has(zone), isP = pinj.has(zone);
    const bg = isH || isP ? '#9a9a9a' : '#2f6df6';
    return (
      <div key={zone} style={{ position: 'absolute', left: x * u, top: y * u, width: w * u, height: h * u, background: bg, border: `${2.5 * u}px solid #1a1420`, borderRadius: 4 * u, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#1a1420', fontSize: Math.min(w, h) * 0.72 * u, fontWeight: 900, lineHeight: 1 }}>
        {isH ? '×' : ''}
      </div>
    );
  };
  return (
    <div style={{ position: 'absolute', left: W * 0.045, top: H * (port ? 0.065 : 0.05), opacity: k, transform: `translateY(${(1 - k) * -14 * u}px)`, fontFamily: FONT, background: 'rgba(18, 20, 30, 0.88)', border: `${4 * u}px solid #1a1420`, borderRadius: 12 * u, padding: `${12 * u}px ${16 * u}px`, boxShadow: `0 ${6 * u}px 0 #1a1420`, display: 'flex', alignItems: 'center', gap: 14 * u }}>
      <div style={{ position: 'relative', width: 58 * u, height: 76 * u, flexShrink: 0 }}>
        {box('kepala', 16, 0, 26, 22)}
        {box('badan', 16, 25, 26, 26)}
        {box('lenganKiri', 2, 25, 11, 24)}
        {box('lenganKanan', 45, 25, 11, 24)}
        {box('kakiKiri', 16, 54, 11, 22)}
        {box('kakiKanan', 31, 54, 11, 22)}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 * u }}>
        <div style={{ fontSize: 28 * u, color: '#fff', letterSpacing: 0.5 }}>{label}</div>
        <div style={{ display: 'flex', gap: 6 * u, flexWrap: 'wrap' }}>
          {pinj.size > 0 && <span style={{ padding: `${3 * u}px ${9 * u}px`, borderRadius: 6 * u, background: '#9a9a9a', color: '#1a1420', fontSize: 18 * u }}>DIPINJAM {pinj.size}</span>}
          {hang.size > 0 && <span style={{ padding: `${3 * u}px ${9 * u}px`, borderRadius: 6 * u, background: '#3a3d46', color: '#ffd84a', border: `${2 * u}px solid #1a1420`, fontSize: 18 * u }}>HANGUS ×{hang.size}</span>}
        </div>
      </div>
    </div>
  );
};

// Speaker / character name tag: a small label that pops in just above the subtitle area.
// sc.nama: 'Yusuf' or { teks: 'Yusuf', ket: 'anak kos', warna: '#7fb3e8' }
const NameTag = ({ nama, accent, W, H, t }) => {
  const u = Math.min(W, H) / 1080;
  const n = typeof nama === 'string' ? { teks: nama } : nama;
  const k = ease(clamp((t - 0.1) / 0.3));
  const bg = n.warna || accent;
  return (
    <div style={{ position: 'absolute', left: W * 0.07, top: H * (W < H ? 0.58 : 0.7), opacity: k, transform: `translateX(${(1 - k) * -40 * u}px) rotate(-2deg)`, fontFamily: FONT }}>
      <div style={{ display: 'inline-block', padding: `${8 * u}px ${26 * u}px`, background: bg, color: '#1a1420', fontSize: 50 * u, borderRadius: 10 * u, border: `${5 * u}px solid #1a1420`, boxShadow: `0 ${7 * u}px 0 #1a1420` }}>{n.teks}</div>
      {n.ket && <div style={{ marginTop: 10 * u, marginLeft: 14 * u, fontSize: 30 * u, color: '#fff', WebkitTextStroke: `${6 * u}px #1a1420`, paintOrder: 'stroke fill' }}>{n.ket}</div>}
    </div>
  );
};

// Split a subtitle line into words with times (proportional to word length) and keyword marks.
const words = (line) => {
  const raw = line.text.replace(/\s+/g, ' ').trim().split(' ');
  const items = raw.map((w) => ({ key: /^\*.*\*[.,!?…]*$/.test(w), w: w.replace(/\*/g, '') }));
  const wsum = items.reduce((a, b) => a + b.w.length + 2, 0);
  let acc = line.s;
  items.forEach((it) => { it.s = acc; acc += ((it.w.length + 2) / wsum) * (line.e - line.s); });
  // groups of up to 3 words / 18 characters, shown one group at a time
  const groups = [];
  let g = [];
  for (const it of items) {
    if (g.length && (g.length >= 3 || g.reduce((a, b) => a + b.w.length + 1, 0) + it.w.length > 18)) { groups.push(g); g = []; }
    g.push(it);
  }
  if (g.length) groups.push(g);
  return groups;
};

const WordSubs = ({ line, t, W, H, accent, mode, low = false }) => {
  const u = Math.min(W, H) / 1080;
  const fs = (W < H ? 84 : 66) * u;
  let show;
  if (mode === 'baris') show = words({ ...line, s: line.s - 99 }).flat();
  else {
    const groups = words(line);
    show = groups.find((g, i) => t < (groups[i + 1]?.[0].s ?? Infinity)) || groups[groups.length - 1];
  }
  return (
    <div style={{ position: 'absolute', left: W * 0.06, right: W * 0.06, top: H * (W < H ? (low ? 0.745 : 0.71) : low ? 0.83 : 0.8), textAlign: 'center', fontFamily: FONT, fontSize: fs, lineHeight: 1.15 }}>
      {show.map((it, i) => {
        const on = mode === 'baris' || t >= it.s;
        const age = t - it.s;
        const sc = on && mode !== 'baris' ? 1 + Math.max(0, 0.25 - age) * 1.2 : 1;
        return (
          // the popping word grows; widen its margin by the growth so it never overlaps its neighbours
          <span key={i} style={{ display: 'inline-block', margin: `0 ${12 * u + (sc - 1) * it.w.length * 0.32 * fs}px`, opacity: on ? 1 : 0, transform: `scale(${sc})`, color: it.key ? accent : '#fff', WebkitTextStroke: `${11 * u}px #1a1420`, paintOrder: 'stroke fill', textShadow: `0 ${6 * u}px 0 #1a1420` }}>{it.w}</span>
        );
      })}
    </div>
  );
};

// ---------- light and film effects (2D layers over the 3D canvas) ----------
// three.js post-processing renders black frames under Remotion, so glow, focus and light leaks
// are done here with CSS: backdrop blur + screen blending, gradients, and soft particles.
const FILM_TINT = { siang: ['255,236,200', '160,210,255'], sore: ['255,170,110', '255,120,160'], malam: ['120,140,255', '255,200,140'] };
const Film = ({ sc, story, t, W, H }) => {
  const u = Math.min(W, H) / 1080;
  const time = sc.time || story.time || 'siang';
  const [warm, cool] = FILM_TINT[time] || FILM_TINT.siang;
  const fx = Array.isArray(sc.cahaya) ? sc.cahaya : sc.cahaya ? [sc.cahaya] : [];
  const r = rng(hash((sc.set || '') + time + sc.dur));
  const layers = [];
  // focus: top and bottom of the frame softly blurred (shallow depth of field on a toy scene)
  // (never on close-ups: there the character fills the frame and would get blurred too)
  if (sc.fokus === true || (sc.fokus !== false && (sc.shot || 'medium') === 'medium')) {
    const mask = W < H ? 'linear-gradient(180deg, #000 0%, transparent 7%, transparent 90%, #000 100%)' : 'linear-gradient(180deg, #000 0%, transparent 20%, transparent 86%, #000 100%)';
    layers.push(<AbsoluteFill key="fokus" style={{ backdropFilter: `blur(${6 * u}px)`, WebkitMaskImage: mask, maskImage: mask }} />);
  }
  // glow: a blurred, brightened copy of the frame screened on top (bloom on bright areas)
  layers.push(<AbsoluteFill key="glow" style={{ backdropFilter: `blur(${22 * u}px) brightness(1.15) saturate(1.2)`, mixBlendMode: 'screen', opacity: 0.22 }} />);
  if (fx.includes('bocor')) {
    // light leak drifting across a corner
    const x = 15 + Math.sin(t * 0.5) * 25, y = 10 + Math.cos(t * 0.4) * 10, o = 0.45 + Math.sin(t * 1.3) * 0.12;
    layers.push(<AbsoluteFill key="bocor" style={{ mixBlendMode: 'screen', opacity: o, background: `radial-gradient(ellipse 70% 45% at ${x}% ${y}%, rgba(${warm},0.95), rgba(${warm},0) 70%), radial-gradient(ellipse 50% 40% at ${100 - x}% ${95 - y}%, rgba(${cool},0.6), rgba(${cool},0) 70%)` }} />);
  }
  if (fx.includes('sinar')) {
    // god rays from the top corner, slowly turning
    const rot = -28 + Math.sin(t * 0.35) * 5;
    layers.push(<AbsoluteFill key="sinar" style={{ mixBlendMode: 'screen', opacity: 0.38, filter: `blur(${10 * u}px)`, background: `repeating-conic-gradient(from ${rot}deg at 88% -8%, rgba(${warm},0.55) 0deg 3deg, rgba(${warm},0) 3deg 9deg)`, WebkitMaskImage: 'radial-gradient(circle at 88% 0%, #000 0%, transparent 75%)', maskImage: 'radial-gradient(circle at 88% 0%, #000 0%, transparent 75%)' }} />);
  }
  if (fx.includes('bokeh')) {
    const dots = [];
    for (let i = 0; i < 16; i++) {
      const sz = (40 + r() * 110) * u, sp = 0.15 + r() * 0.35, ph = r() * 10;
      const side = r() < 0.5 ? r() * 28 - 5 : 77 + r() * 28; // left or right band, faces stay clear
      const x = side + Math.sin(t * sp + ph) * 3, y = ((r() * 100 - t * sp * 6) % 110 + 110) % 110 - 5;
      const c = r() > 0.5 ? warm : cool;
      dots.push(<div key={i} style={{ position: 'absolute', left: `${x}%`, top: `${y}%`, width: sz, height: sz, marginLeft: -sz / 2, marginTop: -sz / 2, borderRadius: '50%', background: `radial-gradient(circle, rgba(${c},0.55) 0%, rgba(${c},0.25) 55%, rgba(${c},0) 72%)`, opacity: 0.5 + Math.sin(t * 1.7 + ph) * 0.3 }} />);
    }
    layers.push(<AbsoluteFill key="bokeh" style={{ mixBlendMode: 'screen', filter: `blur(${3 * u}px)` }}>{dots}</AbsoluteFill>);
  }
  // grade `aksi` (series action): a cold tint from above, a warm one from below, and a heavy vignette
  const aksi = (sc.grade || story.grade) === 'aksi';
  if (aksi) layers.push(<AbsoluteFill key="tint" style={{ mixBlendMode: 'soft-light', background: 'linear-gradient(180deg, rgba(30,70,120,0.6) 0%, rgba(20,24,40,0.25) 55%, rgba(140,80,30,0.4) 100%)' }} />);
  // speed lines: thin white streaks from the edge of the frame toward the middle, redrawn every other frame
  if (fx.includes('garis')) {
    const rot = Math.floor(t * 15) * 37, mask = 'radial-gradient(ellipse 64% 54% at 50% 46%, transparent 52%, #000 100%)';
    layers.push(<AbsoluteFill key="garis" style={{ opacity: 0.42, background: `repeating-conic-gradient(from ${rot}deg at 50% 46%, rgba(255,255,255,0.95) 0deg 0.45deg, rgba(255,255,255,0) 0.45deg 5.5deg, rgba(255,255,255,0.7) 5.5deg 5.75deg, rgba(255,255,255,0) 5.75deg 13deg)`, WebkitMaskImage: mask, maskImage: mask }} />);
  }
  // `hantam`: the frame a blow lands. Three frames of a black-and-white negative (an impact frame),
  // then burst lines from the point of impact (`hantamDi: [x%, y%]`) and a short white flash.
  for (const T of [].concat(sc.hantam ?? [])) {
    const d = t - T, [ix, iy] = sc.hantamDi || [50, 45];
    if (d < 0 || d >= 0.34) continue;
    if (d < 0.1) layers.push(<AbsoluteFill key={'neg' + T} style={{ backdropFilter: 'grayscale(1) contrast(4) invert(1)', WebkitBackdropFilter: 'grayscale(1) contrast(4) invert(1)' }} />);
    const k = 1 - d / 0.34, m2 = `radial-gradient(circle at ${ix}% ${iy}%, transparent ${8 + d * 60}%, #000 ${30 + d * 90}%)`;
    layers.push(<AbsoluteFill key={'burst' + T} style={{ opacity: k, background: `repeating-conic-gradient(from ${Math.floor(d * 30) * 23}deg at ${ix}% ${iy}%, #fff 0deg 1.2deg, rgba(255,255,255,0) 1.2deg 7deg, #fff 7deg 7.6deg, rgba(255,255,255,0) 7.6deg 16deg)`, WebkitMaskImage: m2, maskImage: m2 }} />);
    if (d >= 0.1 && d < 0.22) layers.push(<AbsoluteFill key={'fl' + T} style={{ background: '#fff', opacity: (1 - (d - 0.1) / 0.12) * 0.5 }} />);
  }
  // vignette (much heavier in the horror grade)
  const horor = (sc.grade || story.grade) === 'horor';
  layers.push(<AbsoluteFill key="vig" style={{ background: horor ? 'radial-gradient(ellipse 75% 65% at 50% 46%, rgba(0,0,0,0) 40%, rgba(2,4,10,0.85) 100%)' : aksi ? 'radial-gradient(ellipse 82% 72% at 50% 46%, rgba(0,0,0,0) 42%, rgba(4,6,14,0.78) 100%)' : 'radial-gradient(ellipse 85% 75% at 50% 48%, rgba(0,0,0,0) 55%, rgba(10,6,20,0.42) 100%)' }} />);
  // flash on the cut (land a scene change on the beat)
  if (fx.includes('kilat') && t < 0.3) layers.push(<AbsoluteFill key="kilat" style={{ background: '#fff', opacity: (1 - t / 0.3) * 0.75 }} />);
  // Detak time-freeze tint
  if (bekuAt(sc, t) !== null) {
    layers.push(<AbsoluteFill key="beku" style={{ backdropFilter: 'grayscale(0.75) contrast(1.12)', WebkitBackdropFilter: 'grayscale(0.75) contrast(1.12)', border: `${10 * u}px solid rgba(125,249,255,0.45)`, boxSizing: 'border-box' }} />);
  }
  return <>{layers}</>;
};

// Sound cues that follow the picture by themselves: a phone shot plays what its screen shows
// (messages popping in, a notification, a ringing call), a hook lands with a thump.
// `bunyi: false` on the scene turns them off.
// Actions that make a sound, and the place's background sound (birds by day outdoors, crickets at
// night, the city's hum and a horn now and then in `kota`). `suasana: false` on a scene or the
// story turns the place sound off; rain or a storm silences the birds and crickets.
const AKSI_BUNYI = { jump: ['boing', 0.45], shock: ['kaget', 0.5], cheer: ['yey', 0.45], facepalm: ['plak', 0.55],
  pukul: ['wus', 0.5], pukulkiri: ['wus', 0.5], upper: ['wus', 0.5], tendang: ['wus', 0.55], tangkis: ['plak', 0.6], kena: ['bug', 0.95], tumbang: ['dug', 0.55],
  hook: ['wus', 0.5], terbang: ['wus', 0.6], seruduk: ['wus', 0.5], terpental: ['bug', 1.0], sundul: ['wus', 0.45], elak: ['wus', 0.35], lariat: ['wus', 0.6],
  jab: ['wus', 0.4], merunduk: ['wus', 0.3], beruntun: ['wus', 0.5], sapuan: ['wus', 0.55], tebas: ['wus', 0.5], tendangtinggi: ['wus', 0.6], kapak: ['wus', 0.6], tendangrendah: ['wus', 0.5],
  banting: ['hantamBerat', 0.75], siku: ['wus', 0.5], lutut: ['wus', 0.5], lurus: ['wus', 0.6], telapak: ['wus', 0.55], tangkap: ['plak', 0.7], belok: ['plak', 0.45], hantampalu: ['hantamBerat', 0.85], jatuhan: ['wus', 0.6], dorong: ['hantamBerat', 0.65] };
const cuesGerak = (sc, story) => {
  const cues = [], set = SETS[sc.set || 'kosong'], time = sc.time || story.time || 'siang';
  // riuh: a crowd roaring (a mass brawl); `bisu: true` on a character = no move sounds (the crowd behind the fight)
  if (sc.riuh) for (let at = 0; at < sc.dur; at += 3.6) cues.push([at, 'riuh', sc.riuh === true ? 0.5 : sc.riuh]);
  for (const c of sc.chars || []) {
    if (c.bisu) continue;
    const steps = [[c.in || 0, c.action], ...(c.do || []).map((d) => (Array.isArray(d) ? [d[0], d[1]] : [d.t, d.aksi]))];
    for (const [at, a] of steps) if (AKSI_BUNYI[a] && at < sc.dur) cues.push([at + 0.05, ...AKSI_BUNYI[a]]);
    if (c.to) {
      const run = c.action === 'run', [g0, g1] = c.go || [c.in || 0, Math.min(sc.dur, c.out ?? sc.dur)];
      for (let at = g0 + 0.1; at < g1 && at < sc.dur; at += run ? 0.22 : 0.32) cues.push([at, 'langkah', run ? 0.32 : 0.22]);
    }
  }
  if (sc.suasana === false || story.suasana === false || !set?.outdoor) return cues;
  const basah = ['gerimis', 'hujan', 'badai'].includes(sc.cuaca ?? story.cuaca);
  const name = sc.set === 'kota' ? 'kota' : basah ? null : time === 'malam' ? 'jangkrik' : 'kicau';
  if (name) for (let at = 0; at < sc.dur; at += 3.6) cues.push([at, name, name === 'kota' ? 0.3 : 0.22]);
  if (sc.set === 'kota' && sc.ramai !== false) for (let at = 2.1; at < sc.dur; at += 5.3) cues.push([at, 'klakson', 0.22]);
  return cues;
};
const cuesOf = (sc, story) => {
  if (sc.bunyi === false) return [];
  const cues = [...cuesCuaca(cuacaOf(sc, story), sc.dur, SETS[sc.set || 'kosong']?.outdoor), ...cuesGerak(sc, story)];
  if (sc.hook) cues.push([0, 'dug', 0.8]);
  for (const T of [].concat(sc.hantam ?? [])) if (T >= 0 && T < sc.dur) cues.push([T, 'hantamBerat', 0.9]);
  for (const b of sc.pecah || []) if (b.at != null && b.at >= 0 && b.at < sc.dur) cues.push([b.at, b.jenis === 'kaca' ? 'kaca' : 'patah', 0.8]);
  for (const b of sc.bekas || []) if (b.jenis === 'retak' && b.at != null && b.at >= 0 && b.at < sc.dur) cues.push([b.at, 'retak', 0.75]);
  for (const b of sc.panggil || []) if ((b.at ?? 0) >= 0 && (b.at ?? 0) < sc.dur) cues.push([b.at ?? 0, 'panggil', 0.65]);
  for (const b of sc.tetas || []) if ((b.at ?? 0) >= 0 && (b.at ?? 0) < sc.dur) cues.push([b.at ?? 0, 'tetas', 0.75]);
  for (const b of sc.evolusi || []) if ((b.at ?? 0) >= 0 && (b.at ?? 0) < sc.dur) cues.push([b.at ?? 0, 'evolusi', 0.75]);
  if (sc.beku != null) { const t0 = Array.isArray(sc.beku) ? sc.beku[0] : sc.beku; if (t0 >= 0 && t0 < sc.dur) cues.push([t0, 'detak', 0.85]); }
  if (sc.shot === 'layar') {
    const on = Array.isArray(sc.on) ? sc.on[0] : sc.on, cs = sc.chars || [];
    const spec = sc.layar ?? (cs.find((c) => c.name === on) || cs[0] || {}).layar;
    const s = typeof spec === 'string' ? { jenis: spec } : spec || {};
    if (s.jenis === 'chat') {
      const { pesan, times } = chatTimes(s, sc.dur);
      pesan.forEach((m, i) => { if (times[i] >= 0 && times[i] < sc.dur) cues.push([times[i], m[0] === 'kanan' ? 'kirim' : 'pop', 0.7]); });
    } else if (s.jenis === 'notif') cues.push([NOTIF_AT, 'ting', 0.8]);
    else if (s.jenis === 'telepon') for (let at = 0.1; at < sc.dur - 0.3; at += 2) cues.push([at, 'dering', 0.6]);
  }
  return cues;
};

// colour grade of the 3D layer: cerah (default, toy colours) or horor (cold, desaturated, darker)
const GRADE = { cerah: 'saturate(1.22) contrast(1.06)', aksi: 'saturate(0.74) contrast(1.26) brightness(0.9)', horor: 'saturate(0.62) contrast(1.14) brightness(0.97) hue-rotate(-10deg)' };
const SceneView = ({ sc, story, env, from, hideCaption, sfx }) => {
  setTema(sc.tema || story.tema); // a scene can wear another house palette (another family's house)
  const frame = useCurrentFrame();
  const { fps, width: W, height: H } = useVideoConfig();
  const t = frame / fps;
  const accent = story.accent || '#ffd84a';
  const halus = (story.look || 'halus') !== 'piksel';
  const fin = sc.cut ? 1 : clamp(t / (sc.fadeIn ?? 0.25));
  const fout = sc.nextCut ? 1 : clamp((sc.dur - t) / (sc.fadeOut ?? 0.2));
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {sfx && cuesOf(sc, story).map(([at, name, vol], i) => (
        <Sequence key={i} from={Math.round(at * fps)} layout="none"><Audio src={staticFile(sfx[name])} volume={vol} /></Sequence>
      ))}
      <AbsoluteFill style={{ opacity: Math.min(fin, fout), filter: halus && story.film !== false ? (GRADE[sc.grade || story.grade] || GRADE.cerah) : undefined }}>
        <ThreeCanvas width={W} height={H} shadows={halus ? 'soft' : true} flat={!halus} gl={{ antialias: true, toneMapping: halus ? THREE.AgXToneMapping : THREE.NoToneMapping, toneMappingExposure: halus ? 1.35 : 1 }} camera={{ fov: 40, position: [0, 3, 14] }}>
          <Stage sc={sc} story={story} env={env} fromFrame={from} />
        </ThreeCanvas>
        {cuacaOf(sc, story) && <Cuaca2D cfg={cuacaOf(sc, story)} t={t} W={W} H={H} outdoor={SETS[sc.set || 'kosong']?.outdoor} />}
        {halus && story.film !== false && <Film sc={sc} story={story} t={t} W={W} H={H} />}
        {sc.title && <Title sc={sc} accent={accent} W={W} H={H} t={t} />}
        {sc.hook && <Hook sc={sc} accent={accent} W={W} H={H} t={t} />}
        {sc.nama && <NameTag nama={sc.nama} accent={accent} W={W} H={H} t={t} />}
        {sc.zonaAbu && <ZonaAbuCard cfg={sc.zonaAbu} W={W} H={H} t={t} />}
        {sc.caption && !hideCaption && <WordSubs line={{ s: 0, e: Math.max(0.6, sc.dur - 0.3), text: sc.caption }} t={t} W={W} H={H} accent={accent} mode={story.subs} low={sc.shot === 'layar'} />}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const Voxel = ({ story, audio }) => {
  setLook(story.look); // module-level switch read by the material/geometry caches below
  setTema(story.tema); // house style palette read by the sets and props
  const frame = useCurrentFrame();
  const { fps, width: W, height: H } = useVideoConfig();
  const t = frame / fps;
  let acc = 0;
  const seqs = story.scenes.map((sc, i) => {
    const from = Math.round(acc * fps);
    acc += sc.dur;
    const to = Math.round(acc * fps);
    return { sc: { ...sc, nextCut: !!(story.scenes[i + 1] || {}).cut }, from, len: Math.max(1, to - from), i };
  });
  const subs = audio.subs || [];
  const line = subs.find((s) => t >= s.s && t < s.e);
  const now = seqs.find((q) => frame >= q.from && frame < q.from + q.len);
  const u = Math.min(W, H) / 1080;
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {seqs.map(({ sc, from, len, i }) => (
        <Sequence key={i} from={from} durationInFrames={len}>
          <SceneView sc={sc} story={story} env={audio.env} from={from} hideCaption={subs.length > 0} sfx={audio.sfx} />
        </Sequence>
      ))}
      {line && <WordSubs line={line} t={t} W={W} H={H} accent={story.accent || '#ffd84a'} mode={story.subs} low={now?.sc.shot === 'layar'} />}
      {story.handle && (
        <div style={{ position: 'absolute', right: 34 * u, top: (W < H ? 120 : 28) * u, fontFamily: FONT, fontSize: 28 * u, color: 'rgba(255,255,255,0.75)', WebkitTextStroke: `${4 * u}px rgba(0,0,0,0.45)`, paintOrder: 'stroke fill' }}>{story.handle}</div>
      )}
      {audio.voice && <Audio src={staticFile(audio.voice)} />}
      {audio.music && (
        <Audio
          src={staticFile(audio.music)}
          loop
          volume={(f) => {
            const base = story.musicVolume ?? (audio.voice ? 0.2 : 0.6);
            const gt = f / fps;
            const q = seqs.find((s) => f >= s.from && f < s.from + s.len);
            let mul = 1;
            const fadeSpan = (spans, x) => {
              const list = Array.isArray(spans?.[0]) ? spans : spans ? [spans] : [];
              for (const [a, b] of list) {
                if (x >= a && x < b) {
                  const k = Math.min((x - a) / 0.08, (b - x) / 0.08, 1);
                  mul = Math.min(mul, 1 - clamp(k));
                }
              }
            };
            if (story.musikJeda) fadeSpan(story.musikJeda, gt);
            if (q) {
              const lt = gt - q.from / fps;
              if (q.sc.musikJeda) fadeSpan(q.sc.musikJeda, lt);
              if (q.sc.beku != null) {
                const [b0, b1] = Array.isArray(q.sc.beku) ? q.sc.beku : [q.sc.beku, q.sc.dur];
                fadeSpan([b0, b1], lt);
              }
            }
            if (story.duck !== false && audio.env && (audio.env[f] || 0) > 0.12) mul *= 0.6;
            return clamp(base * mul);
          }}
        />
      )}
    </AbsoluteFill>
  );
};
