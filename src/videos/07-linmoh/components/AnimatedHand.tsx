import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { LINMOH_PALETTE as P } from '../theme';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export interface AnimatedHandProps {
  /** Frame saat tangan mulai muncul */
  enterFrame: number;
  /** Frame puncak aksi (tap/ketuk atau mulai tahan scan) */
  actionFrame: number;
  /** Frame saat tangan selesai menghilang sepenuhnya */
  exitFrame: number;
  /** Posisi X ujung jari (atau titik aksi) dalam koordinat parent */
  x: number;
  /** Posisi Y ujung jari (atau titik aksi) dalam koordinat parent */
  y: number;
  /** Mode aksi: 'tap' untuk ketuk tombol/tile, 'scan' untuk mengarahkan scan QR */
  mode?: 'tap' | 'scan';
  /** Skala tangan */
  scale?: number;
}

/**
 * Tangan animasi yang HANYA muncul selama rentang [enterFrame, exitFrame],
 * lalu hilang sepenuhnya. Bukan dekorasi diam di layar.
 */
export const AnimatedHand: React.FC<AnimatedHandProps> = ({
  enterFrame,
  actionFrame,
  exitFrame,
  x,
  y,
  mode = 'tap',
  scale = 1,
}) => {
  const frame = useCurrentFrame();

  if (frame < enterFrame || frame > exitFrame) {
    return null;
  }

  const enterDur = Math.max(6, Math.min(12, actionFrame - enterFrame));
  const exitDur = Math.max(6, Math.min(12, exitFrame - actionFrame));

  const inT = interpolate(frame, [enterFrame, enterFrame + enterDur], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const outT = interpolate(frame, [exitFrame - exitDur, exitFrame], [1, 0], {
    ...clamp,
    easing: Easing.in(Easing.cubic),
  });
  const opacity = Math.min(inT, outT);

  const slideY = (1 - inT) * 34 + (1 - outT) * 28;
  const slideX = (1 - inT) * 18 + (1 - outT) * 14;

  // Gerak tekan saat tap
  const pressDown =
    mode === 'tap'
      ? interpolate(
          frame,
          [actionFrame - 3, actionFrame + 2, actionFrame + 8],
          [0, 1, 0],
          clamp
        )
      : 0;

  // Ripple cincin oranye tepat saat tap
  const rippleT =
    mode === 'tap'
      ? interpolate(frame, [actionFrame, actionFrame + 14], [0, 1], {
          ...clamp,
          easing: Easing.out(Easing.cubic),
        })
      : 0;

  // Gerak ringan saat scan
  const scanSway =
    mode === 'scan'
      ? Math.sin(((frame - actionFrame) / 14) * Math.PI) * 5 * inT * outT
      : 0;

  const handScale = scale * (1 - pressDown * 0.08);

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        pointerEvents: 'none',
        zIndex: 60,
      }}
    >
      {/* Ripple sentuhan oranye hanya saat tap */}
      {mode === 'tap' && rippleT > 0 && rippleT < 1 && (
        <div
          style={{
            position: 'absolute',
            left: -34,
            top: -34,
            width: 68,
            height: 68,
            borderRadius: '50%',
            border: `4px solid ${P.orange}`,
            backgroundColor: 'rgba(249, 115, 22, 0.18)',
            transform: `scale(${0.35 + rippleT * 1.1})`,
            opacity: 1 - rippleT,
          }}
        />
      )}

      {/* Ikon tangan pointing (ujung telunjuk mengarah ke titik (0, 0)) */}
      <div
        style={{
          position: 'absolute',
          left: -18,
          top: -8,
          opacity,
          transform: `translate3d(${slideX + scanSway}px, ${slideY + pressDown * 5}px, 0) scale(${handScale}) rotate(${mode === 'scan' ? -14 : -8}deg)`,
          transformOrigin: '18px 8px',
          filter: 'drop-shadow(0 12px 20px rgba(0, 0, 0, 0.55))',
        }}
      >
        <svg width="78" height="90" viewBox="0 0 78 90" fill="none">
          {/* Telunjuk & telapak tangan bersih, kontras tinggi */}
          <path
            d="M22 10C22 5.6 25.6 2 30 2C34.4 2 38 5.6 38 10V36H41C44.8 36 48 39 48.4 42.7C51.6 42.3 55.2 44.6 56 48.2C59.4 48.2 62.5 50.8 62.5 54.6V64C62.5 76.2 52.8 85 40.5 85H33C23.5 85 16.5 79.2 12.2 70.6L5.5 56.5C3.5 52.3 5.3 47.2 9.5 45.2C13.3 43.4 17.8 44.8 20 48.4L22 51.6V10Z"
            fill="#FFF7ED"
            stroke={P.navyDeep}
            strokeWidth="4.2"
            strokeLinejoin="round"
          />
          {/* Detail kuku telunjuk */}
          <rect
            x="26.5"
            y="7.5"
            width="7"
            height="9"
            rx="3.5"
            fill={P.orange}
            opacity="0.35"
          />
          {/* Lipatan jari halus */}
          <path
            d="M38 36V49M48.5 43V53M56 48.5V57"
            stroke={P.navyDeep}
            strokeWidth="2.8"
            strokeLinecap="round"
            opacity="0.35"
          />
        </svg>
      </div>
    </div>
  );
};
