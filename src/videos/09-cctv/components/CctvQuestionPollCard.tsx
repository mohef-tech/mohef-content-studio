import React from 'react';
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { Cctv, ClipboardList, MessageSquareText } from 'lucide-react';
import { CCTV_FONTS as F, CCTV_PALETTE as P, CCTV_S5_BEATS as B } from '../timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export type PollOptionAccent = 'emerald' | 'orange' | 'cyan';

export interface PollOptionSpec {
  label: string;
  enterFrame: number;
  accent: PollOptionAccent;
  icon: React.ReactNode;
}

export interface CctvQuestionPollCardProps {
  question?: string;
  questionFontSize?: number;
  cardIn?: number;
  cardOut?: number;
  commentCue?: number;
  options?: PollOptionSpec[];
  safeTop?: number;
  safeBottom?: number;
  optionPadding?: string;
  optionGap?: number;
}

const ACCENT_STYLES: Record<
  PollOptionAccent,
  {
    borderActive: string;
    bgActive: string;
    shadowActive: string;
    badgeBg: string;
    badgeBorder: string;
  }
> = {
  emerald: {
    borderActive: P.emeraldBright,
    bgActive: 'linear-gradient(135deg, rgba(16,185,129,0.24), rgba(21,35,63,0.98))',
    shadowActive: '0 14px 32px rgba(16,185,129,0.22)',
    badgeBg: 'rgba(16,185,129,0.18)',
    badgeBorder: 'rgba(52,211,153,0.65)',
  },
  orange: {
    borderActive: P.orangeBright,
    bgActive: 'linear-gradient(135deg, rgba(249,115,22,0.24), rgba(21,35,63,0.98))',
    shadowActive: '0 14px 32px rgba(249,115,22,0.22)',
    badgeBg: 'rgba(249,115,22,0.18)',
    badgeBorder: 'rgba(251,146,60,0.65)',
  },
  cyan: {
    borderActive: P.cyanBright,
    bgActive: 'linear-gradient(135deg, rgba(6,182,212,0.24), rgba(21,35,63,0.98))',
    shadowActive: '0 14px 32px rgba(6,182,212,0.22)',
    badgeBg: 'rgba(6,182,212,0.18)',
    badgeBorder: 'rgba(34,211,238,0.65)',
  },
};

const DEFAULT_OPTIONS: PollOptionSpec[] = [
  {
    label: 'Sudah ada',
    enterFrame: B.optYes,
    accent: 'emerald',
    icon: <Cctv size={27} color={P.emeraldBright} strokeWidth={2.5} />,
  },
  {
    label: 'Belum, masih manual',
    enterFrame: B.optNo,
    accent: 'orange',
    icon: <ClipboardList size={27} color={P.orangeBright} strokeWidth={2.5} />,
  },
];

export const CctvQuestionPollCard: React.FC<CctvQuestionPollCardProps> = ({
  question = 'Tokomu sudah ada CCTV, atau belum?',
  questionFontSize = 50,
  cardIn = B.cardIn,
  cardOut = B.cardOut,
  commentCue = B.commentCue,
  options = DEFAULT_OPTIONS,
  safeTop = 380,
  safeBottom = 460,
  optionPadding = '24px 28px',
  optionGap = 20,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame < cardIn || frame > cardOut + 14) return null;

  const enterPop = spring({
    frame: frame - cardIn,
    fps,
    config: { damping: 16, stiffness: 170 },
  });
  const exitT = interpolate(frame, [cardOut, cardOut + 12], [1, 0], {
    ...clamp,
    easing: Easing.in(Easing.cubic),
  });
  const cardAlpha = Math.min(interpolate(frame, [cardIn, cardIn + 8], [0, 1], clamp), exitT);
  const cardScale = (0.92 + 0.08 * enterPop) * (0.96 + 0.04 * exitT);
  const cardY = (1 - enterPop) * 32 - (1 - exitT) * 24;

  const commentT = interpolate(frame, [commentCue, commentCue + 12], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <AbsoluteFill
        style={{
          opacity: cardAlpha,
          background:
            'radial-gradient(ellipse 90% 80% at 50% 46%, rgba(7,13,26,0.68) 0%, rgba(7,13,26,0.82) 100%)',
        }}
      />

      <div
        style={{
          position: 'absolute',
          left: 72,
          right: 72,
          top: safeTop,
          bottom: safeBottom,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: cardAlpha,
          translate: `0px ${cardY}px`,
          scale: `${cardScale}`,
        }}
      >
        <div
          style={{
            width: '100%',
            borderRadius: 34,
            backgroundColor: 'rgba(15, 26, 48, 0.96)',
            border: '2px solid rgba(56, 82, 134, 0.85)',
            boxShadow: '0 32px 80px rgba(0, 0, 0, 0.62), 0 0 0 1px rgba(255,255,255,0.06) inset',
            padding: '44px 40px 38px',
          }}
        >
          <div
            style={{
              fontFamily: F.heading,
              fontWeight: 800,
              fontSize: questionFontSize,
              lineHeight: 1.24,
              letterSpacing: -0.8,
              color: P.white,
              textAlign: 'center',
              marginBottom: options.length > 2 ? 30 : 38,
            }}
          >
            {question}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: optionGap }}>
            {options.map((opt, idx) => {
              const optPop = spring({
                frame: frame - opt.enterFrame,
                fps,
                config: { damping: 15, stiffness: 170 },
              });
              const nextCue = options[idx + 1]?.enterFrame ?? commentCue;
              const optGlow = interpolate(
                frame,
                [opt.enterFrame, opt.enterFrame + 12, Math.max(opt.enterFrame + 13, nextCue)],
                [0, 1, 0.25],
                clamp
              );
              const accent = ACCENT_STYLES[opt.accent];
              return (
                <div
                  key={opt.label}
                  style={{
                    opacity: frame >= opt.enterFrame ? Math.min(1, optPop * 1.4) : 0.35,
                    translate: `0px ${frame >= opt.enterFrame ? (1 - optPop) * 18 : 12}px`,
                    scale: `${1 + optGlow * 0.018}`,
                    borderRadius: 22,
                    padding: optionPadding,
                    background: optGlow > 0.35 ? accent.bgActive : '#15233F',
                    border: `2.5px solid ${
                      optGlow > 0.35 ? accent.borderActive : 'rgba(143,163,196,0.34)'
                    }`,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 18,
                    boxShadow:
                      optGlow > 0.35 ? accent.shadowActive : '0 8px 20px rgba(0,0,0,0.24)',
                  }}
                >
                  <div
                    style={{
                      width: 52,
                      height: 52,
                      borderRadius: 15,
                      backgroundColor: accent.badgeBg,
                      border: `1.5px solid ${accent.badgeBorder}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {opt.icon}
                  </div>
                  <span
                    style={{
                      fontFamily: F.heading,
                      fontWeight: 700,
                      fontSize: 34,
                      color: P.white,
                    }}
                  >
                    {opt.label}
                  </span>
                </div>
              );
            })}
          </div>

          <div
            style={{
              marginTop: options.length > 2 ? 28 : 32,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 12,
              opacity: commentT,
              translate: `0px ${(1 - commentT) * 14}px`,
            }}
          >
            <MessageSquareText size={26} color={P.orangeBright} strokeWidth={2.4} />
            <span
              style={{
                fontFamily: F.body,
                fontWeight: 700,
                fontSize: 28,
                color: P.orangeBright,
                letterSpacing: 0.2,
              }}
            >
              Tulis di komentar
            </span>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
