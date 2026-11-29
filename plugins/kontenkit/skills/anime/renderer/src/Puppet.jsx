import { Img, staticFile } from 'remotion';

// Draws one image puppet (rig.json from anim/scripts/puppet-cut.mjs) with its feet at (0, 0) of
// the parent box. Same rules as the canvas engine in skills/anim/engine/engine.js, so a puppet
// looks and moves the same in both renderers:
//   - no action: base body (parts, head swapped for the current face), breathing; ghosts float
//   - an action named after a loop sheet without `names` (walk, run, float, hop): plays its frames;
//     walk/run advance with the distance travelled so the feet do not slide
//   - an action found in a sheet's `names` (point, cover, idle2, …): that still frame
// `px` is the standing height in screen pixels.

const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const MOOD_FACE = { calm: 'neutral', sad: 'neutral', scared: 'scared', shout: 'shout', laugh: 'laugh', sleep: 'blink' };

const pick = (ch, P, t) => {
  const F = P.faces || {};
  const act = ch.action || (P.ghost ? 'float' : 'idle');
  let face = (ch.expr && F[ch.expr] && ch.expr) || (F[ch.mood] && ch.mood) || MOOD_FACE[ch.mood] || ((act === 'run' || act === 'tremble') ? 'scared' : 'neutral');
  if ((ch.talk || act === 'talk') && face === 'neutral') {
    const mouths = ['m1', 'm2', 'm3', 'm4', 'm5', 'm6'].filter((m) => F[m]);
    const h = hash(Math.floor(t * 9) + 7);
    face = mouths.length ? mouths[Math.floor(h * mouths.length)] : (h > 0.45 && F.talk ? 'talk' : face);
  }
  if ((face === 'neutral' || face === 'scared') && ((t + (ch.phase || 0) * 1.7) % 3.4) < 0.13) face = 'blink';
  return face;
};

const sheetFor = (P, act) => {
  const A = P.anims || {};
  if (A[act] && !A[act].names) return { seq: A[act], loop: true };
  for (const a of Object.values(A)) if (a.names && a.names.includes(act)) return { seq: a, idx: a.names.indexOf(act) };
  return null;
};

const Layer = ({ src, x, y, w, h }) => (
  <Img src={staticFile(src)} style={{ position: 'absolute', left: x, top: y, width: w, height: h, maxWidth: 'none' }} />
);

export const Puppet = ({ ch, P, t, px, travel }) => {
  const act = ch.action || 'idle';
  const u = P.heightPx / 520;                  // engine motion amplitudes are in 520-px units
  const found = sheetFor(P, act);
  if (found) {
    const { seq } = found;
    const n = seq.frames.length;
    let fi = found.idx ?? 0;
    if (found.loop) {
      const cyc = act === 'walk' ? 0.8 : act === 'run' ? 1.4 : 0;
      fi = cyc && travel != null
        ? Math.floor(travel / (cyc * px) * n + (ch.phase || 0) * n) % n
        : Math.floor((t + (ch.phase || 0)) * seq.fps) % n;
    }
    const hs = seq.frames.map((f) => f.h).sort((a, b) => a - b);
    const med = hs[Math.floor(hs.length / 2)];
    const fr = seq.frames[fi];
    const still = !found.loop;
    let k = px * (seq.scale || 1) / med;
    if (!still && (act === 'walk' || act === 'run')) k *= med / fr.h;   // no pulsing between frames
    let dy = 0;
    if (still && P.ghost) dy = -((ch.hover ?? 34) + (ch.still ? 0 : 9 * (1 + Math.sin((t + (ch.phase || 0)) * 1.3)))) * px / 520;
    else if (still && !ch.still) dy = -Math.abs(Math.sin(t * 2.2)) * 0.8 * px / 520;
    const footAdj = still && !P.ghost ? (fr.foot || 0) : 0;
    return <Layer src={fr.src} x={fr.off[0] * k} y={(fr.off[1] + footAdj) * k + dy} w={fr.w * k} h={fr.h0 * k} />;
  }
  // base body
  const k = px / P.heightPx;
  let dy = 0, rot = 0;
  if (!ch.still) {
    if (P.ghost || act === 'float') { dy = Math.sin(t * 1.3) * 12 * u; rot = 0.025 * Math.sin(t * 0.9); }
    else dy = -1.6 * Math.sin(t * 2.2) * u;
  }
  if (act === 'tremble' || ch.tremble) dy += (hash(t * 31 + 2) - 0.5) * 6 * u;
  const face = pick(ch, P, t);
  const parts = [...P.parts].sort((a, b) => (a.z || 0) - (b.z || 0));
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, transform: `scale(${k}) translate(0px, ${dy}px) rotate(${rot}rad)`, transformOrigin: '0 0' }}>
      {parts.map((p) => {
        let src = p.src, off = p.off, w = p.w, h = p.h;
        if (p.id === (P.head || 'head')) {
          const f = P.faces[face] || P.faces.neutral;
          if (f) { src = f.src; off = f.off; w = f.w; h = f.h; }
        }
        return <Layer key={p.id} src={src} x={off[0] - P.foot[0]} y={off[1] - P.foot[1]} w={w} h={h} />;
      })}
    </div>
  );
};

// every image a puppet can show, so render.mjs copies only what is used
export const puppetFiles = (P) => [
  ...P.parts.map((p) => p.src),
  ...Object.values(P.faces || {}).map((f) => f.src),
  ...Object.values(P.anims || {}).flatMap((a) => a.frames.map((f) => f.src)),
];
