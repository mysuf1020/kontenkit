// Weather for a scene: `cuaca: 'mendung' | 'gerimis' | 'hujan' | 'badai' | 'angin' | 'kabut'`.
// One table drives everything a weather changes: sky, light, fog, rain in 3D and on the lens,
// splashes and puddles, leaves in the wind, swaying trees, lightning, and the sounds (cuesCuaca).
// Rain, splashes and puddles only appear on outdoor sets; indoors you hear it and see the flashes.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import * as THREE from 'three';
import { B, hash, rng } from './blocks.jsx';

export const CUACA = {
  mendung: { sky: { siang: '#a9b3bd', sore: '#b49c94', malam: '#141824' }, light: 0.72, kabut: 0.15, awan: '#c9ced4' },
  gerimis: { sky: { siang: '#9aa4ae', sore: '#a08c88', malam: '#11141e' }, light: 0.65, kabut: 0.25, drops: 260, slant: 0.06, splash: 30, lensa: 40, puddle: true, awan: '#b6bcc4', bunyi: [['hujan', 0.28]] },
  hujan: { sky: { siang: '#8a949f', sore: '#8a7b79', malam: '#0e1119' }, light: 0.55, kabut: 0.4, drops: 650, slant: 0.14, splash: 80, lensa: 90, puddle: true, awan: '#9aa1ab', gelap: 0.12, bunyi: [['hujan', 0.6]] },
  badai: { sky: { siang: '#68717c', sore: '#6a5f66', malam: '#090b12' }, light: 0.42, kabut: 0.5, drops: 950, slant: 0.42, splash: 120, lensa: 140, puddle: true, angin: 1, daun: 40, awan: '#7d8490', gelap: 0.2, kilat: true, bunyi: [['hujan', 0.75], ['angin', 0.45]] },
  angin: { light: 0.95, angin: 0.8, daun: 46, debu: 22, bunyi: [['angin', 0.55]] },
  kabut: { sky: { siang: '#d3d8dc', sore: '#d6c4ba', malam: '#262b38' }, light: 0.8, kabut: 0.88, awan: '#e4e7ea', putih: 0.16 },
};
export const cuacaOf = (sc, story) => CUACA[sc.cuaca ?? story.cuaca] || null;

// Lightning in a storm: a double flash every 4.6 s (first one 1.2 s in), thunder follows 0.35 s later.
const PERIODE = 4.6, AWAL = 1.2;
export const kilatAt = (t) => {
  if (t < AWAL - 0.01) return 0;
  const p = (t - AWAL) % PERIODE;
  return p < 0.1 ? 1 - p / 0.1 * 0.4 : p > 0.18 && p < 0.3 ? 0.75 * (1 - (p - 0.18) / 0.12) : 0;
};

// Shared GPU resources: thousands of drops reuse one geometry and one material.
const DROP = new THREE.BoxGeometry(0.035, 0.75, 0.035);
const DROP_M = new THREE.MeshBasicMaterial({ color: '#e3ecf7', transparent: true, opacity: 0.55, depthWrite: false });
const SPL = new THREE.CylinderGeometry(0.5, 0.5, 0.02, 10);
const SPL_M = new THREE.MeshBasicMaterial({ color: '#eef4fb', transparent: true, opacity: 0.28, depthWrite: false });
const GENANG = new THREE.CylinderGeometry(1, 1, 0.02, 24);
// puddles read as water, not holes: light, glossy, half see-through
const GENANG_M = new THREE.MeshStandardMaterial({ color: '#a9bac9', roughness: 0.04, metalness: 0.25, transparent: true, opacity: 0.55 });
const DEBU = new THREE.BoxGeometry(1.4, 0.025, 0.025);
const DEBU_M = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.28, depthWrite: false });
const DAUN = ['#6fae4a', '#9cc455', '#d9b448', '#b9773f', '#4f8f3a'];

// The 3D part, inside the canvas.
export const Cuaca3D = ({ cfg, t, outdoor }) => {
  const out = [];
  if (outdoor && cfg.drops) {
    const r = rng(11), sl = cfg.slant;
    for (let i = 0; i < cfg.drops; i++) {
      const x0 = (r() - 0.5) * 34, z0 = -12 + r() * 22, v = 15 + r() * 6, ph = r() * 13;
      const y = 13 - ((t * v + ph) % 13.5);
      out.push(<mesh key={'d' + i} geometry={DROP} material={DROP_M} position={[x0 + (13 - y) * sl, y, z0]} rotation={[0, 0, sl]} />);
    }
    for (let i = 0; i < cfg.splash; i++) {
      const x = (r() - 0.5) * 24, z = -6 + r() * 12, per = 0.45 + r() * 0.3, life = ((t + r() * 5) % per) / per;
      const s = (0.05 + life * 0.25) * (1 - life * 0.4);
      out.push(<mesh key={'s' + i} geometry={SPL} material={SPL_M} position={[x, 0.03, z]} scale={[s, 1, s]} />);
    }
  }
  if (outdoor && cfg.puddle) {
    [[-9, 0.6, 1.6, 0.8], [-4.8, 2.4, 1.1, 0.6], [-1.2, -0.4, 0.9, 0.5], [3.6, 1.9, 1.5, 0.7], [7.4, 0.7, 1.0, 0.55], [10.6, 2.8, 1.3, 0.65]].forEach(([x, z, a, b], i) => {
      out.push(<mesh key={'g' + i} geometry={GENANG} material={GENANG_M} position={[x, 0.015, z]} scale={[a, 1, b]} receiveShadow />);
    });
  }
  // leaves and dust blow outdoors only
  if (outdoor && cfg.daun) {
    const r = rng(23), k = cfg.angin || 1;
    for (let i = 0; i < cfg.daun; i++) {
      const v = (5 + r() * 5) * k, ph = r() * 40, x = ((t * v + ph) % 40) - 20;
      const y = 0.3 + r() * 5 + Math.sin(t * 3 + ph) * 0.5, z = -7 + r() * 11;
      out.push(<B key={'l' + i} p={[x, y, z]} r={[t * 7 + ph, t * 5, t * 3 + ph]} s={[0.24, 0.03, 0.15]} c={DAUN[i % DAUN.length]} k="polos" shadow={false} />);
    }
  }
  if (outdoor && cfg.debu) {
    const r = rng(31);
    for (let i = 0; i < cfg.debu; i++) {
      const v = 16 + r() * 10, ph = r() * 50, x = ((t * v + ph) % 50) - 25;
      out.push(<mesh key={'u' + i} geometry={DEBU} material={DEBU_M} position={[x, 0.4 + r() * 4, -6 + r() * 10]} />);
    }
  }
  if (cfg.kilat) {
    const k = kilatAt(t);
    if (k > 0) out.push(<ambientLight key="kilat" color="#dfe8ff" intensity={k * 3.2} />);
  }
  return out;
};

// The 2D part over the picture: rain streaking past the lens, grey cast, haze, lightning flash.
export const Cuaca2D = ({ cfg, t, W, H, outdoor }) => {
  const u = Math.min(W, H) / 1080, layers = [];
  if (cfg.gelap) layers.push(<AbsoluteFill key="gelap" style={{ background: `rgba(30,40,58,${cfg.gelap})`, mixBlendMode: 'multiply' }} />);
  if (cfg.putih) layers.push(<AbsoluteFill key="putih" style={{ background: `linear-gradient(180deg, rgba(235,238,242,${cfg.putih * 1.4}) 0%, rgba(235,238,242,${cfg.putih}) 55%, rgba(235,238,242,${cfg.putih * 0.3}) 100%)` }} />);
  if (outdoor && cfg.lensa) {
    const r = rng(hash('lensa')), ang = (cfg.slant || 0) * 57;
    const lines = [];
    for (let i = 0; i < cfg.lensa; i++) {
      const x = r() * 110 - 5, sp = 1.6 + r() * 1.4, ph = r(), len = (70 + r() * 90) * u;
      const y = ((ph + t * sp) % 1.2) * 100 - 10;
      lines.push(<div key={i} style={{ position: 'absolute', left: `${x}%`, top: `${y}%`, width: Math.max(1.5, 2.2 * u), height: len, background: 'linear-gradient(180deg, rgba(255,255,255,0), rgba(235,242,250,0.55))', transform: `rotate(${-ang}deg)`, borderRadius: 2 }} />);
    }
    layers.push(<AbsoluteFill key="lensa" style={{ opacity: 0.6 }}>{lines}</AbsoluteFill>);
  }
  if (cfg.kilat) {
    const k = kilatAt(t);
    if (k > 0) layers.push(<AbsoluteFill key="kilat" style={{ background: '#eef3ff', opacity: k * (outdoor ? 0.55 : 0.35), mixBlendMode: 'screen' }} />);
  }
  return <>{layers}</>;
};

// Sounds: rain and wind are loops laid every few seconds (the files fade in and out, so they
// overlap without a seam), thunder follows each flash. Indoors everything is half as loud.
export const cuesCuaca = (cfg, dur, outdoor) => {
  if (!cfg || !cfg.bunyi) return [];
  const k = outdoor ? 1 : 0.5, cues = [];
  for (const [name, vol] of cfg.bunyi) {
    const step = name === 'hujan' ? 3.4 : 4.2;
    for (let at = 0; at < dur; at += step) cues.push([at, name, vol * k]);
  }
  if (cfg.kilat) for (let at = AWAL + 0.35; at < dur; at += PERIODE) cues.push([at, 'guntur', 0.9 * k]);
  return cues;
};
