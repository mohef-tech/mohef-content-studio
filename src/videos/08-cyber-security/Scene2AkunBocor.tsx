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
import { AlertTriangle, Database, MessageCircle } from 'lucide-react';
import { BottomSubtitleBar, CameraRig, ParallaxLayer, SfxCue } from '../../lib/motion-craft';
import { PhoneBreachScreen } from './components/PhoneBreachScreen';
import { PhoneInHand, TapFinger } from './components/PhoneInHand';
import { ShopBackdrop } from './components/ShopBackdrop';
import { ShopCounter } from './components/ShopCounter';
import {
  CYBER_FONTS as F,
  CYBER_S2_BEAT as B,
  CYBER_S2_DURATION,
  CYBER_S2_VO,
  CYBER_S2_WORDS,
  CYBER_SUB_PRESET,
  LINK_TAP_WORLD,
  SCREEN,
} from './timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const cam = (frame: number, s: number, px: number, py: number): [number, number, number, number] => [
  frame,
  s,
  540 - s * px,
  960 - s * py,
];

const ORIGIN_X = SCREEN.x + SCREEN.w / 2;
const ORIGIN_Y = SCREEN.y + 390;

const ExposedIcon: React.FC<{
  startFrame: number;
  targetX: number;
  targetY: number;
  label: string;
  icon: React.ReactNode;
}> = ({ startFrame, targetX, targetY, label, icon }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame) return null;

  const t = spring({
    frame: frame - startFrame,
    fps,
    config: { damping: 14, stiffness: 120, mass: 0.9 },
  });
  const arcLift = Math.sin(Math.min(1, t) * Math.PI) * -90;
  const x = interpolate(t, [0, 1], [ORIGIN_X, targetX]);
  const y = interpolate(t, [0, 1], [ORIGIN_Y, targetY]) + arcLift;
  const sc = interpolate(t, [0, 1], [0.28, 1]);
  const pulse = frame > startFrame + 16 ? 1 + Math.sin((frame - startFrame) / 7) * 0.035 : 1;

  return (
    <>
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        <path
          d={`M ${ORIGIN_X} ${ORIGIN_Y} Q ${(ORIGIN_X + targetX) / 2} ${Math.min(ORIGIN_Y, targetY) - 110} ${x} ${y}`}
          fill="none"
          stroke="#FB923C"
          strokeWidth={5}
          strokeDasharray="10 10"
          strokeLinecap="round"
          opacity={Math.min(0.85, t * 1.4)}
        />
      </svg>

      <div
        style={{
          position: 'absolute',
          left: x,
          top: y,
          transform: `translate(-50%, -50%) scale(${sc * pulse})`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            position: 'relative',
            width: 144,
            height: 144,
            borderRadius: 38,
            background: 'linear-gradient(145deg, #2B0D14, #14070B)',
            border: '4px solid #EF4444',
            boxShadow: '0 20px 44px rgba(0,0,0,0.55), 0 0 28px rgba(239,68,68,0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {icon}
          <div
            style={{
              position: 'absolute',
              right: -10,
              top: -10,
              width: 46,
              height: 46,
              borderRadius: '50%',
              backgroundColor: '#EF4444',
              border: '3px solid #FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 6px 14px rgba(0,0,0,0.35)',
            }}
          >
            <AlertTriangle size={24} color="#FFFFFF" strokeWidth={2.6} />
          </div>
        </div>
        <div
          style={{
            marginTop: 14,
            padding: '8px 20px',
            borderRadius: 999,
            backgroundColor: 'rgba(15, 10, 14, 0.88)',
            border: '2px solid rgba(251, 146, 60, 0.65)',
            fontFamily: F.heading,
            fontWeight: 700,
            fontSize: 25,
            color: '#FFFFFF',
            whiteSpace: 'nowrap',
            boxShadow: '0 8px 20px rgba(0,0,0,0.4)',
          }}
        >
          {label}
        </div>
      </div>
    </>
  );
};

export const Scene2AkunBocor: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const focusBlur = interpolate(frame, [B.chatOpen, B.warning + 20], [0, 1], clamp);
  const settle = interpolate(frame, [B.tap - 10, B.tap + 10], [0, 0.6], clamp);

  const headT = interpolate(frame, [B.headline - 4, B.headline + 10], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const wordIn = (delay: number) =>
    spring({ frame: frame - B.headline - delay, fps, config: { damping: 15, stiffness: 160 } });
  const w1 = wordIn(0);
  const w2 = wordIn(6);
  const w3 = wordIn(12);

  return (
    <AbsoluteFill style={{ backgroundColor: '#2E2019', overflow: 'hidden' }}>
      <Audio src={staticFile(CYBER_S2_VO)} volume={1} />
      <SfxCue frame={B.notif} sfx="pop-in" volume={0.14} />
      <SfxCue frame={B.msgIn} sfx="confirm-glass" volume={0.12} />
      <SfxCue frame={B.tap} sfx="click-soft" volume={0.2} />
      <SfxCue frame={B.warning} sfx="impact-soft" volume={0.16} />
      <SfxCue frame={B.twoFaOff} sfx="toggle-off" volume={0.16} />
      {[0, 1, 2, 3].map((i) => (
        <SfxCue key={i} frame={B.unlockStart + i * B.unlockGap} sfx="tick-soft" volume={0.11} />
      ))}
      <SfxCue frame={B.chatOut} sfx="transition-whoosh-soft" volume={0.12} />
      <SfxCue frame={B.dataOut} sfx="transition-whoosh-soft" volume={0.12} />
      <SfxCue frame={B.headline} sfx="impact-soft" volume={0.18} />

      <CameraRig
        durationInFrames={CYBER_S2_DURATION}
        waypoints={[
          cam(0, 1.0, 540, 960),
          cam(70, 1.15, 540, 840),
          cam(160, 1.08, 540, 890),
          cam(255, 1.02, 540, 900),
          cam(CYBER_S2_DURATION - 1, 1.06, 540, 885),
        ]}
      >
        <ParallaxLayer depth={-0.12} style={{ filter: `blur(${2.5 + focusBlur * 2.5}px)` }}>
          <ShopBackdrop />
        </ParallaxLayer>
        <ParallaxLayer depth={0} style={{ filter: focusBlur > 0 ? `blur(${focusBlur * 1.5}px)` : undefined }}>
          <ShopCounter />
        </ParallaxLayer>

        <AbsoluteFill>
          <PhoneInHand
            settle={settle}
            overlay={
              <TapFinger
                x={LINK_TAP_WORLD.x}
                y={LINK_TAP_WORLD.y}
                enter={B.tap - 18}
                action={B.tap}
                exit={B.tap + 22}
              />
            }
          >
            <PhoneBreachScreen />
          </PhoneInHand>
        </AbsoluteFill>

        <ExposedIcon
          startFrame={B.chatOut}
          targetX={310}
          targetY={390}
          label="Chat Pelanggan"
          icon={<MessageCircle size={66} color="#FFFFFF" strokeWidth={2.3} />}
        />
        <ExposedIcon
          startFrame={B.dataOut}
          targetX={770}
          targetY={390}
          label="Data Usaha"
          icon={<Database size={64} color="#FFFFFF" strokeWidth={2.3} />}
        />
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
                'linear-gradient(180deg, rgba(8,6,10,0.48) 0%, rgba(8,6,10,0.82) 32%, rgba(8,6,10,0.86) 56%, rgba(8,6,10,0.62) 100%)',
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
              fontSize: 96,
              lineHeight: 1.08,
              letterSpacing: -2,
              textShadow: '0 10px 40px rgba(0,0,0,0.65)',
            }}
          >
            <div style={{ color: '#FFFFFF', opacity: w1, transform: `translate3d(0, ${(1 - w1) * 50}px, 0)` }}>
              Satu bocor,
            </div>
            <div style={{ color: '#FB923C', opacity: w2, transform: `translate3d(0, ${(1 - w2) * 50}px, 0)` }}>
              semua ikut
            </div>
            <div style={{ color: '#FB923C', opacity: w3, transform: `translate3d(0, ${(1 - w3) * 50}px, 0)` }}>
              terancam
            </div>
          </div>
        </>
      )}

      <BottomSubtitleBar
        words={CYBER_S2_WORDS}
        stylePreset={CYBER_SUB_PRESET}
        fontSize={40}
        bottomOffset={330}
        maxWordsPerLine={5}
      />
    </AbsoluteFill>
  );
};
