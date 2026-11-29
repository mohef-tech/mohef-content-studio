import React, { useId } from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { EP5_COLORS, EP5_FONTS, EP5_SAFE_ZONE } from '../constants';
import { BrokenLcdScreen, GhostTypingScreen } from './LaptopScreens';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const MohefBrandMark: React.FC<{ size: number }> = ({ size }) => {
  const uid = useId().replace(/:/g, '');
  const bgId = `${uid}-mBg`;
  return (
    <svg width={size} height={size} viewBox="0 0 44 44" style={{ flexShrink: 0 }}>
      <defs>
        <linearGradient id={bgId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={EP5_COLORS.blueBright} />
          <stop offset="100%" stopColor={EP5_COLORS.blue} />
        </linearGradient>
      </defs>
      <rect x={0} y={0} width={44} height={44} rx={11} fill={`url(#${bgId})`} />
      <path
        d="M 11 30 L 11 14 L 16 14 L 22 22.5 L 28 14 L 33 14 L 33 30 L 29 30 L 29 20.5 L 23.5 28 L 20.5 28 L 15 20.5 L 15 30 Z"
        fill={EP5_COLORS.white}
      />
    </svg>
  );
};

const DoubleTick: React.FC<{ color?: string }> = ({ color = '#BAE6FD' }) => (
  <svg width={18} height={12} viewBox="0 0 18 12" style={{ display: 'inline-block', verticalAlign: 'middle' }}>
    <path
      d="M 1.5 6.2 L 4.6 9.3 L 10.6 2.5"
      fill="none"
      stroke={color}
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M 6.2 6.2 L 9.3 9.3 L 15.8 2.5"
      fill="none"
      stroke={color}
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const MiniPhotoPreview: React.FC<{ variant: 'ghost' | 'lcd' }> = ({ variant }) => {
  const thumbW = 108;
  const thumbH = 64;
  const scale = thumbW / 528;
  return (
    <div
      style={{
        position: 'relative',
        width: thumbW,
        height: thumbH,
        borderRadius: 8,
        overflow: 'hidden',
        flexShrink: 0,
        border: '2px solid rgba(10, 42, 53, 0.18)',
        backgroundColor: EP5_COLORS.charcoal,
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
          <GhostTypingScreen typedProgress={1} ghostProgress={0.92} freezeFrame={180} />
        ) : (
          <BrokenLcdScreen intensity={1} freezeFrame={240} />
        )}
      </div>
    </div>
  );
};

const TypingDots: React.FC<{ frame: number }> = ({ frame }) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 6,
      padding: '10px 16px',
      borderRadius: '16px 4px 16px 16px',
      backgroundColor: 'rgba(0, 86, 210, 0.24)',
      border: '1.5px solid rgba(96, 165, 250, 0.45)',
    }}
  >
    {[0, 1, 2].map((i) => {
      const bounce = Math.sin(frame * 0.45 - i * 1.1) * 3.5;
      return (
        <div
          key={i}
          style={{
            width: 8,
            height: 8,
            borderRadius: 4,
            backgroundColor: EP5_COLORS.blueIce,
            transform: `translate3d(0, ${bounce.toFixed(1)}px, 0)`,
          }}
        />
      );
    })}
  </div>
);

export interface AdminChatConsoleProps {
  replyAFrame: number;
  replyBFrame: number;
  routeBadgeFrame: number;
}

export const AdminChatConsole: React.FC<AdminChatConsoleProps> = ({
  replyAFrame,
  replyBFrame,
  routeBadgeFrame,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const uid = useId().replace(/:/g, '');
  const bgGradId = `${uid}-admBg`;
  const glowGradId = `${uid}-admGlow`;

  const shellEnter = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 175, mass: 0.78 },
  });
  const replyASpring = spring({
    frame: frame - replyAFrame,
    fps,
    config: { damping: 15, stiffness: 195, mass: 0.72 },
  });
  const replyBSpring = spring({
    frame: frame - replyBFrame,
    fps,
    config: { damping: 15, stiffness: 195, mass: 0.72 },
  });
  const routeSpring = spring({
    frame: frame - routeBadgeFrame,
    fps,
    config: { damping: 16, stiffness: 185, mass: 0.75 },
  });

  const typingA = frame >= Math.max(6, replyAFrame - 14) && frame < replyAFrame;
  const typingB = frame >= Math.max(24, replyBFrame - 14) && frame < replyBFrame;

  return (
    <div
      style={{
        position: 'relative',
        width: 1080,
        height: 1920,
        overflow: 'hidden',
        backgroundColor: EP5_COLORS.darkBlue,
      }}
    >
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <linearGradient id={bgGradId} x1="0" y1="0" x2="0.4" y2="1">
            <stop offset="0%" stopColor="#071B23" />
            <stop offset="52%" stopColor={EP5_COLORS.darkBlue} />
            <stop offset="100%" stopColor="#0F3544" />
          </linearGradient>
          <radialGradient id={glowGradId} cx="50%" cy="22%" r="60%">
            <stop offset="0%" stopColor={EP5_COLORS.blue} stopOpacity={0.32} />
            <stop offset="60%" stopColor={EP5_COLORS.blue} stopOpacity={0.08} />
            <stop offset="100%" stopColor={EP5_COLORS.darkBlue} stopOpacity={0} />
          </radialGradient>
        </defs>
        <rect x={0} y={0} width={1080} height={1920} fill={`url(#${bgGradId})`} />
        <rect x={0} y={0} width={1080} height={1920} fill={`url(#${glowGradId})`} />
      </svg>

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
          opacity: shellEnter,
          transform: `translate3d(0, ${((1 - shellEnter) * 20).toFixed(1)}px, 0)`,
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
            border: `2px solid ${EP5_COLORS.blue}`,
          }}
        >
          <div style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: EP5_COLORS.healthy }} />
          <span
            style={{
              fontFamily: EP5_FONTS.heading,
              fontSize: 20,
              fontWeight: 800,
              letterSpacing: 0.6,
              color: EP5_COLORS.white,
            }}
          >
            MOHEF TECH
          </span>
          <span style={{ color: 'rgba(186, 230, 253, 0.5)', fontWeight: 700 }}>|</span>
          <span
            style={{
              fontFamily: EP5_FONTS.mono,
              fontSize: 16,
              fontWeight: 700,
              color: EP5_COLORS.blueIce,
            }}
          >
            ADMIN CS • RESPON CEPAT
          </span>
        </div>

        <div
          style={{
            fontFamily: EP5_FONTS.heading,
            fontSize: 48,
            fontWeight: 800,
            lineHeight: 1.1,
            letterSpacing: -0.9,
            color: EP5_COLORS.white,
            textAlign: 'center',
          }}
        >
          Admin Balas Chat Pelanggan
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          top: 406,
          left: 62,
          right: 62,
          borderRadius: 28,
          overflow: 'hidden',
          backgroundColor: EP5_COLORS.charcoal,
          border: '2.5px solid rgba(96, 165, 250, 0.35)',
          boxShadow: '0 28px 64px rgba(0, 0, 0, 0.48)',
          opacity: shellEnter,
          transform: `translate3d(0, ${((1 - shellEnter) * 28).toFixed(1)}px, 0) scale(${(0.96 + shellEnter * 0.04).toFixed(4)})`,
        }}
      >
        <div
          style={{
            height: 82,
            background: `linear-gradient(90deg, ${EP5_COLORS.darkBlue} 0%, #0D3A4A 65%, #0B2D48 100%)`,
            borderBottom: `2px solid ${EP5_COLORS.blue}`,
            padding: '0 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <MohefBrandMark size={46} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <span style={{ fontFamily: EP5_FONTS.heading, fontSize: 24, fontWeight: 800, color: EP5_COLORS.white }}>
                Admin Mohef Tech
              </span>
              <span style={{ fontFamily: EP5_FONTS.mono, fontSize: 14, fontWeight: 700, color: EP5_COLORS.blueIce }}>
                INBOX LAYANAN SERVIS • 2 PESAN MASUK
              </span>
            </div>
          </div>

          <div
            style={{
              padding: '7px 14px',
              borderRadius: 999,
              backgroundColor: 'rgba(34, 197, 94, 0.16)',
              border: '1.5px solid rgba(34, 197, 94, 0.6)',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <div style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: EP5_COLORS.healthy }} />
            <span style={{ fontFamily: EP5_FONTS.mono, fontSize: 14, fontWeight: 700, color: '#86EFAC' }}>
              ONLINE
            </span>
          </div>
        </div>

        <div style={{ padding: '22px 24px', display: 'flex', flexDirection: 'column', gap: 20, backgroundColor: '#15191F' }}>
          <div
            style={{
              borderRadius: 20,
              backgroundColor: EP5_COLORS.charcoal,
              border: '1.5px solid rgba(255, 255, 255, 0.1)',
              padding: '18px 20px',
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 12,
                    backgroundColor: EP5_COLORS.darkBlue,
                    border: `2px solid ${EP5_COLORS.blue}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: EP5_FONTS.heading,
                    fontSize: 20,
                    fontWeight: 800,
                    color: EP5_COLORS.white,
                  }}
                >
                  A
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontFamily: EP5_FONTS.heading, fontSize: 20, fontWeight: 800, color: EP5_COLORS.white }}>
                    Pelanggan A • Mahasiswa
                  </span>
                  <span style={{ fontFamily: EP5_FONTS.mono, fontSize: 13, fontWeight: 700, color: '#94A3B8' }}>
                    09:14 • KELUHAN KEYBOARD
                  </span>
                </div>
              </div>
              <span
                style={{
                  padding: '5px 12px',
                  borderRadius: 8,
                  backgroundColor: 'rgba(0, 86, 210, 0.22)',
                  border: '1px solid rgba(96, 165, 250, 0.45)',
                  fontFamily: EP5_FONTS.mono,
                  fontSize: 13,
                  fontWeight: 700,
                  color: EP5_COLORS.blueIce,
                }}
              >
                UNIT A
              </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
              <div
                style={{
                  maxWidth: '86%',
                  backgroundColor: EP5_COLORS.white,
                  borderRadius: '4px 16px 16px 16px',
                  padding: '12px 14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  boxShadow: '0 6px 18px rgba(0, 0, 0, 0.24)',
                }}
              >
                <MiniPhotoPreview variant="ghost" />
                <div style={{ fontFamily: EP5_FONTS.body, fontSize: 19, fontWeight: 600, lineHeight: 1.3, color: EP5_COLORS.charcoal }}>
                  Min, keyboard laptop ngetik sendiri & banyak tombol mati
                </div>
              </div>
            </div>

            {typingA && (
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <TypingDots frame={frame} />
              </div>
            )}

            {replyASpring > 0.01 && (
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  opacity: replyASpring,
                  transform: `translate3d(0, ${((1 - replyASpring) * 18).toFixed(1)}px, 0) scale(${(0.94 + replyASpring * 0.06).toFixed(3)})`,
                }}
              >
                <div
                  style={{
                    maxWidth: '88%',
                    backgroundColor: EP5_COLORS.blue,
                    borderRadius: '16px 4px 16px 16px',
                    padding: '13px 16px',
                    boxShadow: '0 10px 24px rgba(0, 86, 210, 0.36)',
                  }}
                >
                  <div style={{ fontFamily: EP5_FONTS.body, fontSize: 20, fontWeight: 700, lineHeight: 1.34, color: EP5_COLORS.white }}>
                    Halo Kak! Siap dibantu ya. Silakan langsung bawa laptopnya ke toko Mohef Tech untuk dicek teknisi kami.
                  </div>
                  <div style={{ marginTop: 6, display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontFamily: EP5_FONTS.mono, fontSize: 12.5, fontWeight: 700, color: EP5_COLORS.blueIce }}>
                      Admin • 09:15
                    </span>
                    <DoubleTick />
                  </div>
                </div>
              </div>
            )}
          </div>

          <div
            style={{
              borderRadius: 20,
              backgroundColor: EP5_COLORS.charcoal,
              border: '1.5px solid rgba(255, 255, 255, 0.1)',
              padding: '18px 20px',
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 12,
                    backgroundColor: '#334155',
                    border: '2px solid #94A3B8',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: EP5_FONTS.heading,
                    fontSize: 20,
                    fontWeight: 800,
                    color: EP5_COLORS.white,
                  }}
                >
                  B
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontFamily: EP5_FONTS.heading, fontSize: 20, fontWeight: 800, color: EP5_COLORS.white }}>
                    Pelanggan B • Pekerja
                  </span>
                  <span style={{ fontFamily: EP5_FONTS.mono, fontSize: 13, fontWeight: 700, color: '#94A3B8' }}>
                    12:34 • KELUHAN PANEL LCD
                  </span>
                </div>
              </div>
              <span
                style={{
                  padding: '5px 12px',
                  borderRadius: 8,
                  backgroundColor: 'rgba(148, 163, 184, 0.18)',
                  border: '1px solid rgba(203, 213, 225, 0.4)',
                  fontFamily: EP5_FONTS.mono,
                  fontSize: 13,
                  fontWeight: 700,
                  color: EP5_COLORS.offWhite,
                }}
              >
                UNIT B
              </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
              <div
                style={{
                  maxWidth: '86%',
                  backgroundColor: EP5_COLORS.white,
                  borderRadius: '4px 16px 16px 16px',
                  padding: '12px 14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  boxShadow: '0 6px 18px rgba(0, 0, 0, 0.24)',
                }}
              >
                <MiniPhotoPreview variant="lcd" />
                <div style={{ fontFamily: EP5_FONTS.body, fontSize: 19, fontWeight: 600, lineHeight: 1.3, color: EP5_COLORS.charcoal }}>
                  Halo Mohef Tech, laptop jatuh & layar LCD retak bergaris
                </div>
              </div>
            </div>

            {typingB && (
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <TypingDots frame={frame} />
              </div>
            )}

            {replyBSpring > 0.01 && (
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  opacity: replyBSpring,
                  transform: `translate3d(0, ${((1 - replyBSpring) * 18).toFixed(1)}px, 0) scale(${(0.94 + replyBSpring * 0.06).toFixed(3)})`,
                }}
              >
                <div
                  style={{
                    maxWidth: '88%',
                    backgroundColor: EP5_COLORS.blue,
                    borderRadius: '16px 4px 16px 16px',
                    padding: '13px 16px',
                    boxShadow: '0 10px 24px rgba(0, 86, 210, 0.36)',
                  }}
                >
                  <div style={{ fontFamily: EP5_FONTS.body, fontSize: 20, fontWeight: 700, lineHeight: 1.34, color: EP5_COLORS.white }}>
                    Halo Kak! Tenang, bisa ditangani. Boleh langsung antar unitnya ke toko agar segera dicek menyeluruh ya.
                  </div>
                  <div style={{ marginTop: 6, display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontFamily: EP5_FONTS.mono, fontSize: 12.5, fontWeight: 700, color: EP5_COLORS.blueIce }}>
                      Admin • 12:35
                    </span>
                    <DoubleTick />
                  </div>
                </div>
              </div>
            )}
          </div>

          {routeSpring > 0.01 && (
            <div
              style={{
                padding: '16px 22px',
                borderRadius: 16,
                background: `linear-gradient(90deg, ${EP5_COLORS.darkBlue} 0%, #0B3A5E 100%)`,
                border: `2px solid ${EP5_COLORS.blueBright}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                opacity: routeSpring,
                transform: `translate3d(0, ${((1 - routeSpring) * 16).toFixed(1)}px, 0)`,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: 12,
                    backgroundColor: EP5_COLORS.blue,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <svg width={24} height={24} viewBox="0 0 24 24">
                    <path
                      d="M 12 2 C 8.1 2 5 5.1 5 9 C 5 14.2 12 22 12 22 C 12 22 19 14.2 19 9 C 19 5.1 15.9 2 12 2 Z"
                      fill="none"
                      stroke={EP5_COLORS.white}
                      strokeWidth={2.2}
                    />
                    <circle cx={12} cy={9} r={2.8} fill={EP5_COLORS.white} />
                  </svg>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontFamily: EP5_FONTS.heading, fontSize: 22, fontWeight: 800, color: EP5_COLORS.white }}>
                    Diarahkan ke Toko Mohef Tech
                  </span>
                  <span style={{ fontFamily: EP5_FONTS.body, fontSize: 16, fontWeight: 600, color: EP5_COLORS.blueIce }}>
                    Penerimaan unit & pengecekan menyeluruh teknisi
                  </span>
                </div>
              </div>
              <svg width={28} height={28} viewBox="0 0 24 24">
                <path
                  d="M 5 12 H 19 M 13 6 L 19 12 L 13 18"
                  fill="none"
                  stroke={EP5_COLORS.white}
                  strokeWidth={2.6}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export interface ConfirmationChatOverlayProps {
  openFrame: number;
  sendAFrame: number;
  sendBFrame: number;
  approveAFrame: number;
  approveBFrame: number;
  executeBannerFrame: number;
}

export const ConfirmationChatOverlay: React.FC<ConfirmationChatOverlayProps> = ({
  openFrame,
  sendAFrame,
  sendBFrame,
  approveAFrame,
  approveBFrame,
  executeBannerFrame,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerEnter = spring({
    frame: frame - openFrame,
    fps,
    config: { damping: 16, stiffness: 180, mass: 0.75 },
  });
  const cardASpring = spring({
    frame: frame - (openFrame + 4),
    fps,
    config: { damping: 16, stiffness: 185, mass: 0.72 },
  });
  const cardBSpring = spring({
    frame: frame - (openFrame + 9),
    fps,
    config: { damping: 16, stiffness: 185, mass: 0.72 },
  });
  const adminASpring = spring({
    frame: frame - sendAFrame,
    fps,
    config: { damping: 15, stiffness: 195, mass: 0.7 },
  });
  const adminBSpring = spring({
    frame: frame - sendBFrame,
    fps,
    config: { damping: 15, stiffness: 195, mass: 0.7 },
  });
  const replyASpring = spring({
    frame: frame - approveAFrame,
    fps,
    config: { damping: 14, stiffness: 205, mass: 0.68 },
  });
  const replyBSpring = spring({
    frame: frame - approveBFrame,
    fps,
    config: { damping: 14, stiffness: 205, mass: 0.68 },
  });
  const execSpring = spring({
    frame: frame - executeBannerFrame,
    fps,
    config: { damping: 15, stiffness: 190, mass: 0.72 },
  });

  const connectorOpacity = interpolate(frame, [openFrame + 10, openFrame + 22], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

  const renderConfirmCard = (cfg: {
    unitLabel: 'Milik A' | 'Milik B';
    customerTitle: string;
    actionBadge: string;
    adminMessage: string;
    customerReply: string;
    cardSpring: number;
    adminSpring: number;
    replySpring: number;
    left: number;
  }) => {
    const isApproved = cfg.replySpring > 0.25;
    return (
      <div
        style={{
          position: 'absolute',
          left: cfg.left,
          top: 392,
          width: 472,
          borderRadius: 22,
          overflow: 'hidden',
          backgroundColor: 'rgba(18, 24, 32, 0.96)',
          border: `2.5px solid ${isApproved ? EP5_COLORS.healthy : EP5_COLORS.blue}`,
          boxShadow: isApproved
            ? '0 22px 48px rgba(34, 197, 94, 0.24)'
            : '0 22px 48px rgba(0, 0, 0, 0.45)',
          opacity: cfg.cardSpring,
          transform: `translate3d(0, ${((1 - cfg.cardSpring) * 24).toFixed(1)}px, 0) scale(${(0.95 + cfg.cardSpring * 0.05).toFixed(3)})`,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <div
          style={{
            padding: '13px 16px',
            backgroundColor: EP5_COLORS.darkBlue,
            borderBottom: '1.5px solid rgba(96, 165, 250, 0.35)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <MohefBrandMark size={34} />
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontFamily: EP5_FONTS.heading, fontSize: 18, fontWeight: 800, color: EP5_COLORS.white }}>
                {cfg.customerTitle}
              </span>
              <span style={{ fontFamily: EP5_FONTS.mono, fontSize: 12, fontWeight: 700, color: EP5_COLORS.blueIce }}>
                ADMIN MOHEF TECH
              </span>
            </div>
          </div>
          <span
            style={{
              padding: '5px 10px',
              borderRadius: 8,
              backgroundColor: EP5_COLORS.white,
              fontFamily: EP5_FONTS.heading,
              fontSize: 15,
              fontWeight: 800,
              color: EP5_COLORS.darkBlue,
            }}
          >
            {cfg.unitLabel}
          </span>
        </div>

        <div style={{ padding: '14px 14px 16px', display: 'flex', flexDirection: 'column', gap: 12, minHeight: 372 }}>
          {cfg.adminSpring > 0.01 && (
            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                opacity: cfg.adminSpring,
                transform: `translate3d(0, ${((1 - cfg.adminSpring) * 16).toFixed(1)}px, 0)`,
              }}
            >
              <div
                style={{
                  width: '94%',
                  backgroundColor: EP5_COLORS.blue,
                  borderRadius: '15px 4px 15px 15px',
                  padding: '11px 13px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                  boxShadow: '0 8px 20px rgba(0, 86, 210, 0.3)',
                }}
              >
                <div
                  style={{
                    alignSelf: 'flex-start',
                    padding: '4px 10px',
                    borderRadius: 7,
                    backgroundColor: 'rgba(10, 42, 53, 0.65)',
                    border: '1px solid rgba(186, 230, 253, 0.45)',
                    fontFamily: EP5_FONTS.mono,
                    fontSize: 12.5,
                    fontWeight: 700,
                    color: EP5_COLORS.white,
                  }}
                >
                  {cfg.actionBadge}
                </div>
                <div style={{ fontFamily: EP5_FONTS.body, fontSize: 17.5, fontWeight: 700, lineHeight: 1.32, color: EP5_COLORS.white }}>
                  {cfg.adminMessage}
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 5 }}>
                  <span style={{ fontFamily: EP5_FONTS.mono, fontSize: 11.5, fontWeight: 700, color: EP5_COLORS.blueIce }}>
                    Konfirmasi
                  </span>
                  <DoubleTick />
                </div>
              </div>
            </div>
          )}

          {cfg.replySpring > 0.01 && (
            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-start',
                opacity: cfg.replySpring,
                transform: `translate3d(0, ${((1 - cfg.replySpring) * 16).toFixed(1)}px, 0) scale(${(0.92 + cfg.replySpring * 0.08).toFixed(3)})`,
              }}
            >
              <div
                style={{
                  maxWidth: '92%',
                  backgroundColor: '#DCF8C6',
                  borderRadius: '4px 15px 15px 15px',
                  padding: '11px 14px',
                  border: '2px solid rgba(34, 197, 94, 0.55)',
                  boxShadow: '0 8px 20px rgba(0, 0, 0, 0.24)',
                }}
              >
                <div style={{ fontFamily: EP5_FONTS.heading, fontSize: 19, fontWeight: 800, lineHeight: 1.28, color: '#052E16' }}>
                  {cfg.customerReply}
                </div>
              </div>
            </div>
          )}

          {isApproved && (
            <div
              style={{
                marginTop: 'auto',
                padding: '9px 12px',
                borderRadius: 11,
                backgroundColor: 'rgba(34, 197, 94, 0.16)',
                border: '1.5px solid rgba(34, 197, 94, 0.72)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                opacity: cfg.replySpring,
              }}
            >
              <svg width={18} height={18} viewBox="0 0 18 18">
                <circle cx={9} cy={9} r={9} fill={EP5_COLORS.healthy} />
                <path
                  d="M 5 9.2 L 7.8 12 L 13.2 6.2"
                  fill="none"
                  stroke={EP5_COLORS.white}
                  strokeWidth={2.3}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span style={{ fontFamily: EP5_FONTS.mono, fontSize: 14, fontWeight: 700, color: '#86EFAC', letterSpacing: 0.6 }}>
                PELANGGAN SETUJU
              </span>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 25 }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, opacity: connectorOpacity }}>
        <line
          x1={292}
          y1={838}
          x2={295}
          y2={1018}
          stroke={replyASpring > 0.25 ? EP5_COLORS.healthy : EP5_COLORS.blueBright}
          strokeWidth={3}
          strokeDasharray="7 6"
        />
        <circle
          cx={295}
          cy={1018}
          r={7}
          fill={replyASpring > 0.25 ? EP5_COLORS.healthy : EP5_COLORS.blueBright}
          stroke={EP5_COLORS.white}
          strokeWidth={2}
        />
        <line
          x1={788}
          y1={838}
          x2={785}
          y2={1018}
          stroke={replyBSpring > 0.25 ? EP5_COLORS.healthy : EP5_COLORS.blueBright}
          strokeWidth={3}
          strokeDasharray="7 6"
        />
        <circle
          cx={785}
          cy={1018}
          r={7}
          fill={replyBSpring > 0.25 ? EP5_COLORS.healthy : EP5_COLORS.blueBright}
          stroke={EP5_COLORS.white}
          strokeWidth={2}
        />
      </svg>

      <div
        style={{
          position: 'absolute',
          top: EP5_SAFE_ZONE.topMin,
          left: EP5_SAFE_ZONE.sideX,
          right: EP5_SAFE_ZONE.sideX,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 8,
          opacity: headerEnter,
          transform: `translate3d(0, ${((1 - headerEnter) * 18).toFixed(1)}px, 0)`,
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            padding: '7px 18px',
            borderRadius: 11,
            backgroundColor: 'rgba(10, 42, 53, 0.94)',
            border: `2px solid ${EP5_COLORS.blue}`,
          }}
        >
          <span style={{ fontFamily: EP5_FONTS.heading, fontSize: 19, fontWeight: 800, color: EP5_COLORS.white }}>
            MOHEF TECH
          </span>
          <span style={{ color: 'rgba(186, 230, 253, 0.5)', fontWeight: 700 }}>|</span>
          <span style={{ fontFamily: EP5_FONTS.mono, fontSize: 15.5, fontWeight: 700, color: EP5_COLORS.blueIce }}>
            KONFIRMASI PELANGGAN
          </span>
        </div>
        <div
          style={{
            fontFamily: EP5_FONTS.heading,
            fontSize: 44,
            fontWeight: 800,
            lineHeight: 1.1,
            letterSpacing: -0.8,
            color: EP5_COLORS.white,
            textAlign: 'center',
            textShadow: '0 4px 18px rgba(0, 0, 0, 0.45)',
          }}
        >
          Persetujuan Sebelum Eksekusi
        </div>
      </div>

      {renderConfirmCard({
        unitLabel: 'Milik A',
        customerTitle: 'Pelanggan A',
        actionBadge: 'Ganti Keyboard',
        adminMessage: 'Hasil cek Milik A: jalur keyboard bermasalah. Perlu Ganti Keyboard ya Kak, lanjut?',
        customerReply: 'Siap, setuju lanjut!',
        cardSpring: cardASpring,
        adminSpring: adminASpring,
        replySpring: replyASpring,
        left: 56,
      })}

      {renderConfirmCard({
        unitLabel: 'Milik B',
        customerTitle: 'Pelanggan B',
        actionBadge: 'Ganti Panel LCD',
        adminMessage: 'Hasil cek Milik B: panel LCD retak fisik. Perlu Ganti Panel LCD ya Kak, lanjut?',
        customerReply: 'Oke min, langsung dikerjakan aja',
        cardSpring: cardBSpring,
        adminSpring: adminBSpring,
        replySpring: replyBSpring,
        left: 552,
      })}

      {execSpring > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: 110,
            right: 110,
            top: 1412,
            display: 'flex',
            justifyContent: 'center',
            opacity: execSpring,
            transform: `translate3d(0, ${((1 - execSpring) * 20).toFixed(1)}px, 0) scale(${(0.92 + execSpring * 0.08).toFixed(3)})`,
          }}
        >
          <div
            style={{
              padding: '16px 32px',
              borderRadius: 18,
              background: `linear-gradient(90deg, ${EP5_COLORS.blue} 0%, ${EP5_COLORS.blueBright} 100%)`,
              border: '2px solid rgba(255, 255, 255, 0.55)',
              boxShadow: '0 16px 38px rgba(0, 86, 210, 0.48)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 14,
            }}
          >
            <svg width={26} height={26} viewBox="0 0 24 24">
              <circle cx={12} cy={12} r={11} fill={EP5_COLORS.white} />
              <path
                d="M 7 12.2 L 10.4 15.6 L 17.2 8.5"
                fill="none"
                stroke={EP5_COLORS.blue}
                strokeWidth={2.8}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span
              style={{
                fontFamily: EP5_FONTS.heading,
                fontSize: 28,
                fontWeight: 800,
                letterSpacing: -0.3,
                color: EP5_COLORS.white,
              }}
            >
              Disetujui • Langsung Eksekusi Teknisi
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
