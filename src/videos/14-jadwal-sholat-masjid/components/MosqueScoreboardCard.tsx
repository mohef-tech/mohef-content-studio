import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import {
  MASJID_FONTS as F,
  MASJID_PALETTE as P,
  MASJID_S5_BEATS as B,
} from '../timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const SCORE_ITEMS = [
  { label: 'Atur dari HP', enterFrame: B.check1In },
  { label: 'Pengumuman berubah', enterFrame: B.check2In },
  { label: 'Tanpa internet tetap jalan', enterFrame: B.check3In },
] as const;

export const MosqueScoreboardCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame < B.scoreCardIn || frame > B.scoreCardOut + 14) return null;

  const enterPop = spring({
    frame: frame - B.scoreCardIn,
    fps,
    config: { damping: 16, stiffness: 175 },
  });
  const notePop = spring({
    frame: frame - B.honestNoteIn,
    fps,
    config: { damping: 17, stiffness: 165 },
  });
  const exitT = interpolate(frame, [B.scoreCardOut, B.scoreCardOut + 12], [1, 0], {
    ...clamp,
    easing: Easing.in(Easing.cubic),
  });

  const alpha = Math.min(
    interpolate(frame, [B.scoreCardIn, B.scoreCardIn + 8], [0, 1], clamp),
    exitT
  );
  const scale = (0.93 + 0.07 * enterPop) * (0.96 + 0.04 * exitT);
  const stackOffsetY =
    (1 - enterPop) * 28 -
    (frame >= B.honestNoteIn ? notePop * 56 : 0) -
    (1 - exitT) * 24;

  const noteVisible = frame >= B.honestNoteIn;
  const noteAlpha = noteVisible
    ? Math.min(
        interpolate(frame, [B.honestNoteIn, B.honestNoteIn + 8], [0, 1], clamp),
        exitT
      )
    : 0;

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <AbsoluteFill
        style={{
          opacity: alpha * 0.42,
          background:
            'radial-gradient(ellipse 92% 76% at 50% 48%, rgba(7,13,26,0.34) 0%, rgba(7,13,26,0.68) 100%)',
        }}
      />

      <div
        style={{
          position: 'absolute',
          left: 72,
          right: 72,
          top: 520,
          display: 'flex',
          flexDirection: 'column',
          gap: 22,
          opacity: alpha,
          translate: `0px ${stackOffsetY}px`,
          scale: `${scale}`,
        }}
      >
        <div
          style={{
            width: '100%',
            borderRadius: 34,
            backgroundColor: 'rgba(13, 24, 46, 0.94)',
            border: '2.5px solid rgba(226, 194, 117, 0.65)',
            boxShadow:
              '0 28px 64px rgba(0, 0, 0, 0.52), 0 0 0 1px rgba(255,255,255,0.06) inset',
            padding: '34px 36px 36px',
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 16,
              marginBottom: 8,
            }}
          >
            <div
              style={{
                fontFamily: F.heading,
                fontWeight: 800,
                fontSize: 54,
                letterSpacing: -0.9,
                lineHeight: 1.08,
                color: P.white,
              }}
            >
              3 dari 3 uji lolos
            </div>
            <div
              style={{
                padding: '10px 20px',
                borderRadius: 999,
                backgroundColor: 'rgba(16, 185, 129, 0.2)',
                border: `2px solid ${P.emeraldBright}`,
                fontFamily: F.heading,
                fontWeight: 800,
                fontSize: 28,
                color: P.emeraldBright,
                flexShrink: 0,
              }}
            >
              3/3
            </div>
          </div>

          {SCORE_ITEMS.map((item) => {
            const rowPop = spring({
              frame: frame - item.enterFrame,
              fps,
              config: { damping: 15, stiffness: 180 },
            });
            const shown = frame >= item.enterFrame;
            return (
              <div
                key={item.label}
                style={{
                  opacity: shown ? Math.min(1, rowPop * 1.4) : 0.22,
                  translate: `0px ${shown ? (1 - rowPop) * 14 : 8}px`,
                  borderRadius: 22,
                  padding: '20px 24px',
                  background: shown
                    ? 'linear-gradient(135deg, rgba(16,185,129,0.22), rgba(15,31,61,0.96))'
                    : 'rgba(21, 35, 63, 0.72)',
                  border: `2px solid ${
                    shown ? P.emeraldBright : 'rgba(148, 163, 184, 0.25)'
                  }`,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 18,
                }}
              >
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 14,
                    backgroundColor: 'rgba(16, 185, 129, 0.2)',
                    border: '1.5px solid rgba(52, 211, 153, 0.7)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <CheckCircle2
                    size={28}
                    color={P.emeraldBright}
                    strokeWidth={2.7}
                  />
                </div>
                <span
                  style={{
                    fontFamily: F.heading,
                    fontWeight: 700,
                    fontSize: 34,
                    lineHeight: 1.2,
                    color: P.white,
                  }}
                >
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>

        {noteVisible && (
          <div
            style={{
              opacity: noteAlpha,
              translate: `0px ${(1 - notePop) * 20}px`,
              scale: `${0.95 + 0.05 * notePop}`,
              borderRadius: 26,
              padding: '22px 28px',
              backgroundColor: 'rgba(15, 24, 42, 0.95)',
              border: `2.5px solid ${P.orangeBright}`,
              boxShadow: '0 22px 48px rgba(0, 0, 0, 0.48)',
              display: 'flex',
              alignItems: 'center',
              gap: 18,
            }}
          >
            <div
              style={{
                width: 52,
                height: 52,
                borderRadius: 15,
                backgroundColor: 'rgba(249, 115, 22, 0.2)',
                border: '1.5px solid rgba(251, 146, 60, 0.7)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <AlertCircle
                size={29}
                color={P.orangeBright}
                strokeWidth={2.5}
              />
            </div>
            <div>
              <div
                style={{
                  fontFamily: F.heading,
                  fontWeight: 800,
                  fontSize: 19,
                  letterSpacing: 1.4,
                  color: P.orangeBright,
                  marginBottom: 4,
                }}
              >
                CATATAN JUJUR
              </div>
              <div
                style={{
                  fontFamily: F.body,
                  fontWeight: 700,
                  fontSize: 28,
                  lineHeight: 1.32,
                  color: P.white,
                }}
              >
                Masih tahap uji di TV Android, isian belum dikunci kata sandi
              </div>
            </div>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
