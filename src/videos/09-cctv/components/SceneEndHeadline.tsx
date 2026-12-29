import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { CCTV_FONTS as F, CCTV_PALETTE as P } from '../timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export interface SceneHeadlineSpec {
  top: number;
  startFrame: number;
  secondFrame: number;
  line1Text: string;
  line1Size: number;
  line1LetterSpacing: number;
  line1Color: string;
  line1Shadow: string;
  line2Text: string;
  line2Size: number;
  line2LineHeight: number;
  line2LetterSpacing: number;
  line2Color: string;
  line2Shadow: string;
  barWidth: number;
  barStartColor: string;
}

export const CCTV_HEADLINE_SPECS: Record<'s1' | 's2' | 's3' | 's4', SceneHeadlineSpec> = {
  s1: {
    top: 215,
    startFrame: 298,
    secondFrame: 312,
    line1Text: 'Aplikasi beres,',
    line1Size: 78,
    line1LetterSpacing: -1.6,
    line1Color: P.navyDeep,
    line1Shadow: '0 4px 26px rgba(255, 255, 255, 0.72)',
    line2Text: 'fisiknya?',
    line2Size: 94,
    line2LineHeight: 1.04,
    line2LetterSpacing: -2,
    line2Color: P.orange,
    line2Shadow: '0 6px 28px rgba(11, 22, 44, 0.28), 0 2px 14px rgba(255, 255, 255, 0.65)',
    barWidth: 128,
    barStartColor: P.cyan,
  },
  s2: {
    top: 235,
    startFrame: 382,
    secondFrame: 396,
    line1Text: 'Siapa yang',
    line1Size: 74,
    line1LetterSpacing: -1.4,
    line1Color: P.white,
    line1Shadow: '0 6px 28px rgba(4, 9, 21, 0.85)',
    line2Text: 'mengawasi?',
    line2Size: 88,
    line2LineHeight: 1.05,
    line2LetterSpacing: -1.8,
    line2Color: P.orangeBright,
    line2Shadow: '0 8px 32px rgba(4, 9, 21, 0.9), 0 0 24px rgba(249, 115, 22, 0.3)',
    barWidth: 136,
    barStartColor: P.cyanBright,
  },
  s3: {
    top: 225,
    startFrame: 408,
    secondFrame: 422,
    line1Text: 'Semua sudut',
    line1Size: 74,
    line1LetterSpacing: -1.4,
    line1Color: P.white,
    line1Shadow: '0 6px 28px rgba(4, 9, 21, 0.88)',
    line2Text: 'terpantau',
    line2Size: 88,
    line2LineHeight: 1.05,
    line2LetterSpacing: -1.8,
    line2Color: P.cyanBright,
    line2Shadow: '0 8px 32px rgba(4, 9, 21, 0.9), 0 0 24px rgba(34, 211, 238, 0.36)',
    barWidth: 140,
    barStartColor: P.cyanBright,
  },
  s4: {
    top: 195,
    startFrame: 412,
    secondFrame: 424,
    line1Text: 'Ditata,',
    line1Size: 74,
    line1LetterSpacing: -1.4,
    line1Color: P.white,
    line1Shadow: '0 6px 28px rgba(4, 9, 21, 0.88)',
    line2Text: 'bukan asal pasang',
    line2Size: 78,
    line2LineHeight: 1.06,
    line2LetterSpacing: -1.6,
    line2Color: P.orangeBright,
    line2Shadow: '0 8px 32px rgba(4, 9, 21, 0.9), 0 0 24px rgba(249, 115, 22, 0.34)',
    barWidth: 144,
    barStartColor: P.cyanBright,
  },
};

export interface SceneEndHeadlineProps {
  spec: SceneHeadlineSpec;
  mode?: 'enter' | 'exit';
  exitFrames?: number;
}

/** Displays or smoothly fades out a scene closing headline across scene boundaries. */
export const SceneEndHeadline: React.FC<SceneEndHeadlineProps> = ({
  spec,
  mode = 'enter',
  exitFrames = 14,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (mode === 'enter' && frame < spec.startFrame - 2) return null;
  if (mode === 'exit' && frame >= exitFrames) return null;

  const isExit = mode === 'exit';
  const line1 = isExit
    ? 1
    : spring({
        frame: frame - spec.startFrame,
        fps,
        config: { damping: 18, stiffness: 170 },
      });
  const line2 = isExit
    ? 1
    : spring({
        frame: frame - spec.secondFrame,
        fps,
        config: { damping: 16, stiffness: 185 },
      });

  const exitOpacity = isExit
    ? interpolate(frame, [0, exitFrames], [1, 0], {
        ...clamp,
        easing: Easing.out(Easing.cubic),
      })
    : 1;
  const exitLift = isExit ? (1 - exitOpacity) * -14 : 0;

  return (
    <div
      style={{
        position: 'absolute',
        top: spec.top,
        left: 72,
        right: 72,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        pointerEvents: 'none',
        opacity: exitOpacity,
        translate: `0px ${exitLift}px`,
      }}
    >
      <div
        style={{
          fontFamily: F.heading,
          fontWeight: 800,
          fontSize: spec.line1Size,
          lineHeight: 1.08,
          letterSpacing: spec.line1LetterSpacing,
          color: spec.line1Color,
          textShadow: spec.line1Shadow,
          opacity: isExit
            ? 1
            : interpolate(frame, [spec.startFrame, spec.startFrame + 10], [0, 1], clamp),
          translate: `0px ${(1 - line1) * 32}px`,
        }}
      >
        {spec.line1Text}
      </div>
      <div
        style={{
          fontFamily: F.heading,
          fontWeight: 800,
          fontSize: spec.line2Size,
          lineHeight: spec.line2LineHeight,
          letterSpacing: spec.line2LetterSpacing,
          color: spec.line2Color,
          textShadow: spec.line2Shadow,
          opacity: isExit
            ? 1
            : interpolate(frame, [spec.secondFrame, spec.secondFrame + 10], [0, 1], clamp),
          translate: `0px ${(1 - line2) * 36}px`,
          scale: `${0.92 + 0.08 * line2}`,
        }}
      >
        {spec.line2Text}
      </div>
      <div
        style={{
          marginTop: 14,
          width: interpolate(line2, [0, 1], [0, spec.barWidth]),
          height: 6,
          borderRadius: 999,
          background: `linear-gradient(90deg, ${spec.barStartColor}, ${P.orange})`,
          opacity: isExit
            ? 1
            : interpolate(frame, [spec.secondFrame + 2, spec.secondFrame + 14], [0, 1], clamp),
        }}
      />
    </div>
  );
};
