import React, { useId } from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { EP5_COLORS, EP5_FONTS, RECEPTION_LAPTOPS_POSE } from '../constants';
import { LaptopRig } from './LaptopRig';
import { BrokenLcdScreen, GhostTypingScreen } from './LaptopScreens';
import { CleanHealthyScreen } from './ServicePartsAndTools';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export interface UnitLabelStickerProps {
  label: 'Milik A' | 'Milik B';
  subLabel: string;
  accentColor?: string;
  enterProgress?: number;
  approved?: boolean;
  approvedLabel?: string;
  compact?: boolean;
}

export const UnitLabelSticker: React.FC<UnitLabelStickerProps> = ({
  label,
  subLabel,
  accentColor = EP5_COLORS.blue,
  enterProgress = 1,
  approved = false,
  approvedLabel = 'DISETUJUI',
  compact = false,
}) => {
  const uid = useId().replace(/:/g, '');
  const tapeGradId = `${uid}-tape`;
  if (enterProgress <= 0.01) return null;

  const scale = interpolate(enterProgress, [0, 1], [0.76, 1], clamp);
  const liftY = interpolate(enterProgress, [0, 1], [-18, 0], clamp);
  const tilt = label === 'Milik A' ? -2.2 : 2.2;

  return (
    <div
      style={{
        position: 'relative',
        display: 'inline-flex',
        flexDirection: 'column',
        alignItems: 'center',
        opacity: enterProgress,
        transform: `translate3d(0, ${liftY.toFixed(1)}px, 0) scale(${scale.toFixed(3)}) rotate(${tilt}deg)`,
        pointerEvents: 'none',
      }}
    >
      <svg
        width={compact ? 58 : 74}
        height={18}
        viewBox="0 0 74 18"
        style={{ marginBottom: -9, zIndex: 2 }}
      >
        <defs>
          <linearGradient id={tapeGradId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#93C5FD" stopOpacity={0.78} />
            <stop offset="50%" stopColor="#E0F2FE" stopOpacity={0.9} />
            <stop offset="100%" stopColor="#93C5FD" stopOpacity={0.78} />
          </linearGradient>
        </defs>
        <rect x={2} y={2} width={70} height={14} rx={3} fill={`url(#${tapeGradId})`} stroke="rgba(255,255,255,0.6)" strokeWidth={1} />
      </svg>

      <div
        style={{
          padding: compact ? '7px 16px' : '10px 22px',
          borderRadius: 12,
          backgroundColor: EP5_COLORS.white,
          border: `3px solid ${approved ? EP5_COLORS.healthy : accentColor}`,
          boxShadow: '0 10px 24px rgba(7, 27, 35, 0.42)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 2,
          minWidth: compact ? 132 : 168,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <div
            style={{
              width: compact ? 9 : 11,
              height: compact ? 9 : 11,
              borderRadius: 6,
              backgroundColor: approved ? EP5_COLORS.healthy : accentColor,
            }}
          />
          <span
            style={{
              fontFamily: EP5_FONTS.heading,
              fontSize: compact ? 22 : 28,
              fontWeight: 800,
              lineHeight: 1.05,
              letterSpacing: -0.4,
              color: EP5_COLORS.darkBlue,
            }}
          >
            {label}
          </span>
        </div>
        <span
          style={{
            fontFamily: EP5_FONTS.mono,
            fontSize: compact ? 11.5 : 13,
            fontWeight: 700,
            color: approved ? '#15803D' : '#475569',
            letterSpacing: 0.3,
          }}
        >
          {approved ? approvedLabel : subLabel}
        </span>
      </div>
    </div>
  );
};

export interface ReceptionDeskStageProps {
  unitAEnter?: number;
  unitBEnter?: number;
  tagAEnter?: number;
  tagBEnter?: number;
  approvedA?: boolean;
  approvedB?: boolean;
  approvedLabel?: string;
  repairedScreens?: boolean;
  showWallSignage?: boolean;
  children?: React.ReactNode;
}

export const ReceptionDeskStage: React.FC<ReceptionDeskStageProps> = ({
  unitAEnter = 1,
  unitBEnter = 1,
  tagAEnter = 1,
  tagBEnter = 1,
  approvedA = false,
  approvedB = false,
  approvedLabel = 'DISETUJUI',
  repairedScreens = false,
  showWallSignage = true,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const uid = useId().replace(/:/g, '');
  const wallGradId = `${uid}-recWall`;
  const keyLightId = `${uid}-recLight`;
  const counterTopId = `${uid}-recCounterTop`;
  const counterFrontId = `${uid}-recCounterFront`;
  const blueStripId = `${uid}-recStrip`;
  const padGradId = `${uid}-recPad`;
  const signBgId = `${uid}-recSign`;

  const lampGlow = 0.88 + 0.12 * Math.sin(frame * 0.08);
  const { unitA, unitB, counterTopY } = RECEPTION_LAPTOPS_POSE;

  const laptopAH = unitA.width * (600 / 800);
  const laptopALeft = unitA.centerX - unitA.width / 2;
  const laptopATop = unitA.baseY - laptopAH;

  const laptopBH = unitB.width * (600 / 800);
  const laptopBLeft = unitB.centerX - unitB.width / 2;
  const laptopBTop = unitB.baseY - laptopBH;

  const dropAY = interpolate(unitAEnter, [0, 1], [-46, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  const dropBY = interpolate(unitBEnter, [0, 1], [-46, 0], { ...clamp, easing: Easing.out(Easing.cubic) });

  const approveGlowA = spring({ frame: approvedA ? 18 : 0, fps, config: { damping: 16, stiffness: 160 } });
  const approveGlowB = spring({ frame: approvedB ? 18 : 0, fps, config: { damping: 16, stiffness: 160 } });

  return (
    <div
      style={{
        position: 'relative',
        width: 1080,
        height: 1920,
        overflow: 'hidden',
        backgroundColor: EP5_COLORS.deepSurface,
      }}
    >
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <linearGradient id={wallGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#071B23" />
            <stop offset="50%" stopColor={EP5_COLORS.darkBlue} />
            <stop offset="100%" stopColor="#123E4F" />
          </linearGradient>
          <radialGradient id={keyLightId} cx="50%" cy="18%" r="64%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.22 * lampGlow} />
            <stop offset="45%" stopColor="#60A5FA" stopOpacity={0.12 * lampGlow} />
            <stop offset="100%" stopColor={EP5_COLORS.darkBlue} stopOpacity={0} />
          </radialGradient>
          <linearGradient id={counterTopId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F1F5F9" />
            <stop offset="52%" stopColor="#DCE4EE" />
            <stop offset="100%" stopColor="#B8C4D4" />
          </linearGradient>
          <linearGradient id={counterFrontId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#143C4B" />
            <stop offset="28%" stopColor={EP5_COLORS.darkBlue} />
            <stop offset="100%" stopColor="#051319" />
          </linearGradient>
          <linearGradient id={blueStripId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={EP5_COLORS.blue} stopOpacity={0.3} />
            <stop offset="25%" stopColor={EP5_COLORS.blue} stopOpacity={1} />
            <stop offset="50%" stopColor="#60A5FA" stopOpacity={1} />
            <stop offset="75%" stopColor={EP5_COLORS.blue} stopOpacity={1} />
            <stop offset="100%" stopColor={EP5_COLORS.blue} stopOpacity={0.3} />
          </linearGradient>
          <linearGradient id={padGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1D2632" />
            <stop offset="100%" stopColor={EP5_COLORS.charcoal} />
          </linearGradient>
          <linearGradient id={signBgId} x1="0" y1="0" x2="1" y2="1">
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
        <path d={`M 182 125 L 898 125 L 1060 ${counterTopY} L 20 ${counterTopY} Z`} fill={`url(#${keyLightId})`} />

        {showWallSignage && (
          <g transform="translate(215, 575)">
            <rect
              x={0}
              y={0}
              width={650}
              height={164}
              rx={22}
              fill={`url(#${signBgId})`}
              stroke="rgba(96, 165, 250, 0.42)"
              strokeWidth={2.5}
            />
            <rect x={18} y={16} width={614} height={132} rx={14} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={1.5} />
            <rect x={44} y={40} width={84} height={84} rx={18} fill={EP5_COLORS.blue} />
            <path
              d="M 65 100 L 65 64 L 77 64 L 86 78 L 95 64 L 107 64 L 107 100 L 97 100 L 97 79 L 88.5 92 L 83.5 92 L 75 79 L 75 100 Z"
              fill={EP5_COLORS.white}
            />
            <text
              x={152}
              y={78}
              fill={EP5_COLORS.white}
              fontFamily={EP5_FONTS.heading}
              fontSize={44}
              fontWeight={800}
              letterSpacing={1.2}
            >
              MOHEF TECH
            </text>
            <text
              x={154}
              y={112}
              fill={EP5_COLORS.blueIce}
              fontFamily={EP5_FONTS.mono}
              fontSize={18}
              fontWeight={700}
              letterSpacing={2.2}
            >
              MEJA PENERIMAAN • SERVICE CENTER
            </text>
          </g>
        )}

        <rect x={0} y={counterTopY - 8} width={1080} height={8} fill={`url(#${blueStripId})`} />
        <path d={`M 0 ${counterTopY} L 1080 ${counterTopY} L 1080 1444 L 0 1444 Z`} fill={`url(#${counterTopId})`} />
        <line x1={0} y1={counterTopY + 1} x2={1080} y2={counterTopY + 1} stroke={EP5_COLORS.white} strokeWidth={2.5} opacity={0.85} />

        <rect
          x={52}
          y={1148}
          width={476}
          height={254}
          rx={18}
          fill={`url(#${padGradId})`}
          stroke={approvedA ? EP5_COLORS.healthy : EP5_COLORS.blue}
          strokeWidth={2.6}
          opacity={0.94}
        />
        <rect
          x={552}
          y={1148}
          width={476}
          height={254}
          rx={18}
          fill={`url(#${padGradId})`}
          stroke={approvedB ? EP5_COLORS.healthy : EP5_COLORS.blue}
          strokeWidth={2.6}
          opacity={0.94}
        />

        <rect x={68} y={1162} width={444} height={226} rx={11} fill="none" stroke="rgba(186, 230, 253, 0.16)" strokeWidth={1.4} />
        <rect x={568} y={1162} width={444} height={226} rx={11} fill="none" stroke="rgba(186, 230, 253, 0.16)" strokeWidth={1.4} />

        <rect x={0} y={1444} width={1080} height={18} fill={EP5_COLORS.charcoal} />
        <rect x={0} y={1462} width={1080} height={7} fill={`url(#${blueStripId})`} />
        <rect x={0} y={1469} width={1080} height={451} fill={`url(#${counterFrontId})`} />

        {Array.from({ length: 18 }, (_, i) => (
          <rect
            key={i}
            x={32 + i * 58}
            y={1488}
            width={18}
            height={410}
            rx={4}
            fill="rgba(4, 15, 22, 0.34)"
          />
        ))}
      </svg>

      <div
        style={{
          position: 'absolute',
          left: laptopALeft,
          top: laptopATop,
          opacity: unitAEnter,
          transform: `translate3d(0, ${dropAY.toFixed(1)}px, 0)`,
        }}
      >
        <LaptopRig
          width={unitA.width}
          variant="dark"
          ambientTint="cool"
          handsVisible={0}
          ghostKeyPulse={repairedScreens ? 0 : 0.35}
          screen={
            repairedScreens ? (
              <CleanHealthyScreen variant="dark" />
            ) : (
              <GhostTypingScreen typedProgress={1} ghostProgress={0.85} freezeFrame={210} />
            )
          }
        />
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 234,
            transform: 'translateX(-50%)',
            zIndex: 8,
            filter: approvedA ? `drop-shadow(0 0 ${(12 * approveGlowA).toFixed(1)}px rgba(34, 197, 94, 0.5))` : 'none',
          }}
        >
          <UnitLabelSticker
            label="Milik A"
            subLabel="#01 • KEYBOARD"
            accentColor={EP5_COLORS.blue}
            enterProgress={tagAEnter}
            approved={approvedA}
            approvedLabel={approvedLabel}
          />
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: laptopBLeft,
          top: laptopBTop,
          opacity: unitBEnter,
          transform: `translate3d(0, ${dropBY.toFixed(1)}px, 0)`,
        }}
      >
        <LaptopRig
          width={unitB.width}
          variant="silver"
          ambientTint="cool"
          handsVisible={0}
          screen={
            repairedScreens ? (
              <CleanHealthyScreen variant="silver" />
            ) : (
              <BrokenLcdScreen intensity={1} freezeFrame={300} />
            )
          }
        />
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 234,
            transform: 'translateX(-50%)',
            zIndex: 8,
            filter: approvedB ? `drop-shadow(0 0 ${(12 * approveGlowB).toFixed(1)}px rgba(34, 197, 94, 0.5))` : 'none',
          }}
        >
          <UnitLabelSticker
            label="Milik B"
            subLabel="#02 • PANEL LCD"
            accentColor={EP5_COLORS.darkBlue}
            enterProgress={tagBEnter}
            approved={approvedB}
            approvedLabel={approvedLabel}
          />
        </div>
      </div>

      {children}
    </div>
  );
};
