import React from 'react';
import { AbsoluteFill, Audio, Easing, interpolate, Series, staticFile, useCurrentFrame } from 'remotion';
import { SfxCue } from '../../lib/motion-craft';
import { Scene1PasswordSama } from './Scene1PasswordSama';
import { Scene2AkunBocor } from './Scene2AkunBocor';
import { Scene3SistemSendiri } from './Scene3SistemSendiri';
import { Scene4NilaiJual } from './Scene4NilaiJual';
import { Scene5Cta } from './Scene5Cta';
import {
  CYBER_FULL_BGM,
  CYBER_FULL_DURATION,
  CYBER_PALETTE,
  CYBER_S1_DURATION,
  CYBER_S2_DURATION,
  CYBER_S3_DURATION,
  CYBER_S4_DURATION,
  CYBER_S5_DURATION,
} from './timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const BRIDGE_FRAMES = 6;

const SceneTransitionShell: React.FC<{
  duration: number;
  fadeIn: boolean;
  fadeOut: boolean;
  children: React.ReactNode;
}> = ({ duration, fadeIn, fadeOut, children }) => {
  const frame = useCurrentFrame();

  const inVeil = fadeIn
    ? interpolate(frame, [0, BRIDGE_FRAMES], [0.52, 0], {
        ...clamp,
        easing: Easing.out(Easing.cubic),
      })
    : 0;
  const outVeil = fadeOut
    ? interpolate(frame, [duration - BRIDGE_FRAMES, duration - 1], [0, 0.52], {
        ...clamp,
        easing: Easing.in(Easing.cubic),
      })
    : 0;
  const veilOpacity = Math.max(inVeil, outVeil);

  const settleScale = fadeIn
    ? interpolate(frame, [0, BRIDGE_FRAMES + 4], [1.02, 1], {
        ...clamp,
        easing: Easing.out(Easing.cubic),
      })
    : 1;

  return (
    <AbsoluteFill style={{ backgroundColor: CYBER_PALETTE.bg }}>
      <AbsoluteFill
        style={{
          transform: settleScale !== 1 ? `scale(${settleScale})` : undefined,
        }}
      >
        {children}
      </AbsoluteFill>
      {veilOpacity > 0 && (
        <AbsoluteFill
          style={{
            pointerEvents: 'none',
            backgroundColor: CYBER_PALETTE.bg,
            opacity: veilOpacity,
          }}
        />
      )}
    </AbsoluteFill>
  );
};

const CUT_FRAMES = [
  CYBER_S1_DURATION,
  CYBER_S1_DURATION + CYBER_S2_DURATION,
  CYBER_S1_DURATION + CYBER_S2_DURATION + CYBER_S3_DURATION,
  CYBER_S1_DURATION + CYBER_S2_DURATION + CYBER_S3_DURATION + CYBER_S4_DURATION,
];

export const CyberSecurityFull: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: CYBER_PALETTE.bg }}>
      <Audio
        src={staticFile(CYBER_FULL_BGM)}
        loop
        volume={(f) => {
          const fadeIn = Math.min(1, f / 45);
          const fadeOut = Math.min(1, Math.max(0, CYBER_FULL_DURATION - f) / 90);
          return 0.055 * fadeIn * fadeOut;
        }}
      />

      {CUT_FRAMES.map((cutFrame) => (
        <SfxCue key={cutFrame} frame={Math.max(0, cutFrame - 4)} sfx="transition-whoosh-soft" volume={0.09} />
      ))}

      <Series>
        <Series.Sequence durationInFrames={CYBER_S1_DURATION}>
          <SceneTransitionShell duration={CYBER_S1_DURATION} fadeIn={false} fadeOut={true}>
            <Scene1PasswordSama />
          </SceneTransitionShell>
        </Series.Sequence>

        <Series.Sequence durationInFrames={CYBER_S2_DURATION}>
          <SceneTransitionShell duration={CYBER_S2_DURATION} fadeIn={true} fadeOut={true}>
            <Scene2AkunBocor />
          </SceneTransitionShell>
        </Series.Sequence>

        <Series.Sequence durationInFrames={CYBER_S3_DURATION}>
          <SceneTransitionShell duration={CYBER_S3_DURATION} fadeIn={true} fadeOut={true}>
            <Scene3SistemSendiri />
          </SceneTransitionShell>
        </Series.Sequence>

        <Series.Sequence durationInFrames={CYBER_S4_DURATION}>
          <SceneTransitionShell duration={CYBER_S4_DURATION} fadeIn={true} fadeOut={true}>
            <Scene4NilaiJual />
          </SceneTransitionShell>
        </Series.Sequence>

        <Series.Sequence durationInFrames={CYBER_S5_DURATION}>
          <SceneTransitionShell duration={CYBER_S5_DURATION} fadeIn={true} fadeOut={false}>
            <Scene5Cta />
          </SceneTransitionShell>
        </Series.Sequence>
      </Series>
    </AbsoluteFill>
  );
};
