import React, { useId } from 'react';
import { MOHEF_COLORS, SERVIS_FONTS } from '../constants';

export interface ScrewPositionSpec {
  id: number;
  x: number;
  y: number;
  trayX: number;
  trayY: number;
}

export const CHASSIS_DESIGN_W = 700;
export const CHASSIS_DESIGN_H = 456;

export const CHASSIS_SCREW_POSITIONS: ScrewPositionSpec[] = [
  { id: 0, x: 46, y: 38, trayX: 92, trayY: 1147 },
  { id: 1, x: 350, y: 34, trayX: 105, trayY: 1160 },
  { id: 2, x: 654, y: 38, trayX: 934, trayY: 1153 },
  { id: 3, x: 654, y: 418, trayX: 976, trayY: 1147 },
  { id: 4, x: 350, y: 422, trayX: 989, trayY: 1160 },
  { id: 5, x: 46, y: 418, trayX: 146, trayY: 1153 },
];

export interface DustyFanModuleProps {
  x?: number;
  y?: number;
  dustLevel?: number;
  spinAngle?: number;
  highlight?: boolean;
}

export const DustyFanModule: React.FC<DustyFanModuleProps> = ({
  x = 58,
  y = 62,
  dustLevel = 1,
  spinAngle = 0,
  highlight = false,
}) => {
  const dustAlpha = Math.min(1, Math.max(0, dustLevel));

  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect
        x={0}
        y={0}
        width={176}
        height={150}
        rx={18}
        fill="#161C24"
        stroke={highlight ? MOHEF_COLORS.heatAmber : '#334155'}
        strokeWidth={highlight ? 2.6 : 1.8}
      />

      <rect x={14} y={6} width={148} height={18} rx={4} fill="#0B0F14" stroke="#475569" strokeWidth={1} />
      {Array.from({ length: 18 }, (_, i) => (
        <line
          key={i}
          x1={20 + i * 8}
          y1={8}
          x2={20 + i * 8}
          y2={22}
          stroke="#64748B"
          strokeWidth={1.6}
        />
      ))}

      <circle cx={88} cy={86} r={54} fill="#0D1219" stroke="#334155" strokeWidth={2.2} />
      <g transform={`translate(88, 86) rotate(${spinAngle.toFixed(1)})`}>
        {Array.from({ length: 11 }, (_, idx) => {
          const deg = (idx * 360) / 11;
          return (
            <path
              key={idx}
              d="M 0 -14 Q 14 -32 6 -49 Q -4 -47 -8 -16 Z"
              fill="#262E3A"
              stroke="#475569"
              strokeWidth={1}
              transform={`rotate(${deg.toFixed(1)})`}
            />
          );
        })}
        <circle cx={0} cy={0} r={16} fill="#1E293B" stroke="#64748B" strokeWidth={1.5} />
        <circle cx={0} cy={0} r={6} fill="#475569" />
      </g>

      {dustAlpha > 0.02 && (
        <g opacity={dustAlpha.toFixed(3)}>
          <path
            d="M 20 12 Q 42 5 64 14 Q 88 6 116 14 Q 138 7 156 15 Q 146 25 112 23 Q 82 27 52 22 Q 26 24 20 12 Z"
            fill="#9A8F82"
            opacity={0.92}
          />
          <circle cx={58} cy={52} r={11} fill="#8E8478" opacity={0.82} />
          <circle cx={72} cy={46} r={8} fill="#ABA195" opacity={0.78} />
          <circle cx={118} cy={58} r={12} fill="#8A8075" opacity={0.84} />
          <circle cx={126} cy={72} r={9} fill="#A3988C" opacity={0.76} />
          <circle cx={56} cy={112} r={10} fill="#968B7E" opacity={0.78} />
          <circle cx={114} cy={118} r={9} fill="#877D71" opacity={0.8} />
          <circle cx={88} cy={62} r={7} fill="#B5ABA0" opacity={0.72} />
          <circle cx={68} cy={90} r={6} fill="#A89E92" opacity={0.72} />
          <circle cx={106} cy={92} r={7} fill="#9C9286" opacity={0.76} />
        </g>
      )}

      <circle cx={14} cy={136} r={4.5} fill="#475569" />
      <circle cx={162} cy={136} r={4.5} fill="#475569" />
    </g>
  );
};

export interface HeatsinkModuleProps {
  x?: number;
  y?: number;
  detached?: boolean;
  pasteState?: 'dry' | 'clean' | 'fresh';
  highlight?: boolean;
  liftOffsetX?: number;
  liftOffsetY?: number;
  liftScale?: number;
  oldPasteOpacity?: number;
  freshPasteAmount?: number;
  heatGlow?: number;
  coolGlow?: number;
}

export const HeatsinkModule: React.FC<HeatsinkModuleProps> = ({
  x = 224,
  y = 66,
  detached = false,
  pasteState = 'dry',
  highlight = false,
  liftOffsetX = 0,
  liftOffsetY = 0,
  liftScale = 1,
  oldPasteOpacity,
  freshPasteAmount,
  heatGlow = 0,
  coolGlow = 0,
}) => {
  const effectiveOldPaste =
    oldPasteOpacity !== undefined
      ? oldPasteOpacity
      : pasteState === 'dry'
      ? 1
      : 0;
  const effectiveFreshPaste =
    freshPasteAmount !== undefined
      ? freshPasteAmount
      : pasteState === 'fresh'
      ? 1
      : 0;
  const isLifted = Math.abs(liftOffsetX) > 2 || Math.abs(liftOffsetY) > 2;

  return (
    <g transform={`translate(${x}, ${y})`}>
      {heatGlow > 0.02 && (
        <ellipse
          cx={162}
          cy={88}
          rx={72}
          ry={56}
          fill="#EF4444"
          opacity={(heatGlow * 0.28).toFixed(3)}
        />
      )}

      {coolGlow > 0.02 && (
        <ellipse
          cx={162}
          cy={88}
          rx={78}
          ry={60}
          fill="#38BDF8"
          opacity={(coolGlow * 0.34).toFixed(3)}
        />
      )}

      <rect
        x={116}
        y={46}
        width={92}
        height={84}
        rx={8}
        fill="#142C24"
        stroke={coolGlow > 0.3 ? '#38BDF8' : heatGlow > 0.3 ? '#F97316' : '#334155'}
        strokeWidth={1.8}
      />
      <rect x={138} y={62} width={48} height={52} rx={5} fill="#1E293B" stroke="#94A3B8" strokeWidth={1.2} />
      <rect
        x={144}
        y={68}
        width={36}
        height={40}
        rx={3}
        fill={effectiveOldPaste < 0.2 ? '#475569' : '#334155'}
        stroke={effectiveOldPaste < 0.2 ? '#E2E8F0' : '#64748B'}
        strokeWidth={1}
      />
      {effectiveOldPaste < 0.2 && (
        <path
          d="M 148 74 L 174 74 L 156 96 L 148 96 Z"
          fill="#FFFFFF"
          opacity={0.28}
        />
      )}

      {effectiveOldPaste > 0.02 && (
        <g opacity={effectiveOldPaste.toFixed(3)}>
          <path
            d="M 147 74 L 173 71 L 178 96 L 154 104 L 145 87 Z"
            fill="#8C8984"
          />
          <path
            d="M 152 80 L 166 78 M 156 92 L 171 89 M 158 76 L 161 98"
            stroke="#57534E"
            strokeWidth={1.6}
            strokeLinecap="round"
          />
        </g>
      )}

      {effectiveFreshPaste > 0.02 && (
        <g transform={`translate(162, 88) scale(${effectiveFreshPaste.toFixed(3)})`}>
          <circle cx={0} cy={0} r={10.5} fill="#CBD5E1" stroke="#F8FAFC" strokeWidth={1.4} />
          <circle cx={-3} cy={-3} r={3.4} fill="#FFFFFF" opacity={0.8} />
        </g>
      )}

      {!detached && (
        <g
          transform={`translate(${liftOffsetX.toFixed(1)}, ${liftOffsetY.toFixed(1)}) scale(${liftScale.toFixed(4)})`}
          style={{ transformOrigin: '162px 88px' }}
        >
          {isLifted && (
            <rect
              x={118}
              y={56}
              width={86}
              height={74}
              rx={12}
              fill="rgba(0, 0, 0, 0.35)"
            />
          )}

          <path
            d="M 8 24 L 94 24 Q 116 24 128 42 L 150 76 L 176 76"
            fill="none"
            stroke="#9A4820"
            strokeWidth={22}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M 8 24 L 94 24 Q 116 24 128 42 L 150 76 L 176 76"
            fill="none"
            stroke="#D97742"
            strokeWidth={15}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M 10 21 L 94 21 Q 114 21 126 39 L 148 72 L 174 72"
            fill="none"
            stroke={coolGlow > 0.35 ? '#BAE6FD' : '#FDBA74'}
            strokeWidth={3.2}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={0.75}
          />

          <path
            d="M 8 46 L 78 46 Q 100 46 116 68 L 144 98 L 176 98"
            fill="none"
            stroke="#853B19"
            strokeWidth={16}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M 8 46 L 78 46 Q 100 46 116 68 L 144 98 L 176 98"
            fill="none"
            stroke="#C26434"
            strokeWidth={10.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          <rect
            x={124}
            y={54}
            width={76}
            height={68}
            rx={10}
            fill="#B45A2D"
            stroke={
              coolGlow > 0.35
                ? '#38BDF8'
                : highlight
                ? MOHEF_COLORS.heatOrange
                : '#FDBA74'
            }
            strokeWidth={coolGlow > 0.35 || highlight ? 2.8 : 1.5}
          />
          <rect
            x={136}
            y={66}
            width={52}
            height={44}
            rx={5}
            fill="#9A4820"
            stroke={coolGlow > 0.35 ? '#7DD3FC' : '#E08B5A'}
            strokeWidth={1.2}
          />

          {[
            [132, 62],
            [192, 62],
            [132, 114],
            [192, 114],
          ].map(([sx, sy], idx) => (
            <g key={idx}>
              <circle cx={sx} cy={sy} r={5} fill="#CBD5E1" stroke="#475569" strokeWidth={1} />
              <line x1={sx - 2.5} y1={sy} x2={sx + 2.5} y2={sy} stroke="#334155" strokeWidth={1.2} />
            </g>
          ))}

          <text
            x={162}
            y={92}
            textAnchor="middle"
            fill="#FEF3C7"
            fontFamily={SERVIS_FONTS.mono}
            fontSize={10.5}
            fontWeight={700}
          >
            CPU
          </text>
        </g>
      )}
    </g>
  );
};

export const OldHddDriveGraphic: React.FC = () => (
  <g>
    <rect
      x={0}
      y={0}
      width={186}
      height={130}
      rx={9}
      fill="#94A3B8"
      stroke="#CBD5E1"
      strokeWidth={1.8}
    />
    <rect x={8} y={8} width={170} height={114} rx={6} fill="#64748B" />
    <circle cx={60} cy={65} r={42} fill="#475569" stroke="#CBD5E1" strokeWidth={1.6} />
    <circle cx={60} cy={65} r={14} fill="#94A3B8" stroke="#E2E8F0" strokeWidth={1.4} />
    <circle cx={60} cy={65} r={4.5} fill="#1E293B" />
    <path d="M 104 100 L 78 76" stroke="#CBD5E1" strokeWidth={5} strokeLinecap="round" />

    <rect x={96} y={16} width={74} height={58} rx={4} fill="#F8FAFC" />
    <rect x={96} y={16} width={74} height={14} rx={3} fill="#DC2626" />
    <text
      x={133}
      y={26}
      textAnchor="middle"
      fill="#FFFFFF"
      fontFamily={SERVIS_FONTS.mono}
      fontSize={8.5}
      fontWeight={700}
    >
      HDD LAMA
    </text>
    <text
      x={133}
      y={44}
      textAnchor="middle"
      fill="#0F172A"
      fontFamily={SERVIS_FONTS.heading}
      fontSize={12}
      fontWeight={800}
    >
      500 GB
    </text>
    <text
      x={133}
      y={59}
      textAnchor="middle"
      fill="#475569"
      fontFamily={SERVIS_FONTS.mono}
      fontSize={8}
      fontWeight={700}
    >
      5400 RPM
    </text>
  </g>
);

export const NewSsdDriveGraphic: React.FC = () => (
  <g>
    <rect
      x={0}
      y={0}
      width={186}
      height={130}
      rx={9}
      fill="#0F172A"
      stroke={MOHEF_COLORS.blueBright}
      strokeWidth={2}
    />
    <rect x={10} y={10} width={166} height={110} rx={6} fill="#111C2D" />
    <rect x={10} y={10} width={166} height={24} rx={5} fill={MOHEF_COLORS.blue} />
    <text
      x={93}
      y={26}
      textAnchor="middle"
      fill="#FFFFFF"
      fontFamily={SERVIS_FONTS.mono}
      fontSize={10.5}
      fontWeight={700}
    >
      SOLID STATE DRIVE
    </text>
    <text
      x={93}
      y={70}
      textAnchor="middle"
      fill="#FFFFFF"
      fontFamily={SERVIS_FONTS.heading}
      fontSize={24}
      fontWeight={800}
    >
      SSD SATA
    </text>
    <text
      x={93}
      y={92}
      textAnchor="middle"
      fill={MOHEF_COLORS.blueIce}
      fontFamily={SERVIS_FONTS.mono}
      fontSize={9.5}
      fontWeight={700}
    >
      512GB • HIGH SPEED
    </text>
  </g>
);

export interface StorageBayModuleProps {
  x?: number;
  y?: number;
  driveType?: 'hdd' | 'ssd' | 'empty';
  liftOffsetY?: number;
  highlight?: boolean;
}

export const StorageBayModule: React.FC<StorageBayModuleProps> = ({
  x = 58,
  y = 244,
  driveType = 'hdd',
  liftOffsetY = 0,
  highlight = false,
}) => {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect
        x={0}
        y={0}
        width={214}
        height={154}
        rx={12}
        fill="#0B1922"
        stroke={
          highlight
            ? driveType === 'ssd'
              ? MOHEF_COLORS.blueBright
              : MOHEF_COLORS.heatRed
            : '#294052'
        }
        strokeWidth={highlight ? 2.6 : 1.6}
      />

      <rect x={198} y={56} width={16} height={42} rx={3} fill="#1E293B" stroke="#475569" strokeWidth={1.2} />
      <path d="M 214 70 L 234 70 L 234 84 L 214 84" fill="none" stroke="#F97316" strokeWidth={3} opacity={0.85} />

      {driveType === 'empty' && (
        <g>
          <rect
            x={16}
            y={16}
            width={178}
            height={122}
            rx={8}
            fill="rgba(14, 38, 52, 0.55)"
            stroke="rgba(96, 165, 250, 0.45)"
            strokeWidth={1.5}
            strokeDasharray="6 5"
          />
          <text
            x={105}
            y={82}
            textAnchor="middle"
            fill={MOHEF_COLORS.blueIce}
            fontFamily={SERVIS_FONTS.mono}
            fontSize={11}
            fontWeight={700}
          >
            SLOT SATA 2.5&quot;
          </text>
        </g>
      )}

      {driveType === 'hdd' && (
        <g transform={`translate(12, ${(12 + liftOffsetY).toFixed(1)})`}>
          <OldHddDriveGraphic />
        </g>
      )}

      {driveType === 'ssd' && (
        <g transform={`translate(12, ${(12 + liftOffsetY).toFixed(1)})`}>
          <NewSsdDriveGraphic />
        </g>
      )}

      {[
        [18, 18],
        [192, 18],
        [18, 136],
        [192, 136],
      ].map(([cx, cy], idx) => (
        <circle key={idx} cx={cx} cy={cy} r={3.6} fill="#CBD5E1" stroke="#334155" strokeWidth={0.9} />
      ))}
    </g>
  );
};

export interface RamSlotsModuleProps {
  x?: number;
  y?: number;
  slot1?: '4gb' | '8gb' | 'empty';
  slot2?: 'empty' | '4gb' | '8gb';
  highlight?: boolean;
}

export const RamSlotsModule: React.FC<RamSlotsModuleProps> = ({
  x = 468,
  y = 66,
  slot1 = '4gb',
  slot2 = 'empty',
  highlight = false,
}) => {
  const renderStick = (offsetY: number, capacity: '4gb' | '8gb' | 'empty', label: string) => {
    const occupied = capacity !== 'empty';
    return (
      <g transform={`translate(0, ${offsetY})`}>
        <rect
          x={0}
          y={0}
          width={172}
          height={54}
          rx={6}
          fill={occupied ? '#122E24' : 'rgba(10, 28, 38, 0.9)'}
          stroke={occupied ? '#22C55E' : 'rgba(96, 165, 250, 0.55)'}
          strokeWidth={occupied ? 1.5 : 1.4}
          strokeDasharray={occupied ? undefined : '5 4'}
        />
        <rect x={-4} y={14} width={6} height={26} rx={2} fill="#CBD5E1" />
        <rect x={170} y={14} width={6} height={26} rx={2} fill="#CBD5E1" />

        {occupied ? (
          <g>
            {[16, 48, 80, 112].map((cx) => (
              <rect
                key={cx}
                x={cx}
                y={10}
                width={24}
                height={26}
                rx={2.5}
                fill="#111827"
                stroke="#374151"
                strokeWidth={1}
              />
            ))}
            <rect x={14} y={44} width={144} height={6} rx={1.5} fill="#EAB308" />
            <rect x={138} y={12} width={28} height={22} rx={3} fill="#F8FAFC" />
            <text
              x={152}
              y={26}
              textAnchor="middle"
              fill="#0F172A"
              fontFamily={SERVIS_FONTS.mono}
              fontSize={9}
              fontWeight={700}
            >
              {capacity.toUpperCase()}
            </text>
          </g>
        ) : (
          <g>
            <rect x={14} y={42} width={144} height={6} rx={1.5} fill="#334155" />
            <text
              x={86}
              y={29}
              textAnchor="middle"
              fill={MOHEF_COLORS.blueIce}
              fontFamily={SERVIS_FONTS.mono}
              fontSize={10}
              fontWeight={700}
            >
              {label}
            </text>
          </g>
        )}
      </g>
    );
  };

  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect
        x={-10}
        y={-10}
        width={192}
        height={146}
        rx={12}
        fill="rgba(8, 22, 30, 0.85)"
        stroke={highlight ? MOHEF_COLORS.blueBright : '#2B4457'}
        strokeWidth={highlight ? 2.6 : 1.5}
      />
      <text
        x={86}
        y={4}
        textAnchor="middle"
        fill={MOHEF_COLORS.blueIce}
        fontFamily={SERVIS_FONTS.mono}
        fontSize={9.5}
        fontWeight={700}
      >
        SO-DIMM RAM SLOTS
      </text>
      {renderStick(14, slot1, 'SLOT KOSONG')}
      {renderStick(78, slot2, 'SLOT KOSONG')}
    </g>
  );
};

export const RamStickGraphic: React.FC<{ capacity?: '4gb' | '8gb' }> = ({ capacity = '8gb' }) => (
  <g>
    <rect
      x={0}
      y={0}
      width={172}
      height={54}
      rx={6}
      fill="#122E24"
      stroke="#22C55E"
      strokeWidth={1.6}
    />
    {[16, 48, 80, 112].map((cx) => (
      <rect
        key={cx}
        x={cx}
        y={10}
        width={24}
        height={26}
        rx={2.5}
        fill="#111827"
        stroke="#374151"
        strokeWidth={1}
      />
    ))}
    <rect x={14} y={44} width={144} height={6} rx={1.5} fill="#EAB308" />
    <rect x={138} y={12} width={28} height={22} rx={3} fill="#F8FAFC" />
    <text
      x={152}
      y={26}
      textAnchor="middle"
      fill="#0F172A"
      fontFamily={SERVIS_FONTS.mono}
      fontSize={9}
      fontWeight={700}
    >
      {capacity.toUpperCase()}
    </text>
  </g>
);

export interface LaptopInternalChassisProps {
  width?: number;
  height?: number;
  dustLevel?: number;
  fanSpinAngle?: number;
  heatsinkDetached?: boolean;
  heatsinkOffsetX?: number;
  heatsinkOffsetY?: number;
  heatsinkLiftScale?: number;
  pasteState?: 'dry' | 'clean' | 'fresh';
  oldPasteOpacity?: number;
  freshPasteAmount?: number;
  heatGlow?: number;
  coolGlow?: number;
  driveType?: 'hdd' | 'ssd' | 'empty';
  ramSlot1?: '4gb' | '8gb' | 'empty';
  ramSlot2?: 'empty' | '4gb' | '8gb';
  screwStates?: number[];
  backCoverLift?: number;
  backCoverSlideY?: number;
  backCoverOpacity?: number;
  highlightFan?: boolean;
  highlightHeatsink?: boolean;
  highlightStorage?: boolean;
  highlightRam?: boolean;
}

export const LaptopInternalChassis: React.FC<LaptopInternalChassisProps> = ({
  width = CHASSIS_DESIGN_W,
  height = CHASSIS_DESIGN_H,
  dustLevel = 1,
  fanSpinAngle = 0,
  heatsinkDetached = false,
  heatsinkOffsetX = 0,
  heatsinkOffsetY = 0,
  heatsinkLiftScale = 1,
  pasteState = 'dry',
  oldPasteOpacity,
  freshPasteAmount,
  heatGlow = 0,
  coolGlow = 0,
  driveType = 'hdd',
  ramSlot1 = '4gb',
  ramSlot2 = 'empty',
  screwStates = [1, 1, 1, 1, 1, 1],
  backCoverLift = 1,
  backCoverSlideY = -280,
  backCoverOpacity = 0,
  highlightFan = false,
  highlightHeatsink = false,
  highlightStorage = false,
  highlightRam = false,
}) => {
  const uid = useId().replace(/:/g, '');
  const chassisRimGradId = `${uid}-chassisRimGrad`;
  const pcbBaseGradId = `${uid}-pcbBaseGrad`;
  const backCoverMetalGradId = `${uid}-backCoverMetalGrad`;
  const batteryPackGradId = `${uid}-batteryPackGrad`;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${CHASSIS_DESIGN_W} ${CHASSIS_DESIGN_H}`}
      style={{ overflow: 'visible', display: 'block' }}
    >
      <defs>
        <linearGradient id={chassisRimGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3B424F" />
          <stop offset="50%" stopColor="#262C36" />
          <stop offset="100%" stopColor="#181C24" />
        </linearGradient>
        <linearGradient id={pcbBaseGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0E2531" />
          <stop offset="55%" stopColor="#0A1D27" />
          <stop offset="100%" stopColor="#07151D" />
        </linearGradient>
        <linearGradient id={backCoverMetalGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#363D4A" />
          <stop offset="48%" stopColor="#272C36" />
          <stop offset="100%" stopColor="#1A1E26" />
        </linearGradient>
        <linearGradient id={batteryPackGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1E242E" />
          <stop offset="100%" stopColor="#11151C" />
        </linearGradient>
      </defs>

      <rect
        x={14}
        y={22}
        width={672}
        height={434}
        rx={32}
        fill="rgba(0, 0, 0, 0.52)"
      />

      <rect
        x={8}
        y={8}
        width={684}
        height={440}
        rx={28}
        fill={`url(#${chassisRimGradId})`}
        stroke="#4B5565"
        strokeWidth={2.5}
      />

      <rect
        x={24}
        y={22}
        width={652}
        height={412}
        rx={20}
        fill={`url(#${pcbBaseGradId})`}
        stroke="#1E3A4C"
        strokeWidth={1.8}
      />

      <g opacity={0.32} stroke="#38BDF8" strokeWidth={1.2} fill="none">
        <path d="M 248 164 L 288 164 L 306 184 L 444 184" />
        <path d="M 248 176 L 280 176 L 298 196 L 444 196" />
        <path d="M 380 198 L 380 242" />
        <path d="M 412 198 L 412 242" />
        <path d="M 454 146 L 434 146" />
        <path d="M 290 218 L 460 218 L 486 244" />
      </g>

      <DustyFanModule
        x={52}
        y={56}
        dustLevel={dustLevel}
        spinAngle={fanSpinAngle}
        highlight={highlightFan}
      />

      <HeatsinkModule
        x={224}
        y={62}
        detached={heatsinkDetached}
        pasteState={pasteState}
        highlight={highlightHeatsink}
        liftOffsetX={heatsinkOffsetX}
        liftOffsetY={heatsinkOffsetY}
        liftScale={heatsinkLiftScale}
        oldPasteOpacity={oldPasteOpacity}
        freshPasteAmount={freshPasteAmount}
        heatGlow={heatGlow}
        coolGlow={coolGlow}
      />

      <RamSlotsModule
        x={476}
        y={68}
        slot1={ramSlot1}
        slot2={ramSlot2}
        highlight={highlightRam}
      />

      <StorageBayModule
        x={52}
        y={246}
        driveType={driveType}
        highlight={highlightStorage}
      />

      <g transform="translate(296, 250)">
        <rect
          x={0}
          y={0}
          width={350}
          height={146}
          rx={12}
          fill={`url(#${batteryPackGradId})`}
          stroke="#334155"
          strokeWidth={1.6}
        />
        <line x1={116} y1={10} x2={116} y2={136} stroke="#283140" strokeWidth={1.5} />
        <line x1={234} y1={10} x2={234} y2={136} stroke="#283140" strokeWidth={1.5} />
        <rect x={144} y={-8} width={62} height={10} rx={3} fill="#0F172A" stroke="#64748B" strokeWidth={1} />
        <text
          x={175}
          y={66}
          textAnchor="middle"
          fill="#94A3B8"
          fontFamily={SERVIS_FONTS.heading}
          fontSize={16}
          fontWeight={800}
          letterSpacing={1}
        >
          LI-ION BATTERY
        </text>
        <text
          x={175}
          y={88}
          textAnchor="middle"
          fill="#64748B"
          fontFamily={SERVIS_FONTS.mono}
          fontSize={11}
          fontWeight={700}
        >
          11.4V • 45Wh • 3-CELL
        </text>
      </g>

      {CHASSIS_SCREW_POSITIONS.map((s) => (
        <g key={`standoff-${s.id}`}>
          <circle cx={s.x} cy={s.y} r={9} fill="#1E293B" stroke="#64748B" strokeWidth={1.4} />
          <circle cx={s.x} cy={s.y} r={4.2} fill="#0B1118" />
        </g>
      ))}

      {backCoverOpacity > 0.01 && (
        <g
          opacity={backCoverOpacity.toFixed(3)}
          transform={`translate(0, ${backCoverSlideY.toFixed(1)}) scale(${(1 + backCoverLift * 0.035).toFixed(4)})`}
          style={{ transformOrigin: '350px 228px' }}
        >
          {backCoverLift > 0.02 && (
            <rect
              x={16}
              y={22 + backCoverLift * 28}
              width={668}
              height={424}
              rx={26}
              fill={`rgba(0, 0, 0, ${(0.38 * (1 - backCoverLift * 0.45)).toFixed(3)})`}
            />
          )}

          <rect
            x={10}
            y={10}
            width={680}
            height={436}
            rx={26}
            fill={`url(#${backCoverMetalGradId})`}
            stroke="#525D6F"
            strokeWidth={2.2}
          />

          <rect
            x={26}
            y={26}
            width={648}
            height={404}
            rx={18}
            fill="none"
            stroke="rgba(148, 163, 184, 0.16)"
            strokeWidth={1.4}
          />

          <rect x={86} y={32} width={180} height={14} rx={7} fill="#14181F" />
          <rect x={434} y={32} width={180} height={14} rx={7} fill="#14181F" />
          <rect x={86} y={410} width={120} height={14} rx={7} fill="#14181F" />
          <rect x={494} y={410} width={120} height={14} rx={7} fill="#14181F" />

          <g opacity={0.78}>
            {Array.from({ length: 16 }, (_, idx) => (
              <rect
                key={`vent-l-${idx}`}
                x={74 + idx * 14}
                y={96}
                width={8}
                height={52}
                rx={4}
                fill="#12161E"
              />
            ))}
            {Array.from({ length: 12 }, (_, idx) => (
              <rect
                key={`vent-r-${idx}`}
                x={436 + idx * 14}
                y={96}
                width={8}
                height={52}
                rx={4}
                fill="#12161E"
              />
            ))}
          </g>

          <rect
            x={280}
            y={240}
            width={140}
            height={52}
            rx={7}
            fill="#1D222B"
            stroke="#3B4454"
            strokeWidth={1.2}
          />
          <rect x={296} y={256} width={108} height={6} rx={3} fill="#475569" />
          <rect x={312} y={270} width={76} height={5} rx={2.5} fill="#334155" />

          {CHASSIS_SCREW_POSITIONS.map((s, idx) => {
            const state = screwStates[idx] ?? 0;
            const visibleOnCover = state < 0.98;
            const spinDeg = state * 540;
            const liftPx = state * 12;

            return (
              <g key={`cover-screw-${s.id}`}>
                <circle cx={s.x} cy={s.y} r={9.5} fill="#151921" stroke="#475569" strokeWidth={1.2} />
                {visibleOnCover && (
                  <g
                    transform={`translate(${s.x}, ${(s.y - liftPx).toFixed(1)}) rotate(${spinDeg.toFixed(1)}) scale(${(1 + state * 0.25).toFixed(3)})`}
                    opacity={(1 - Math.max(0, (state - 0.72) / 0.28)).toFixed(3)}
                  >
                    <circle cx={0} cy={0} r={7.2} fill="#CBD5E1" stroke="#64748B" strokeWidth={1.2} />
                    <line x1={-4.2} y1={0} x2={4.2} y2={0} stroke="#334155" strokeWidth={1.8} strokeLinecap="round" />
                    <line x1={0} y1={-4.2} x2={0} y2={4.2} stroke="#334155" strokeWidth={1.8} strokeLinecap="round" />
                  </g>
                )}
              </g>
            );
          })}
        </g>
      )}
    </svg>
  );
};
