import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig, random } from 'remotion';
import { Puppet } from './Puppet.jsx';
import { Bars, Bloom, Grain, Particles, Rays, SpeedLines, Vignette } from './Fx.jsx';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const ease = (k) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(k));        // camera moves ease in and out
const pair = (v, d) => (v == null ? d : Array.isArray(v) ? v : [v, v]);

// Look per scene: a filter for the whole picture, an overlay, and how characters are lit so a
// full-colour puppet sits inside a painted background instead of floating on top of it.
const GRADE = {
  day: { filter: 'saturate(1.1) contrast(1.03)' },
  dusk: { filter: 'saturate(1.08)', char: 'sepia(0.15) saturate(1.1) brightness(0.95)', rim: '255,190,120', overlay: ['linear-gradient(180deg, rgba(255,150,70,0.30), rgba(120,60,150,0.28))', 'soft-light'] },
  night: { filter: 'saturate(0.95)', char: 'brightness(0.7) saturate(0.8) contrast(1.05)', rim: '150,185,255', overlay: ['linear-gradient(180deg, rgba(15,30,80,0.38), rgba(5,10,35,0.5))', 'multiply'] },
  horror: { filter: 'saturate(0.55) contrast(1.18) brightness(0.86)', char: 'brightness(0.8) saturate(0.85)', rim: '140,255,210', overlay: ['rgba(10,45,35,0.38)', 'multiply'], vignette: 0.85 },
  flashback: { filter: 'sepia(0.45) saturate(0.8) brightness(1.05) contrast(0.95)', vignette: [0.7, '255,248,235'] },
  pastel: { filter: 'saturate(0.88) brightness(1.06) contrast(0.94)', char: 'brightness(1.03) saturate(0.95)', rim: '255,215,235', overlay: ['linear-gradient(180deg, rgba(255,200,225,0.22), rgba(190,215,255,0.18))', 'soft-light'] },
  vivid: { filter: 'saturate(1.3) contrast(1.12)', char: 'saturate(1.15) contrast(1.05)', rim: '255,235,190' },
  none: {},
};
const LIGHT = {
  warm: { char: 'sepia(0.25) saturate(1.2) brightness(0.95)', rim: '255,200,130' },
  none: { char: '', rim: null },
};

const rimShadow = (rgb, px) => (rgb ? ` drop-shadow(0 0 ${px}px rgba(${rgb},0.9)) drop-shadow(0 0 ${px * 3}px rgba(${rgb},0.35))` : '');

// a background layer: an image covering the frame, moved by the camera in proportion to its depth
const BgLayer = ({ L, cam, W, H, files }) => {
  const f = files[L.name];
  if (!f) throw new Error(`unknown image "${L.name}"`);
  const d = L.depth ?? 1;
  const over = 1 + 2 * Math.max(Math.abs(cam.panMax), Math.abs(cam.tiltMax)) * Math.max(d, 0.2) + (L.over || 0);
  const s = over * (1 + (cam.z - 1) * d);
  // cover-fit by the image's own size
  const k = Math.max(W / f.w, H / f.h);
  const iw = f.w * k, ih = f.h * k;
  const [px, py] = L.pos || [0.5, 0.5];
  return (
    <div style={{ position: 'absolute', inset: 0, transform: `translate(${-cam.pan * W * d}px, ${-cam.tilt * H * d}px) scale(${s})`, transformOrigin: `${cam.focus[0] * 100}% ${cam.focus[1] * 100}%` }}>
      <Img src={staticFile(f.src)} style={{ position: 'absolute', left: (W - iw) * px, top: (H - ih) * py, width: iw, height: ih, maxWidth: 'none' }} />
    </div>
  );
};

const layersOf = (v, depth) => (v == null ? [] : (Array.isArray(v) ? v : [v]).map((l) => (typeof l === 'string' ? { name: l, depth } : { depth, ...l })));

const Scene = ({ sc, story, rigs, bgs, images, onTwos }) => {
  const frame = useCurrentFrame();
  const { fps, width: W, height: H } = useVideoConfig();
  const t = frame / fps, dur = sc.dur;
  const th = onTwos ? Math.floor(frame / 2) * 2 / fps : t;      // drawn motion held on twos, like TV anime
  const short = story.format === 'short';
  const files = { ...bgs, ...images };

  // camera
  const C = sc.camera || {};
  const e = ease(t / dur);
  const zoom = pair(C.zoom, [1, 1.05]), pan = pair(C.pan, [0, 0]), tilt = pair(C.tilt, [0, 0]);
  const cam = {
    z: lerp(zoom[0], zoom[1], e), pan: lerp(pan[0], pan[1], e), tilt: lerp(tilt[0], tilt[1], e),
    panMax: Math.max(...pan.map(Math.abs)), tiltMax: Math.max(...tilt.map(Math.abs)), focus: C.focus || [0.5, 0.5],
  };

  const grade = GRADE[sc.grade || story.grade || 'day'] || GRADE.day;

  // impact frames: a 2-frame inverted black-and-white hit, then a white flash, plus shake
  const hits = (sc.impact || []).map(Number);
  const inHit = hits.some((a) => t >= a && t < a + 0.07);
  const flashes = [...(sc.flash || []).map((a) => [a, 0.35]), ...hits.map((a) => [a + 0.07, 0.25])];
  const flashA = Math.max(0, ...flashes.map(([a, d]) => (t >= a && t < a + d ? 1 - (t - a) / d : 0)));
  let shake = sc.shake ? (sc.shake === true ? 1 : sc.shake) : 0;
  for (const a of hits) if (t >= a && t < a + 0.45) shake = Math.max(shake, 2.2 * (1 - (t - a) / 0.45));
  const sx = shake ? (random(`sx${Math.floor(t * 24)}`) - 0.5) * 18 * shake * W / 1920 : 0;
  const sy = shake ? (random(`sy${Math.floor(t * 24)}`) - 0.5) * 18 * shake * W / 1920 : 0;

  // backgrounds: `bg` (or `image` for a full-frame illustration) behind, `fg` in front of the cast
  const back = layersOf(sc.image ?? sc.bg, 1), front = layersOf(sc.fg, 1.35);
  const main = back.find((l) => (l.depth ?? 1) === 1) || back[back.length - 1];
  const meta = (main && bgs[main.name]) || {};
  const baseY = meta.base ?? (short ? 0.72 : 0.94);

  // characters
  const chars = (sc.chars || []).map((ch, i) => {
    const P = rigs[ch.name];
    if (!P) throw new Error(`unknown puppet "${ch.name}": add its folder to the story field \`puppets\``);
    const a = ch.in ?? 0, b = ch.out ?? dur;
    const k = clamp((t - a) / Math.max(0.01, b - a));
    const x = ch.to != null ? lerp(ch.x, ch.to, k) : ch.x ?? 0.5;
    const travel = ch.to != null ? Math.abs(x - ch.x) * W : null;
    const y = ch.y ?? baseY;
    let px;
    if (meta.person) {
      const persp = meta.horizon != null ? clamp((y - meta.horizon) / (baseY - meta.horizon), 0.03, 3) : 1;
      px = meta.person * H * persp * (ch.size ?? 1);
    } else px = (ch.size ?? (short ? 0.3 : 0.72)) * H;
    px *= P.tall || 1;
    return { ch, P, i, x, y, px, travel, visible: t >= a && t < b, a };
  });
  const people = chars.filter((c) => !c.P.ghost);
  const faceOf = (c) => {
    const { ch } = c;
    if (ch.face) return ch.face;
    if (ch.to != null && (ch.action === 'walk' || ch.action === 'run')) return ch.to >= ch.x ? 1 : -1;
    if (c.P.ghost) return 1;
    if (ch.lookAt != null) {
      const tx = typeof ch.lookAt === 'number' ? ch.lookAt : (chars.find((o) => o.ch.name === ch.lookAt) || {}).x;
      if (tx != null) return tx >= c.x ? 1 : -1;
    }
    const others = people.filter((o) => o !== c);
    if (others.length) { const n = others.reduce((m, o) => (Math.abs(o.x - c.x) < Math.abs(m.x - c.x) ? o : m)); return n.x >= c.x ? 1 : -1; }
    return c.x <= 0.5 ? 1 : -1;
  };
  const light = (ch) => ({ ...grade, ...(LIGHT[ch.light] || {}) });

  const fxList = (sc.fx || []).map((f) => (typeof f === 'string' ? { type: f } : f)).filter((f) => t >= (f.in ?? 0) && t < (f.out ?? dur));
  const has = (n) => fxList.find((f) => f.type === n);

  // fades: from black at the start unless `cut`, to black at the end unless the next scene cuts in
  const fin = sc.cut ? 0 : sc.fadeIn ?? 0.3, fout = sc.fadeOut ?? (sc.nextCut ? 0 : 0.3);
  const black = Math.max(fin ? 1 - t / fin : 0, fout ? 1 - (dur - t) / fout : 0, 0);

  const worldFilter = [grade.filter || '', inHit ? 'grayscale(1) contrast(4) invert(1)' : ''].join(' ').trim();
  const vig = has('vignette') ? [has('vignette').amount ?? 0.55, '0,0,0'] : grade.vignette != null ? (Array.isArray(grade.vignette) ? grade.vignette : [grade.vignette, '0,0,0']) : null;
  const fs = short ? 60 : 50;

  return (
    <AbsoluteFill style={{ background: '#000', overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `translate(${sx}px, ${sy}px)`, filter: worldFilter || undefined }}>
        {back.map((L, i) => <BgLayer key={'b' + i} L={L} cam={cam} W={W} H={H} files={files} />)}
        {has('rays') && <Rays t={t} W={W} H={H} o={has('rays')} />}
        {/* characters live on the depth-1 plane: they move and scale with the main background */}
        <div style={{ position: 'absolute', inset: 0, transform: `translate(${-cam.pan * W}px, ${-cam.tilt * H}px) scale(${1 + (cam.z - 1)})`, transformOrigin: `${cam.focus[0] * 100}% ${cam.focus[1] * 100}%` }}>
          {chars.filter((c) => c.visible).sort((p, q) => p.y - q.y || p.i - q.i).map((c) => {
            const { ch, P } = c;
            const lt = th - c.a;
            let op = ch.alpha ?? 1;
            const ap = ch.appear || 'fade';
            if (ap === 'fade') op *= clamp(lt / 0.3);
            if (ap === 'flicker' && lt < 0.8) op *= random(`fl${c.i}${Math.floor(lt * 20)}`) > 0.45 ? 1 : 0.1;
            const L = light(ch);
            let filter = (L.char || '') + (ch.silhouette ? ' brightness(0)' : rimShadow(L.rim, Math.max(1.5, c.px / 380)));
            if (ch.blur) filter += ` blur(${ch.blur}px)`;
            const shadowW = c.px * 0.28;
            return (
              <div key={c.i} style={{ position: 'absolute', left: c.x * W, top: c.y * H, opacity: op }}>
                {!P.ghost && ch.shadow !== false && (
                  <div style={{ position: 'absolute', left: -shadowW / 2, top: -shadowW * 0.09, width: shadowW, height: shadowW * 0.18, borderRadius: '50%', background: 'rgba(0,0,0,0.35)', filter: `blur(${c.px / 90}px)` }} />
                )}
                <div style={{ position: 'absolute', left: 0, top: 0, transform: `scaleX(${faceOf(c)})`, filter: filter.trim() || undefined }}>
                  <Puppet ch={ch} P={P} t={lt} px={c.px} travel={c.travel} />
                </div>
              </div>
            );
          })}
        </div>
        {front.map((L, i) => <BgLayer key={'f' + i} L={L} cam={cam} W={W} H={H} files={files} />)}
        {grade.overlay && <AbsoluteFill style={{ background: grade.overlay[0], mixBlendMode: grade.overlay[1] }} />}
        {['petals', 'leaves', 'dust', 'snow', 'rain', 'embers', 'fireflies'].map((k) => has(k) && <Particles key={k} t={th} W={W} H={H} kind={k} o={has(k)} />)}
        {has('speedlines') && <SpeedLines t={th} W={W} H={H} o={has('speedlines')} />}
        {has('bloom') && <Bloom amount={has('bloom').amount} W={W} />}
      </AbsoluteFill>
      {vig && <Vignette amount={vig[0]} color={vig[1]} />}
      {(has('grain') || sc.grade === 'horror' || sc.grade === 'flashback') && <Grain t={th} W={W} H={H} amount={(has('grain') || {}).amount} />}
      {has('bars') && <Bars t={t} H={H} size={has('bars').size} />}
      {sc.title && <Title sc={sc} t={t} W={W} H={H} accent={story.accent} />}
      {sc.caption && !sc.hideCaption && <Caption text={sc.caption} W={W} H={H} fs={fs} accent={story.accent} />}
      {flashA > 0 && <AbsoluteFill style={{ background: '#fff', opacity: flashA }} />}
      {black > 0 && <AbsoluteFill style={{ background: '#000', opacity: clamp(black) }} />}
    </AbsoluteFill>
  );
};

// anime title card: the text slides in behind an accent bar
const Title = ({ sc, t, W, H, accent = '#e0314b' }) => {
  const k = ease(t / 0.6), u = Math.min(W, H) / 1080;
  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', flexDirection: 'column' }}>
      <div style={{ width: 120 * u * k, height: 8 * u, background: accent, marginBottom: 26 * u }} />
      <div style={{ fontFamily: 'Segoe UI, Arial, sans-serif', fontWeight: 900, fontSize: 96 * u, color: '#fff', letterSpacing: 2 * u, textAlign: 'center', padding: `0 ${60 * u}px`, transform: `translateX(${(1 - k) * -40 * u}px)`, opacity: k, textShadow: `0 ${4 * u}px ${24 * u}px rgba(0,0,0,0.7)` }}>{sc.title}</div>
      {sc.subtitle && <div style={{ fontFamily: 'Segoe UI, Arial, sans-serif', fontWeight: 600, fontSize: 40 * u, color: '#fff', opacity: 0.85 * clamp((t - 0.3) / 0.5), marginTop: 18 * u, letterSpacing: 6 * u }}>{sc.subtitle}</div>}
    </AbsoluteFill>
  );
};

// subtitle-style text: white with a thick black outline; *word* is drawn in the accent colour
const Caption = ({ text, W, H, fs, accent = '#ffd84a' }) => {
  const u = Math.min(W, H) / 1080;
  const parts = String(text).split(/(\*[^*]+\*)/);
  return (
    <div style={{ position: 'absolute', left: W * 0.08, right: W * 0.08, bottom: H * (W > H ? 0.07 : 0.2), textAlign: 'center', fontFamily: 'Segoe UI, Arial, sans-serif', fontWeight: 800, fontSize: fs * u, lineHeight: 1.25, color: '#fff', WebkitTextStroke: `${8 * u}px #000`, paintOrder: 'stroke fill' }}>
      {parts.map((p, i) => (p.startsWith('*') ? <span key={i} style={{ color: accent }}>{p.slice(1, -1)}</span> : p))}
    </div>
  );
};

export const Anime = ({ story, rigs, bgs, images, audio }) => {
  const frame = useCurrentFrame();
  const { fps, width: W, height: H } = useVideoConfig();
  const t = frame / fps;
  const onTwos = story.onTwos !== false;
  let acc = 0;
  const seqs = story.scenes.map((sc, i) => {
    const from = Math.round(acc * fps);
    acc += sc.dur;
    const to = Math.round(acc * fps);
    return { sc: { ...sc, nextCut: !!(story.scenes[i + 1] || {}).cut }, from, len: Math.max(1, to - from), i };
  });
  const sub = (audio.subs || []).find((s) => t >= s.s && t < s.e);
  const u = Math.min(W, H) / 1080;
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {seqs.map(({ sc, from, len, i }) => (
        <Sequence key={i} from={from} durationInFrames={len}>
          <Scene sc={{ ...sc, hideCaption: !!(audio.subs && audio.subs.length) }} story={story} rigs={rigs} bgs={bgs} images={images} onTwos={onTwos} />
        </Sequence>
      ))}
      {sub && <Caption text={sub.text} W={W} H={H} fs={story.format === 'short' ? 60 : 50} accent={story.accent} />}
      {story.handle && (
        <div style={{ position: 'absolute', right: 34 * u, bottom: 28 * u, fontFamily: 'Segoe UI, Arial, sans-serif', fontWeight: 700, fontSize: 26 * u, color: 'rgba(255,255,255,0.5)' }}>{story.handle}</div>
      )}
      {audio.voice && <Audio src={staticFile(audio.voice)} />}
      {audio.music && <Audio src={staticFile(audio.music)} loop volume={audio.voice ? 0.22 : 0.6} />}
    </AbsoluteFill>
  );
};
