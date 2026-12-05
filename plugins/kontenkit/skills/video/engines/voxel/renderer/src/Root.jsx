import { Composition } from 'remotion';
import { Voxel } from './Voxel.jsx';

// Props come from render.mjs: the story, audio paths, parsed subtitles and the voice loudness
// per frame (for mouth movement). `format: 'short'` is 1080x1920, `'yt'` is 1920x1080.
export const SIZE = { yt: [1920, 1080], short: [1080, 1920] };

export const Root = () => (
  <Composition
    id="Voxel"
    component={Voxel}
    width={1080}
    height={1920}
    fps={30}
    durationInFrames={90}
    defaultProps={{ story: { format: 'short', cast: {}, scenes: [{ dur: 3, set: 'kamar', title: 'JUDUL' }] }, audio: {} }}
    calculateMetadata={({ props }) => {
      const S = props.story;
      const fps = S.fps || 30;
      const [width, height] = SIZE[S.format] || SIZE.short;
      const total = S.scenes.reduce((a, s) => a + s.dur, 0);
      return { fps, width, height, durationInFrames: Math.max(1, Math.round(total * fps)) };
    }}
  />
);
