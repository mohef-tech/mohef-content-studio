import React from 'react';
import { AbsoluteFill, Easing, interpolate, Sequence, useCurrentFrame } from 'remotion';
import { KOMPUTER_LEMOT_S1_DURATION, Scene1HookKasir } from './Scene1HookKasir';
import { KOMPUTER_LEMOT_S2_DURATION, Scene2MasalahKasir } from './Scene2MasalahKasir';
import { KOMPUTER_LEMOT_S3_DURATION, Scene3AkarMasalah } from './Scene3AkarMasalah';
import { KOMPUTER_LEMOT_S4_DURATION, Scene4PerawatanHasil } from './Scene4PerawatanHasil';
import { KOMPUTER_LEMOT_S5_DURATION, Scene5TanyaPenonton } from './Scene5TanyaPenonton';
import { KOMPUTER_LEMOT_S6_DURATION, Scene6CtaEndCard } from './Scene6CtaEndCard';

export const KOMPUTER_LEMOT_FULL_FPS = 30;
export const KOMPUTER_LEMOT_FULL_WIDTH = 1080;
export const KOMPUTER_LEMOT_FULL_HEIGHT = 1920;

const OVERLAP = 8;
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const ease = Easing.inOut(Easing.cubic);

const SCENES: { id: string; duration: number; Component: React.FC }[] = [
  { id: 's1', duration: KOMPUTER_LEMOT_S1_DURATION, Component: Scene1HookKasir },
  { id: 's2', duration: KOMPUTER_LEMOT_S2_DURATION, Component: Scene2MasalahKasir },
  { id: 's3', duration: KOMPUTER_LEMOT_S3_DURATION, Component: Scene3AkarMasalah },
  { id: 's4', duration: KOMPUTER_LEMOT_S4_DURATION, Component: Scene4PerawatanHasil },
  { id: 's5', duration: KOMPUTER_LEMOT_S5_DURATION, Component: Scene5TanyaPenonton },
  { id: 's6', duration: KOMPUTER_LEMOT_S6_DURATION, Component: Scene6CtaEndCard },
];

const STARTS = SCENES.reduce<number[]>((acc, _, idx) => {
  if (idx === 0) return [0];
  return [...acc, acc[idx - 1] + SCENES[idx - 1].duration - OVERLAP];
}, []);

export const KOMPUTER_LEMOT_FULL_DURATION =
  STARTS[STARTS.length - 1] + SCENES[SCENES.length - 1].duration;

const SceneBridge: React.FC<{ hasIn: boolean; children: React.ReactNode }> = ({ hasIn, children }) => {
  const f = useCurrentFrame();
  const opacity = hasIn ? interpolate(f, [0, OVERLAP], [0, 1], { ...clamp, easing: ease }) : 1;
  return <AbsoluteFill style={{ opacity }}>{children}</AbsoluteFill>;
};

export const KomputerLemotFull: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: '#E6DDD0' }}>
    {SCENES.map(({ id, duration, Component }, idx) => (
      <Sequence key={id} from={STARTS[idx]} durationInFrames={duration}>
        <SceneBridge hasIn={idx > 0}>
          <Component />
        </SceneBridge>
      </Sequence>
    ))}
  </AbsoluteFill>
);
