import { Composition } from 'remotion';
import { Anime } from './Anime.jsx';

// Props come from render.mjs: the story plus everything it resolved on disk (puppet rigs,
// background and image paths with their pixel sizes, audio, parsed subtitles).
// `format: 'yt'` is 1920x1080 (YouTube), `'short'` is 1080x1920 (Reels/TikTok/Shorts).
export const SIZE = { yt: [1920, 1080], short: [1080, 1920] };

export const Root = () => (
  <Composition
    id="Anime"
    component={Anime}
    width={1920}
    height={1080}
    fps={30}
    durationInFrames={90}
    defaultProps={{ story: { format: 'yt', scenes: [{ dur: 3, title: 'JUDUL' }] }, rigs: {}, bgs: {}, images: {}, audio: {} }}
    calculateMetadata={({ props }) => {
      const S = props.story;
      const fps = S.fps || 30;
      const [width, height] = SIZE[S.format] || SIZE.yt;
      const total = S.scenes.reduce((a, s) => a + s.dur, 0);
      return { fps, width, height, durationInFrames: Math.max(1, Math.round(total * fps)) };
    }}
  />
);
