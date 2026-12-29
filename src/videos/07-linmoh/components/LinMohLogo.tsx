import React from 'react';
import { LINMOH_FONTS, LINMOH_PALETTE as P } from '../theme';

export interface LinMohLogoProps {
  size?: number;
  showWordmark?: boolean;
  wordmarkSize?: number;
  showContainer?: boolean;
}

/**
 * Logo linMoh: dua modul putih disambung klip oranye di atas navy gelap.
 */
export const LinMohLogo: React.FC<LinMohLogoProps> = ({
  size = 96,
  showWordmark = false,
  wordmarkSize = 44,
  showContainer = true,
}) => {
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: Math.round(size * 0.24),
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {showContainer && (
          <>
            <rect
              x="2"
              y="2"
              width="116"
              height="116"
              rx="28"
              fill={P.navySurface}
              stroke={P.navyBorderStrong}
              strokeWidth="3"
            />
            <rect
              x="8"
              y="8"
              width="104"
              height="104"
              rx="22"
              fill={P.navyBg}
            />
          </>
        )}

        {/* Modul Kiri (Putih) */}
        <rect x="20" y="29" width="31" height="62" rx="10" fill={P.white} />
        {/* Aksen lubang kecil dalam modul kiri */}
        <rect x="28" y="39" width="15" height="6" rx="3" fill={P.navySurface} opacity="0.22" />

        {/* Modul Kanan (Putih) */}
        <rect x="69" y="29" width="31" height="62" rx="10" fill={P.white} />
        {/* Aksen garis layar dalam modul kanan */}
        <rect x="77" y="75" width="15" height="6" rx="3" fill={P.navySurface} opacity="0.22" />

        {/* Klip Oranye yang menyambungkan kedua modul putih */}
        <rect
          x="39"
          y="46"
          width="42"
          height="28"
          rx="14"
          fill={P.navyBg}
        />
        <rect
          x="42"
          y="50"
          width="36"
          height="20"
          rx="10"
          fill={P.orange}
        />
        {/* Detail pengunci klip di dalam */}
        <circle cx="51" cy="60" r="3.5" fill={P.white} />
        <circle cx="69" cy="60" r="3.5" fill={P.white} />
        <rect x="54" y="58.2" width="12" height="3.6" rx="1.8" fill={P.white} />
      </svg>

      {showWordmark && (
        <div
          style={{
            fontFamily: LINMOH_FONTS.heading,
            fontSize: wordmarkSize,
            fontWeight: 800,
            letterSpacing: -0.8,
            color: P.white,
            lineHeight: 1,
          }}
        >
          <span>lin</span>
          <span style={{ color: P.orange }}>Moh</span>
        </div>
      )}
    </div>
  );
};
