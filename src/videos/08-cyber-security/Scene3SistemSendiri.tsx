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
import { PhoneControlScreen } from './components/PhoneControlScreen';
import { PhoneInHand } from './components/PhoneInHand';
import { ShopBackdrop } from './components/ShopBackdrop';
import { ShopCounter } from './components/ShopCounter';
import {
  CYBER_FONTS as F,
  CYBER_S3_BEAT as B,
  CYBER_S3_DURATION,
  CYBER_S3_VO,
  CYBER_S3_WORDS,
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

export const Scene3SistemSendiri: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const focusBlur = interpolate(frame, [B.transitionStart, B.transitionEnd + 24], [0, 1], clamp);
  const settle = interpolate(frame, [B.transitionStart - 10, B.transitionEnd], [0.15, 0.85], clamp);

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
      <Audio src={staticFile(CYBER_S3_VO)} volume={1} />
      <SfxCue frame={B.waStart} sfx="transition-swipe" volume={0.12} />
      <SfxCue frame={B.controlHighlight} sfx="tick-soft" volume={0.12} />
      <SfxCue frame={B.transitionStart} sfx="transition-whoosh-soft" volume={0.14} />
      <SfxCue frame={B.moveChat} sfx="pop-in" volume={0.12} />
      <SfxCue frame={B.moveData} sfx="pop-in" volume={0.12} />
      <SfxCue frame={B.moveOps} sfx="pop-in" volume={0.12} />
      <SfxCue frame={B.keyTransferEnd - 4} sfx="confirm-chime" volume={0.14} />
      <SfxCue frame={B.headline} sfx="impact-soft" volume={0.16} />

      <CameraRig
        durationInFrames={CYBER_S3_DURATION}
        waypoints={[
          cam(0, 1.0, 540, 960),
          cam(B.transitionStart, 1.03, 540, 940),
          cam(B.transitionEnd + 16, 1.14, PHONE_CENTER_X, PHONE_CENTER_Y),
          cam(CYBER_S3_DURATION - 1, 1.2, PHONE_CENTER_X, PHONE_CENTER_Y - 12),
        ]}
      >
        <ParallaxLayer depth={-0.12} style={{ filter: `blur(${2.5 + focusBlur * 3.5}px)` }}>
          <ShopBackdrop />
        </ParallaxLayer>
        <ParallaxLayer depth={0} style={{ filter: focusBlur > 0 ? `blur(${focusBlur * 2}px)` : undefined }}>
          <ShopCounter />
        </ParallaxLayer>
        <AbsoluteFill>
          <PhoneInHand settle={settle}>
            <PhoneControlScreen />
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
                'linear-gradient(180deg, rgba(7,13,26,0.52) 0%, rgba(7,13,26,0.84) 32%, rgba(7,13,26,0.88) 56%, rgba(7,13,26,0.64) 100%)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: 70,
              right: 70,
              top: 660,
              textAlign: 'center',
              fontFamily: F.heading,
              fontWeight: 800,
              fontSize: 94,
              lineHeight: 1.08,
              letterSpacing: -2,
              textShadow: '0 10px 40px rgba(0,0,0,0.65)',
            }}
          >
            <div style={{ color: '#FFFFFF', opacity: w1, transform: `translate3d(0, ${(1 - w1) * 50}px, 0)` }}>
              Pindah ke
            </div>
            <div style={{ color: '#FB923C', opacity: w2, transform: `translate3d(0, ${(1 - w2) * 50}px, 0)` }}>
              sistem sendiri
            </div>
          </div>
        </>
      )}

      <BottomSubtitleBar
        words={CYBER_S3_WORDS}
        stylePreset={CYBER_SUB_PRESET}
        fontSize={40}
        bottomOffset={330}
        maxWordsPerLine={5}
      />
    </AbsoluteFill>
  );
};
