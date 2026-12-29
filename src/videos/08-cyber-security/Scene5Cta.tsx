import React from 'react';
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { BottomSubtitleBar, CameraRig, ParallaxLayer, SfxCue } from '../../lib/motion-craft';
import { EndCardFull } from './components/EndCardFull';
import { PhoneCalmDashboardScreen } from './components/PhoneCalmDashboardScreen';
import { PhoneInHand } from './components/PhoneInHand';
import { QuestionPollCard } from './components/QuestionPollCard';
import { ShopBackdrop } from './components/ShopBackdrop';
import { ShopCounter } from './components/ShopCounter';
import {
  CYBER_S5_BEAT as B,
  CYBER_S5_DURATION,
  CYBER_S5_VO,
  CYBER_S5_WORDS,
  CYBER_SUB_PRESET,
  SCREEN,
} from './timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const cam = (frame: number, s: number, px: number, py: number): [number, number, number, number] => [
  frame,
  s,
  540 - s * px,
  960 - s * py,
];

const PHONE_CENTER_X = SCREEN.x + SCREEN.w / 2;
const PHONE_CENTER_Y = SCREEN.y + SCREEN.h / 2 - 20;

export const Scene5Cta: React.FC = () => {
  const frame = useCurrentFrame();

  const settle = interpolate(frame, [0, 60, B.dashboardHold], [0.85, 0.92, 0.96], clamp);
  const bgBlur = interpolate(frame, [0, B.cardIn + 10, B.cardOut, B.dashboardHold + 10], [3.5, 6.0, 6.0, 3.8], clamp);

  return (
    <AbsoluteFill style={{ backgroundColor: '#2E2019', overflow: 'hidden' }}>
      <Audio src={staticFile(CYBER_S5_VO)} volume={1} />
      <SfxCue frame={B.cardIn} sfx="pop-in" volume={0.11} />
      <SfxCue frame={B.optSame} sfx="tick-soft" volume={0.1} />
      <SfxCue frame={B.optDiff} sfx="tick-soft" volume={0.1} />
      <SfxCue frame={B.commentCue} sfx="click-soft" volume={0.1} />
      <SfxCue frame={B.cardOut} sfx="transition-swipe" volume={0.1} />
      <SfxCue frame={B.endCardStart} sfx="transition-whoosh-soft" volume={0.12} />
      <SfxCue frame={B.endCardSettled} sfx="confirm-chime" volume={0.12} />

      <CameraRig
        durationInFrames={CYBER_S5_DURATION}
        waypoints={[
          cam(0, 1.0, 540, 960),
          cam(B.cardOut, 1.03, 540, 945),
          cam(B.dashboardHold + 20, 1.08, PHONE_CENTER_X, PHONE_CENTER_Y - 15),
          cam(CYBER_S5_DURATION - 1, 1.1, PHONE_CENTER_X, PHONE_CENTER_Y - 20),
        ]}
      >
        <ParallaxLayer depth={-0.12} style={{ filter: `blur(${bgBlur}px)` }}>
          <ShopBackdrop />
        </ParallaxLayer>
        <ParallaxLayer depth={0} style={{ filter: `blur(${Math.max(0, bgBlur - 2.5)}px)` }}>
          <ShopCounter />
        </ParallaxLayer>
        <AbsoluteFill>
          <PhoneInHand settle={settle}>
            <PhoneCalmDashboardScreen />
          </PhoneInHand>
        </AbsoluteFill>
      </CameraRig>

      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          background: 'radial-gradient(ellipse 80% 70% at 50% 50%, rgba(0,0,0,0) 55%, rgba(20,10,4,0.42) 100%)',
        }}
      />

      <QuestionPollCard />
      <EndCardFull />

      <BottomSubtitleBar
        words={CYBER_S5_WORDS}
        stylePreset={CYBER_SUB_PRESET}
        fontSize={40}
        bottomOffset={330}
        maxWordsPerLine={5}
      />
    </AbsoluteFill>
  );
};
