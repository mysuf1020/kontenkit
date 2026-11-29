import { Composition } from 'remotion';
import { Main } from './Main.jsx';

const FPS = 30;

// Props come from render3d.mjs. The composition is the 2D video's length plus the end card.
export const Root = () => (
  <Composition
    id="Horror3D"
    component={Main}
    width={1080}
    height={1920}
    fps={FPS}
    durationInFrames={FPS * 10}
    defaultProps={{ video: 'in.mp4', videoSec: 10, title: 'JUDUL', env: 'corridor', accent: '#c4161c', handle: '@seremdikit', introSec: 3.2, endSec: 2.5, seed: 1 }}
    calculateMetadata={({ props }) => ({ durationInFrames: Math.ceil((props.videoSec + props.endSec) * FPS) })}
  />
);
