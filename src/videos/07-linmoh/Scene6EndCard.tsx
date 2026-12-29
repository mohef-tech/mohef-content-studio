import React from 'react';
import { Audio, Easing, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { SfxCue } from '../../lib/motion-craft';
import { LinMohLogo } from './components/LinMohLogo';
import { SceneCanvas } from './components/SceneCanvas';
import { LINMOH_FONTS, LINMOH_PALETTE as P } from './theme';
import { LINMOH_VO } from './timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

/**
 * Scene 6 (34–42s):
 * End card bersih di tengah area aman:
 * - logo linMoh
 * - tulisan Mohef Tech
 * - lalu dua baris ini besar dan mudah dibaca, ditahan sampai video selesai:
 *   bersama Mohef Tech
 *   https://moheftech.pages.dev
 */
export const Scene6EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardIn = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 150 },
  });

  const brandIn = spring({
    frame: Math.max(0, frame - 14),
    fps,
    config: { damping: 16, stiffness: 165 },
  });

  const ctaIn = spring({
    frame: Math.max(0, frame - 32),
    fps,
    config: { damping: 15, stiffness: 155 },
  });

  // Penekanan halus tepat saat VO masuk "selesaikan bersama Mohef Tech" (f=202)
  const ctaGlow = interpolate(frame, [196, 214], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

  return (
    <SceneCanvas>
      <Audio src={staticFile(LINMOH_VO.s6)} volume={1} />
      <SfxCue frame={8} sfx="confirm-glass" volume={0.22} />
      <SfxCue frame={200} sfx="confirm-chime" volume={0.24} />

      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            width: '100%',
            padding: '64px 44px',
            borderRadius: 36,
            backgroundColor: 'rgba(16, 31, 59, 0.92)',
            border: `2.5px solid ${P.navyBorderStrong}`,
            boxShadow: '0 32px 72px rgba(0, 0, 0, 0.55)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            boxSizing: 'border-box',
            opacity: cardIn,
            transform: `translate3d(0, ${(1 - cardIn) * 20}px, 0) scale(${0.96 + 0.04 * cardIn})`,
          }}
        >
          {/* Logo linMoh */}
          <LinMohLogo size={146} showWordmark wordmarkSize={64} />

          {/* Status jujur sesuai batasan klaim */}
          <div
            style={{
              marginTop: 22,
              padding: '8px 22px',
              borderRadius: 999,
              backgroundColor: P.orangeSoft,
              border: `1.5px solid ${P.orangeBorder}`,
              fontFamily: LINMOH_FONTS.body,
              fontSize: 22,
              fontWeight: 700,
              color: P.orangeBright,
              letterSpacing: 0.4,
            }}
          >
            Sedang dibangun &amp; diuji nyata
          </div>

          {/* Garis pemisah oranye */}
          <div
            style={{
              width: 112,
              height: 5,
              borderRadius: 999,
              backgroundColor: P.orange,
              margin: '44px 0 38px',
            }}
          />

          {/* Tulisan Mohef Tech */}
          <div
            style={{
              opacity: brandIn,
              transform: `translate3d(0, ${(1 - brandIn) * 14}px, 0)`,
              fontFamily: LINMOH_FONTS.heading,
              fontSize: 44,
              fontWeight: 800,
              letterSpacing: 2.2,
              color: P.textMuted,
              marginBottom: 30,
            }}
          >
            Mohef Tech
          </div>

          {/* Dua baris besar dan mudah dibaca, ditahan sampai video selesai */}
          <div
            style={{
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 24,
              opacity: ctaIn,
              transform: `translate3d(0, ${(1 - ctaIn) * 18}px, 0)`,
            }}
          >
            <div
              style={{
                fontFamily: LINMOH_FONTS.heading,
                fontSize: 64,
                fontWeight: 800,
                lineHeight: 1.08,
                letterSpacing: -1.1,
                color: P.white,
              }}
            >
              bersama Mohef Tech
            </div>

            <div
              style={{
                width: '100%',
                padding: '24px 24px',
                borderRadius: 24,
                backgroundColor: P.navyBg,
                border: `3px solid ${ctaGlow > 0.2 ? P.orange : P.orangeBorder}`,
                boxShadow:
                  ctaGlow > 0.2
                    ? `0 0 ${Math.round(32 * ctaGlow)}px rgba(249, 115, 22, 0.36)`
                    : '0 14px 30px rgba(0, 0, 0, 0.35)',
                boxSizing: 'border-box',
              }}
            >
              <div
                style={{
                  fontFamily: LINMOH_FONTS.mono,
                  fontSize: 38,
                  fontWeight: 800,
                  letterSpacing: -0.4,
                  color: P.orangeBright,
                  lineHeight: 1.2,
                  whiteSpace: 'nowrap',
                }}
              >
                https://moheftech.pages.dev
              </div>
            </div>
          </div>
        </div>
      </div>
    </SceneCanvas>
  );
};
