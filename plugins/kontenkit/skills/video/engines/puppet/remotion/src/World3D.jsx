// three.js pieces for the 3D layer. Everything is driven by the Remotion frame (no clocks,
// no Math.random) so every render of a frame is identical.
import { useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import * as THREE from 'three';

const rng = (seed) => () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
// smooth pseudo-noise in [0,1] for light flicker
const flick = (f, k) => {
  const v = Math.sin(f * 0.9 + k * 12.9) * Math.sin(f * 0.37 + k * 4.1) * Math.sin(f * 2.3 + k);
  return v > 0.18 ? 0.15 : 1;
};

const canvasTex = (w, h, draw) => {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

const ghostTexture = (kind) => canvasTex(256, 640, (g, w, h) => {
  if (kind === 'shadow') {
    g.fillStyle = '#020204';
    g.beginPath(); g.ellipse(w / 2, 90, 48, 62, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(w / 2 - 60, 150); g.quadraticCurveTo(w / 2 - 95, 420, w / 2 - 70, h); g.lineTo(w / 2 + 70, h); g.quadraticCurveTo(w / 2 + 95, 420, w / 2 + 60, 150); g.fill();
    g.fillStyle = '#ff2a1f';
    for (const dx of [-17, 17]) { g.beginPath(); g.arc(w / 2 + dx, 88, 6, 0, Math.PI * 2); g.fill(); }
    return;
  }
  if (kind === 'pocong') {
    const grad = g.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, '#9aa29c'); grad.addColorStop(0.5, '#e9ece4'); grad.addColorStop(1, '#8d958f');
    g.fillStyle = grad;
    g.beginPath(); g.ellipse(w / 2, 120, 62, 80, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(w / 2 - 62, 140); g.quadraticCurveTo(w / 2 - 80, 400, w / 2 - 50, h - 30); g.lineTo(w / 2 + 50, h - 30); g.quadraticCurveTo(w / 2 + 80, 400, w / 2 + 62, 140); g.fill();
    g.strokeStyle = '#6d6a60'; g.lineWidth = 6;
    for (const y of [40, 210, h - 50]) { g.beginPath(); g.moveTo(w / 2 - 40, y); g.lineTo(w / 2 + 40, y); g.stroke(); }
    g.fillStyle = '#3b3a35'; g.beginPath(); g.ellipse(w / 2, 125, 34, 40, 0, 0, Math.PI * 2); g.fill();
    return;
  }
  // kuntilanak: white dress, long black hair over the face
  const dress = g.createLinearGradient(0, 120, 0, h);
  dress.addColorStop(0, '#f1f1ea'); dress.addColorStop(1, 'rgba(230,232,226,0)');
  g.fillStyle = dress;
  g.beginPath(); g.moveTo(w / 2 - 52, 150); g.quadraticCurveTo(w / 2 - 100, 420, w / 2 - 90, h); g.lineTo(w / 2 + 90, h); g.quadraticCurveTo(w / 2 + 100, 420, w / 2 + 52, 150); g.fill();
  g.fillStyle = '#d9d7cf';
  for (const dx of [-62, 62]) { g.save(); g.translate(w / 2 + dx, 170); g.rotate(dx < 0 ? 0.12 : -0.12); g.fillRect(-9, 0, 18, 190); g.restore(); }
  g.fillStyle = '#050505';
  g.beginPath(); g.ellipse(w / 2, 95, 50, 60, 0, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.moveTo(w / 2 - 52, 80); g.quadraticCurveTo(w / 2 - 66, 300, w / 2 - 40, 360); g.lineTo(w / 2 + 40, 360); g.quadraticCurveTo(w / 2 + 66, 300, w / 2 + 52, 80); g.fill();
});

const dotTexture = () => canvasTex(64, 64, (g) => {
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.4, 'rgba(255,255,255,0.35)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
});

// A ghost billboard that flickers in between showFrom and showTo (frames).
export const Ghost = ({ kind, position, height = 2.3, showFrom, showTo }) => {
  const frame = useCurrentFrame();
  const tex = useMemo(() => ghostTexture(kind), [kind]);
  if (frame < showFrom || frame > showTo) return null;
  const k = frame - showFrom;
  const visible = k < 8 ? k % 3 !== 1 : flick(frame, 3) > 0.5 || k % 7 !== 0;
  if (!visible) return null;
  return (
    <mesh position={position}>
      <planeGeometry args={[height * 0.4, height]} />
      <meshBasicMaterial map={tex} transparent depthWrite={false} fog />
    </mesh>
  );
};

// Camera on a path: from `from` to `to` over `frames`, eased, with a small handheld sway.
const CameraRig = ({ from, to, frames, look = [0, 0, -1], sway = 0.03 }) => {
  const frame = useCurrentFrame();
  const { camera } = useThree();
  const t = Math.min(1, frame / frames);
  const e = 1 - Math.pow(1 - t, 2.2);
  const p = from.map((a, i) => a + (to[i] - a) * e);
  camera.position.set(p[0] + Math.sin(frame * 0.07) * sway, p[1] + Math.sin(frame * 0.11) * sway * 0.6, p[2]);
  camera.lookAt(p[0] + look[0], p[1] + look[1], p[2] + look[2]);
  return null;
};

const Corridor = ({ frames, ghost, seed }) => {
  const frame = useCurrentFrame();
  const r = useMemo(() => rng(seed), [seed]);
  const doors = useMemo(() => Array.from({ length: 10 }, (_, i) => ({ z: -3 - i * 4.2, side: i % 2 ? 1 : -1, open: r() < 0.3 })), [r]);
  const lamps = [0, -6, -12, -18, -24, -30];
  return (
    <>
      <color attach="background" args={['#07090c']} />
      <fog attach="fog" args={['#0a0d10', 3, 34]} />
      <ambientLight intensity={0.25} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -16]}><planeGeometry args={[4, 44]} /><meshStandardMaterial color="#3a3f3a" roughness={0.35} metalness={0.1} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 3, -16]}><planeGeometry args={[4, 44]} /><meshStandardMaterial color="#20231f" /></mesh>
      {[-2, 2].map((x) => (
        <mesh key={x} rotation={[0, x < 0 ? Math.PI / 2 : -Math.PI / 2, 0]} position={[x, 1.5, -16]}><planeGeometry args={[44, 3]} /><meshStandardMaterial color="#5a5e55" roughness={0.9} /></mesh>
      ))}
      {doors.map((d, i) => (
        <mesh key={i} position={[d.side * 1.97, 1.05, d.z]}><boxGeometry args={[0.08, 2.1, 1]} /><meshStandardMaterial color={d.open ? '#000000' : '#3b2a1c'} /></mesh>
      ))}
      {lamps.map((z, i) => {
        const on = flick(frame, i + seed) * (i === 2 ? flick(frame * 1.7, 9) : 1);
        return (
          <group key={z}>
            <mesh position={[0, 2.98, z]}><boxGeometry args={[0.9, 0.04, 0.25]} /><meshBasicMaterial color={on > 0.5 ? '#e8f4ee' : '#2a2f2c'} /></mesh>
            <pointLight position={[0, 2.7, z]} color="#cfe9dc" intensity={6 * on} distance={7} decay={1.6} />
          </group>
        );
      })}
      <Ghost kind={ghost} position={[0.5, 1.15, -26]} showFrom={Math.round(frames * 0.5)} showTo={Math.round(frames * 0.86)} />
      <CameraRig from={[0, 1.55, 4]} to={[0, 1.5, -7]} frames={frames} />
    </>
  );
};

const Forest = ({ frames, ghost, seed, tombs = false }) => {
  const r = useMemo(() => rng(seed), [seed]);
  const trees = useMemo(() => Array.from({ length: 95 }, () => {
    let x = (r() - 0.5) * 30; if (Math.abs(x) < 1.4) x += Math.sign(x || 1) * 1.6;
    return { x, z: 6 - r() * 50, rad: 0.12 + r() * 0.25, h: 6 + r() * 6, tilt: (r() - 0.5) * 0.12 };
  }), [r]);
  const stones = useMemo(() => (tombs ? Array.from({ length: 46 }, () => ({ x: (r() - 0.5) * 12, z: 2 - r() * 34, rot: (r() - 0.5) * 0.4, h: 0.6 + r() * 0.5 })).filter((s) => Math.abs(s.x) > 0.9) : []), [r, tombs]);
  return (
    <>
      <color attach="background" args={[tombs ? '#0d1712' : '#0c1424']} />
      <fog attach="fog" args={[tombs ? '#15211a' : '#131d30', 2, 30]} />
      <hemisphereLight args={['#8ea3d3', '#080808', 0.75]} />
      <directionalLight position={[6, 10, -20]} intensity={0.9} color="#a9bde6" />
      <mesh position={[2.5, 13, -45]}><sphereGeometry args={[2.2, 32, 16]} /><meshBasicMaterial color="#e9eef7" fog={false} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -18]}><planeGeometry args={[60, 70]} /><meshStandardMaterial color={tombs ? '#1a2219' : '#151a14'} roughness={1} /></mesh>
      {trees.map((t, i) => (
        <mesh key={i} position={[t.x, t.h / 2, t.z]} rotation={[0, 0, t.tilt]}><cylinderGeometry args={[t.rad * 0.6, t.rad, t.h, 7]} /><meshStandardMaterial color="#0d0f12" roughness={1} /></mesh>
      ))}
      {stones.map((s, i) => (
        <mesh key={'s' + i} position={[s.x, s.h / 2, s.z]} rotation={[0, s.rot, 0]}><boxGeometry args={[0.5, s.h, 0.12]} /><meshStandardMaterial color="#8d948a" roughness={0.9} /></mesh>
      ))}
      <Ghost kind={ghost} position={[-0.9, 1.15, -18]} showFrom={Math.round(frames * 0.52)} showTo={Math.round(frames * 0.86)} />
      <CameraRig from={[0, 1.6, 5]} to={[0, 1.5, -4]} frames={frames} look={[0, -0.05, -1]} />
    </>
  );
};

const Road = ({ frames, ghost, seed }) => {
  const frame = useCurrentFrame();
  const r = useMemo(() => rng(seed), [seed]);
  const trees = useMemo(() => Array.from({ length: 70 }, (_, i) => ({ x: (i % 2 ? 1 : -1) * (5 + r() * 8), z: 4 - r() * 70, h: 4 + r() * 5 })), [r]);
  const poles = [0, -12, -24, -36, -48];
  return (
    <>
      <color attach="background" args={['#0b1424']} />
      <fog attach="fog" args={['#121d30', 4, 46]} />
      <hemisphereLight args={['#7d93c4', '#0a0a0a', 0.7]} />
      <directionalLight position={[-8, 12, -30]} intensity={0.8} color="#b5c6ee" />
      <mesh position={[-9, 16, -60]}><sphereGeometry args={[2.6, 32, 16]} /><meshBasicMaterial color="#eef2f8" fog={false} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -30]}><planeGeometry args={[80, 90]} /><meshStandardMaterial color="#1b2419" roughness={1} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -30]}><planeGeometry args={[6, 90]} /><meshStandardMaterial color="#3a3c40" roughness={0.7} /></mesh>
      {Array.from({ length: 24 }, (_, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 4 - i * 3.5]}><planeGeometry args={[0.12, 1.6]} /><meshBasicMaterial color="#cfc8a8" /></mesh>
      ))}
      {poles.map((z, i) => {
        const on = i === 3 ? flick(frame, 5) : 1;
        return (
          <group key={z} position={[3.6, 0, z]}>
            <mesh position={[0, 2.5, 0]}><cylinderGeometry args={[0.06, 0.08, 5, 6]} /><meshStandardMaterial color="#2b2d30" /></mesh>
            <mesh position={[-0.6, 4.95, 0]}><boxGeometry args={[1.2, 0.08, 0.2]} /><meshBasicMaterial color={on > 0.5 ? '#ffcf7a' : '#3a3020'} /></mesh>
            <pointLight position={[-0.9, 4.6, 0]} color="#ffb85c" intensity={40 * on} distance={14} decay={1.2} />
          </group>
        );
      })}
      {trees.map((t, i) => (
        <mesh key={i} position={[t.x, t.h / 2, t.z]}><coneGeometry args={[1.2, t.h, 7]} /><meshStandardMaterial color="#0c120d" roughness={1} /></mesh>
      ))}
      <Ghost kind={ghost} position={[3.1, 1.15, -30]} showFrom={Math.round(frames * 0.5)} showTo={Math.round(frames * 0.88)} />
      <CameraRig from={[-0.9, 1.4, 6]} to={[-0.9, 1.4, -10]} frames={frames} sway={0.015} />
    </>
  );
};

export const World = ({ env, frames, ghost, seed }) => {
  if (env === 'forest') return <Forest frames={frames} ghost={ghost} seed={seed} />;
  if (env === 'graveyard') return <Forest frames={frames} ghost={ghost} seed={seed} tombs />;
  if (env === 'road') return <Road frames={frames} ghost={ghost} seed={seed} />;
  return <Corridor frames={frames} ghost={ghost} seed={seed} />;
};

// Floating dust with real depth: near specks drift faster and look bigger than far ones.
export const Dust = ({ seed = 1, count = 420 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tex = useMemo(dotTexture, []);
  const base = useMemo(() => {
    const r = rng(seed * 7 + 3);
    return Array.from({ length: count }, () => [(r() - 0.5) * 12, (r() - 0.5) * 12, -8 + r() * 12, 0.15 + r() * 0.35, r() * 6.28]);
  }, [seed, count]);
  const pos = useMemo(() => new Float32Array(count * 3), [count]);
  const t = frame / fps;
  base.forEach(([x, y, z, v, ph], i) => {
    const depth = (z + 8) / 12; // 0 far .. 1 near
    pos[i * 3] = ((x + t * v * 0.6 * (0.4 + depth) + 6) % 12 + 12) % 12 - 6 + Math.sin(t * 0.7 + ph) * 0.15;
    pos[i * 3 + 1] = ((y + t * v * 0.25 + 6) % 12 + 12) % 12 - 6 + Math.cos(t * 0.5 + ph) * 0.1;
    pos[i * 3 + 2] = z;
  });
  const { camera } = useThree();
  camera.position.set(Math.sin(t * 0.15) * 0.4, Math.cos(t * 0.11) * 0.25, 6);
  camera.lookAt(0, 0, 0);
  return (
    <points key={frame}>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[pos, 3]} /></bufferGeometry>
      <pointsMaterial map={tex} size={0.09} sizeAttenuation transparent depthWrite={false} opacity={0.8} color="#d8e2ee" blending={THREE.AdditiveBlending} />
    </points>
  );
};
