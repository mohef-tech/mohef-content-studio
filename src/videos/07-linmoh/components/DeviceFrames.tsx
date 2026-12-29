import React from 'react';
import { LINMOH_FONTS, LINMOH_PALETTE as P } from '../theme';
import { LinMohLogo } from './LinMohLogo';

export interface AndroidPhoneFrameProps {
  width?: number;
  height?: number;
  label?: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
}

/**
 * Bingkai HP Android bersih (tanpa angka jam agar aman untuk semua scene).
 */
export const AndroidPhoneFrame: React.FC<AndroidPhoneFrameProps> = ({
  width = 290,
  height = 560,
  label = 'Android',
  children,
  style,
}) => {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 12,
        ...style,
      }}
    >
      <div
        style={{
          width,
          height,
          borderRadius: 38,
          backgroundColor: '#050B16',
          border: `6px solid ${P.navyBorderStrong}`,
          boxShadow: '0 24px 54px rgba(0, 0, 0, 0.55), inset 0 0 0 2px rgba(255,255,255,0.06)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
          boxSizing: 'border-box',
        }}
      >
        {/* Status bar Android minimalis: punch-hole + Wi-Fi + baterai */}
        <div
          style={{
            height: 30,
            padding: '0 18px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: P.navyDeep,
            flexShrink: 0,
            position: 'relative',
          }}
        >
          {/* Ikon Wi-Fi kecil */}
          <svg width="15" height="12" viewBox="0 0 18 14" fill="none">
            <path d="M1.5 5C5.7 1.3 12.3 1.3 16.5 5" stroke={P.textMuted} strokeWidth="2" strokeLinecap="round" />
            <path d="M4.8 8.3C7.2 6.2 10.8 6.2 13.2 8.3" stroke={P.textMuted} strokeWidth="2" strokeLinecap="round" />
            <circle cx="9" cy="11.5" r="1.5" fill={P.textMuted} />
          </svg>

          {/* Kamera punch-hole Android */}
          <div
            style={{
              width: 11,
              height: 11,
              borderRadius: '50%',
              backgroundColor: '#162544',
              border: '1.5px solid #263D69',
            }}
          />

          {/* Ikon baterai */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <div
              style={{
                width: 18,
                height: 9,
                borderRadius: 2.5,
                border: `1.5px solid ${P.textMuted}`,
                padding: 1.5,
                boxSizing: 'border-box',
              }}
            >
              <div style={{ width: '78%', height: '100%', backgroundColor: P.textMuted, borderRadius: 1 }} />
            </div>
            <div style={{ width: 2, height: 4, borderRadius: 1, backgroundColor: P.textMuted }} />
          </div>
        </div>

        {/* Layar Utama HP */}
        <div
          style={{
            flex: 1,
            position: 'relative',
            backgroundColor: P.navyBg,
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {children}
        </div>

        {/* Gesture indicator bar */}
        <div
          style={{
            height: 18,
            backgroundColor: P.navyDeep,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <div
            style={{
              width: 82,
              height: 4,
              borderRadius: 999,
              backgroundColor: 'rgba(159, 179, 209, 0.4)',
            }}
          />
        </div>
      </div>

      {label && (
        <div
          style={{
            fontFamily: LINMOH_FONTS.body,
            fontSize: 22,
            fontWeight: 700,
            color: P.textMuted,
            letterSpacing: 0.4,
          }}
        >
          {label}
        </div>
      )}
    </div>
  );
};

export interface MacLaptopFrameProps {
  width?: number;
  screenHeight?: number;
  windowTitle?: string;
  label?: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
}

/**
 * Bingkai MacBook / Mac bersih yang langsung terbaca di layar HP.
 */
export const MacLaptopFrame: React.FC<MacLaptopFrameProps> = ({
  width = 450,
  screenHeight = 315,
  windowTitle = 'linMoh',
  label = 'Mac',
  children,
  style,
}) => {
  const baseWidth = Math.round(width * 1.09);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        ...style,
      }}
    >
      {/* Layar Mac */}
      <div
        style={{
          width,
          height: screenHeight,
          borderRadius: '20px 20px 6px 6px',
          backgroundColor: '#050B16',
          border: `5px solid ${P.navyBorderStrong}`,
          borderBottomWidth: 8,
          boxShadow: '0 22px 48px rgba(0, 0, 0, 0.52)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          boxSizing: 'border-box',
        }}
      >
        {/* Title bar macOS */}
        <div
          style={{
            height: 30,
            backgroundColor: P.navySurface,
            borderBottom: `1px solid ${P.navyBorder}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 14px',
            flexShrink: 0,
          }}
        >
          <div style={{ display: 'flex', gap: 6 }}>
            <span style={{ width: 9, height: 9, borderRadius: '50%', backgroundColor: '#FF5F56' }} />
            <span style={{ width: 9, height: 9, borderRadius: '50%', backgroundColor: '#FFBD2E' }} />
            <span style={{ width: 9, height: 9, borderRadius: '50%', backgroundColor: '#27C93F' }} />
          </div>
          <div
            style={{
              fontFamily: LINMOH_FONTS.body,
              fontSize: 13,
              fontWeight: 700,
              color: P.textMuted,
              letterSpacing: 0.2,
            }}
          >
            {windowTitle}
          </div>
          <div style={{ width: 38 }} />
        </div>

        {/* Viewport layar Mac */}
        <div
          style={{
            flex: 1,
            position: 'relative',
            backgroundColor: P.navyBg,
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {children}
        </div>
      </div>

      {/* Base aluminium MacBook */}
      <div
        style={{
          width: baseWidth,
          height: 16,
          borderRadius: '2px 2px 12px 12px',
          background: 'linear-gradient(180deg, #4B6288 0%, #243758 65%, #16243F 100%)',
          boxShadow: '0 10px 24px rgba(0, 0, 0, 0.45)',
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            width: Math.round(width * 0.18),
            height: 5,
            borderRadius: '0 0 6px 6px',
            backgroundColor: '#1C2C49',
          }}
        />
      </div>

      {label && (
        <div
          style={{
            marginTop: 12,
            fontFamily: LINMOH_FONTS.body,
            fontSize: 22,
            fontWeight: 700,
            color: P.textMuted,
            letterSpacing: 0.4,
          }}
        >
          {label}
        </div>
      )}
    </div>
  );
};

/**
 * Header aplikasi linMoh satu layar yang simpel (untuk di dalam layar HP & Mac).
 */
export const LinMohAppHeader: React.FC<{
  status?: string;
  connected?: boolean;
  compact?: boolean;
}> = ({ status = 'Siap', connected = false, compact = false }) => (
  <div
    style={{
      height: compact ? 42 : 48,
      padding: compact ? '0 12px' : '0 16px',
      backgroundColor: P.navySurface,
      borderBottom: `1px solid ${P.navyBorder}`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      flexShrink: 0,
    }}
  >
    <LinMohLogo size={compact ? 24 : 28} showWordmark wordmarkSize={compact ? 17 : 20} showContainer={false} />
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        padding: '4px 10px',
        borderRadius: 999,
        backgroundColor: connected ? P.successSoft : P.orangeSoft,
        border: `1px solid ${connected ? 'rgba(34, 197, 94, 0.45)' : P.orangeBorder}`,
      }}
    >
      <span
        style={{
          width: 7,
          height: 7,
          borderRadius: '50%',
          backgroundColor: connected ? P.success : P.orange,
        }}
      />
      <span
        style={{
          fontFamily: LINMOH_FONTS.body,
          fontSize: compact ? 11 : 12,
          fontWeight: 700,
          color: connected ? '#86EFAC' : P.orangeBright,
        }}
      >
        {status}
      </span>
    </div>
  </div>
);

/**
 * Foto demo netral (pemandangan geometris lembut, bukan data klien).
 */
export const DemoPhotoThumb: React.FC<{
  width?: number;
  height?: number;
  label?: string;
  highlight?: boolean;
}> = ({ width = 128, height = 96, label, highlight = false }) => (
  <div
    style={{
      width,
      borderRadius: 14,
      overflow: 'hidden',
      backgroundColor: P.navyElevated,
      border: `2px solid ${highlight ? P.orange : P.navyBorderStrong}`,
      boxShadow: highlight
        ? '0 10px 26px rgba(249, 115, 22, 0.32)'
        : '0 8px 20px rgba(0, 0, 0, 0.35)',
    }}
  >
    <svg width={width} height={height} viewBox="0 0 160 112" fill="none" style={{ display: 'block' }}>
      <defs>
        <linearGradient id="demoSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1D4ED8" />
          <stop offset="65%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#FED7AA" />
        </linearGradient>
      </defs>
      <rect width="160" height="112" fill="url(#demoSky)" />
      <circle cx="122" cy="30" r="14" fill="#FDE68A" />
      <path d="M0 84L44 46L82 76L116 50L160 82V112H0V84Z" fill="#1E3A5F" />
      <path d="M0 94L52 62L98 92L134 72L160 90V112H0V94Z" fill="#0F2342" />
    </svg>
    {label && (
      <div
        style={{
          padding: '6px 10px',
          backgroundColor: P.navySurface,
          fontFamily: LINMOH_FONTS.mono,
          fontSize: 12,
          fontWeight: 600,
          color: P.offWhite,
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
      >
        {label}
      </div>
    )}
  </div>
);

/**
 * Kartu berkas demo laporan-mingguan.pdf (netral, bukan data klien).
 */
export const DemoPdfBadge: React.FC<{
  compact?: boolean;
  highlight?: boolean;
}> = ({ compact = false, highlight = false }) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: compact ? 10 : 12,
      padding: compact ? '10px 12px' : '12px 16px',
      borderRadius: 14,
      backgroundColor: P.white,
      border: `2px solid ${highlight ? P.orange : '#CBD5E1'}`,
      boxShadow: highlight
        ? '0 12px 28px rgba(249, 115, 22, 0.35)'
        : '0 8px 20px rgba(0, 0, 0, 0.3)',
    }}
  >
    <div
      style={{
        width: compact ? 34 : 40,
        height: compact ? 42 : 48,
        borderRadius: 8,
        backgroundColor: P.orange,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: LINMOH_FONTS.mono,
        fontSize: compact ? 11 : 12,
        fontWeight: 800,
        color: P.white,
        flexShrink: 0,
      }}
    >
      PDF
    </div>
    <div style={{ minWidth: 0 }}>
      <div
        style={{
          fontFamily: LINMOH_FONTS.mono,
          fontSize: compact ? 13 : 15,
          fontWeight: 700,
          color: P.navyBg,
          whiteSpace: 'nowrap',
        }}
      >
        laporan-mingguan.pdf
      </div>
      <div
        style={{
          marginTop: 2,
          fontFamily: LINMOH_FONTS.body,
          fontSize: compact ? 11 : 12,
          fontWeight: 600,
          color: '#475569',
        }}
      >
        Dokumen demo
      </div>
    </div>
  </div>
);

/**
 * Pola QR code deterministik yang autentik (dengan 3 finder patterns) untuk pairing linMoh.
 */
export const DeterministicQrCode: React.FC<{ size?: number }> = ({ size = 152 }) => {
  const grid = 15;
  const cells: [number, number][] = [];

  const isFinder = (r: number, c: number) =>
    (r < 5 && c < 5) || (r < 5 && c >= grid - 5) || (r >= grid - 5 && c < 5);

  for (let r = 0; r < grid; r++) {
    for (let c = 0; c < grid; c++) {
      if (isFinder(r, c)) continue;
      // Pola deterministik menyerupai QR asli
      const h = (r * 37 + c * 17 + r * c * 7) % 11;
      if (h === 0 || h === 2 || h === 3 || h === 6 || h === 8) {
        cells.push([r, c]);
      }
    }
  }

  const cell = 100 / grid;

  const renderFinder = (x: number, y: number) => (
    <g key={`${x}-${y}`}>
      <rect x={x} y={y} width={cell * 5} height={cell * 5} rx="2" fill={P.navyBg} />
      <rect x={x + cell} y={y + cell} width={cell * 3} height={cell * 3} rx="1" fill={P.white} />
      <rect x={x + cell * 2} y={y + cell * 2} width={cell} height={cell} fill={P.orange} />
    </g>
  );

  return (
    <div
      style={{
        width: size,
        height: size,
        padding: 12,
        borderRadius: 18,
        backgroundColor: P.white,
        boxShadow: '0 12px 30px rgba(0, 0, 0, 0.35)',
        boxSizing: 'border-box',
      }}
    >
      <svg width="100%" height="100%" viewBox="0 0 100 100" fill="none">
        {renderFinder(0, 0)}
        {renderFinder((grid - 5) * cell, 0)}
        {renderFinder(0, (grid - 5) * cell)}
        {cells.map(([r, c]) => (
          <rect
            key={`${r}-${c}`}
            x={c * cell + 0.4}
            y={r * cell + 0.4}
            width={cell - 0.8}
            height={cell - 0.8}
            rx="0.8"
            fill={P.navyBg}
          />
        ))}
      </svg>
    </div>
  );
};
