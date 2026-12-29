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
import { LoginScreens } from './components/LoginScreens';
import { PhoneInHand, TapFinger } from './components/PhoneInHand';
import { ShopBackdrop } from './components/ShopBackdrop';
import { ShopCounter } from './components/ShopCounter';
import {
  CYBER_FONTS as F,
  CYBER_S1_BEAT as B,
  CYBER_S1_DURATION,
  CYBER_S1_VO,
  CYBER_S1_WORDS,
  CYBER_SUB_PRESET,
  PASS_FIELD,
  PASS_FIELD_WORLD,
  SCREEN,
} from './timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const cam = (frame: number, s: number, px: number, py: number): [number, number, number, number] => [
  frame,
  s,
  540 - s * px,
  960 - s * py,
];

const TAP_POINT = { x: SCREEN.x + SCREEN.w - PASS_FIELD.inset - 70, y: PASS_FIELD_WORLD.y };

export const Scene1PasswordSama: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const zoomT = interpolate(frame, [B.zoomStart, B.zoomEnd], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });

  const headT = interpolate(frame, [B.headline - 4, B.headline + 10], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const wordIn = (delay: number) =>
    spring({ frame: frame - B.headline - delay, fps, config: { damping: 15, stiffness: 160 } });
  const w1 = wordIn(0);
  const w2 = wordIn(6);

  return (
    <AbsoluteFill style={{ backgroundColor: '#2E2019', overflow: 'hidden' }}>
      <Audio src={staticFile(CYBER_S1_VO)} volume={1} />
      <SfxCue frame={B.whatsapp} sfx="transition-swipe" volume={0.12} />
      <SfxCue frame={B.email} sfx="transition-swipe" volume={0.12} />
      <SfxCue frame={B.kasir} sfx="transition-swipe" volume={0.12} />
      <SfxCue frame={B.tap} sfx="click-soft" volume={0.2} />
      <SfxCue frame={B.zoomStart} sfx="transition-whoosh-soft" volume={0.12} />
      <SfxCue frame={B.emphasize} sfx="tick-soft" volume={0.18} />
      <SfxCue frame={B.headline} sfx="impact-soft" volume={0.18} />

      <CameraRig
        durationInFrames={CYBER_S1_DURATION}
        waypoints={[
          cam(0, 1, 540, 960),
          cam(B.zoomStart, 1.1, 540, 950),
          cam(B.zoomEnd, 1.85, PASS_FIELD_WORLD.x, PASS_FIELD_WORLD.y),
          cam(CYBER_S1_DURATION - 1, 1.92, PASS_FIELD_WORLD.x, PASS_FIELD_WORLD.y),
        ]}
      >
        <ParallaxLayer depth={-0.12} style={{ filter: `blur(${2.5 + zoomT * 6}px)` }}>
          <ShopBackdrop />
        </ParallaxLayer>
        <ParallaxLayer depth={0} style={{ filter: zoomT > 0 ? `blur(${zoomT * 4}px)` : undefined }}>
          <ShopCounter />
        </ParallaxLayer>
        <AbsoluteFill>
          <PhoneInHand
            settle={zoomT}
            overlay={<TapFinger x={TAP_POINT.x} y={TAP_POINT.y} enter={B.tap - 14} action={B.tap} exit={B.tap + 20} />}
          >
            <LoginScreens />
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
                'linear-gradient(180deg, rgba(8,6,10,0.86) 0%, rgba(8,6,10,0.8) 40%, rgba(8,6,10,0) 45.5%, rgba(8,6,10,0) 55%, rgba(8,6,10,0.55) 62%, rgba(8,6,10,0.6) 100%)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: 70,
              right: 70,
              top: 420,
              textAlign: 'center',
              fontFamily: F.heading,
              fontWeight: 800,
              fontSize: 112,
              lineHeight: 1.06,
              letterSpacing: -2,
              textShadow: '0 10px 40px rgba(0,0,0,0.6)',
            }}
          >
            <div style={{ color: '#FFFFFF', opacity: w1, transform: `translate3d(0, ${(1 - w1) * 50}px, 0)` }}>
              Password-nya
            </div>
            <div style={{ color: '#FB923C', opacity: w2, transform: `translate3d(0, ${(1 - w2) * 50}px, 0)` }}>
              sama semua?
            </div>
          </div>
        </>
      )}

      <BottomSubtitleBar
        words={CYBER_S1_WORDS}
        stylePreset={CYBER_SUB_PRESET}
        fontSize={40}
        bottomOffset={330}
        maxWordsPerLine={5}
      />
    </AbsoluteFill>
  );
};
