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
import { Scene1MendeleyHook } from './Scene1MendeleyHook';
import { Scene2MendeleyInstall } from './Scene2MendeleyInstall';
import { Scene3MendeleyAddEntry } from './Scene3MendeleyAddEntry';
import { Scene4MendeleyCite } from './Scene4MendeleyCite';
import { Scene5MendeleyInsert } from './Scene5MendeleyInsert';
import { Scene6MendeleyBibliography } from './Scene6MendeleyBibliography';
import {
  JAGONELITI_PALETTE as P,
  JAGONELITI_S1_BGM,
  JAGONELITI_S1_DURATION,
} from './timeline';
import { JAGONELITI_S2_DURATION } from './scene2Timeline';
import { JAGONELITI_S3_DURATION } from './scene3Timeline';
import { JAGONELITI_S4_DURATION } from './scene4Timeline';
import { JAGONELITI_S5_DURATION } from './scene5Timeline';
import { JAGONELITI_S6_DURATION } from './scene6Timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const ease = Easing.inOut(Easing.cubic);

// Smooth overlap for screen switches; seamless 0-frame cut where the exact same app continues
const OVERLAPS = [0, 10, 8, 0, 0, 0] as const;

const SCENES: {
  id: string;
  duration: number;
  overlapIn: number;
  Component: React.FC<{ includeBgm?: boolean }>;
}[] = [
  { id: 's1', duration: JAGONELITI_S1_DURATION, overlapIn: OVERLAPS[0], Component: Scene1MendeleyHook },
  { id: 's2', duration: JAGONELITI_S2_DURATION, overlapIn: OVERLAPS[1], Component: Scene2MendeleyInstall },
  { id: 's3', duration: JAGONELITI_S3_DURATION, overlapIn: OVERLAPS[2], Component: Scene3MendeleyAddEntry },
  { id: 's4', duration: JAGONELITI_S4_DURATION, overlapIn: OVERLAPS[3], Component: Scene4MendeleyCite },
  { id: 's5', duration: JAGONELITI_S5_DURATION, overlapIn: OVERLAPS[4], Component: Scene5MendeleyInsert },
  { id: 's6', duration: JAGONELITI_S6_DURATION, overlapIn: OVERLAPS[5], Component: Scene6MendeleyBibliography },
];

const SCENE_STARTS: number[] = (() => {
  const starts: number[] = [];
  let cursor = 0;
  for (let i = 0; i < SCENES.length; i++) {
    cursor -= SCENES[i].overlapIn;
    starts.push(cursor);
    cursor += SCENES[i].duration;
  }
  return starts;
})();

export const JAGONELITI_FULL_DURATION =
  SCENE_STARTS[SCENES.length - 1] + SCENES[SCENES.length - 1].duration;

const SceneBridge: React.FC<{ fadeInFrames: number; children: React.ReactNode }> = ({
  fadeInFrames,
  children,
}) => {
  const frame = useCurrentFrame();
  const opacity =
    fadeInFrames > 0
      ? interpolate(frame, [0, fadeInFrames], [0, 1], { ...clamp, easing: ease })
      : 1;
  return <AbsoluteFill style={{ opacity }}>{children}</AbsoluteFill>;
};

export const JagoNelitiMendeleyFull: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: P.tealDark }}>
      <Audio
        src={staticFile(JAGONELITI_S1_BGM)}
        loop
        volume={(f) => {
          const fadeIn = Math.min(1, f / 45);
          const fadeOut = Math.min(1, Math.max(0, JAGONELITI_FULL_DURATION - f) / 90);
          return 0.085 * fadeIn * fadeOut;
        }}
      />

      {SCENES.map(({ id, duration, overlapIn, Component }, idx) => (
        <Sequence key={id} from={SCENE_STARTS[idx]} durationInFrames={duration}>
          <SceneBridge fadeInFrames={overlapIn}>
            <Component includeBgm={false} />
          </SceneBridge>
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
