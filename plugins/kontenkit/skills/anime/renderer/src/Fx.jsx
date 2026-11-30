import { random } from 'remotion';

// Anime overlays. Each gets the scene time `t` (already held on twos when the story animates on
// twos), the frame size, and its own options. All randomness is seeded, so a frame always renders
// the same.

const full = { position: 'absolute', inset: 0, pointerEvents: 'none' };

// radial speed lines from a point, redrawn every held frame like hand-drawn anime
export const SpeedLines = ({ t, W, H, o = {} }) => {
  const cx = (o.x ?? 0.5) * W, cy = (o.y ?? 0.5) * H, R = Math.hypot(W, H);
  const n = o.count ?? 90, inner = (o.clear ?? 0.28) * Math.min(W, H);
  const step = Math.floor(t * 24);
  const color = o.color || 'rgba(255,255,255,0.85)';
  const lines = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + (random(`sl${i}-${step}`) - 0.5) * 0.08;
    const w = 0.004 + random(`slw${i}-${step}`) * 0.012;
    const r0 = inner * (0.9 + random(`slr${i}-${step}`) * 0.9);
    const p = (ang, r) => `${cx + Math.cos(ang) * r},${cy + Math.sin(ang) * r}`;
    lines.push(<polygon key={i} points={`${p(a - w, R)} ${p(a + w, R)} ${p(a, r0)}`} fill={color} />);
  }
  return <svg style={full} width={W} height={H}>{lines}</svg>;
};

// god rays from a light source, slowly swaying
export const Rays = ({ t, W, H, o = {} }) => {
  const cx = (o.x ?? 0.75) * W, cy = (o.y ?? -0.05) * H, R = Math.hypot(W, H) * 1.3;
  const n = o.count ?? 7, base = o.angle ?? 115, spread = o.spread ?? 50;
  const color = o.color || '255,240,200';
  const rays = [];
  for (let i = 0; i < n; i++) {
    const a = ((base - spread / 2 + (i + 0.5) * spread / n) + Math.sin(t * 0.4 + i * 1.7) * 2.2) * Math.PI / 180;
    const w = (0.012 + random(`ray${i}`) * 0.03);
    const p = (ang, r) => `${cx + Math.cos(ang) * r},${cy + Math.sin(ang) * r}`;
    const al = (o.alpha ?? 0.22) * (0.5 + 0.5 * random(`raya${i}`)) * (0.85 + 0.15 * Math.sin(t * 0.9 + i));
    rays.push(<polygon key={i} points={`${p(a - w, R)} ${p(a + w, R)} ${cx},${cy}`} fill={`rgba(${color},${al})`} />);
  }
  return <svg style={{ ...full, mixBlendMode: 'screen', filter: `blur(${Math.round(W / 160)}px)` }} width={W} height={H}>{rays}</svg>;
};

// falling / drifting particles: petals, dust, rain, snow, embers, fireflies, leaves
const KINDS = {
  petals: { n: 46, speed: [80, 160], drift: 70, size: [10, 18], color: ['#ffc4d6', '#ffd9e4', '#f7a8c0'] },
  leaves: { n: 30, speed: [90, 170], drift: 110, size: [14, 24], color: ['#c9873a', '#a5642a', '#7d8a35'] },
  dust: { n: 70, speed: [-12, 12], drift: 18, size: [2, 5], color: ['rgba(255,245,220,0.75)'] },
  snow: { n: 120, speed: [60, 120], drift: 40, size: [3, 8], color: ['rgba(255,255,255,0.9)'] },
  rain: { n: 160, speed: [1800, 2400], drift: -160, size: [1.5, 2.5], color: ['rgba(200,220,255,0.45)'] },
  embers: { n: 50, speed: [-140, -60], drift: 50, size: [3, 6], color: ['#ffb347', '#ff7b2e', '#ffd27a'] },
  fireflies: { n: 26, speed: [-20, 20], drift: 30, size: [4, 7], color: ['#e9ff9a'] },
};
export const Particles = ({ t, W, H, kind, o = {} }) => {
  const K = KINDS[kind];
  const scale = Math.min(W, H) / 1080;
  const n = Math.round((o.count ?? K.n) * (W * H) / (1920 * 1080));
  const items = [];
  for (let i = 0; i < n; i++) {
    const r = (s) => random(`${kind}${s}${i}`);
    const sp = K.speed[0] + r('v') * (K.speed[1] - K.speed[0]);
    const sz = (K.size[0] + r('s') * (K.size[1] - K.size[0])) * scale;
    const span = H + 80;
    let y = ((r('y') * span + sp * scale * t) % span + span) % span - 40;
    let x = r('x') * W + Math.sin(t * (0.6 + r('f')) + i) * K.drift * scale + (kind === 'rain' ? K.drift * scale * (y / H) : 0);
    x = ((x % W) + W) % W;
    const col = K.color[Math.floor(r('c') * K.color.length)];
    if (kind === 'rain') {
      items.push(<line key={i} x1={x} y1={y} x2={x - 6 * scale} y2={y + 46 * scale} stroke={col} strokeWidth={sz} />);
    } else if (kind === 'petals' || kind === 'leaves') {
      const rot = (t * (90 + r('r') * 200) + r('a') * 360) % 360;
      const sq = 0.35 + 0.65 * Math.abs(Math.cos(t * 3 + i));     // tumbling: the petal flattens as it turns
      items.push(<ellipse key={i} cx={0} cy={0} rx={sz} ry={sz * 0.55 * sq} fill={col} transform={`translate(${x} ${y}) rotate(${rot})`} opacity={0.9} />);
    } else {
      const glow = kind === 'fireflies' || kind === 'embers';
      const al = kind === 'fireflies' ? 0.35 + 0.65 * Math.abs(Math.sin(t * 2 + i * 1.3)) : 1;
      items.push(<circle key={i} cx={x} cy={y} r={sz / 2} fill={col} opacity={al} style={glow ? { filter: `drop-shadow(0 0 ${6 * scale}px ${col})` } : undefined} />);
    }
  }
  return <svg style={full} width={W} height={H}>{items}</svg>;
};

export const Vignette = ({ amount = 0.55, color = '0,0,0' }) => (
  <div style={{ ...full, background: `radial-gradient(ellipse at center, rgba(${color},0) 45%, rgba(${color},${amount}) 100%)` }} />
);

// film grain, re-seeded every held frame
export const Grain = ({ t, W, H, amount = 0.07 }) => {
  const seed = Math.floor(t * 12) % 97;
  return (
    <svg style={{ ...full, opacity: amount, mixBlendMode: 'overlay' }} width={W} height={H}>
      <filter id={`g${seed}`}><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={seed} /><feColorMatrix type="saturate" values="0" /></filter>
      <rect width={W} height={H} filter={`url(#g${seed})`} />
    </svg>
  );
};

// soft glow on the bright parts: a blurred, brightened copy of what is behind, screened on top
export const Bloom = ({ amount = 0.35, W }) => (
  <div style={{ ...full, backdropFilter: `blur(${Math.round(W / 90)}px) brightness(1.35) saturate(1.25)`, mixBlendMode: 'screen', opacity: amount }} />
);

// cinematic letterbox, slides in over the first half second
export const Bars = ({ t, H, size = 0.1 }) => {
  const k = Math.min(1, t / 0.5) * size * H;
  return (<>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: k, background: '#000' }} />
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: k, background: '#000' }} />
  </>);
};
