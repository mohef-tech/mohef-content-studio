import React from 'react';
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { KeyRound, MessageSquareText, ShieldCheck } from 'lucide-react';
import { CYBER_FONTS as F, CYBER_PALETTE as P, CYBER_S5_BEAT as B } from '../timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export const QuestionPollCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame < B.cardIn || frame > B.cardOut + 14) return null;

  const enterPop = spring({
    frame: frame - B.cardIn,
    fps,
    config: { damping: 16, stiffness: 170 },
  });
  const exitT = interpolate(frame, [B.cardOut, B.cardOut + 12], [1, 0], {
    ...clamp,
    easing: Easing.in(Easing.cubic),
  });
  const cardAlpha = Math.min(interpolate(frame, [B.cardIn, B.cardIn + 8], [0, 1], clamp), exitT);
  const cardScale = (0.92 + 0.08 * enterPop) * (0.96 + 0.04 * exitT);
  const cardY = (1 - enterPop) * 32 - (1 - exitT) * 24;

  const opt1Pop = spring({
    frame: frame - B.optSame,
    fps,
    config: { damping: 15, stiffness: 170 },
  });
  const opt2Pop = spring({
    frame: frame - B.optDiff,
    fps,
    config: { damping: 15, stiffness: 170 },
  });
  const commentT = interpolate(frame, [B.commentCue, B.commentCue + 12], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

  const opt1Glow = interpolate(frame, [B.optSame, B.optSame + 12, B.optDiff], [0, 1, 0.25], clamp);
  const opt2Glow = interpolate(frame, [B.optDiff, B.optDiff + 12, B.commentCue], [0, 1, 0.25], clamp);

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {/* Dimming lembut agar kartu pertanyaan terbaca jelas di atas POV toko */}
      <AbsoluteFill
        style={{
          opacity: cardAlpha,
          background:
            'radial-gradient(ellipse 90% 80% at 50% 46%, rgba(7,13,26,0.72) 0%, rgba(7,13,26,0.84) 100%)',
        }}
      />

      {/* Kartu Pertanyaan Besar di Tengah Area Aman */}
      <div
        style={{
          position: 'absolute',
          left: 72,
          right: 72,
          top: 390,
          bottom: 450,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: cardAlpha,
          transform: `translate3d(0, ${cardY}px, 0) scale(${cardScale})`,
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
          {/* Teks Pertanyaan Persis */}
          <div
            style={{
              fontFamily: F.heading,
              fontWeight: 800,
              fontSize: 48,
              lineHeight: 1.24,
              letterSpacing: -0.8,
              color: P.white,
              textAlign: 'center',
              marginBottom: 38,
            }}
          >
            Password akun usahamu masih sama semua, atau sudah beda-beda?
          </div>

          {/* Dua Pilihan Jawaban Sebagai Tombol */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div
              style={{
                opacity: frame >= B.optSame ? Math.min(1, opt1Pop * 1.4) : 0.35,
                transform: `translate3d(0, ${frame >= B.optSame ? (1 - opt1Pop) * 18 : 12}px, 0) scale(${1 + opt1Glow * 0.018})`,
                borderRadius: 22,
                padding: '24px 28px',
                background:
                  opt1Glow > 0.35
                    ? 'linear-gradient(135deg, rgba(249,115,22,0.24), rgba(21,35,63,0.98))'
                    : P.surfaceHi,
                border: `2.5px solid ${opt1Glow > 0.35 ? '#FB923C' : 'rgba(143,163,196,0.34)'}`,
                display: 'flex',
                alignItems: 'center',
                gap: 18,
                boxShadow: opt1Glow > 0.35 ? '0 14px 32px rgba(249,115,22,0.22)' : '0 8px 20px rgba(0,0,0,0.24)',
              }}
            >
              <div
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: 15,
                  backgroundColor: 'rgba(249,115,22,0.18)',
                  border: '1.5px solid rgba(251,146,60,0.65)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <KeyRound size={27} color="#FB923C" strokeWidth={2.5} />
              </div>
              <span
                style={{
                  fontFamily: F.heading,
                  fontWeight: 700,
                  fontSize: 34,
                  color: P.white,
                }}
              >
                Masih sama semua
              </span>
            </div>

            <div
              style={{
                opacity: frame >= B.optDiff ? Math.min(1, opt2Pop * 1.4) : 0.35,
                transform: `translate3d(0, ${frame >= B.optDiff ? (1 - opt2Pop) * 18 : 12}px, 0) scale(${1 + opt2Glow * 0.018})`,
                borderRadius: 22,
                padding: '24px 28px',
                background:
                  opt2Glow > 0.35
                    ? 'linear-gradient(135deg, rgba(16,185,129,0.24), rgba(21,35,63,0.98))'
                    : P.surfaceHi,
                border: `2.5px solid ${opt2Glow > 0.35 ? '#34D399' : 'rgba(143,163,196,0.34)'}`,
                display: 'flex',
                alignItems: 'center',
                gap: 18,
                boxShadow: opt2Glow > 0.35 ? '0 14px 32px rgba(16,185,129,0.22)' : '0 8px 20px rgba(0,0,0,0.24)',
              }}
            >
              <div
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: 15,
                  backgroundColor: 'rgba(16,185,129,0.18)',
                  border: '1.5px solid rgba(52,211,153,0.65)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <ShieldCheck size={28} color="#34D399" strokeWidth={2.5} />
              </div>
              <span
                style={{
                  fontFamily: F.heading,
                  fontWeight: 700,
                  fontSize: 34,
                  color: P.white,
                }}
              >
                Sudah beda-beda
              </span>
            </div>
          </div>

          {/* Ajakan Kecil: Tulis di komentar */}
          <div
            style={{
              marginTop: 32,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 12,
              opacity: commentT,
              transform: `translate3d(0, ${(1 - commentT) * 14}px, 0)`,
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
