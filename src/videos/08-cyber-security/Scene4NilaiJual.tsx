import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { BottomSubtitleBar, CameraRig, ParallaxLayer, SfxCue } from '../../lib/motion-craft';
import { PhoneInHand } from './components/PhoneInHand';
import { PhoneVerifiedScreen } from './components/PhoneVerifiedScreen';
import { ShopBackdrop } from './components/ShopBackdrop';
import { ShopCounter } from './components/ShopCounter';
import {
  CYBER_FONTS as F,
  CYBER_S4_BEAT as B,
  CYBER_S4_DURATION,
  CYBER_S4_VO,
  CYBER_S4_WORDS,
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
const PHONE_CENTER_Y = SCREEN.y + SCREEN.h / 2 - 40;

export const Scene4NilaiJual: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const camAdvance = interpolate(frame, [0, CYBER_S4_DURATION - 1], [0, 1], clamp);
  const settle = interpolate(frame, [0, 90], [0.82, 0.94], clamp);

  const headT = interpolate(frame, [B.headline - 4, B.headline + 10], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const wordIn = (delay: number) =>
    spring({ frame: frame - B.headline - delay, fps, config: { damping: 15, stiffness: 160 } });
  const w1 = wordIn(0);
  const w2 = wordIn(7);

  return (
    <AbsoluteFill style={{ backgroundColor: '#2E2019', overflow: 'hidden' }}>
      <Audio src={staticFile(CYBER_S4_VO)} volume={1} />
      <SfxCue frame={B.test1Start} sfx="tick-soft" volume={0.1} />
      <SfxCue frame={B.test1Done} sfx="pop-in" volume={0.11} />
      <SfxCue frame={B.test2Start} sfx="tick-soft" volume={0.1} />
      <SfxCue frame={B.test2Done} sfx="pop-in" volume={0.11} />
      <SfxCue frame={B.test3Start} sfx="tick-soft" volume={0.1} />
      <SfxCue frame={B.test3Done} sfx="pop-in" volume={0.11} />
      <SfxCue frame={B.test4Start} sfx="tick-soft" volume={0.1} />
      <SfxCue frame={B.test4Done} sfx="pop-in" volume={0.11} />
      <SfxCue frame={B.ready} sfx="confirm-chime" volume={0.14} />
      <SfxCue frame={B.collapseStart} sfx="transition-whoosh-soft" volume={0.12} />
      <SfxCue frame={B.keyMoveEnd} sfx="confirm-glass" volume={0.13} />
      <SfxCue frame={B.modChat} sfx="click-soft" volume={0.09} />
      <SfxCue frame={B.modData} sfx="click-soft" volume={0.09} />
      <SfxCue frame={B.modOps} sfx="click-soft" volume={0.09} />
      <SfxCue frame={B.headline} sfx="impact-soft" volume={0.15} />

      <CameraRig
        durationInFrames={CYBER_S4_DURATION}
        waypoints={[
          cam(0, 1.18, PHONE_CENTER_X, PHONE_CENTER_Y - 10),
          cam(B.collapseStart, 1.24, PHONE_CENTER_X, PHONE_CENTER_Y - 18),
          cam(B.modOps, 1.3, PHONE_CENTER_X, PHONE_CENTER_Y - 26),
          cam(CYBER_S4_DURATION - 1, 1.34, PHONE_CENTER_X, PHONE_CENTER_Y - 30),
        ]}
      >
        <ParallaxLayer depth={-0.12} style={{ filter: `blur(${5.5 + camAdvance * 1.5}px)` }}>
          <ShopBackdrop />
        </ParallaxLayer>
        <ParallaxLayer depth={0} style={{ filter: `blur(${2 + camAdvance * 1.5}px)` }}>
          <ShopCounter />
        </ParallaxLayer>
        <AbsoluteFill>
          <PhoneInHand settle={settle}>
            <PhoneVerifiedScreen />
          </PhoneInHand>
        </AbsoluteFill>
      </CameraRig>

      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          background: 'radial-gradient(ellipse 80% 70% at 50% 50%, rgba(0,0,0,0) 55%, rgba(20,10,4,0.45) 100%)',
        }}
      />

      {headT > 0 && (
        <>
          <AbsoluteFill
            style={{
              opacity: headT,
              background:
                'linear-gradient(180deg, rgba(7,13,26,0.52) 0%, rgba(7,13,26,0.85) 32%, rgba(7,13,26,0.88) 56%, rgba(7,13,26,0.64) 100%)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: 60,
              right: 60,
              top: 660,
              textAlign: 'center',
              fontFamily: F.heading,
              fontWeight: 800,
              fontSize: 88,
              lineHeight: 1.08,
              letterSpacing: -2,
              textShadow: '0 10px 40px rgba(0,0,0,0.65)',
            }}
          >
            <div style={{ color: '#FFFFFF', opacity: w1, transform: `translate3d(0, ${(1 - w1) * 50}px, 0)` }}>
              Lolos uji testing
            </div>
            <div style={{ color: '#FB923C', opacity: w2, transform: `translate3d(0, ${(1 - w2) * 50}px, 0)` }}>
              dan keamanan
            </div>
          </div>
        </>
      )}

      <BottomSubtitleBar
        words={CYBER_S4_WORDS}
        stylePreset={CYBER_SUB_PRESET}
        fontSize={40}
        bottomOffset={330}
        maxWordsPerLine={5}
      />
    </AbsoluteFill>
  );
};
