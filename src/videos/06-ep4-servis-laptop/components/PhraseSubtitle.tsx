import React from 'react';
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { MOHEF_COLORS, SERVIS_FONTS, SERVIS_SAFE_ZONE } from '../constants';
import { SubtitlePhrase } from '../timing';

export interface PhraseSubtitleProps {
  phrases: SubtitlePhrase[];
  /** Jarak aman dari tepi bawah layar (wajib 260px untuk Reels/TikTok). */
  bottomOffset?: number;
}

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

/**
 * Subtitle dinamis per frasa pendek yang aktif otomatis mengikuti timestamp kata
 * dari public/audio/vo/ep4/ep4-scene1-words.json.
 */
export const PhraseSubtitle: React.FC<PhraseSubtitleProps> = ({
  phrases,
  bottomOffset = SERVIS_SAFE_ZONE.subtitleBottom,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = (frame / fps) * 1000;

  const activeIndex = phrases.findIndex((phrase, idx) => {
    const start = phrase.startMs - 90;
    const nextStart = phrases[idx + 1]?.startMs;
    const end = nextStart !== undefined ? Math.min(phrase.endMs + 280, nextStart - 25) : phrase.endMs + 340;
    return currentMs >= start && currentMs <= end;
  });

  if (activeIndex === -1) return null;
  const activePhrase = phrases[activeIndex];
  const nextStart = phrases[activeIndex + 1]?.startMs;
  const exitBoundary =
    nextStart !== undefined
      ? Math.min(activePhrase.endMs + 260, nextStart - 25)
      : activePhrase.endMs + 320;

  const enterT = interpolate(currentMs, [activePhrase.startMs - 90, activePhrase.startMs + 60], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const exitT = interpolate(currentMs, [exitBoundary - 110, exitBoundary], [1, 0], clamp);
  const opacity = Math.min(enterT, exitT);
  const slideY = (1 - enterT) * 12;

  return (
    <div
      style={{
        position: 'absolute',
        left: SERVIS_SAFE_ZONE.sideX,
        right: SERVIS_SAFE_ZONE.sideX,
        bottom: bottomOffset,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 90,
        opacity,
        transform: `translate3d(0, ${slideY.toFixed(1)}px, 0)`,
      }}
    >
      <div
        style={{
          display: 'inline-flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '6px 15px',
          maxWidth: 880,
          padding: '15px 28px',
          borderRadius: 16,
          backgroundColor: 'rgba(10, 22, 30, 0.84)',
          border: '1.5px solid rgba(255, 255, 255, 0.14)',
          boxShadow: '0 14px 36px rgba(0, 0, 0, 0.45)',
        }}
      >
        {activePhrase.words.map((wordItem, idx) => {
          const isActive =
            currentMs >= wordItem.startMs - 30 && currentMs <= wordItem.endMs + 70;
          const isPassed = currentMs > wordItem.endMs + 70;

          return (
            <span
              key={`${wordItem.startMs}-${idx}`}
              style={{
                display: 'inline-block',
                fontFamily: SERVIS_FONTS.heading,
                fontSize: 38,
                fontWeight: isActive ? 800 : 700,
                lineHeight: 1.24,
                letterSpacing: -0.3,
                color: isActive
                  ? '#7DD3FC'
                  : isPassed
                  ? MOHEF_COLORS.white
                  : 'rgba(255, 255, 255, 0.72)',
                textShadow: isActive
                  ? '0 2px 14px rgba(0, 86, 210, 0.7)'
                  : '0 2px 6px rgba(0, 0, 0, 0.65)',
                transform: isActive ? 'scale(1.06)' : 'scale(1)',
              }}
            >
              {wordItem.word}
            </span>
          );
        })}
      </div>
    </div>
  );
};
