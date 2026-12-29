import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { PHONE, SCREEN } from '../timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const SKIN = '#E2A77E';
const SKIN_SHADE = '#C4855C';
const SKIN_LIGHT = '#EFBF98';
const NAIL = '#F4D2BC';

const HandBack: React.FC = () => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
    <defs>
      <linearGradient id="cs-palm" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={SKIN_LIGHT} />
        <stop offset="1" stopColor={SKIN_SHADE} />
      </linearGradient>
    </defs>
    <path
      d="M150 1920 C165 1800 195 1680 248 1590 C280 1536 320 1498 382 1482 L700 1470 C772 1482 806 1534 796 1624 C786 1724 746 1822 726 1920 Z"
      fill="url(#cs-palm)"
    />
    <path d="M300 1640 C420 1600 560 1600 690 1630" stroke={SKIN_SHADE} strokeWidth={5} fill="none" opacity={0.45} />
    {[
      { y: 1110, w: 108, h: 74 },
      { y: 1200, w: 112, h: 76 },
      { y: 1292, w: 106, h: 72 },
      { y: 1378, w: 94, h: 62 },
    ].map((f) => (
      <g key={f.y}>
        <rect x={868 - f.w} y={f.y} width={f.w} height={f.h} rx={f.h / 2} fill={SKIN} />
        <rect x={868 - f.w} y={f.y + f.h * 0.62} width={f.w} height={f.h * 0.38} rx={f.h * 0.19} fill={SKIN_SHADE} opacity={0.45} />
      </g>
    ))}
  </svg>
);

export const PhoneInHand: React.FC<{ settle: number; overlay?: React.ReactNode; children: React.ReactNode }> = ({
  settle,
  overlay,
  children,
}) => {
  const frame = useCurrentFrame();
  const lift = interpolate(frame, [0, 16], [70, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  const sway = 1 - settle;
  const rot = Math.sin(frame / 38) * 0.7 * sway;
  const dy = Math.sin(frame / 29) * 5 * sway + lift;
  const dx = Math.cos(frame / 47) * 3 * sway;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        transform: `translate3d(${dx}px, ${dy}px, 0) rotate(${rot}deg)`,
        transformOrigin: '540px 1500px',
      }}
    >
      <HandBack />
      <div
        style={{
          position: 'absolute',
          left: PHONE.x,
          top: PHONE.y,
          width: PHONE.w,
          height: PHONE.h,
          borderRadius: 78,
          background: 'linear-gradient(135deg, #3A3F47, #111317 40%, #0A0B0D)',
          boxShadow: '0 40px 80px rgba(0,0,0,0.55), inset 0 0 0 3px #4A505A',
        }}
      >
        <div style={{ position: 'absolute', right: -6, top: 250, width: 6, height: 120, borderRadius: 3, backgroundColor: '#2A2E35' }} />
        <div
          style={{
            position: 'absolute',
            left: SCREEN.x - PHONE.x,
            top: SCREEN.y - PHONE.y,
            width: SCREEN.w,
            height: SCREEN.h,
            borderRadius: 64,
            overflow: 'hidden',
          }}
        >
          {children}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(120deg, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0) 35%)',
              pointerEvents: 'none',
            }}
          />
        </div>
      </div>
      {overlay}
    </div>
  );
};

export const TapFinger: React.FC<{ x: number; y: number; enter: number; action: number; exit: number }> = ({
  x,
  y,
  enter,
  action,
  exit,
}) => {
  const frame = useCurrentFrame();
  if (frame < enter || frame > exit) return null;

  const inT = interpolate(frame, [enter, action - 2], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const outT = interpolate(frame, [action + 4, exit], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const press = interpolate(frame, [action - 2, action, action + 4], [0, 1, 0], clamp);
  const travel = (1 - inT) + outT;
  const ox = travel * 260;
  const oy = travel * 460;
  const ripple = interpolate(frame, [action, action + 12], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });

  return (
    <div style={{ position: 'absolute', left: x, top: y, pointerEvents: 'none' }}>
      {ripple > 0 && ripple < 1 && (
        <div
          style={{
            position: 'absolute',
            left: -40,
            top: -40,
            width: 80,
            height: 80,
            borderRadius: '50%',
            backgroundColor: 'rgba(249,115,22,0.25)',
            transform: `scale(${0.4 + ripple * 1.2})`,
            opacity: 1 - ripple,
          }}
        />
      )}
      <svg
        width={480}
        height={900}
        viewBox="-120 -20 480 900"
        style={{
          position: 'absolute',
          left: -120,
          top: -20,
          overflow: 'visible',
          transformOrigin: '120px 20px',
          transform: `translate3d(${ox}px, ${oy + press * 6}px, 0) rotate(-28deg) scale(${1 - press * 0.03})`,
          filter: 'drop-shadow(14px 22px 18px rgba(0,0,0,0.4))',
        }}
      >
        <defs>
          <linearGradient id="cs-index" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={SKIN_SHADE} />
            <stop offset="0.5" stopColor={SKIN} />
            <stop offset="1" stopColor={SKIN_LIGHT} />
          </linearGradient>
        </defs>
        <path
          d="M-46 430 C-62 560 -40 720 50 820 L330 840 C360 700 320 560 200 480 C130 440 60 420 46 400 Z"
          fill={SKIN_SHADE}
        />
        <rect x={-48} y={0} width={96} height={560} rx={48} fill="url(#cs-index)" />
        <rect x={-30} y={12} width={60} height={70} rx={28} fill={NAIL} />
        <path d="M-30 230 Q0 222 30 230 M-30 400 Q0 392 30 400" stroke={SKIN_SHADE} strokeWidth={4} fill="none" opacity={0.55} />
        <rect x={40} y={470} width={92} height={240} rx={46} fill={SKIN} />
        <rect x={120} y={500} width={92} height={230} rx={46} fill={SKIN_SHADE} opacity={0.9} />
      </svg>
    </div>
  );
};
