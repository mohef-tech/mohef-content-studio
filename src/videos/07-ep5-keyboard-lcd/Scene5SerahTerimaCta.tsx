import React, { useId, useMemo } from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { SfxCue } from '../../lib/motion-craft';
import { AudioStage, buildDuckEnvelope } from '../../lib/motion-craft/AudioStage';
import {
  AdminHandoverHands,
  HandoverCustomerStanding,
  RearAngleLaptop,
  ShopCounterSplitBackdrop,
  SpeechCalloutBubble,
  StandingCheckStudent,
  StandingCheckWorker,
  WarrantyCardAndStamp,
} from './components/HandoverAssets';
import { PhraseSubtitle } from './components/PhraseSubtitle';
import { UnitLabelSticker } from './components/ReceptionDeskStage';
import { OldPartReturnTray } from './components/ServicePartsAndTools';
import {
  EP5_COLORS,
  EP5_FONTS,
  EP5_SAFE_ZONE,
  KEYBOARD_LCD_HEIGHT,
  KEYBOARD_LCD_SCENE5_DURATION,
  KEYBOARD_LCD_WIDTH,
} from './constants';
import { SCENE5_CUES, SCENE5_DUCK_WORDS, SCENE5_PHRASES } from './timing';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const HandoverReceptionBackdrop: React.FC = () => {
  const frame = useCurrentFrame();
  const uid = useId().replace(/:/g, '');
  const wallGradId = `${uid}-hoWall`;
  const lightGradId = `${uid}-hoLight`;
  const counterTopId = `${uid}-hoTop`;
  const counterFrontId = `${uid}-hoFront`;
  const stripGradId = `${uid}-hoStrip`;
  const padGradId = `${uid}-hoPad`;
  const signGradId = `${uid}-hoSign`;

  const lampGlow = 0.88 + 0.12 * Math.sin(frame * 0.08);
  const counterTopY = 980;

  return (
    <svg width={KEYBOARD_LCD_WIDTH} height={KEYBOARD_LCD_HEIGHT} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
      <defs>
        <linearGradient id={wallGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#071B23" />
          <stop offset="52%" stopColor={EP5_COLORS.darkBlue} />
          <stop offset="100%" stopColor="#123E4F" />
        </linearGradient>
        <radialGradient id={lightGradId} cx="50%" cy="16%" r="64%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.22 * lampGlow} />
          <stop offset="48%" stopColor="#60A5FA" stopOpacity={0.12 * lampGlow} />
          <stop offset="100%" stopColor={EP5_COLORS.darkBlue} stopOpacity={0} />
        </radialGradient>
        <linearGradient id={counterTopId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F1F5F9" />
          <stop offset="50%" stopColor="#DCE4EE" />
          <stop offset="100%" stopColor="#B8C4D4" />
        </linearGradient>
        <linearGradient id={counterFrontId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#143C4B" />
          <stop offset="30%" stopColor={EP5_COLORS.darkBlue} />
          <stop offset="100%" stopColor="#051319" />
        </linearGradient>
        <linearGradient id={stripGradId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={EP5_COLORS.blue} stopOpacity={0.32} />
          <stop offset="28%" stopColor={EP5_COLORS.blue} stopOpacity={1} />
          <stop offset="50%" stopColor="#60A5FA" stopOpacity={1} />
          <stop offset="72%" stopColor={EP5_COLORS.blue} stopOpacity={1} />
          <stop offset="100%" stopColor={EP5_COLORS.blue} stopOpacity={0.32} />
        </linearGradient>
        <linearGradient id={padGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1D2632" />
          <stop offset="100%" stopColor={EP5_COLORS.charcoal} />
        </linearGradient>
        <linearGradient id={signGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0E3443" />
          <stop offset="100%" stopColor="#071C24" />
        </linearGradient>
      </defs>

      <rect x={0} y={0} width={1080} height={counterTopY} fill={`url(#${wallGradId})`} />

      {[24, 54, 84, 114, 966, 996, 1026, 1056].map((x) => (
        <rect key={x} x={x} y={0} width={14} height={counterTopY} fill="rgba(4, 14, 20, 0.42)" />
      ))}

      <rect x={165} y={108} width={750} height={16} rx={8} fill={EP5_COLORS.charcoal} stroke="#334155" strokeWidth={1.5} />
      <rect x={182} y={118} width={716} height={7} rx={3.5} fill={EP5_COLORS.white} opacity={0.94} />
      <path d={`M 182 125 L 898 125 L 1060 ${counterTopY} L 20 ${counterTopY} Z`} fill={`url(#${lightGradId})`} />

      <g transform="translate(316, 466)" opacity={0.58}>
        <rect x={0} y={0} width={448} height={96} rx={16} fill={`url(#${signGradId})`} stroke="rgba(96, 165, 250, 0.42)" strokeWidth={2} />
        <rect x={22} y={20} width={56} height={56} rx={12} fill={EP5_COLORS.blue} />
        <path
          d="M 36 60 L 36 36 L 44 36 L 50 45.5 L 56 36 L 64 36 L 64 60 L 57.5 60 L 57.5 46 L 52 54.5 L 48 54.5 L 42.5 46 L 42.5 60 Z"
          fill={EP5_COLORS.white}
        />
        <text x={96} y={50} fill={EP5_COLORS.white} fontFamily={EP5_FONTS.heading} fontSize={31} fontWeight={800}>
          MOHEF TECH
        </text>
        <text x={97} y={73} fill={EP5_COLORS.blueIce} fontFamily={EP5_FONTS.mono} fontSize={12.5} fontWeight={700} letterSpacing={1.8}>
          MEJA PENERIMAAN • SERVICE CENTER
        </text>
      </g>

      <rect x={0} y={counterTopY - 8} width={1080} height={8} fill={`url(#${stripGradId})`} />
      <rect x={0} y={counterTopY} width={1080} height={542} fill={`url(#${counterTopId})`} />
      <line x1={0} y1={counterTopY + 1} x2={1080} y2={counterTopY + 1} stroke={EP5_COLORS.white} strokeWidth={2.5} opacity={0.85} />

      <rect
        x={44}
        y={1006}
        width={482}
        height={492}
        rx={20}
        fill={`url(#${padGradId})`}
        stroke={EP5_COLORS.healthy}
        strokeWidth={2.4}
        opacity={0.94}
      />
      <rect
        x={554}
        y={1006}
        width={482}
        height={492}
        rx={20}
        fill={`url(#${padGradId})`}
        stroke={EP5_COLORS.healthy}
        strokeWidth={2.4}
        opacity={0.94}
      />

      <rect x={60} y={1022} width={450} height={460} rx={12} fill="none" stroke="rgba(186, 230, 253, 0.14)" strokeWidth={1.4} />
      <rect x={570} y={1022} width={450} height={460} rx={12} fill="none" stroke="rgba(186, 230, 253, 0.14)" strokeWidth={1.4} />

      <rect x={0} y={1522} width={1080} height={18} fill={EP5_COLORS.charcoal} />
      <rect x={0} y={1540} width={1080} height={7} fill={`url(#${stripGradId})`} />
      <rect x={0} y={1547} width={1080} height={373} fill={`url(#${counterFrontId})`} />

      {Array.from({ length: 18 }, (_, i) => (
        <rect key={i} x={32 + i * 58} y={1566} width={18} height={334} rx={4} fill="rgba(4, 15, 22, 0.34)" />
      ))}
    </svg>
  );
};

const Babak1TopHud: React.FC<{ stamped: boolean }> = ({ stamped }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({
    frame: frame - 4,
    fps,
    config: { damping: 16, stiffness: 175, mass: 0.78 },
  });

  return (
    <div
      style={{
        position: 'absolute',
        top: EP5_SAFE_ZONE.topMin,
        left: EP5_SAFE_ZONE.sideX,
        right: EP5_SAFE_ZONE.sideX,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 10,
        opacity: enter,
        transform: `translate3d(0, ${((1 - enter) * 18).toFixed(1)}px, 0)`,
        pointerEvents: 'none',
        zIndex: 30,
      }}
    >
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 10,
          padding: '8px 18px',
          borderRadius: 12,
          backgroundColor: 'rgba(10, 42, 53, 0.94)',
          border: `2px solid ${stamped ? EP5_COLORS.healthy : EP5_COLORS.blue}`,
        }}
      >
        <span style={{ fontFamily: EP5_FONTS.heading, fontSize: 20, fontWeight: 800, color: EP5_COLORS.white }}>
          MOHEF TECH
        </span>
        <span style={{ color: 'rgba(186, 230, 253, 0.5)', fontWeight: 700 }}>|</span>
        <span style={{ fontFamily: EP5_FONTS.mono, fontSize: 16, fontWeight: 700, color: stamped ? '#86EFAC' : EP5_COLORS.blueIce }}>
          SERAH TERIMA TRANSPARAN
        </span>
      </div>

      <div
        style={{
          fontFamily: EP5_FONTS.heading,
          fontSize: 45,
          fontWeight: 800,
          lineHeight: 1.12,
          letterSpacing: -0.9,
          color: EP5_COLORS.white,
          textAlign: 'center',
          textShadow: '0 4px 18px rgba(0, 0, 0, 0.45)',
        }}
      >
        Unit, Part Bekas &amp; Garansi Resmi
      </div>

      <div
        style={{
          padding: '9px 20px',
          borderRadius: 13,
          backgroundColor: 'rgba(7, 24, 32, 0.9)',
          border: `1.6px solid ${stamped ? EP5_COLORS.healthy : EP5_COLORS.blueBright}`,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 10,
        }}
      >
        <div style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: stamped ? EP5_COLORS.healthy : EP5_COLORS.blueBright }} />
        <span style={{ fontFamily: EP5_FONTS.body, fontSize: 21, fontWeight: 700, color: EP5_COLORS.offWhite }}>
          {stamped
            ? 'Bergaransi resmi • Cek langsung bersama sebelum dibawa pulang'
            : 'Diserahkan lengkap dengan komponen lama sebagai bukti transparan'}
        </span>
      </div>
    </div>
  );
};

const Babak2UpperHud: React.FC<{ opacity: number }> = ({ opacity }) => {
  if (opacity <= 0.01) return null;

  return (
    <div
      style={{
        position: 'absolute',
        top: 240,
        left: EP5_SAFE_ZONE.sideX,
        right: EP5_SAFE_ZONE.sideX,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 14,
        opacity,
        transform: `translate3d(0, ${((1 - opacity) * -20).toFixed(1)}px, 0)`,
        pointerEvents: 'none',
        zIndex: 32,
      }}
    >
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 10,
          padding: '8px 20px',
          borderRadius: 12,
          backgroundColor: 'rgba(10, 42, 53, 0.94)',
          border: `2px solid ${EP5_COLORS.healthy}`,
        }}
      >
        <span style={{ fontFamily: EP5_FONTS.heading, fontSize: 20, fontWeight: 800, color: EP5_COLORS.white }}>
          MOHEF TECH
        </span>
        <span style={{ color: 'rgba(186, 230, 253, 0.5)', fontWeight: 700 }}>|</span>
        <span style={{ fontFamily: EP5_FONTS.mono, fontSize: 16, fontWeight: 700, color: '#86EFAC' }}>
          CEK LANGSUNG DI MEJA TOKO
        </span>
      </div>

      <div
        style={{
          fontFamily: EP5_FONTS.heading,
          fontSize: 48,
          fontWeight: 800,
          lineHeight: 1.12,
          letterSpacing: -0.9,
          color: EP5_COLORS.white,
          textAlign: 'center',
          textShadow: '0 4px 18px rgba(0, 0, 0, 0.45)',
        }}
      >
        Dicek Langsung, Lega Tanpa Drama
      </div>

      <div
        style={{
          padding: '10px 22px',
          borderRadius: 13,
          backgroundColor: 'rgba(7, 24, 32, 0.92)',
          border: `1.6px solid ${EP5_COLORS.blueBright}`,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 10,
        }}
      >
        <div style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: EP5_COLORS.healthy }} />
        <span style={{ fontFamily: EP5_FONTS.body, fontSize: 21, fontWeight: 700, color: EP5_COLORS.offWhite }}>
          Kondisi unit dipastikan normal sebelum dibawa kembali beraktivitas
        </span>
      </div>
    </div>
  );
};

const Babak3UpperCtaOverlay: React.FC<{
  visibleProgress: number;
  hookSpring: number;
  cekGratisSpring: number;
  servicesSpring: number;
  whatsappSpring: number;
}> = ({ visibleProgress, hookSpring, cekGratisSpring, servicesSpring, whatsappSpring }) => {
  const frame = useCurrentFrame();
  if (visibleProgress <= 0.005) return null;

  const { cekGratisFrame, whatsappFrame } = SCENE5_CUES;
  const shimmerX = interpolate(frame, [cekGratisFrame + 4, cekGratisFrame + 42], [-220, 1020], clamp);
  const shimmerAlpha = interpolate(frame, [cekGratisFrame + 4, cekGratisFrame + 16, cekGratisFrame + 42], [0, 0.28, 0], clamp);
  const waPulse = frame >= whatsappFrame ? 1 + 0.01 * Math.sin((frame - whatsappFrame) * 0.14) : 1;

  return (
    <div
      style={{
        position: 'absolute',
        top: 165,
        left: EP5_SAFE_ZONE.sideX,
        right: EP5_SAFE_ZONE.sideX,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 11,
        opacity: visibleProgress,
        pointerEvents: 'none',
        zIndex: 36,
      }}
    >
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 12,
          padding: '8px 20px',
          borderRadius: 14,
          backgroundColor: EP5_COLORS.charcoal,
          border: `2px solid ${EP5_COLORS.blue}`,
          boxShadow: '0 10px 26px rgba(0, 86, 210, 0.34)',
          opacity: hookSpring,
          transform: `translate3d(0, ${((1 - hookSpring) * 16).toFixed(1)}px, 0)`,
        }}
      >
        <div
          style={{
            width: 30,
            height: 30,
            borderRadius: 8,
            backgroundColor: EP5_COLORS.blue,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <svg width={18} height={18} viewBox="0 0 44 44">
            <path
              d="M 8 34 L 8 10 L 16 10 L 22 20.5 L 28 10 L 36 10 L 36 34 L 29.5 34 L 29.5 21 L 24 29.5 L 20 29.5 L 14.5 21 L 14.5 34 Z"
              fill={EP5_COLORS.white}
            />
          </svg>
        </div>
        <span
          style={{
            fontFamily: EP5_FONTS.heading,
            fontSize: 22,
            fontWeight: 800,
            letterSpacing: 0.6,
            color: EP5_COLORS.white,
          }}
        >
          MOHEF TECH
        </span>
        <span style={{ color: 'rgba(186, 230, 253, 0.45)', fontWeight: 700 }}>|</span>
        <span
          style={{
            fontFamily: EP5_FONTS.heading,
            fontSize: 19,
            fontWeight: 800,
            color: EP5_COLORS.blueIce,
          }}
        >
          Punya Kendala Serupa?
        </span>
      </div>

      <div
        style={{
          position: 'relative',
          width: '100%',
          borderRadius: 20,
          overflow: 'hidden',
          background: `linear-gradient(135deg, ${EP5_COLORS.blue} 0%, #0042A8 62%, ${EP5_COLORS.darkBlue} 100%)`,
          border: `2.5px solid ${EP5_COLORS.white}`,
          boxShadow: '0 18px 42px rgba(0, 86, 210, 0.44)',
          padding: '15px 24px',
          boxSizing: 'border-box',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          opacity: cekGratisSpring,
          transform: `translate3d(0, ${((1 - cekGratisSpring) * 20).toFixed(1)}px, 0) scale(${(0.92 + cekGratisSpring * 0.08).toFixed(3)})`,
        }}
      >
        {shimmerAlpha > 0.01 && (
          <div
            style={{
              position: 'absolute',
              top: -30,
              bottom: -30,
              left: shimmerX,
              width: 130,
              background: 'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.8) 50%, rgba(255,255,255,0) 100%)',
              transform: 'skewX(-18deg)',
              opacity: shimmerAlpha,
              pointerEvents: 'none',
            }}
          />
        )}

        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 13,
              backgroundColor: 'rgba(255, 255, 255, 0.16)',
              border: `2px solid ${EP5_COLORS.white}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <svg width={26} height={26} viewBox="0 0 24 24">
              <path
                d="M 5 12.5 L 10 17.5 L 19 7.5"
                fill="none"
                stroke={EP5_COLORS.white}
                strokeWidth={3.2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <span
              style={{
                fontFamily: EP5_FONTS.heading,
                fontSize: 44,
                fontWeight: 800,
                lineHeight: 1.04,
                letterSpacing: -0.9,
                color: EP5_COLORS.white,
              }}
            >
              CEK AWAL GRATIS
            </span>
            <span
              style={{
                fontFamily: EP5_FONTS.body,
                fontSize: 17,
                fontWeight: 700,
                color: EP5_COLORS.blueIce,
              }}
            >
              Diagnosa menyeluruh • Estimasi transparan sebelum dikerjakan
            </span>
          </div>
        </div>

        <div
          style={{
            padding: '9px 18px',
            borderRadius: 12,
            backgroundColor: EP5_COLORS.white,
            fontFamily: EP5_FONTS.mono,
            fontSize: 22,
            fontWeight: 700,
            color: EP5_COLORS.blue,
            flexShrink: 0,
          }}
        >
          RP 0
        </div>
      </div>

      <div
        style={{
          width: '100%',
          borderRadius: 18,
          backgroundColor: EP5_COLORS.charcoal,
          border: `2px solid ${EP5_COLORS.blue}`,
          boxShadow: '0 14px 32px rgba(0, 0, 0, 0.42)',
          padding: '13px 22px',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 5,
          textAlign: 'center',
          opacity: servicesSpring,
          transform: `translate3d(0, ${((1 - servicesSpring) * 18).toFixed(1)}px, 0)`,
        }}
      >
        <span
          style={{
            fontFamily: EP5_FONTS.mono,
            fontSize: 13,
            fontWeight: 700,
            letterSpacing: 1.5,
            color: EP5_COLORS.blueIce,
          }}
        >
          LAYANAN RESMI MOHEF TECH
        </span>
        <div
          style={{
            fontFamily: EP5_FONTS.heading,
            fontSize: 27,
            fontWeight: 800,
            lineHeight: 1.15,
            color: EP5_COLORS.white,
          }}
        >
          Rakit PC &amp; Service Hardware{' '}
          <span style={{ color: EP5_COLORS.blueSky }}>(Laptop dan Komputer)</span>
        </div>
        <div
          style={{
            fontFamily: EP5_FONTS.body,
            fontSize: 15.5,
            fontWeight: 600,
            color: '#CBD5E1',
          }}
        >
          Part Original • Pengerjaan Rapi • Transparan &amp; Bergaransi Resmi
        </div>
      </div>

      <div
        style={{
          width: '100%',
          borderRadius: 20,
          backgroundColor: EP5_COLORS.white,
          border: `3.5px solid ${EP5_COLORS.blue}`,
          boxShadow: '0 18px 40px rgba(0, 86, 210, 0.36)',
          padding: '13px 24px',
          boxSizing: 'border-box',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          opacity: whatsappSpring,
          transform: `translate3d(0, ${((1 - whatsappSpring) * 18).toFixed(1)}px, 0) scale(${(waPulse * (0.94 + whatsappSpring * 0.06)).toFixed(4)})`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 15 }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 13,
              backgroundColor: EP5_COLORS.blue,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <svg width={28} height={28} viewBox="0 0 24 24">
              <path
                d="M12 3 C7 3 3 6.8 3 11.5 C3 13.4 3.7 15.1 4.8 16.5 L3.6 20.6 L7.9 19.4 C9.2 20.1 10.5 20.4 12 20.4 C17 20.4 21 16.4 21 11.7 C21 6.8 17 3 12 3 Z"
                fill="none"
                stroke={EP5_COLORS.white}
                strokeWidth={2.2}
                strokeLinejoin="round"
              />
              <path
                d="M9.4 8.6 C9.8 8.6 10.2 9.5 10.4 10 C10.5 10.4 10.1 10.8 9.9 11.1 C10.3 11.9 11.1 12.6 12 13 C12.3 12.8 12.7 12.4 13.1 12.6 C13.6 12.8 14.5 13.2 14.5 13.6 C14.5 14.4 13.6 15 12.8 15 C11.1 15 8.6 12.6 8.6 10.6 C8.6 9.8 9 8.6 9.4 8.6 Z"
                fill={EP5_COLORS.white}
              />
            </svg>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <span
              style={{
                fontFamily: EP5_FONTS.mono,
                fontSize: 13.5,
                fontWeight: 700,
                letterSpacing: 1.0,
                color: EP5_COLORS.blue,
              }}
            >
              WHATSAPP KONSULTASI RESMI
            </span>
            <span
              style={{
                fontFamily: EP5_FONTS.mono,
                fontSize: 44,
                fontWeight: 700,
                lineHeight: 1.02,
                letterSpacing: 1.6,
                fontVariantNumeric: 'tabular-nums',
                color: EP5_COLORS.charcoal,
              }}
            >
              082336744354
            </span>
          </div>
        </div>

        <div
          style={{
            padding: '12px 18px',
            borderRadius: 12,
            backgroundColor: EP5_COLORS.darkBlue,
            fontFamily: EP5_FONTS.heading,
            fontSize: 17,
            fontWeight: 800,
            color: EP5_COLORS.white,
            whiteSpace: 'nowrap',
            flexShrink: 0,
          }}
        >
          KONSULTASI SEKARANG
        </div>
      </div>
    </div>
  );
};

const LowerSplitStageBackdrop: React.FC = () => {
  const uid = useId().replace(/:/g, '');
  const upperBgId = `${uid}-upBg`;
  const upperGlowId = `${uid}-upGlow`;
  const upperGridId = `${uid}-upGrid`;
  const skirtGradId = `${uid}-botSkirt`;
  const trimGradId = `${uid}-botTrim`;

  return (
    <svg width={KEYBOARD_LCD_WIDTH} height={KEYBOARD_LCD_HEIGHT} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
      <defs>
        <linearGradient id={upperBgId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#071B23" />
          <stop offset="55%" stopColor={EP5_COLORS.darkBlue} />
          <stop offset="100%" stopColor="#0C2C38" />
        </linearGradient>
        <radialGradient id={upperGlowId} cx="50%" cy="28%" r="55%">
          <stop offset="0%" stopColor={EP5_COLORS.blue} stopOpacity={0.28} />
          <stop offset="60%" stopColor={EP5_COLORS.blue} stopOpacity={0.07} />
          <stop offset="100%" stopColor={EP5_COLORS.darkBlue} stopOpacity={0} />
        </radialGradient>
        <pattern id={upperGridId} width="60" height="60" patternUnits="userSpaceOnUse">
          <path d="M 60 0 L 0 0 0 60" fill="none" stroke="#FFFFFF" strokeOpacity={0.04} strokeWidth={1} />
        </pattern>
        <linearGradient id={skirtGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#143C4B" />
          <stop offset="28%" stopColor={EP5_COLORS.darkBlue} />
          <stop offset="100%" stopColor="#051319" />
        </linearGradient>
        <linearGradient id={trimGradId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={EP5_COLORS.blue} stopOpacity={0.35} />
          <stop offset="50%" stopColor="#60A5FA" stopOpacity={1} />
          <stop offset="100%" stopColor={EP5_COLORS.blue} stopOpacity={0.35} />
        </linearGradient>
      </defs>

      <rect x={0} y={0} width={1080} height={852} fill={`url(#${upperBgId})`} />
      <rect x={0} y={0} width={1080} height={852} fill={`url(#${upperGridId})`} />
      <rect x={0} y={0} width={1080} height={852} fill={`url(#${upperGlowId})`} />
      <rect x={0} y={0} width={1080} height={8} fill={EP5_COLORS.blue} />

      <rect x={0} y={1656} width={1080} height={14} fill={EP5_COLORS.charcoal} />
      <rect x={0} y={1670} width={1080} height={6} fill={`url(#${trimGradId})`} />
      <rect x={0} y={1676} width={1080} height={244} fill={`url(#${skirtGradId})`} />
      {Array.from({ length: 18 }, (_, i) => (
        <rect key={i} x={32 + i * 58} y={1690} width={18} height={214} rx={4} fill="rgba(4, 15, 22, 0.34)" />
      ))}
    </svg>
  );
};

export const Scene5SerahTerimaCta: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const duckEnvelope = useMemo(
    () => buildDuckEnvelope(SCENE5_DUCK_WORDS, fps, durationInFrames, 0.32),
    [fps, durationInFrames]
  );
  const fadeOutFrames = Math.round(fps * 1.4);

  const {
    customersArrive,
    laptopsHandoverStart,
    oldPartsEnter,
    warrantyCardEnter,
    warrantyStampFrame,
    toSplitStart,
    toSplitEnd,
    studentCheckStart,
    studentSighFrame,
    studentBubbleFrame,
    workerSighFrame,
    workerBubbleFrame,
    toCtaStart,
    toCtaEnd,
    ctaHookFrame,
    cekGratisFrame,
    servicesFrame,
    whatsappFrame,
  } = SCENE5_CUES;

  const toSplitT = interpolate(frame, [toSplitStart, toSplitEnd], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const toCtaT = interpolate(frame, [toCtaStart, toCtaEnd], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });

  const showBabak1 = frame <= toSplitEnd + 2;
  const showSplitAndCta = frame >= toSplitStart;
  const subtitleBottomOffset = interpolate(toSplitT, [0, 1], [EP5_SAFE_ZONE.subtitleBottom, 130], clamp);

  const studentArriveSpring = spring({
    frame: frame - customersArrive,
    fps,
    config: { damping: 17, stiffness: 155, mass: 0.85 },
  });
  const workerArriveSpring = spring({
    frame: frame - (customersArrive + 8),
    fps,
    config: { damping: 17, stiffness: 155, mass: 0.85 },
  });

  const handoverSlideT = interpolate(frame, [laptopsHandoverStart, laptopsHandoverStart + 26], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const laptopSlideUpY = interpolate(handoverSlideT, [0, 1], [62, 0], clamp);

  const adminHandsIn = interpolate(frame, [laptopsHandoverStart - 6, laptopsHandoverStart + 14], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const adminHandsOut = interpolate(frame, [warrantyCardEnter + 28, warrantyCardEnter + 50], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const adminHandsAlpha = adminHandsIn * (1 - adminHandsOut);

  const oldPartASpring = spring({
    frame: frame - oldPartsEnter,
    fps,
    config: { damping: 16, stiffness: 175, mass: 0.78 },
  });
  const oldPartBSpring = spring({
    frame: frame - (oldPartsEnter + 10),
    fps,
    config: { damping: 16, stiffness: 175, mass: 0.78 },
  });

  const warrantyCardSpring = spring({
    frame: frame - warrantyCardEnter,
    fps,
    config: { damping: 16, stiffness: 170, mass: 0.8 },
  });
  const warrantyStampSpring = spring({
    frame: frame - warrantyStampFrame,
    fps,
    config: { damping: 13, stiffness: 210, mass: 0.72 },
  });

  const studentSighProgress = interpolate(frame, [studentSighFrame, studentSighFrame + 22], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const workerSighProgress = interpolate(frame, [workerSighFrame, workerSighFrame + 22], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });

  const studentBubbleSpring = spring({
    frame: frame - studentBubbleFrame,
    fps,
    config: { damping: 14, stiffness: 185, mass: 0.74 },
  });
  const workerBubbleSpring = spring({
    frame: frame - workerBubbleFrame,
    fps,
    config: { damping: 14, stiffness: 185, mass: 0.74 },
  });

  const ctaHookSpring = spring({
    frame: frame - ctaHookFrame,
    fps,
    config: { damping: 16, stiffness: 170, mass: 0.78 },
  });
  const cekGratisSpring = spring({
    frame: frame - cekGratisFrame,
    fps,
    config: { damping: 14, stiffness: 185, mass: 0.75 },
  });
  const servicesSpring = spring({
    frame: frame - servicesFrame,
    fps,
    config: { damping: 16, stiffness: 175, mass: 0.78 },
  });
  const whatsappSpring = spring({
    frame: frame - whatsappFrame,
    fps,
    config: { damping: 15, stiffness: 180, mass: 0.78 },
  });

  return (
    <AbsoluteFill style={{ backgroundColor: EP5_COLORS.deepSurface, overflow: 'hidden' }}>
      <AudioStage
        bedSrc=""
        sfxTrackSrc=""
        musicSrc="audio/songs/B27-vox-documentary-piano.wav"
        narrationSrc="audio/vo/ep5/ep5-scene5.mp3"
        words={SCENE5_DUCK_WORDS}
        baseMusicVolume={0.14}
        narrationVolume={1.0}
      />

      {KEYBOARD_LCD_SCENE5_DURATION > 300 && (
        <Sequence from={300} durationInFrames={KEYBOARD_LCD_SCENE5_DURATION - 300}>
          <Audio
            src={staticFile('audio/songs/B27-vox-documentary-piano.wav')}
            volume={(localFrame) => {
              const globalFrame = localFrame + 300;
              const duck = duckEnvelope[Math.min(globalFrame, duckEnvelope.length - 1)] ?? 1;
              const fadeIn = Math.min(1, localFrame / 4);
              const rem = durationInFrames - globalFrame;
              const fadeOut = Math.min(1, rem / Math.max(1, fadeOutFrames));
              return 0.14 * duck * fadeIn * fadeOut;
            }}
          />
        </Sequence>
      )}

      <SfxCue frame={customersArrive} sfx="pop-in" volume={0.22} durationInFrames={16} />
      <SfxCue frame={laptopsHandoverStart} sfx="transition-whoosh-soft" volume={0.22} durationInFrames={22} />
      <SfxCue frame={oldPartsEnter} sfx="k2" volume={0.26} durationInFrames={18} />
      <SfxCue frame={oldPartsEnter + 10} sfx="k3" volume={0.26} durationInFrames={18} />
      <SfxCue frame={warrantyCardEnter} sfx="k1" volume={0.26} durationInFrames={18} />
      <SfxCue frame={warrantyStampFrame} sfx="impact-soft" volume={0.34} durationInFrames={18} />
      <SfxCue frame={warrantyStampFrame + 2} sfx="confirm-glass" volume={0.26} durationInFrames={20} />

      <SfxCue frame={toSplitStart} sfx="transition-swipe" volume={0.26} durationInFrames={24} />
      <SfxCue frame={studentCheckStart} sfx="typing-soft" volume={0.16} durationInFrames={30} />
      <SfxCue frame={studentBubbleFrame} sfx="pop-plop" volume={0.32} durationInFrames={18} />
      <SfxCue frame={workerBubbleFrame} sfx="pop-plop" volume={0.32} durationInFrames={18} />
      <SfxCue frame={workerBubbleFrame + 10} sfx="confirm-chime" volume={0.22} durationInFrames={24} />

      <SfxCue frame={toCtaStart} sfx="transition-whoosh-soft" volume={0.28} durationInFrames={24} />
      <SfxCue frame={ctaHookFrame} sfx="pop-in" volume={0.22} durationInFrames={16} />
      <SfxCue frame={cekGratisFrame} sfx="confirm-chime" volume={0.32} durationInFrames={24} />
      <SfxCue frame={servicesFrame} sfx="data-reveal" volume={0.24} durationInFrames={22} />
      <SfxCue frame={whatsappFrame} sfx="confirm-glass" volume={0.3} durationInFrames={22} />

      {showBabak1 && (
        <AbsoluteFill style={{ opacity: 1 - toSplitT }}>
          <HandoverReceptionBackdrop />

          <div style={{ position: 'absolute', left: 96, top: 534, zIndex: 8 }}>
            <HandoverCustomerStanding
              customer="student"
              enterProgress={studentArriveSpring}
              smileBoost={frame >= warrantyStampFrame ? 1 : 0.72}
            />
          </div>

          <div style={{ position: 'absolute', left: 624, top: 534, zIndex: 8 }}>
            <HandoverCustomerStanding
              customer="worker"
              enterProgress={workerArriveSpring}
              smileBoost={frame >= warrantyStampFrame ? 1 : 0.72}
            />
          </div>

          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 980,
              width: 1080,
              height: 542,
              background: 'linear-gradient(180deg, #F1F5F9 0%, #DCE4EE 50%, #B8C4D4 100%)',
              borderTop: `8px solid ${EP5_COLORS.blue}`,
              zIndex: 10,
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: 44,
                top: 22,
                width: 482,
                height: 492,
                borderRadius: 20,
                background: `linear-gradient(180deg, #1D2632 0%, ${EP5_COLORS.charcoal} 100%)`,
                border: `2.4px solid ${EP5_COLORS.healthy}`,
                opacity: 0.94,
              }}
            />
            <div
              style={{
                position: 'absolute',
                left: 554,
                top: 22,
                width: 482,
                height: 492,
                borderRadius: 20,
                background: `linear-gradient(180deg, #1D2632 0%, ${EP5_COLORS.charcoal} 100%)`,
                border: `2.4px solid ${EP5_COLORS.healthy}`,
                opacity: 0.94,
              }}
            />
          </div>

          <div
            style={{
              position: 'absolute',
              left: 112,
              top: 942 + laptopSlideUpY,
              zIndex: 14,
            }}
          >
            <RearAngleLaptop variant="dark" orientation="away-left" width={366} screenGlow={0.9} />
            <div style={{ position: 'absolute', left: -24, top: -18, zIndex: 16 }}>
              <UnitLabelSticker
                label="Milik A"
                subLabel="KEYBOARD ORI"
                accentColor={EP5_COLORS.blue}
                approved
                approvedLabel="SIAP SERAH"
                compact
              />
            </div>
          </div>

          <div
            style={{
              position: 'absolute',
              left: 602,
              top: 942 + laptopSlideUpY,
              zIndex: 14,
            }}
          >
            <RearAngleLaptop variant="silver" orientation="away-right" width={366} screenGlow={0.9} />
            <div style={{ position: 'absolute', right: -24, top: -18, zIndex: 16 }}>
              <UnitLabelSticker
                label="Milik B"
                subLabel="PANEL LCD ORI"
                accentColor={EP5_COLORS.darkBlue}
                approved
                approvedLabel="SIAP SERAH"
                compact
              />
            </div>
          </div>

          <div
            style={{
              position: 'absolute',
              left: 68,
              top: 1244,
              transformOrigin: 'top left',
              transform: 'scale(0.84)',
              zIndex: 16,
            }}
          >
            <OldPartReturnTray variant="keyboard" enterProgress={oldPartASpring} />
          </div>

          <div
            style={{
              position: 'absolute',
              left: 876,
              top: 1244,
              transformOrigin: 'top left',
              transform: 'scale(0.84)',
              zIndex: 16,
            }}
          >
            <OldPartReturnTray variant="lcd" enterProgress={oldPartBSpring} />
          </div>

          <div style={{ position: 'absolute', left: 290, top: 1252, zIndex: 18 }}>
            <WarrantyCardAndStamp enterProgress={warrantyCardSpring} stampProgress={warrantyStampSpring} />
          </div>

          <AdminHandoverHands progress={adminHandsAlpha} />

          <Babak1TopHud stamped={frame >= warrantyStampFrame} />
        </AbsoluteFill>
      )}

      {showSplitAndCta && (
        <AbsoluteFill style={{ opacity: toSplitT, pointerEvents: 'none' }}>
          <LowerSplitStageBackdrop />

          <Babak2UpperHud opacity={1 - toCtaT} />

          <Babak3UpperCtaOverlay
            visibleProgress={toCtaT}
            hookSpring={ctaHookSpring}
            cekGratisSpring={cekGratisSpring}
            servicesSpring={servicesSpring}
            whatsappSpring={whatsappSpring}
          />

          <div
            style={{
              position: 'absolute',
              top: 848,
              left: 0,
              width: KEYBOARD_LCD_WIDTH,
              height: 4,
              background: `linear-gradient(90deg, ${EP5_COLORS.darkBlue} 0%, ${EP5_COLORS.blueBright} 50%, ${EP5_COLORS.darkBlue} 100%)`,
              boxShadow: '0 0 18px rgba(0, 86, 210, 0.55)',
              zIndex: 40,
            }}
          />

          <div
            style={{
              position: 'absolute',
              top: 852,
              left: 0,
              width: KEYBOARD_LCD_WIDTH,
              height: 398,
              overflow: 'hidden',
            }}
          >
            <ShopCounterSplitBackdrop height={398} counterTopY={288} counterHeight={96} matSide="left" signAlign="left" />

            <div
              style={{
                position: 'absolute',
                top: 14,
                right: 28,
                padding: '5px 13px',
                borderRadius: 9,
                backgroundColor: 'rgba(10, 42, 53, 0.94)',
                border: `1.6px solid ${EP5_COLORS.blue}`,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                zIndex: 25,
              }}
            >
              <div style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: EP5_COLORS.healthy }} />
              <span style={{ fontFamily: EP5_FONTS.mono, fontSize: 12.5, fontWeight: 700, color: EP5_COLORS.blueIce }}>
                CEK DI KONTER • MILIK A
              </span>
            </div>

            <div
              style={{
                position: 'absolute',
                left: 660,
                top: 10,
                transformOrigin: 'top left',
                transform: 'scale(0.74)',
                zIndex: 12,
              }}
            >
              <StandingCheckStudent sighProgress={studentSighProgress} typing={1} part="body" />
            </div>

            <div style={{ position: 'absolute', left: 446, top: 116, zIndex: 16 }}>
              <RearAngleLaptop variant="dark" orientation="profile-facing-right" width={330} screenGlow={1} />
              <div
                style={{
                  position: 'absolute',
                  left: -146,
                  top: 196,
                  transformOrigin: 'top left',
                  transform: 'scale(0.84)',
                }}
              >
                <UnitLabelSticker
                  label="Milik A"
                  subLabel="KEYBOARD OK"
                  accentColor={EP5_COLORS.blue}
                  approved
                  approvedLabel="NORMAL ✓"
                  compact
                />
              </div>
            </div>

            <div
              style={{
                position: 'absolute',
                left: 660,
                top: 10,
                transformOrigin: 'top left',
                transform: 'scale(0.74)',
                zIndex: 20,
              }}
            >
              <StandingCheckStudent sighProgress={studentSighProgress} typing={1} part="arms" />
            </div>

            <div style={{ position: 'absolute', left: 196, top: 28, zIndex: 28 }}>
              <SpeechCalloutBubble
                text="Untung ada Mohef Tech!"
                tailSide="right"
                enterProgress={studentBubbleSpring}
                maxWidth={490}
                compact
              />
            </div>
          </div>

          <div
            style={{
              position: 'absolute',
              top: 1250,
              left: 0,
              width: KEYBOARD_LCD_WIDTH,
              height: 8,
              background: `linear-gradient(90deg, ${EP5_COLORS.darkBlue} 0%, ${EP5_COLORS.blueBright} 50%, ${EP5_COLORS.darkBlue} 100%)`,
              boxShadow: '0 0 22px rgba(0, 86, 210, 0.65)',
              zIndex: 40,
            }}
          />

          <div
            style={{
              position: 'absolute',
              top: 1258,
              left: 0,
              width: KEYBOARD_LCD_WIDTH,
              height: 398,
              overflow: 'hidden',
            }}
          >
            <ShopCounterSplitBackdrop height={398} counterTopY={288} counterHeight={96} matSide="right" signAlign="right" />

            <div
              style={{
                position: 'absolute',
                top: 14,
                left: 28,
                padding: '5px 13px',
                borderRadius: 9,
                backgroundColor: 'rgba(10, 42, 53, 0.94)',
                border: `1.6px solid ${EP5_COLORS.blue}`,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                zIndex: 25,
              }}
            >
              <div style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: EP5_COLORS.healthy }} />
              <span style={{ fontFamily: EP5_FONTS.mono, fontSize: 12.5, fontWeight: 700, color: EP5_COLORS.blueIce }}>
                CEK DI KONTER • MILIK B
              </span>
            </div>

            <div
              style={{
                position: 'absolute',
                left: 96,
                top: 8,
                transformOrigin: 'top left',
                transform: 'scale(0.74)',
                zIndex: 12,
              }}
            >
              <StandingCheckWorker sighProgress={workerSighProgress} typing={1} part="body" />
            </div>

            <div style={{ position: 'absolute', left: 318, top: 114, zIndex: 16 }}>
              <RearAngleLaptop variant="silver" orientation="profile-facing-left" width={330} screenGlow={1} />
              <div
                style={{
                  position: 'absolute',
                  right: -136,
                  top: 196,
                  transformOrigin: 'top left',
                  transform: 'scale(0.84)',
                }}
              >
                <UnitLabelSticker
                  label="Milik B"
                  subLabel="LCD ORI OK"
                  accentColor={EP5_COLORS.darkBlue}
                  approved
                  approvedLabel="NORMAL ✓"
                  compact
                />
              </div>
            </div>

            <div
              style={{
                position: 'absolute',
                left: 96,
                top: 8,
                transformOrigin: 'top left',
                transform: 'scale(0.74)',
                zIndex: 20,
              }}
            >
              <StandingCheckWorker sighProgress={workerSighProgress} typing={1} part="arms" />
            </div>

            <div style={{ position: 'absolute', left: 356, top: 20, zIndex: 28 }}>
              <SpeechCalloutBubble
                text="Mohef Tech memang bisa diandalkan di kondisi darurat!"
                tailSide="left"
                enterProgress={workerBubbleSpring}
                maxWidth={668}
                compact
              />
            </div>
          </div>
        </AbsoluteFill>
      )}

      <PhraseSubtitle phrases={SCENE5_PHRASES} bottomOffset={subtitleBottomOffset} />
    </AbsoluteFill>
  );
};

export default Scene5SerahTerimaCta;
