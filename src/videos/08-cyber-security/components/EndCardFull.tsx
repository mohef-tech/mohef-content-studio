import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import { BrandLogo, CustomSVGIcon } from '../../../lib/motion-craft';
import { CYBER_FONTS as F, CYBER_PALETTE as P, CYBER_S5_BEAT as B } from '../timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const WhatsAppBadgeIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="24" r="22" fill="#25D366" />
    <path
      d="M18.2 14.8C17.7 14.8 17 15 16.4 15.6C15.8 16.2 14.3 17.6 14.3 20.6C14.3 23.6 16.5 26.5 16.8 26.9C17.1 27.3 21.1 33.7 27.4 36.2C32.7 38.3 33.7 37.9 34.9 37.8C36.1 37.7 38.7 36.3 39.2 34.8C39.7 33.3 39.7 32.1 39.5 31.8C39.3 31.5 38.9 31.4 38.2 31C37.5 30.7 34.2 29.1 33.6 28.8C33 28.6 32.5 28.5 32.1 29.1C31.7 29.7 30.4 31.2 30 31.6C29.6 32 29.2 32.1 28.5 31.8C27.8 31.5 25.7 30.8 23.2 28.5C21.2 26.7 19.9 24.5 19.5 23.8C19.1 23.1 19.5 22.7 19.8 22.4C20.1 22.1 20.5 21.6 20.8 21.2C21.1 20.8 21.2 20.5 21.4 20.1C21.6 19.7 21.5 19.3 21.3 19C21.1 18.7 19.7 15.2 19.1 14.8C18.8 14.8 18.5 14.8 18.2 14.8Z"
      fill="#FFFFFF"
    />
  </svg>
);

const CONTACT_ROWS = [
  { tag: 'WEB', text: 'moheftech.pages.dev', primary: true },
  { tag: 'IG', text: 'Instagram: moheftech', primary: false },
  { tag: 'TT', text: 'TikTok: moheftech_', primary: false },
  { tag: 'WA', text: 'WhatsApp: 082336744354', primary: false },
] as const;

export const EndCardFull: React.FC = () => {
  const frame = useCurrentFrame();

  if (frame < B.endCardStart) return null;

  const enterT = interpolate(frame, [B.endCardStart, B.endCardSettled], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const slideY = (1 - enterT) * 28;
  const cardScale = 0.94 + 0.06 * enterT;

  return (
    <AbsoluteFill style={{ opacity: enterT, pointerEvents: 'none' }}>
      {/* Scrim gelap bernuansa dunia toko agar tetap konsisten tanpa latar kosong */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse 88% 78% at 50% 45%, rgba(7,13,26,0.72) 0%, rgba(7,13,26,0.88) 100%)',
          backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)',
        }}
      />

      <div
        style={{
          position: 'absolute',
          top: 320,
          left: 76,
          right: 76,
          opacity: enterT,
          transform: `translate3d(0, ${slideY}px, 0) scale(${cardScale})`,
        }}
      >
        <div
          style={{
            backgroundColor: 'rgba(15, 26, 48, 0.96)',
            borderRadius: 36,
            border: '3px solid #2A406C',
            boxShadow: '0 28px 64px rgba(0, 0, 0, 0.58), 0 0 0 1px rgba(255,255,255,0.06) inset',
            padding: '40px 40px 42px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
          }}
        >
          {/* Bar ikon WEB / IG / TT / WA */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 26,
              padding: '14px 30px',
              borderRadius: 24,
              backgroundColor: '#0A1324',
              border: `1.5px solid ${P.border}`,
              marginBottom: 24,
            }}
          >
            <CustomSVGIcon
              name="globe-meridian"
              size={42}
              color={P.white}
              accentColor={P.orangeBright}
              strokeWidth={3.2}
              startFrame={B.endCardStart}
            />
            <BrandLogo brand="instagram" size={40} />
            <BrandLogo brand="tiktok" size={40} />
            <WhatsAppBadgeIcon size={42} />
          </div>

          {/* MOHEF TECH paling besar */}
          <div
            style={{
              fontFamily: F.heading,
              fontSize: 88,
              fontWeight: 800,
              lineHeight: 0.98,
              letterSpacing: 2,
              color: P.white,
            }}
          >
            MOHEF TECH
          </div>

          {/* Pill oranye Konsultasi Dulu Gratis */}
          <div
            style={{
              marginTop: 16,
              padding: '11px 30px',
              borderRadius: 999,
              backgroundColor: P.orange,
              color: P.white,
              fontFamily: F.heading,
              fontSize: 30,
              fontWeight: 800,
              letterSpacing: 0.8,
              boxShadow: '0 10px 26px rgba(249, 115, 22, 0.35)',
            }}
          >
            Konsultasi Dulu Gratis
          </div>

          <div
            style={{
              width: '100%',
              height: 2,
              borderRadius: 2,
              backgroundColor: P.border,
              margin: '28px 0 24px',
            }}
          />

          {/* 4 baris kontak dengan label WEB / IG / TT / WA */}
          <div
            style={{
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              gap: 13,
              textAlign: 'left',
            }}
          >
            {CONTACT_ROWS.map((row) => (
              <div
                key={row.tag}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  backgroundColor: row.primary ? '#0A1324' : P.surfaceHi,
                  borderRadius: 20,
                  border: `2px solid ${row.primary ? P.orangeBright : P.border}`,
                  borderLeft: `8px solid ${row.primary ? P.orange : '#34D399'}`,
                  padding: '16px 22px',
                }}
              >
                <div
                  style={{
                    fontFamily: F.body,
                    fontSize: 33,
                    fontWeight: 700,
                    color: P.white,
                    letterSpacing: 0.3,
                    lineHeight: 1.2,
                  }}
                >
                  {row.text}
                </div>
                <div
                  style={{
                    fontFamily: F.mono,
                    fontSize: 22,
                    fontWeight: 700,
                    letterSpacing: 1.6,
                    color: row.primary ? P.orangeBright : '#6EE7B7',
                  }}
                >
                  {row.tag}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
