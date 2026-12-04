import { AbsoluteFill, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { Dust, World } from './World3D.jsx';

// The 2D engine burns subtitles from about y=1500 down. 3D layers fade out above that band so
// the subtitles stay readable; the end card has no subtitles and uses the full frame.
const SUB_TOP = 1430;
const bandMask = `linear-gradient(to bottom, #000 0px, #000 ${SUB_TOP - 140}px, transparent ${SUB_TOP}px, transparent 1790px, #000 1870px)`;
const FONT = '"Arial Black", "Segoe UI Black", Impact, sans-serif';

const Title = ({ title, subtitle, accent, frames }) => {
  const frame = useCurrentFrame();
  const inT = interpolate(frame, [6, 22], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const glitch = frame > 26 && frame % 23 < 2 ? 6 : 0;
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', paddingBottom: 260 }}>
      <div style={{ width: 120 * inT, height: 8, background: accent, marginBottom: 30 }} />
      <div style={{
        fontFamily: FONT, fontSize: title.length > 18 ? 92 : 118, lineHeight: 1.02, color: '#f3f1ea', textAlign: 'center',
        padding: '0 70px', letterSpacing: interpolate(inT, [0, 1], [14, 2]), opacity: inT,
        transform: `translateX(${glitch}px) scale(${interpolate(frame, [0, frames], [1.08, 1])})`,
        textShadow: '0 6px 30px rgba(0,0,0,0.85)', textTransform: 'uppercase',
      }}>{title}</div>
      {subtitle ? (
        <div style={{ marginTop: 34, fontFamily: 'Segoe UI, Arial, sans-serif', fontWeight: 600, fontSize: 44, letterSpacing: 8, color: '#bdb9ae', opacity: interpolate(frame, [20, 34], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }), textTransform: 'uppercase' }}>{subtitle}</div>
      ) : null}
    </AbsoluteFill>
  );
};

const Intro = ({ env, ghost, seed, title, subtitle, accent, introF }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const out = interpolate(frame, [introF - 14, introF], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ opacity: out, maskImage: bandMask, WebkitMaskImage: bandMask }}>
      <ThreeCanvas width={width} height={height} camera={{ fov: 55, near: 0.05, far: 120 }}>
        <World env={env} frames={introF} ghost={ghost} seed={seed} />
      </ThreeCanvas>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 45%, transparent 45%, rgba(0,0,0,0.7) 100%)' }} />
      <Title title={title} subtitle={subtitle} accent={accent} frames={introF} />
    </AbsoluteFill>
  );
};

const EndCard = ({ env, ghost, seed, handle, accent, endF }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const inT = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ background: '#000', opacity: inT }}>
      <AbsoluteFill style={{ opacity: 0.45 }}>
        <ThreeCanvas width={width} height={height} camera={{ fov: 55, near: 0.05, far: 120 }}>
          <World env={env} frames={endF * 3} ghost={ghost} seed={seed + 1} />
        </ThreeCanvas>
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', gap: 26 }}>
        <div style={{ width: 90, height: 6, background: accent }} />
        <div style={{ fontFamily: FONT, fontSize: 84, color: '#f3f1ea' }}>{handle}</div>
        <div style={{ fontFamily: 'Segoe UI, Arial, sans-serif', fontWeight: 600, fontSize: 46, color: '#c9c6bd' }}>Follow buat cerita seram tiap hari</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const Main = (p) => {
  const { fps, width, height } = useVideoConfig();
  const introF = Math.round(p.introSec * fps);
  const videoF = Math.round(p.videoSec * fps);
  const endF = Math.round(p.endSec * fps);
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Sequence durationInFrames={videoF}>
        <OffthreadVideo src={staticFile(p.video)} />
      </Sequence>
      <Sequence from={introF - 12} durationInFrames={videoF - introF + 12} name="dust">
        <AbsoluteFill style={{ maskImage: bandMask, WebkitMaskImage: bandMask, opacity: 0.5 }}>
          <ThreeCanvas width={width} height={height} gl={{ alpha: true }} camera={{ fov: 50, position: [0, 0, 6] }}>
            <Dust seed={p.seed} />
          </ThreeCanvas>
        </AbsoluteFill>
      </Sequence>
      <Sequence durationInFrames={introF} name="intro 3D">
        <Intro {...p} introF={introF} />
      </Sequence>
      <Sequence from={videoF} durationInFrames={endF} name="end card">
        <EndCard {...p} endF={endF} />
      </Sequence>
    </AbsoluteFill>
  );
};
