import React from 'react';
import { MOHEF_COLORS } from '../constants';

export interface UsbFlashDiskProps {
  portX: number;
  portY: number;
  insertProgress: number;
  angleDeg?: number;
  handOpacity?: number;
  ledPulse?: number;
  opacity?: number;
}

export const UsbFlashDisk: React.FC<UsbFlashDiskProps> = ({
  portX,
  portY,
  insertProgress,
  angleDeg = -25.06,
  handOpacity = 0,
  ledPulse = 0,
  opacity = 1,
}) => {
  if (opacity <= 0.01) return null;

  const clampedInsert = Math.min(1, Math.max(0, insertProgress));
  const slideOutPx = (1 - clampedInsert) * 96;
  const clampedLed = Math.min(1, Math.max(0, ledPulse));

  return (
    <svg
      width={1080}
      height={1920}
      viewBox="0 0 1080 1920"
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        overflow: 'visible',
        opacity,
        zIndex: 12,
      }}
    >
      <g transform={`translate(${portX.toFixed(1)}, ${portY.toFixed(1)}) rotate(${angleDeg.toFixed(2)})`}>
        <g transform={`translate(${slideOutPx.toFixed(1)}, 0)`}>
          <rect
            x={-2}
            y={8}
            width={88}
            height={22}
            rx={8}
            fill="rgba(0, 0, 0, 0.36)"
          />

          <rect
            x={-26}
            y={-8.5}
            width={28}
            height={17}
            rx={2}
            fill="#CBD5E1"
            stroke="#64748B"
            strokeWidth={1.3}
          />
          <rect x={-19} y={-5} width={6} height={3.8} rx={0.9} fill="#334155" />
          <rect x={-19} y={1.2} width={6} height={3.8} rx={0.9} fill="#334155" />

          <rect
            x={0}
            y={-13.5}
            width={80}
            height={27}
            rx={8}
            fill={MOHEF_COLORS.charcoal}
            stroke="#475569"
            strokeWidth={1.5}
          />
          <rect x={10} y={-12.5} width={40} height={25} rx={3.5} fill={MOHEF_COLORS.blue} />
          <rect x={18} y={-3.5} width={24} height={3.5} rx={1.8} fill="#FFFFFF" opacity={0.85} />
          <rect x={18} y={2.5} width={16} height={2.5} rx={1.2} fill="#BAE6FD" opacity={0.78} />

          <circle
            cx={65}
            cy={0}
            r={4}
            fill={clampedLed > 0.05 ? '#38BDF8' : '#334155'}
            opacity={clampedLed > 0.05 ? (0.35 + clampedLed * 0.65).toFixed(3) : '1'}
          />
          {clampedLed > 0.05 && (
            <circle
              cx={65}
              cy={0}
              r={10}
              fill="#38BDF8"
              opacity={(clampedLed * 0.42).toFixed(3)}
            />
          )}

          {handOpacity > 0.02 && (
            <g opacity={handOpacity.toFixed(3)} transform="translate(52, 2)">
              <rect
                x={0}
                y={-21}
                width={66}
                height={44}
                rx={17}
                fill="#E8B088"
                stroke="#BA7D57"
                strokeWidth={1.6}
              />
              <rect x={-13} y={-13} width={32} height={13} rx={6.5} fill="#EEB993" stroke="#BA7D57" strokeWidth={1.2} />
              <rect x={-11} y={2} width={30} height={13} rx={6.5} fill="#E4AA82" stroke="#BA7D57" strokeWidth={1.2} />
              <rect
                x={52}
                y={-25}
                width={176}
                height={56}
                rx={20}
                fill="#123545"
                stroke="#2B5B73"
                strokeWidth={2}
              />
              <rect
                x={52}
                y={-19}
                width={14}
                height={44}
                rx={5}
                fill={MOHEF_COLORS.blue}
                stroke="#7DD3FC"
                strokeWidth={1.3}
              />
            </g>
          )}
        </g>
      </g>
    </svg>
  );
};

export interface PowerPressFingerProps {
  buttonX: number;
  buttonY: number;
  pressAmount: number;
  rippleProgress: number;
  opacity: number;
}

export const PowerPressFinger: React.FC<PowerPressFingerProps> = ({
  buttonX,
  buttonY,
  pressAmount,
  rippleProgress,
  opacity,
}) => {
  if (opacity <= 0.01 && rippleProgress <= 0.01) return null;

  const hoverOffsetY = (1 - pressAmount) * -28;
  const hoverOffsetX = (1 - pressAmount) * 18;

  return (
    <svg
      width={1080}
      height={1920}
      viewBox="0 0 1080 1920"
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        overflow: 'visible',
        zIndex: 46,
      }}
    >
      {rippleProgress > 0.01 && rippleProgress < 0.99 && (
        <g transform={`translate(${buttonX.toFixed(1)}, ${buttonY.toFixed(1)})`}>
          <circle
            cx={0}
            cy={0}
            r={10 + rippleProgress * 34}
            fill="none"
            stroke="#38BDF8"
            strokeWidth={3.2}
            opacity={(1 - rippleProgress).toFixed(3)}
          />
          <circle
            cx={0}
            cy={0}
            r={6 + rippleProgress * 16}
            fill="rgba(56, 189, 248, 0.35)"
            opacity={(1 - rippleProgress).toFixed(3)}
          />
        </g>
      )}

      {opacity > 0.01 && (
        <g
          opacity={opacity.toFixed(3)}
          transform={`translate(${(buttonX + hoverOffsetX).toFixed(1)}, ${(buttonY + hoverOffsetY).toFixed(1)}) rotate(-26)`}
        >
          <rect
            x={-12}
            y={-12}
            width={68}
            height={22}
            rx={11}
            fill="#F0BC96"
            stroke="#BA7D57"
            strokeWidth={1.6}
          />
          <rect x={-8} y={-7} width={14} height={12} rx={5} fill="#FADAC2" />
          <rect
            x={36}
            y={-28}
            width={74}
            height={64}
            rx={24}
            fill="#E5AA82"
            stroke="#BA7D57"
            strokeWidth={1.6}
          />
          <rect
            x={96}
            y={-30}
            width={185}
            height={66}
            rx={22}
            fill="#123545"
            stroke="#2B5B73"
            strokeWidth={2}
          />
          <rect
            x={96}
            y={-22}
            width={14}
            height={50}
            rx={5}
            fill={MOHEF_COLORS.blue}
            stroke="#7DD3FC"
            strokeWidth={1.3}
          />
        </g>
      )}
    </svg>
  );
};
