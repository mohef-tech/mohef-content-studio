import React, { useId } from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { EP5_COLORS, EP5_FONTS, EP5_SAFE_ZONE } from '../constants';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const SCREEN_W = 528;
const SCREEN_H = 314;

const QC_KEY_ROWS = [
  ['ESC', 'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'DEL'],
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', 'BS'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';', 'ENT'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M', ',', '.', '/', 'SHF'],
];

const TOTAL_QC_KEYS = QC_KEY_ROWS.length * QC_KEY_ROWS[0].length;
const CLEAN_DOC_LINE = 'Semua tombol normal, ketikan stabil & rapi.';

export interface KeyboardQcTestScreenProps {
  testProgress: number;
}

export const KeyboardQcTestScreen: React.FC<KeyboardQcTestScreenProps> = ({ testProgress }) => {
  const frame = useCurrentFrame();
  const k = Math.min(1, Math.max(0, testProgress));
  const passedCount = Math.round(k * TOTAL_QC_KEYS);
  const activeKeyIdx = Math.min(TOTAL_QC_KEYS - 1, Math.floor(k * TOTAL_QC_KEYS));
  const typedChars = Math.round(k * CLEAN_DOC_LINE.length);
  const caretOn = Math.floor(frame / 10) % 2 === 0;

  return (
    <div
      style={{
        position: 'relative',
        width: SCREEN_W,
        height: SCREEN_H,
        backgroundColor: '#071722',
        fontFamily: EP5_FONTS.mono,
        overflow: 'hidden',
        padding: '12px 14px',
        display: 'flex',
        flexDirection: 'column',
        gap: 9,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid rgba(56, 189, 248, 0.25)',
          paddingBottom: 6,
        }}
      >
        <span style={{ fontSize: 12, fontWeight: 700, color: EP5_COLORS.blueIce }}>
          MOHEF KEYBOARD QC TEST
        </span>
        <span
          style={{
            padding: '2px 9px',
            borderRadius: 5,
            backgroundColor: 'rgba(34, 197, 94, 0.22)',
            border: `1px solid ${EP5_COLORS.healthy}`,
            fontSize: 10.5,
            fontWeight: 700,
            color: '#86EFAC',
          }}
        >
          {passedCount}/{TOTAL_QC_KEYS} OK • 0 GHOST
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
        {QC_KEY_ROWS.map((row, rIdx) => (
          <div key={rIdx} style={{ display: 'flex', gap: 5 }}>
            {row.map((keyCap, cIdx) => {
              const flatIdx = rIdx * row.length + cIdx;
              const isCurrent = k < 0.99 && flatIdx === activeKeyIdx;
              const isPassed = flatIdx < passedCount;
              let bg = '#112536';
              let border = '#24425B';
              let color = '#94A3B8';
              if (isCurrent) {
                bg = EP5_COLORS.healthy;
                border = '#BBF7D0';
                color = '#052E16';
              } else if (isPassed) {
                bg = 'rgba(34, 197, 94, 0.26)';
                border = '#4ADE80';
                color = '#DCFCE7';
              }
              return (
                <div
                  key={keyCap}
                  style={{
                    flex: 1,
                    height: 30,
                    borderRadius: 5,
                    backgroundColor: bg,
                    border: `1.4px solid ${border}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 10.5,
                    fontWeight: 700,
                    color,
                  }}
                >
                  {keyCap}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      <div
        style={{
          marginTop: 2,
          padding: '8px 10px',
          borderRadius: 7,
          backgroundColor: '#050E15',
          border: '1.5px solid rgba(34, 197, 94, 0.55)',
          display: 'flex',
          flexDirection: 'column',
          gap: 4,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, fontWeight: 700 }}>
          <span style={{ color: '#86EFAC' }}>UJI KETIK DOKUMEN:</span>
          <span style={{ color: EP5_COLORS.blueIce }}>KURSOR STABIL</span>
        </div>
        <div style={{ fontSize: 12.5, fontWeight: 700, color: EP5_COLORS.white, whiteSpace: 'nowrap', overflow: 'hidden' }}>
          {CLEAN_DOC_LINE.slice(0, typedChars)}
          <span
            style={{
              display: 'inline-block',
              width: 2,
              height: 13,
              marginLeft: 2,
              verticalAlign: 'middle',
              backgroundColor: caretOn ? '#4ADE80' : 'transparent',
            }}
          />
        </div>
      </div>

      <div
        style={{
          marginTop: 'auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '6px 10px',
          borderRadius: 6,
          backgroundColor: 'rgba(34, 197, 94, 0.18)',
          border: '1px solid rgba(74, 222, 128, 0.55)',
          fontSize: 11,
          fontWeight: 700,
          color: '#DCFCE7',
        }}
      >
        <span>ZERO GHOST TYPING</span>
        <span style={{ color: '#86EFAC' }}>RESPONSIF • NORMAL ✓</span>
      </div>
    </div>
  );
};

const CALIBRATION_BARS = [
  '#FFFFFF',
  '#FACC15',
  '#22D3EE',
  '#4ADE80',
  '#E879F9',
  '#F87171',
  '#3B82F6',
];

const GRAYSCALE_STEPS = ['#090D12', '#26303C', '#475569', '#64748B', '#94A3B8', '#CBD5E1', '#F8FAFC'];

export interface LcdQcCalibrationScreenProps {
  calibrationProgress: number;
}

export const LcdQcCalibrationScreen: React.FC<LcdQcCalibrationScreenProps> = ({ calibrationProgress }) => {
  const frame = useCurrentFrame();
  const uid = useId().replace(/:/g, '');
  const sweepId = `${uid}-calSweep`;
  const sheenId = `${uid}-calSheen`;
  const k = Math.min(1, Math.max(0, calibrationProgress));
  const sweepX = interpolate((frame % 54) / 54, [0, 1], [-40, SCREEN_W + 40], clamp);
  const deltaE = (2.4 - k * 1.6).toFixed(1);

  return (
    <svg width={SCREEN_W} height={SCREEN_H} viewBox={`0 0 ${SCREEN_W} ${SCREEN_H}`} style={{ display: 'block' }}>
      <defs>
        <linearGradient id={sweepId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0} />
          <stop offset="50%" stopColor="#FFFFFF" stopOpacity={0.38} />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
        </linearGradient>
        <linearGradient id={sheenId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.1} />
          <stop offset="48%" stopColor="#FFFFFF" stopOpacity={0} />
        </linearGradient>
      </defs>

      <rect x={0} y={0} width={SCREEN_W} height={SCREEN_H} fill="#08131D" />

      {CALIBRATION_BARS.map((hex, i) => (
        <rect
          key={hex}
          x={14 + i * 71.4}
          y={42}
          width={71.4}
          height={146}
          fill={hex}
          opacity={0.95}
        />
      ))}

      {GRAYSCALE_STEPS.map((hex, i) => (
        <rect
          key={hex}
          x={14 + i * 71.4}
          y={192}
          width={71.4}
          height={42}
          fill={hex}
        />
      ))}

      <g opacity={0.28}>
        {[132, 264, 396].map((gx) => (
          <line key={gx} x1={gx} y1={42} x2={gx} y2={234} stroke="#0F172A" strokeWidth={1.2} />
        ))}
        {[90, 140, 188].map((gy) => (
          <line key={gy} x1={14} y1={gy} x2={514} y2={gy} stroke="#0F172A" strokeWidth={1.2} />
        ))}
        <circle cx={264} cy={115} r={34} fill="none" stroke="#FFFFFF" strokeWidth={2} />
        <line x1={264} y1={72} x2={264} y2={158} stroke="#FFFFFF" strokeWidth={1.5} />
        <line x1={220} y1={115} x2={308} y2={115} stroke="#FFFFFF" strokeWidth={1.5} />
      </g>

      <rect x={sweepX - 24} y={42} width={48} height={192} fill={`url(#${sweepId})`} opacity={k > 0.05 ? 0.85 : 0} />

      <rect x={0} y={0} width={SCREEN_W} height={34} fill="#071B23" />
      <text x={16} y={22} fill={EP5_COLORS.blueIce} fontFamily={EP5_FONTS.mono} fontSize={12} fontWeight={700}>
        DISPLAY CALIBRATION • sRGB 100%
      </text>
      <rect x={392} y={7} width={122} height={20} rx={5} fill="rgba(34, 197, 94, 0.24)" stroke={EP5_COLORS.healthy} strokeWidth={1.2} />
      <text x={453} y={21} textAnchor="middle" fill="#86EFAC" fontFamily={EP5_FONTS.mono} fontSize={10.5} fontWeight={700}>
        0 DEAD PIXEL
      </text>

      <rect x={14} y={244} width={500} height={58} rx={9} fill="rgba(7, 27, 35, 0.96)" stroke={EP5_COLORS.healthy} strokeWidth={1.8} />
      <text x={30} y={268} fill={EP5_COLORS.white} fontFamily={EP5_FONTS.heading} fontSize={14} fontWeight={800}>
        Kalibrasi Warna & Kecerahan Merata
      </text>
      <text x={30} y={288} fill="#86EFAC" fontFamily={EP5_FONTS.mono} fontSize={11.5} fontWeight={700}>
        DELTA-E: {deltaE} • TAJAM • BERGARANSI RESMI ✓
      </text>

      <rect x={0} y={0} width={SCREEN_W} height={SCREEN_H} fill={`url(#${sheenId})`} />
    </svg>
  );
};

export interface QcVerdictBannerProps {
  title: string;
  subtitle: string;
  triggerFrame: number;
  fadeOut: number;
  accentColor?: string;
}

export const QcVerdictBanner: React.FC<QcVerdictBannerProps> = ({
  title,
  subtitle,
  triggerFrame,
  fadeOut,
  accentColor = EP5_COLORS.healthy,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({
    frame: frame - triggerFrame,
    fps,
    config: { damping: 15, stiffness: 190, mass: 0.72 },
  });
  const visibility = enter * (1 - fadeOut);
  if (visibility <= 0.01) return null;

  return (
    <div
      style={{
        position: 'absolute',
        left: 86,
        right: 86,
        top: 1330,
        display: 'flex',
        justifyContent: 'center',
        opacity: visibility,
        transform: `translate3d(0, ${((1 - enter) * 20).toFixed(1)}px, 0) scale(${(0.93 + enter * 0.07).toFixed(3)})`,
        pointerEvents: 'none',
        zIndex: 32,
      }}
    >
      <div
        style={{
          padding: '16px 26px',
          borderRadius: 18,
          backgroundColor: 'rgba(7, 27, 35, 0.96)',
          border: `2.5px solid ${accentColor}`,
          boxShadow: '0 18px 42px rgba(0, 0, 0, 0.46)',
          display: 'flex',
          alignItems: 'center',
          gap: 16,
        }}
      >
        <svg width={36} height={36} viewBox="0 0 36 36" style={{ flexShrink: 0 }}>
          <circle cx={18} cy={18} r={17} fill={accentColor} />
          <path
            d="M 10.5 18.4 L 15.5 23.4 L 25.5 13.2"
            fill="none"
            stroke={EP5_COLORS.white}
            strokeWidth={3.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <span
            style={{
              fontFamily: EP5_FONTS.heading,
              fontSize: 27,
              fontWeight: 800,
              letterSpacing: -0.3,
              color: EP5_COLORS.white,
            }}
          >
            {title}
          </span>
          <span
            style={{
              fontFamily: EP5_FONTS.mono,
              fontSize: 14.5,
              fontWeight: 700,
              color: '#86EFAC',
            }}
          >
            {subtitle}
          </span>
        </div>
      </div>
    </div>
  );
};

const MohefMiniAvatar: React.FC<{ size: number }> = ({ size }) => {
  const uid = useId().replace(/:/g, '');
  const gradId = `${uid}-av`;
  return (
    <svg width={size} height={size} viewBox="0 0 44 44" style={{ flexShrink: 0 }}>
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={EP5_COLORS.blueBright} />
          <stop offset="100%" stopColor={EP5_COLORS.blue} />
        </linearGradient>
      </defs>
      <rect x={0} y={0} width={44} height={44} rx={11} fill={`url(#${gradId})`} />
      <path
        d="M 11 30 L 11 14 L 16 14 L 22 22.5 L 28 14 L 33 14 L 33 30 L 29 30 L 29 20.5 L 23.5 28 L 20.5 28 L 15 20.5 L 15 30 Z"
        fill={EP5_COLORS.white}
      />
    </svg>
  );
};

const BlueDoubleCheck: React.FC = () => (
  <svg width={17} height={11} viewBox="0 0 18 12" style={{ display: 'inline-block', verticalAlign: 'middle' }}>
    <path
      d="M 1.5 6.2 L 4.6 9.3 L 10.6 2.5"
      fill="none"
      stroke="#0284C7"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M 6.2 6.2 L 9.3 9.3 L 15.8 2.5"
      fill="none"
      stroke="#0284C7"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export interface ReadyPickupChatOverlayProps {
  openFrame: number;
  adminSendAFrame: number;
  adminSendBFrame: number;
  replyAFrame: number;
  replyBFrame: number;
  pickupBannerFrame: number;
}

export const ReadyPickupChatOverlay: React.FC<ReadyPickupChatOverlayProps> = ({
  openFrame,
  adminSendAFrame,
  adminSendBFrame,
  replyAFrame,
  replyBFrame,
  pickupBannerFrame,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerEnter = spring({
    frame: frame - openFrame,
    fps,
    config: { damping: 16, stiffness: 180, mass: 0.75 },
  });
  const cardASpring = spring({
    frame: frame - (openFrame + 3),
    fps,
    config: { damping: 16, stiffness: 185, mass: 0.74 },
  });
  const cardBSpring = spring({
    frame: frame - (openFrame + 8),
    fps,
    config: { damping: 16, stiffness: 185, mass: 0.74 },
  });
  const adminASpring = spring({
    frame: frame - adminSendAFrame,
    fps,
    config: { damping: 15, stiffness: 195, mass: 0.72 },
  });
  const adminBSpring = spring({
    frame: frame - adminSendBFrame,
    fps,
    config: { damping: 15, stiffness: 195, mass: 0.72 },
  });
  const replyASpring = spring({
    frame: frame - replyAFrame,
    fps,
    config: { damping: 14, stiffness: 205, mass: 0.68 },
  });
  const replyBSpring = spring({
    frame: frame - replyBFrame,
    fps,
    config: { damping: 14, stiffness: 205, mass: 0.68 },
  });
  const bannerSpring = spring({
    frame: frame - pickupBannerFrame,
    fps,
    config: { damping: 15, stiffness: 190, mass: 0.72 },
  });

  const connectorOpacity = interpolate(frame, [openFrame + 8, openFrame + 20], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

  const renderAdminCard = (cfg: {
    unitLabel: 'Milik A' | 'Milik B';
    customerTitle: string;
    prevCustomerApproval: string;
    adminMessage: string;
    adminTime: string;
    customerReply: string;
    replyTime: string;
    cardSpring: number;
    adminSpring: number;
    replySpring: number;
    left: number;
  }) => {
    const isReplied = cfg.replySpring > 0.2;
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
          border: `2.5px solid ${isReplied ? EP5_COLORS.healthy : EP5_COLORS.blue}`,
          boxShadow: isReplied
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
            <MohefMiniAvatar size={34} />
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

        <div style={{ padding: '10px 14px 14px', display: 'flex', flexDirection: 'column', gap: 10, minHeight: 382 }}>
          <div style={{ display: 'flex', justifyContent: 'flex-start', opacity: 0.46 }}>
            <div
              style={{
                maxWidth: '78%',
                backgroundColor: EP5_COLORS.white,
                borderRadius: '4px 12px 12px 12px',
                padding: '6px 11px',
                fontFamily: EP5_FONTS.body,
                fontSize: 13.5,
                fontWeight: 700,
                color: '#0F172A',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {cfg.prevCustomerApproval}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ flex: 1, height: 1, backgroundColor: 'rgba(148, 163, 184, 0.22)' }} />
            <span style={{ fontFamily: EP5_FONTS.mono, fontSize: 10.5, fontWeight: 700, color: '#94A3B8' }}>
              SELESAI SERVIS • LOLOS QC
            </span>
            <div style={{ flex: 1, height: 1, backgroundColor: 'rgba(148, 163, 184, 0.22)' }} />
          </div>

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
                  width: '93%',
                  backgroundColor: '#DCF8C6',
                  borderRadius: '15px 4px 15px 15px',
                  padding: '10px 13px',
                  border: '1.5px solid rgba(34, 197, 94, 0.45)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 5,
                  boxShadow: '0 8px 20px rgba(0, 0, 0, 0.25)',
                }}
              >
                <div style={{ fontFamily: EP5_FONTS.body, fontSize: 16.5, fontWeight: 700, lineHeight: 1.3, color: '#052E16' }}>
                  {cfg.adminMessage}
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 5 }}>
                  <span style={{ fontFamily: EP5_FONTS.mono, fontSize: 11.5, fontWeight: 700, color: '#3F6212' }}>
                    {cfg.adminTime}
                  </span>
                  <BlueDoubleCheck />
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
                  maxWidth: '90%',
                  backgroundColor: EP5_COLORS.white,
                  borderRadius: '4px 15px 15px 15px',
                  padding: '10px 13px',
                  border: '1.5px solid rgba(203, 213, 225, 0.85)',
                  boxShadow: '0 8px 20px rgba(0, 0, 0, 0.24)',
                }}
              >
                <div style={{ fontFamily: EP5_FONTS.heading, fontSize: 17, fontWeight: 800, lineHeight: 1.28, color: '#0F172A' }}>
                  {cfg.customerReply}
                </div>
                <div style={{ marginTop: 3, textAlign: 'right', fontFamily: EP5_FONTS.mono, fontSize: 11, fontWeight: 700, color: '#64748B' }}>
                  {cfg.replyTime}
                </div>
              </div>
            </div>
          )}

          {isReplied && (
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
              <span style={{ fontFamily: EP5_FONTS.mono, fontSize: 13.5, fontWeight: 700, color: '#86EFAC', letterSpacing: 0.5 }}>
                SIAP DIAMBIL DI TOKO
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
          y1={846}
          x2={295}
          y2={1018}
          stroke={EP5_COLORS.healthy}
          strokeWidth={3}
          strokeDasharray="7 6"
        />
        <circle cx={295} cy={1018} r={7} fill={EP5_COLORS.healthy} stroke={EP5_COLORS.white} strokeWidth={2} />
        <line
          x1={788}
          y1={846}
          x2={785}
          y2={1018}
          stroke={EP5_COLORS.healthy}
          strokeWidth={3}
          strokeDasharray="7 6"
        />
        <circle cx={785} cy={1018} r={7} fill={EP5_COLORS.healthy} stroke={EP5_COLORS.white} strokeWidth={2} />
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
            border: `2px solid ${EP5_COLORS.healthy}`,
          }}
        >
          <span style={{ fontFamily: EP5_FONTS.heading, fontSize: 19, fontWeight: 800, color: EP5_COLORS.white }}>
            MOHEF TECH
          </span>
          <span style={{ color: 'rgba(186, 230, 253, 0.5)', fontWeight: 700 }}>|</span>
          <span style={{ fontFamily: EP5_FONTS.mono, fontSize: 15.5, fontWeight: 700, color: '#86EFAC' }}>
            KABAR ADMIN • SIAP DIAMBIL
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
          Laptop Selesai &amp; Siap Diambil
        </div>
      </div>

      {renderAdminCard({
        unitLabel: 'Milik A',
        customerTitle: 'Pelanggan A',
        prevCustomerApproval: 'Siap, setuju lanjut!',
        adminMessage: 'Halo Kak! Laptop Milik A sudah selesai ganti keyboard & lolos QC. Sudah siap diambil di toko ya!',
        adminTime: '14:20',
        customerReply: 'Mantap cepet banget! Langsung meluncur ke toko sekarang min!',
        replyTime: '14:21',
        cardSpring: cardASpring,
        adminSpring: adminASpring,
        replySpring: replyASpring,
        left: 56,
      })}

      {renderAdminCard({
        unitLabel: 'Milik B',
        customerTitle: 'Pelanggan B',
        prevCustomerApproval: 'Oke min, langsung dikerjakan aja',
        adminMessage: 'Halo Kak! Laptop Milik B sudah selesai ganti panel LCD ori & terkalibrasi. Siap diambil di toko ya!',
        adminTime: '14:21',
        customerReply: 'Keren banget min! Habis ini saya langsung ambil ke toko ya!',
        replyTime: '14:22',
        cardSpring: cardBSpring,
        adminSpring: adminBSpring,
        replySpring: replyBSpring,
        left: 552,
      })}

      {bannerSpring > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: 110,
            right: 110,
            top: 1412,
            display: 'flex',
            justifyContent: 'center',
            opacity: bannerSpring,
            transform: `translate3d(0, ${((1 - bannerSpring) * 20).toFixed(1)}px, 0) scale(${(0.92 + bannerSpring * 0.08).toFixed(3)})`,
          }}
        >
          <div
            style={{
              padding: '16px 30px',
              borderRadius: 18,
              background: `linear-gradient(90deg, #15803D 0%, ${EP5_COLORS.healthy} 100%)`,
              border: '2px solid rgba(255, 255, 255, 0.6)',
              boxShadow: '0 16px 38px rgba(34, 197, 94, 0.4)',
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
                stroke="#15803D"
                strokeWidth={2.8}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span
              style={{
                fontFamily: EP5_FONTS.heading,
                fontSize: 27,
                fontWeight: 800,
                letterSpacing: -0.3,
                color: EP5_COLORS.white,
              }}
            >
              Lolos QC • Siap Diambil di Toko
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
