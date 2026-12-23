import React from 'react';
import { AbsoluteFill, Easing, interpolate, Sequence, useCurrentFrame } from 'remotion';
import { SHOP_PALETTE as P } from './world/palette';
import { Scene1WebVsIgWa } from './Scene1WebVsIgWa';
import { FPS, HEIGHT, S1_DURATION, WIDTH } from './scene1Timeline';
import { Scene2WebVsIgWa } from './Scene2WebVsIgWa';
import { S2_DURATION } from './scene2Timeline';
import { Scene3WebVsIgWa } from './Scene3WebVsIgWa';
import { S3_DURATION } from './scene3Timeline';
import { Scene4WebVsIgWa } from './Scene4WebVsIgWa';
import { S4_DURATION } from './scene4Timeline';
import { Scene5WebVsIgWa } from './Scene5WebVsIgWa';
import { S5_DURATION } from './scene5Timeline';

export const WEB_IGWA_FULL_FPS = FPS;
export const WEB_IGWA_FULL_WIDTH = WIDTH;
export const WEB_IGWA_FULL_HEIGHT = HEIGHT;

const OVERLAP = 10;
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const ease = Easing.inOut(Easing.cubic);

const SCENES: {
  id: string;
  duration: number;
  slidePx: number;
  Component: React.FC;
}[] = [
  { id: 's1', duration: S1_DURATION, slidePx: 0, Component: Scene1WebVsIgWa },
  { id: 's2', duration: S2_DURATION, slidePx: 0, Component: Scene2WebVsIgWa },
  { id: 's3', duration: S3_DURATION, slidePx: 96, Component: Scene3WebVsIgWa },
  { id: 's4', duration: S4_DURATION, slidePx: 96, Component: Scene4WebVsIgWa },
  { id: 's5', duration: S5_DURATION, slidePx: 0, Component: Scene5WebVsIgWa },
];

export const WEB_IGWA_STARTS = SCENES.reduce<number[]>((acc, _, idx) => {
  if (idx === 0) return [0];
  return [...acc, acc[idx - 1] + SCENES[idx - 1].duration - OVERLAP];
}, []);

export const WEB_IGWA_FULL_DURATION =
  WEB_IGWA_STARTS[WEB_IGWA_STARTS.length - 1] + SCENES[SCENES.length - 1].duration;

const SceneBridge: React.FC<{
  hasIn: boolean;
  slidePx: number;
  children: React.ReactNode;
}> = ({ hasIn, slidePx, children }) => {
  const f = useCurrentFrame();
  const t = hasIn ? interpolate(f, [0, OVERLAP], [0, 1], { ...clamp, easing: ease }) : 1;
  const tx = hasIn && slidePx !== 0 ? (1 - t) * slidePx : 0;
  return (
    <AbsoluteFill
      style={{
        opacity: t,
        transform: tx !== 0 ? `translate3d(${tx}px, 0, 0)` : undefined,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

export const WebsiteVsIgWaFull: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: P.creamWall }}>
    {SCENES.map(({ id, duration, slidePx, Component }, idx) => (
      <Sequence key={id} from={WEB_IGWA_STARTS[idx]} durationInFrames={duration}>
        <SceneBridge hasIn={idx > 0} slidePx={slidePx}>
          <Component />
        </SceneBridge>
      </Sequence>
    ))}
  </AbsoluteFill>
);
