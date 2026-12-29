import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import { Scene1Hook } from './Scene1Hook';
import { Scene2Repetition } from './Scene2Repetition';
import { Scene3Pairing } from './Scene3Pairing';
import { Scene4Transfer } from './Scene4Transfer';
import { Scene5Clipboard } from './Scene5Clipboard';
import { Scene6EndCard } from './Scene6EndCard';
import { BGM_PATH, LINMOH_PALETTE as P } from './theme';
import {
  LINMOH_DURATIONS,
  LINMOH_FPS,
  LINMOH_FULL_DURATION,
  LINMOH_HEIGHT,
  LINMOH_OVERLAP,
  LINMOH_STARTS,
  LINMOH_WIDTH,
} from './timeline';

export const LINMOH_FULL_FPS = LINMOH_FPS;
export const LINMOH_FULL_WIDTH = LINMOH_WIDTH;
export const LINMOH_FULL_HEIGHT = LINMOH_HEIGHT;
export { LINMOH_FULL_DURATION };

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const ease = Easing.inOut(Easing.cubic);

const SCENES: { id: string; duration: number; Component: React.FC }[] = [
  { id: 's1', duration: LINMOH_DURATIONS.s1, Component: Scene1Hook },
  { id: 's2', duration: LINMOH_DURATIONS.s2, Component: Scene2Repetition },
  { id: 's3', duration: LINMOH_DURATIONS.s3, Component: Scene3Pairing },
  { id: 's4', duration: LINMOH_DURATIONS.s4, Component: Scene4Transfer },
  { id: 's5', duration: LINMOH_DURATIONS.s5, Component: Scene5Clipboard },
  { id: 's6', duration: LINMOH_DURATIONS.s6, Component: Scene6EndCard },
];

const SceneBridge: React.FC<{ hasIn: boolean; children: React.ReactNode }> = ({
  hasIn,
  children,
}) => {
  const f = useCurrentFrame();
  const opacity = hasIn
    ? interpolate(f, [0, LINMOH_OVERLAP], [0, 1], { ...clamp, easing: ease })
    : 1;
  return <AbsoluteFill style={{ opacity }}>{children}</AbsoluteFill>;
};

export const LinMohFull: React.FC = () => {
  const fadeInFrames = Math.round(LINMOH_FPS * 0.6);
  const fadeOutFrames = Math.round(LINMOH_FPS * 1.4);

  return (
    <AbsoluteFill style={{ backgroundColor: P.navyBg }}>
      {/* Musik latar bawaan proyek dengan volume jauh di bawah voice-over */}
      <Audio
        src={staticFile(BGM_PATH)}
        loop
        volume={(f) => {
          const fadeIn = Math.min(1, f / Math.max(1, fadeInFrames));
          const rem = LINMOH_FULL_DURATION - f;
          const fadeOut = Math.min(1, rem / Math.max(1, fadeOutFrames));
          return 0.065 * fadeIn * fadeOut;
        }}
      />

      {SCENES.map(({ id, duration, Component }, idx) => (
        <Sequence key={id} from={LINMOH_STARTS[idx]} durationInFrames={duration}>
          <SceneBridge hasIn={idx > 0}>
            <Component />
          </SceneBridge>
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
