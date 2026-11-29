import React, { useId } from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { EP5_COLORS, EP5_FONTS } from '../constants';
import { BrokenLcdScreen, GhostTypingScreen } from './LaptopScreens';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const MohefAvatar: React.FC<{ size: number }> = ({ size }) => {
  const uid = useId().replace(/:/g, '');
  const bgId = `${uid}-bg`;
  return (
    <svg width={size} height={size} viewBox="0 0 44 44" style={{ flexShrink: 0 }}>
      <defs>
        <linearGradient id={bgId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={EP5_COLORS.blueBright} />
          <stop offset="100%" stopColor={EP5_COLORS.blue} />
        </linearGradient>
      </defs>
      <circle cx={22} cy={22} r={22} fill={`url(#${bgId})`} />
      <path d="M 11 29 L 11 15 L 16 15 L 22 23 L 28 15 L 33 15 L 33 29 L 29 29 L 29 21 L 23.5 28 L 20.5 28 L 15 21 L 15 29 Z" fill="#FFFFFF" />
    </svg>
  );
};

const DoubleCheck: React.FC<{ read: boolean }> = ({ read }) => (
  <svg width={18} height={12} viewBox="0 0 18 12" style={{ display: 'inline-block', verticalAlign: 'middle' }}>
    <path
      d="M 1.5 6.2 L 4.6 9.3 L 10.6 2.5"
      fill="none"
      stroke={read ? EP5_COLORS.waTickBlue : '#667781'}
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M 6.2 6.2 L 9.3 9.3 L 15.8 2.5"
      fill="none"
      stroke={read ? EP5_COLORS.waTickBlue : '#667781'}
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const MohefContactBadge: React.FC<{ enterProgress: number; exitProgress?: number }> = ({
  enterProgress,
  exitProgress = 0,
}) => {
  const opacity = enterProgress * (1 - exitProgress);
  if (opacity <= 0.01) return null;
  const scale = 0.72 + enterProgress * 0.28;
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 12,
        padding: '12px 20px',
        borderRadius: 18,
        backgroundColor: 'rgba(255, 255, 255, 0.96)',
        border: `2.5px solid ${EP5_COLORS.blue}`,
        boxShadow: '0 14px 32px rgba(0, 40, 110, 0.28)',
        opacity,
        transform: `scale(${scale.toFixed(3)}) translate3d(0, ${((1 - enterProgress) * 18).toFixed(1)}px, 0)`,
      }}
    >
      <MohefAvatar size={42} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontFamily: EP5_FONTS.heading, fontSize: 22, fontWeight: 800, color: '#0F172A' }}>
            Mohef Tech
          </span>
          <svg width={18} height={18} viewBox="0 0 18 18">
            <circle cx={9} cy={9} r={9} fill="#25D366" />
            <path d="M 5 9.2 L 7.8 12 L 13 6.4" fill="none" stroke="#FFFFFF" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <span style={{ fontFamily: EP5_FONTS.body, fontSize: 15, fontWeight: 600, color: '#475569' }}>
          Kontak Tersimpan
        </span>
      </div>
    </div>
  );
};

export const SmartphoneCameraHand: React.FC<{
  platform: 'android' | 'ios';
  raiseProgress: number;
  flashStrength: number;
}> = ({ platform, raiseProgress, flashStrength }) => {
  const uid = useId().replace(/:/g, '');
  const flashGradId = `${uid}-flash`;
  const bodyGradId = `${uid}-phone`;
  if (raiseProgress <= 0.01) return null;

  const yOffset = (1 - raiseProgress) * 140;
  const tilt = platform === 'android' ? -12 : 10;

  return (
    <svg
      width={180}
      height={240}
      viewBox="0 0 180 240"
      style={{
        overflow: 'visible',
        opacity: Math.min(1, raiseProgress * 1.4),
        transform: `translate3d(0, ${yOffset.toFixed(1)}px, 0) rotate(${tilt}deg)`,
      }}
    >
      <defs>
        <linearGradient id={bodyGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={platform === 'ios' ? '#E2E8F0' : '#1E293B'} />
          <stop offset="100%" stopColor={platform === 'ios' ? '#94A3B8' : '#0F172A'} />
        </linearGradient>
        <radialGradient id={flashGradId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={1} />
          <stop offset="45%" stopColor="#FEF08A" stopOpacity={0.85} />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
        </radialGradient>
      </defs>

      <rect
        x={44}
        y={26}
        width={92}
        height={176}
        rx={platform === 'ios' ? 22 : 14}
        fill={`url(#${bodyGradId})`}
        stroke={platform === 'ios' ? '#CBD5E1' : '#334155'}
        strokeWidth={3}
      />
      {platform === 'ios' ? (
        <g>
          <rect x={54} y={38} width={38} height={38} rx={10} fill="#CBD5E1" stroke="#94A3B8" strokeWidth={1.5} />
          <circle cx={65} cy={49} r={7.5} fill="#0F172A" stroke="#475569" strokeWidth={1.5} />
          <circle cx={65} cy={66} r={7.5} fill="#0F172A" stroke="#475569" strokeWidth={1.5} />
          <circle cx={82} cy={57} r={7.5} fill="#0F172A" stroke="#475569" strokeWidth={1.5} />
          <circle cx={82} cy={45} r={3.2} fill="#FEF9C3" />
        </g>
      ) : (
        <g>
          <rect x={54} y={38} width={24} height={54} rx={12} fill="#020617" stroke="#334155" strokeWidth={1.5} />
          <circle cx={66} cy={50} r={7} fill="#1E293B" stroke="#475569" strokeWidth={1.5} />
          <circle cx={66} cy={68} r={7} fill="#1E293B" stroke="#475569" strokeWidth={1.5} />
          <circle cx={84} cy={56} r={3.4} fill="#FEF9C3" />
        </g>
      )}
      <path d="M 38 118 Q 22 146 38 188 L 138 188 Q 154 152 138 122 L 134 148 Q 92 164 46 146 Z" fill="#EDB794" stroke="#C98D68" strokeWidth={2} />

      {flashStrength > 0.02 && (
        <g opacity={flashStrength.toFixed(3)}>
          <circle cx={82} cy={52} r={88} fill={`url(#${flashGradId})`} />
          <polygon points="82,52 190,-10 190,130" fill="#FFFFFF" opacity={0.45} />
        </g>
      )}
    </svg>
  );
};

const CameraThumbnail: React.FC<{ variant: 'ghost' | 'lcd'; freezeFrame: number }> = ({ variant, freezeFrame }) => {
  const thumbW = 310;
  const thumbH = 184;
  const scale = thumbW / 528;
  return (
    <div
      style={{
        position: 'relative',
        width: thumbW,
        height: thumbH,
        borderRadius: 10,
        overflow: 'hidden',
        backgroundColor: variant === 'ghost' ? '#1E242D' : '#CBD5E1',
        border: variant === 'ghost' ? '4px solid #1E242D' : '4px solid #94A3B8',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: 528,
          height: 314,
          transformOrigin: '0 0',
          transform: `scale(${scale.toFixed(4)})`,
        }}
      >
        {variant === 'ghost' ? (
          <GhostTypingScreen typedProgress={1} ghostProgress={0.95} freezeFrame={freezeFrame} />
        ) : (
          <BrokenLcdScreen intensity={1} freezeFrame={freezeFrame} />
        )}
      </div>
    </div>
  );
};

export interface WhatsAppChatCardProps {
  openFrame: number;
  sendFrame: number;
  readFrame: number;
  shutterFrame: number;
}

export const WhatsAppAndroidCard: React.FC<WhatsAppChatCardProps> = ({
  openFrame,
  sendFrame,
  readFrame,
  shutterFrame,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const uid = useId().replace(/:/g, '');
  const patId = `${uid}-waAndPat`;

  const cardSpring = spring({
    frame: frame - openFrame,
    fps,
    config: { damping: 16, stiffness: 180, mass: 0.75 },
  });
  const bubbleSpring = spring({
    frame: frame - sendFrame,
    fps,
    config: { damping: 14, stiffness: 210, mass: 0.7 },
  });

  if (cardSpring <= 0.01) return null;
  const isRead = frame >= readFrame;
  const slideX = interpolate(cardSpring, [0, 1], [140, 0], clamp);
  const bubbleY = interpolate(bubbleSpring, [0, 1], [34, 0], clamp);

  return (
    <div
      style={{
        width: 604,
        height: 556,
        borderRadius: 24,
        overflow: 'hidden',
        backgroundColor: EP5_COLORS.waAndroidWallpaper,
        boxShadow: '0 22px 54px rgba(10, 20, 30, 0.36)',
        border: '5px solid #1E293B',
        display: 'flex',
        flexDirection: 'column',
        fontFamily: EP5_FONTS.android,
        opacity: cardSpring,
        transform: `translate3d(${slideX.toFixed(1)}px, 0, 0)`,
      }}
    >
      <div
        style={{
          height: 28,
          backgroundColor: '#054C44',
          padding: '0 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          color: '#FFFFFF',
          fontSize: 13,
          fontWeight: 700,
        }}
      >
        <span>09:14</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span>5G</span>
          <svg width={18} height={12} viewBox="0 0 18 12">
            <rect x={0} y={7} width={3} height={5} fill="#FFFFFF" />
            <rect x={5} y={5} width={3} height={7} fill="#FFFFFF" />
            <rect x={10} y={2} width={3} height={10} fill="#FFFFFF" />
            <rect x={15} y={0} width={3} height={12} fill="#FFFFFF" />
          </svg>
          <svg width={20} height={12} viewBox="0 0 20 12">
            <rect x={0.5} y={1} width={16} height={10} rx={2} fill="none" stroke="#FFFFFF" strokeWidth={1.4} />
            <rect x={2.5} y={3} width={11} height={6} fill="#FFFFFF" />
            <rect x={17} y={4} width={2} height={4} fill="#FFFFFF" />
          </svg>
        </div>
      </div>

      <div
        style={{
          height: 68,
          background: `linear-gradient(90deg, ${EP5_COLORS.waAndroidDark} 0%, ${EP5_COLORS.waAndroidTeal} 100%)`,
          padding: '0 14px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          color: '#FFFFFF',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <svg width={24} height={24} viewBox="0 0 24 24">
            <path d="M 19 12 H 6 M 12 6 L 6 12 L 12 18" fill="none" stroke="#FFFFFF" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <MohefAvatar size={42} />
          <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.15 }}>
            <span style={{ fontSize: 21, fontWeight: 700, color: '#FFFFFF' }}>Mohef Tech</span>
            <span style={{ fontSize: 13, color: '#CCFBF1', fontWeight: 500 }}>Online</span>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <svg width={22} height={22} viewBox="0 0 24 24">
            <rect x={2} y={6} width={14} height={12} rx={2.5} fill="#FFFFFF" />
            <polygon points="16,10 22,6.5 22,17.5 16,14" fill="#FFFFFF" />
          </svg>
          <svg width={20} height={20} viewBox="0 0 24 24">
            <path d="M 6 3 L 10 3 L 11.5 8 L 9 10 C 10.5 12.8 11.8 14.2 14.5 15.5 L 16.5 13 L 21 14.5 L 21 19 C 12 20 4 12 6 3 Z" fill="#FFFFFF" />
          </svg>
          <svg width={18} height={22} viewBox="0 0 18 22">
            <circle cx={9} cy={5} r={2.2} fill="#FFFFFF" />
            <circle cx={9} cy={11} r={2.2} fill="#FFFFFF" />
            <circle cx={9} cy={17} r={2.2} fill="#FFFFFF" />
          </svg>
        </div>
      </div>

      <div style={{ position: 'relative', flex: 1, padding: '14px 18px', overflow: 'hidden' }}>
        <svg width="100%" height="100%" style={{ position: 'absolute', inset: 0, opacity: 0.14 }}>
          <defs>
            <pattern id={patId} width="34" height="34" patternUnits="userSpaceOnUse">
              <circle cx="8" cy="8" r="2.2" fill="#8C7B6B" />
              <rect x="20" y="18" width="5" height="5" rx="1" fill="#8C7B6B" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#${patId})`} />
        </svg>

        <div style={{ position: 'relative', display: 'flex', justifyContent: 'center', marginBottom: 10 }}>
          <span
            style={{
              backgroundColor: 'rgba(225, 243, 251, 0.92)',
              color: '#475569',
              fontSize: 12,
              fontWeight: 700,
              padding: '4px 12px',
              borderRadius: 8,
            }}
          >
            HARI INI
          </span>
        </div>

        {bubbleSpring > 0.01 && (
          <div
            style={{
              position: 'relative',
              display: 'flex',
              justifyContent: 'flex-end',
              opacity: bubbleSpring,
              transform: `translate3d(0, ${bubbleY.toFixed(1)}px, 0) scale(${(0.9 + bubbleSpring * 0.1).toFixed(3)})`,
            }}
          >
            <div
              style={{
                position: 'relative',
                maxWidth: 344,
                backgroundColor: EP5_COLORS.waAndroidBubble,
                borderRadius: '12px 2px 12px 12px',
                padding: '8px 8px 8px 8px',
                boxShadow: '0 2px 6px rgba(0, 0, 0, 0.14)',
              }}
            >
              <svg
                width={12}
                height={12}
                viewBox="0 0 12 12"
                style={{ position: 'absolute', top: 0, right: -9 }}
              >
                <polygon points="0,0 12,0 0,12" fill={EP5_COLORS.waAndroidBubble} />
              </svg>
              <CameraThumbnail variant="ghost" freezeFrame={shutterFrame} />
              <div
                style={{
                  marginTop: 8,
                  padding: '0 4px',
                  fontSize: 18,
                  lineHeight: 1.3,
                  fontWeight: 600,
                  color: '#111B21',
                }}
              >
                Min, keyboard laptop ngetik sendiri & banyak tombol mati
              </div>
              <div
                style={{
                  marginTop: 4,
                  display: 'flex',
                  justifyContent: 'flex-end',
                  alignItems: 'center',
                  gap: 5,
                  fontSize: 13,
                  color: '#667781',
                  fontWeight: 600,
                }}
              >
                <span>09:14</span>
                <DoubleCheck read={isRead} />
              </div>
            </div>
          </div>
        )}
      </div>

      <div
        style={{
          height: 54,
          backgroundColor: '#ECE5DD',
          padding: '6px 10px',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
        }}
      >
        <div
          style={{
            flex: 1,
            height: 40,
            borderRadius: 20,
            backgroundColor: '#FFFFFF',
            padding: '0 14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            color: '#64748B',
            fontSize: 15,
          }}
        >
          <span>Ketik pesan</span>
          <svg width={20} height={20} viewBox="0 0 24 24">
            <rect x={3} y={6} width={18} height={13} rx={3} fill="none" stroke="#64748B" strokeWidth={2} />
            <circle cx={12} cy={12.5} r={3.2} fill="none" stroke="#64748B" strokeWidth={2} />
          </svg>
        </div>
        <div
          style={{
            width: 42,
            height: 42,
            borderRadius: 21,
            backgroundColor: EP5_COLORS.waAndroidTeal,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <svg width={20} height={20} viewBox="0 0 24 24">
            <polygon points="3,4 21,12 3,20 6,12" fill="#FFFFFF" />
          </svg>
        </div>
      </div>

      <div
        style={{
          height: 30,
          backgroundColor: '#111B21',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-evenly',
        }}
      >
        <svg width={14} height={14} viewBox="0 0 14 14">
          <polygon points="11,2 3,7 11,12" fill="none" stroke="#CBD5E1" strokeWidth={1.8} strokeLinejoin="round" />
        </svg>
        <svg width={14} height={14} viewBox="0 0 14 14">
          <circle cx={7} cy={7} r={5} fill="none" stroke="#CBD5E1" strokeWidth={1.8} />
        </svg>
        <svg width={14} height={14} viewBox="0 0 14 14">
          <rect x={2.5} y={2.5} width={9} height={9} rx={1.5} fill="none" stroke="#CBD5E1" strokeWidth={1.8} />
        </svg>
      </div>
    </div>
  );
};

export const WhatsAppIosCard: React.FC<WhatsAppChatCardProps> = ({
  openFrame,
  sendFrame,
  readFrame,
  shutterFrame,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const uid = useId().replace(/:/g, '');
  const patId = `${uid}-waIosPat`;

  const cardSpring = spring({
    frame: frame - openFrame,
    fps,
    config: { damping: 16, stiffness: 180, mass: 0.75 },
  });
  const bubbleSpring = spring({
    frame: frame - sendFrame,
    fps,
    config: { damping: 14, stiffness: 210, mass: 0.7 },
  });

  if (cardSpring <= 0.01) return null;
  const isRead = frame >= readFrame;
  const slideX = interpolate(cardSpring, [0, 1], [140, 0], clamp);
  const bubbleY = interpolate(bubbleSpring, [0, 1], [34, 0], clamp);

  return (
    <div
      style={{
        width: 604,
        height: 540,
        borderRadius: 34,
        overflow: 'hidden',
        backgroundColor: EP5_COLORS.waIosWallpaper,
        boxShadow: '0 22px 54px rgba(10, 20, 30, 0.34)',
        border: '5px solid #94A3B8',
        display: 'flex',
        flexDirection: 'column',
        fontFamily: EP5_FONTS.ios,
        opacity: cardSpring,
        transform: `translate3d(${slideX.toFixed(1)}px, 0, 0)`,
      }}
    >
      <div
        style={{
          height: 30,
          backgroundColor: EP5_COLORS.waIosHeader,
          padding: '0 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          color: '#000000',
          fontSize: 13,
          fontWeight: 700,
        }}
      >
        <span>12:34</span>
        <div style={{ width: 86, height: 18, borderRadius: 9, backgroundColor: '#0F172A' }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <svg width={18} height={12} viewBox="0 0 18 12">
            <rect x={0} y={7} width={3} height={5} rx={1} fill="#0F172A" />
            <rect x={5} y={5} width={3} height={7} rx={1} fill="#0F172A" />
            <rect x={10} y={2} width={3} height={10} rx={1} fill="#0F172A" />
            <rect x={15} y={0} width={3} height={12} rx={1} fill="#0F172A" />
          </svg>
          <svg width={22} height={12} viewBox="0 0 22 12">
            <rect x={0.5} y={1} width={18} height={10} rx={3} fill="none" stroke="#0F172A" strokeWidth={1.4} />
            <rect x={2.5} y={3} width={13} height={6} rx={1.5} fill="#0F172A" />
            <rect x={19.5} y={4} width={2} height={4} rx={1} fill="#0F172A" />
          </svg>
        </div>
      </div>

      <div
        style={{
          height: 66,
          backgroundColor: EP5_COLORS.waIosHeader,
          borderBottom: '1px solid #D1D5DB',
          padding: '0 14px',
          display: 'grid',
          gridTemplateColumns: '1fr auto 1fr',
          alignItems: 'center',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 2, color: EP5_COLORS.waIosBlue }}>
          <svg width={22} height={22} viewBox="0 0 24 24">
            <path d="M 15 5 L 8 12 L 15 19" fill="none" stroke={EP5_COLORS.waIosBlue} strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span style={{ fontSize: 17, fontWeight: 600 }}>Chat</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <MohefAvatar size={38} />
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', lineHeight: 1.15 }}>
            <span style={{ fontSize: 19, fontWeight: 700, color: '#000000' }}>Mohef Tech</span>
            <span style={{ fontSize: 12.5, color: '#64748B', fontWeight: 500 }}>online</span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 16 }}>
          <svg width={22} height={22} viewBox="0 0 24 24">
            <rect x={2} y={6} width={14} height={12} rx={3} fill="none" stroke={EP5_COLORS.waIosBlue} strokeWidth={2} />
            <polygon points="16,10 22,6.5 22,17.5 16,14" fill="none" stroke={EP5_COLORS.waIosBlue} strokeWidth={2} strokeLinejoin="round" />
          </svg>
          <svg width={20} height={20} viewBox="0 0 24 24">
            <path d="M 6 3 L 10 3 L 11.5 8 L 9 10 C 10.5 12.8 11.8 14.2 14.5 15.5 L 16.5 13 L 21 14.5 L 21 19 C 12 20 4 12 6 3 Z" fill="none" stroke={EP5_COLORS.waIosBlue} strokeWidth={2} strokeLinejoin="round" />
          </svg>
        </div>
      </div>

      <div style={{ position: 'relative', flex: 1, padding: '12px 18px', overflow: 'hidden' }}>
        <svg width="100%" height="100%" style={{ position: 'absolute', inset: 0, opacity: 0.12 }}>
          <defs>
            <pattern id={patId} width="32" height="32" patternUnits="userSpaceOnUse">
              <circle cx="10" cy="10" r="2" fill="#8C7B6B" />
              <path d="M 20 20 L 25 25" stroke="#8C7B6B" strokeWidth="1.6" strokeLinecap="round" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#${patId})`} />
        </svg>

        <div style={{ position: 'relative', display: 'flex', justifyContent: 'center', marginBottom: 8 }}>
          <span
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.85)',
              color: '#475569',
              fontSize: 12,
              fontWeight: 600,
              padding: '3px 12px',
              borderRadius: 10,
            }}
          >
            Hari Ini
          </span>
        </div>

        {bubbleSpring > 0.01 && (
          <div
            style={{
              position: 'relative',
              display: 'flex',
              justifyContent: 'flex-end',
              opacity: bubbleSpring,
              transform: `translate3d(0, ${bubbleY.toFixed(1)}px, 0) scale(${(0.9 + bubbleSpring * 0.1).toFixed(3)})`,
            }}
          >
            <div
              style={{
                position: 'relative',
                maxWidth: 344,
                backgroundColor: EP5_COLORS.waIosBubble,
                borderRadius: '18px 18px 4px 18px',
                padding: '8px 8px 8px 8px',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
              }}
            >
              <svg
                width={12}
                height={14}
                viewBox="0 0 12 14"
                style={{ position: 'absolute', bottom: 0, right: -8 }}
              >
                <path d="M 0 0 Q 2 10 12 14 L 0 14 Z" fill={EP5_COLORS.waIosBubble} />
              </svg>
              <CameraThumbnail variant="lcd" freezeFrame={shutterFrame} />
              <div
                style={{
                  marginTop: 8,
                  padding: '0 4px',
                  fontSize: 18,
                  lineHeight: 1.3,
                  fontWeight: 500,
                  color: '#0F172A',
                }}
              >
                Halo Mohef Tech, laptop jatuh & layar LCD retak bergaris
              </div>
              <div
                style={{
                  marginTop: 4,
                  display: 'flex',
                  justifyContent: 'flex-end',
                  alignItems: 'center',
                  gap: 5,
                  fontSize: 13,
                  color: '#64748B',
                  fontWeight: 500,
                }}
              >
                <span>12:34</span>
                <DoubleCheck read={isRead} />
              </div>
            </div>
          </div>
        )}
      </div>

      <div
        style={{
          height: 52,
          backgroundColor: EP5_COLORS.waIosHeader,
          borderTop: '1px solid #D1D5DB',
          padding: '6px 14px',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
        }}
      >
        <svg width={24} height={24} viewBox="0 0 24 24">
          <path d="M 12 5 V 19 M 5 12 H 19" stroke={EP5_COLORS.waIosBlue} strokeWidth={2.4} strokeLinecap="round" />
        </svg>
        <div
          style={{
            flex: 1,
            height: 36,
            borderRadius: 18,
            backgroundColor: '#FFFFFF',
            border: '1px solid #CBD5E1',
          }}
        />
        <svg width={22} height={22} viewBox="0 0 24 24">
          <rect x={3} y={6} width={18} height={13} rx={3} fill="none" stroke={EP5_COLORS.waIosBlue} strokeWidth={2} />
          <circle cx={12} cy={12.5} r={3.2} fill="none" stroke={EP5_COLORS.waIosBlue} strokeWidth={2} />
        </svg>
        <svg width={20} height={22} viewBox="0 0 24 24">
          <rect x={8} y={3} width={8} height={12} rx={4} fill="none" stroke={EP5_COLORS.waIosBlue} strokeWidth={2} />
          <path d="M 5 11 A 7 7 0 0 0 19 11 M 12 18 V 21" fill="none" stroke={EP5_COLORS.waIosBlue} strokeWidth={2} strokeLinecap="round" />
        </svg>
      </div>

      <div
        style={{
          height: 20,
          backgroundColor: EP5_COLORS.waIosHeader,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div style={{ width: 130, height: 5, borderRadius: 3, backgroundColor: '#1E293B' }} />
      </div>
    </div>
  );
};

export const CameraFlashOverlay: React.FC<{ shutterFrame: number }> = ({ shutterFrame }) => {
  const frame = useCurrentFrame();
  const alpha = interpolate(frame, [shutterFrame - 1, shutterFrame + 1, shutterFrame + 11], [0, 0.92, 0], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  if (alpha <= 0.01) return null;
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        backgroundColor: '#FFFFFF',
        opacity: alpha,
        pointerEvents: 'none',
        zIndex: 40,
      }}
    />
  );
};
