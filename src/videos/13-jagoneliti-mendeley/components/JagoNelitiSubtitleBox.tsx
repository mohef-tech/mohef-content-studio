import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { WordItem } from '../../../lib/motion-craft';
import { JAGONELITI_FONTS as F, JAGONELITI_PALETTE as P } from '../timeline';

export interface JagoNelitiSubtitleBoxProps {
  phrases: WordItem[][];
  top?: number;
}

export const JagoNelitiSubtitleBox: React.FC<JagoNelitiSubtitleBoxProps> = ({
  phrases,
  top = 1516,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = (frame / fps) * 1000;

  const activePhrase = phrases.find((phrase, idx) => {
    const start = phrase[0].startMs - 30;
    const nextPhrase = phrases[idx + 1];
    const end = nextPhrase
      ? nextPhrase[0].startMs - 30
      : phrase[phrase.length - 1].endMs + 650;
    return currentMs >= start && currentMs <= end;
  });

  if (!activePhrase || activePhrase.length === 0) return null;

  const visibleWords = activePhrase.filter((w) => currentMs >= w.startMs - 20);
  if (visibleWords.length === 0) return null;

  return (
    <div
      style={{
        position: 'absolute',
        left: 72,
        width: 846,
        top,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 95,
      }}
    >
      <div
        style={{
          backgroundColor: P.teal,
          border: '3px solid rgba(253, 238, 215, 0.55)',
          borderRadius: 24,
          padding: '20px 32px',
          minHeight: 86,
          maxWidth: '100%',
          display: 'inline-flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px 18px',
          boxShadow: '0 14px 34px rgba(10, 44, 42, 0.34), 0 3px 8px rgba(0, 0, 0, 0.16)',
        }}
      >
        {visibleWords.map((w, idx) => {
          const isActive = currentMs >= w.startMs - 20 && currentMs <= w.endMs + 45;
          const wordStartFrame = (w.startMs / 1000) * fps;
          const popProgress = spring({
            frame: Math.max(0, frame - wordStartFrame),
            fps,
            config: { damping: 12, stiffness: 260, mass: 0.55 },
          });

          const scale = isActive ? 0.96 + 0.12 * popProgress : 1;

          return (
            <span
              key={`${w.text}-${w.startMs}-${idx}`}
              style={{
                display: 'inline-block',
                fontFamily: F.heading,
                fontSize: 40,
                fontWeight: 800,
                lineHeight: 1.24,
                letterSpacing: -0.3,
                color: isActive ? P.orangeYellow : P.white,
                transform: `scale(${scale.toFixed(3)})`,
                textShadow: isActive
                  ? '0 3px 14px rgba(255, 96, 64, 0.55), 0 2px 3px rgba(0, 0, 0, 0.35)'
                  : '0 2px 4px rgba(0, 0, 0, 0.28)',
              }}
            >
              {w.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};
