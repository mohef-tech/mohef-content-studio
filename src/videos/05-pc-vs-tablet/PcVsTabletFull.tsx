import React from 'react';
import { AbsoluteFill, Easing, interpolate, Sequence, useCurrentFrame } from 'remotion';
import {
  PALETTE,
  PC_VS_TAB_FPS,
  PC_VS_TAB_HEIGHT,
  PC_VS_TAB_S1_DURATION,
  PC_VS_TAB_WIDTH,
} from './constants';
import { Scene1OpeningVs } from './Scene1OpeningVs';
import { PC_VS_TAB_S2_DURATION } from './scene2Constants';
import { Scene2Rounds12 } from './Scene2Rounds12';
import { PC_VS_TAB_S3_DURATION } from './scene3Constants';
import { Scene3Rounds34 } from './Scene3Rounds34';
import { PC_VS_TAB_S4_DURATION } from './scene4Constants';
import { Scene4Round5Conclusion } from './Scene4Round5Conclusion';
import { PC_VS_TAB_S5_DURATION } from './scene5Constants';
import { Scene5ClosingCta } from './Scene5ClosingCta';

export const PC_VS_TAB_FULL_FPS = PC_VS_TAB_FPS;
export const PC_VS_TAB_FULL_WIDTH = PC_VS_TAB_WIDTH;
export const PC_VS_TAB_FULL_HEIGHT = PC_VS_TAB_HEIGHT;

const OVERLAP = 5;
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const ease = Easing.inOut(Easing.cubic);

const SCENES: { id: string; duration: number; Component: React.FC }[] = [
  { id: 's1', duration: PC_VS_TAB_S1_DURATION, Component: Scene1OpeningVs },
  { id: 's2', duration: PC_VS_TAB_S2_DURATION, Component: Scene2Rounds12 },
  { id: 's3', duration: PC_VS_TAB_S3_DURATION, Component: Scene3Rounds34 },
  { id: 's4', duration: PC_VS_TAB_S4_DURATION, Component: Scene4Round5Conclusion },
  { id: 's5', duration: PC_VS_TAB_S5_DURATION, Component: Scene5ClosingCta },
];

const STARTS = SCENES.reduce<number[]>((acc, _, idx) => {
  if (idx === 0) return [0];
  return [...acc, acc[idx - 1] + SCENES[idx - 1].duration - OVERLAP];
}, []);

export const PC_VS_TAB_FULL_DURATION =
  STARTS[STARTS.length - 1] + SCENES[SCENES.length - 1].duration;

const SceneBridge: React.FC<{ hasIn: boolean; children: React.ReactNode }> = ({
  hasIn,
  children,
}) => {
  const f = useCurrentFrame();
  const opacity = hasIn ? interpolate(f, [0, OVERLAP], [0, 1], { ...clamp, easing: ease }) : 1;
  return <AbsoluteFill style={{ opacity }}>{children}</AbsoluteFill>;
};

export const PcVsTabletFull: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: PALETTE.concreteLight }}>
    {SCENES.map(({ id, duration, Component }, idx) => (
      <Sequence key={id} from={STARTS[idx]} durationInFrames={duration}>
        <SceneBridge hasIn={idx > 0}>
          <Component />
        </SceneBridge>
      </Sequence>
    ))}
  </AbsoluteFill>
);
