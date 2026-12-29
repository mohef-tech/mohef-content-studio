import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import { ProceduralBackground } from '../../../lib/motion-craft';
import { LINMOH_BG_PRESET, LINMOH_FONTS, LINMOH_PALETTE as P, SAFE } from '../theme';

export interface SceneCanvasProps {
  headline?: string;
  headlineHighlight?: string;
  children: React.ReactNode;
}

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

/**
 * Kanvas standar untuk semua scene linMoh.
 * Memastikan seluruh konten penting dan teks berada di dalam area aman:
 * x: 80..920, y: 260..1520.
 */
export const SceneCanvas: React.FC<SceneCanvasProps> = ({
  headline,
  children,
}) => {
  const frame = useCurrentFrame();

  const titleOp = interpolate(frame, [0, 12], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const titleY = interpolate(frame, [0, 14], [14, 0], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

  return (
    <AbsoluteFill style={{ backgroundColor: P.navyBg, overflow: 'hidden' }}>
      <ProceduralBackground stylePreset={LINMOH_BG_PRESET} driftSpeed={0.55} />

      {/* Ambient glow halus agar latar navy terasa punya kedalaman */}
      <div
        style={{
          position: 'absolute',
          left: SAFE.left + SAFE.width * 0.5 - 420,
          top: SAFE.top + 180,
          width: 840,
          height: 840,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(249, 115, 22, 0.11) 0%, rgba(30, 58, 138, 0.14) 44%, rgba(9, 19, 38, 0) 74%)',
          pointerEvents: 'none',
        }}
      />

      {/* Kotak Area Aman Eksplisit: x 80..920, y 260..1520 */}
      <div
        style={{
          position: 'absolute',
          left: SAFE.left,
          top: SAFE.top,
          width: SAFE.width,
          height: SAFE.height,
          display: 'flex',
          flexDirection: 'column',
          boxSizing: 'border-box',
        }}
      >
        {headline && (
          <div
            style={{
              width: '100%',
              paddingTop: 8,
              paddingBottom: 24,
              textAlign: 'center',
              opacity: titleOp,
              transform: `translate3d(0, ${titleY}px, 0)`,
              flexShrink: 0,
            }}
          >
            <div
              style={{
                fontFamily: LINMOH_FONTS.heading,
                fontSize: 58,
                fontWeight: 800,
                lineHeight: 1.12,
                letterSpacing: -1.1,
                color: P.white,
                textShadow: '0 6px 24px rgba(0, 0, 0, 0.45)',
                whiteSpace: 'pre-line',
              }}
            >
              {headline}
            </div>
            <div
              style={{
                margin: '16px auto 0',
                width: 72,
                height: 6,
                borderRadius: 999,
                backgroundColor: P.orange,
              }}
            />
          </div>
        )}

        <div
          style={{
            position: 'relative',
            flex: 1,
            width: '100%',
          }}
        >
          {children}
        </div>
      </div>
    </AbsoluteFill>
  );
};
