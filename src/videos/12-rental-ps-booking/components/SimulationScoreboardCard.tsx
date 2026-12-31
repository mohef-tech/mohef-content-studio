import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { AlertCircle, CalendarCheck, CheckCircle2, ShieldCheck } from 'lucide-react';
import { RENTAL_FONTS as F, RENTAL_PALETTE as P, RENTAL_PS_S5_BEATS as B } from '../timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export interface SimulationScoreboardCardProps {
  cardIn?: number;
  cardOut?: number;
  row1In?: number;
  row2In?: number;
  row3In?: number;
}

export const SimulationScoreboardCard: React.FC<SimulationScoreboardCardProps> = ({
  cardIn = B.scoreCardIn,
  cardOut = B.scoreCardOut,
  row1In = B.scoreRow1In,
  row2In = B.scoreRow2In,
  row3In = B.scoreRow3In,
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
  const cardScale = (0.93 + 0.07 * enterPop) * (0.96 + 0.04 * exitT);
  const cardY = (1 - enterPop) * 28 - (1 - exitT) * 22;

  const row1Pop = spring({ frame: frame - row1In, fps, config: { damping: 15, stiffness: 175 } });
  const row2Pop = spring({ frame: frame - row2In, fps, config: { damping: 15, stiffness: 175 } });
  const row3Pop = spring({ frame: frame - row3In, fps, config: { damping: 15, stiffness: 165 } });

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <AbsoluteFill
        style={{
          opacity: cardAlpha * 0.72,
          background:
            'radial-gradient(ellipse 92% 76% at 50% 45%, rgba(7,13,26,0.52) 0%, rgba(7,13,26,0.74) 100%)',
        }}
      />

      <div
        style={{
          position: 'absolute',
          left: 72,
          right: 72,
          top: 320,
          bottom: 430,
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
            backgroundColor: 'rgba(13, 24, 46, 0.94)',
            border: '2px solid rgba(56, 82, 134, 0.85)',
            boxShadow:
              '0 30px 72px rgba(0, 0, 0, 0.58), 0 0 0 1px rgba(255,255,255,0.06) inset',
            padding: '34px 36px 36px',
            display: 'flex',
            flexDirection: 'column',
            gap: 18,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 4,
            }}
          >
            <div
              style={{
                padding: '8px 20px',
                borderRadius: 999,
                backgroundColor: 'rgba(34, 211, 238, 0.14)',
                border: '1.5px solid rgba(34, 211, 238, 0.5)',
                fontFamily: F.heading,
                fontWeight: 800,
                fontSize: 22,
                letterSpacing: 1.4,
                color: P.cyanBright,
              }}
            >
              HASIL SIMULASI
            </div>
            <div
              style={{
                fontFamily: F.body,
                fontWeight: 700,
                fontSize: 23,
                color: '#93C5FD',
              }}
            >
              8 Unit • 3 Jalur Booking
            </div>
          </div>

          {/* Row 1: Bentrok 0 */}
          <div
            style={{
              opacity: frame >= row1In ? Math.min(1, row1Pop * 1.4) : 0,
              translate: `0px ${frame >= row1In ? (1 - row1Pop) * 18 : 16}px`,
              borderRadius: 24,
              padding: '22px 26px',
              background: 'linear-gradient(135deg, rgba(16,185,129,0.22), rgba(15,31,61,0.96))',
              border: `2.5px solid ${P.emeraldBright}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 18,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <div
                style={{
                  width: 58,
                  height: 58,
                  borderRadius: 16,
                  backgroundColor: 'rgba(16,185,129,0.2)',
                  border: '1.5px solid rgba(52,211,153,0.65)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <ShieldCheck size={32} color={P.emeraldBright} strokeWidth={2.5} />
              </div>
              <div>
                <div
                  style={{
                    fontFamily: F.heading,
                    fontWeight: 800,
                    fontSize: 38,
                    color: P.white,
                    lineHeight: 1.12,
                  }}
                >
                  Bentrok
                </div>
                <div
                  style={{
                    fontFamily: F.body,
                    fontWeight: 600,
                    fontSize: 22,
                    color: '#A7F3D0',
                    marginTop: 4,
                  }}
                >
                  Semua booking di satu kalender
                </div>
              </div>
            </div>
            <div
              style={{
                minWidth: 78,
                height: 78,
                borderRadius: 20,
                backgroundColor: '#063B2D',
                border: `3px solid ${P.emeraldBright}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: F.heading,
                fontWeight: 800,
                fontSize: 50,
                color: P.emeraldBright,
              }}
            >
              0
            </div>
          </div>

          {/* Row 2: Slot kosong terisi lagi */}
          <div
            style={{
              opacity: frame >= row2In ? Math.min(1, row2Pop * 1.4) : 0,
              translate: `0px ${frame >= row2In ? (1 - row2Pop) * 18 : 16}px`,
              borderRadius: 24,
              padding: '22px 26px',
              background: 'linear-gradient(135deg, rgba(6,182,212,0.2), rgba(15,31,61,0.96))',
              border: `2.5px solid ${P.cyanBright}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 16,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <div
                style={{
                  width: 58,
                  height: 58,
                  borderRadius: 16,
                  backgroundColor: 'rgba(6,182,212,0.18)',
                  border: '1.5px solid rgba(34,211,238,0.65)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <CalendarCheck size={30} color={P.cyanBright} strokeWidth={2.5} />
              </div>
              <div>
                <div
                  style={{
                    fontFamily: F.heading,
                    fontWeight: 800,
                    fontSize: 34,
                    color: P.white,
                    lineHeight: 1.14,
                  }}
                >
                  Slot kosong terisi lagi
                </div>
                <div
                  style={{
                    fontFamily: F.body,
                    fontWeight: 600,
                    fontSize: 22,
                    color: '#CFFAFE',
                    marginTop: 4,
                  }}
                >
                  Slot batal terbuka untuk pelanggan lain
                </div>
              </div>
            </div>
            <CheckCircle2 size={36} color={P.cyanBright} strokeWidth={2.6} style={{ flexShrink: 0 }} />
          </div>

          {/* Row 3: Honest Note — Multi-cabang masih rencana */}
          <div
            style={{
              opacity: frame >= row3In ? Math.min(1, row3Pop * 1.4) : 0,
              translate: `0px ${frame >= row3In ? (1 - row3Pop) * 18 : 16}px`,
              borderRadius: 24,
              padding: '22px 26px',
              background: 'linear-gradient(135deg, rgba(249,115,22,0.22), rgba(24,26,46,0.96))',
              border: `2.5px solid ${P.orangeBright}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 16,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <div
                style={{
                  width: 58,
                  height: 58,
                  borderRadius: 16,
                  backgroundColor: 'rgba(249,115,22,0.2)',
                  border: '1.5px solid rgba(251,146,60,0.65)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <AlertCircle size={30} color={P.orangeBright} strokeWidth={2.5} />
              </div>
              <div>
                <div
                  style={{
                    fontFamily: F.heading,
                    fontWeight: 800,
                    fontSize: 19,
                    letterSpacing: 1.3,
                    color: P.orangeBright,
                    marginBottom: 4,
                  }}
                >
                  KEKURANGAN • CATATAN JUJUR
                </div>
                <div
                  style={{
                    fontFamily: F.heading,
                    fontWeight: 800,
                    fontSize: 33,
                    color: P.white,
                    lineHeight: 1.15,
                  }}
                >
                  Multi-cabang masih rencana
                </div>
                <div
                  style={{
                    fontFamily: F.body,
                    fontWeight: 700,
                    fontSize: 22,
                    color: '#FED7AA',
                    marginTop: 4,
                  }}
                >
                  Belum jadi
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
