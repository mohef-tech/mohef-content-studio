import React, { useId } from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { EP5_COLORS, EP5_FONTS } from '../constants';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const RIVET_POINTS: { x: number; y: number }[] = [
  { x: 118, y: 122 },
  { x: 224, y: 122 },
  { x: 350, y: 122 },
  { x: 476, y: 122 },
  { x: 582, y: 122 },
  { x: 582, y: 228 },
  { x: 476, y: 228 },
  { x: 350, y: 228 },
  { x: 224, y: 228 },
  { x: 118, y: 228 },
  { x: 224, y: 332 },
  { x: 476, y: 332 },
];

export interface KeyboardTanamAssemblyProps {
  width: number;
  coverOpenProgress: number;
  trimProgress: number;
  oldLiftProgress: number;
  newSeatProgress: number;
  solderProgress: number;
  closeCoverProgress: number;
}

export const KeyboardTanamAssembly: React.FC<KeyboardTanamAssemblyProps> = ({
  width,
  coverOpenProgress,
  trimProgress,
  oldLiftProgress,
  newSeatProgress,
  solderProgress,
  closeCoverProgress,
}) => {
  const frame = useCurrentFrame();
  const uid = useId().replace(/:/g, '');
  const rimId = `${uid}-kbRim`;
  const coverId = `${uid}-kbCover`;
  const cavityId = `${uid}-kbCavity`;
  const oldKbId = `${uid}-kbOld`;
  const newKbId = `${uid}-kbNew`;
  const bladeId = `${uid}-blade`;
  const ironGlowId = `${uid}-ironGlow`;

  const height = width * (456 / 700);
  const effectiveCoverOpen = Math.max(0, coverOpenProgress * (1 - closeCoverProgress));
  const coverOffsetY = -effectiveCoverOpen * 230;
  const coverOpacity = interpolate(effectiveCoverOpen, [0, 0.72, 1], [1, 0.35, 0], clamp);

  const showOldKb = oldLiftProgress < 0.98 && newSeatProgress < 0.05;
  const oldKbY = -oldLiftProgress * 155;
  const oldKbX = -oldLiftProgress * 46;
  const oldKbOpacity = interpolate(oldLiftProgress, [0, 0.75, 1], [1, 0.6, 0], clamp);

  const showNewKb = newSeatProgress > 0.01;
  const newKbY = interpolate(newSeatProgress, [0, 1], [-145, 0], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

  const isTrimming = trimProgress > 0.01 && trimProgress < 0.99;
  const trimFloatIdx = trimProgress * (RIVET_POINTS.length - 1);
  const trimIdxA = Math.min(RIVET_POINTS.length - 1, Math.floor(trimFloatIdx));
  const trimIdxB = Math.min(RIVET_POINTS.length - 1, trimIdxA + 1);
  const trimFrac = trimFloatIdx - trimIdxA;
  const bladeX = interpolate(trimFrac, [0, 1], [RIVET_POINTS[trimIdxA].x, RIVET_POINTS[trimIdxB].x], clamp);
  const bladeY = interpolate(trimFrac, [0, 1], [RIVET_POINTS[trimIdxA].y, RIVET_POINTS[trimIdxB].y], clamp);

  const isSoldering = solderProgress > 0.01 && solderProgress < 0.99;
  const solderFloatIdx = solderProgress * (RIVET_POINTS.length - 1);
  const solderIdxA = Math.min(RIVET_POINTS.length - 1, Math.floor(solderFloatIdx));
  const solderIdxB = Math.min(RIVET_POINTS.length - 1, solderIdxA + 1);
  const solderFrac = solderFloatIdx - solderIdxA;
  const ironX = interpolate(solderFrac, [0, 1], [RIVET_POINTS[solderIdxA].x, RIVET_POINTS[solderIdxB].x], clamp);
  const ironY = interpolate(solderFrac, [0, 1], [RIVET_POINTS[solderIdxA].y, RIVET_POINTS[solderIdxB].y], clamp);
  const heatPulse = 0.72 + 0.28 * Math.sin(frame * 0.85);

  return (
    <svg width={width} height={height} viewBox="0 0 700 456" style={{ overflow: 'visible', display: 'block' }}>
      <defs>
        <linearGradient id={rimId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3B424F" />
          <stop offset="100%" stopColor="#181C24" />
        </linearGradient>
        <linearGradient id={coverId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#343A46" />
          <stop offset="100%" stopColor="#1A1E26" />
        </linearGradient>
        <linearGradient id={cavityId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#131B24" />
          <stop offset="100%" stopColor="#090F15" />
        </linearGradient>
        <linearGradient id={oldKbId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#262C36" />
          <stop offset="100%" stopColor="#171B22" />
        </linearGradient>
        <linearGradient id={newKbId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1F2E40" />
          <stop offset="100%" stopColor="#121C29" />
        </linearGradient>
        <linearGradient id={bladeId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#E2E8F0" />
          <stop offset="100%" stopColor="#94A3B8" />
        </linearGradient>
        <radialGradient id={ironGlowId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FEF08A" stopOpacity={0.95} />
          <stop offset="45%" stopColor="#F97316" stopOpacity={0.65} />
          <stop offset="100%" stopColor="#EF4444" stopOpacity={0} />
        </radialGradient>
      </defs>

      <rect x={14} y={20} width={672} height={432} rx={30} fill="rgba(0, 0, 0, 0.48)" />
      <rect x={8} y={8} width={684} height={440} rx={26} fill={`url(#${rimId})`} stroke="#4B5565" strokeWidth={2.4} />
      <rect x={28} y={28} width={644} height={400} rx={18} fill={`url(#${cavityId})`} stroke="#2B3948" strokeWidth={1.8} />

      <rect x={68} y={88} width={564} height={276} rx={14} fill="#0D161F" stroke="#334155" strokeWidth={2} strokeDasharray="8 5" />
      <text
        x={350}
        y={232}
        textAnchor="middle"
        fill="#475569"
        fontFamily={EP5_FONTS.mono}
        fontSize={18}
        fontWeight={700}
      >
        DUDUKAN KEYBOARD TANAM • MILIK A
      </text>

      {showOldKb && (
        <g transform={`translate(${oldKbX.toFixed(1)}, ${oldKbY.toFixed(1)})`} opacity={oldKbOpacity}>
          <rect x={76} y={96} width={548} height={260} rx={12} fill={`url(#${oldKbId})`} stroke="#64748B" strokeWidth={2} />
          <rect x={92} y={114} width={516} height={224} rx={8} fill="#10141B" stroke="#2D3748" strokeWidth={1.4} />
          {[0, 1, 2, 3, 4].map((r) => (
            <line
              key={r}
              x1={106}
              y1={144 + r * 40}
              x2={594}
              y2={144 + r * 40}
              stroke="#263140"
              strokeWidth={1.6}
            />
          ))}
          <rect x={294} y={356} width={112} height={24} rx={4} fill="#B45309" stroke="#F59E0B" strokeWidth={1.4} />
          <rect x={228} y={188} width={244} height={44} rx={8} fill="rgba(239, 68, 68, 0.2)" stroke="#EF4444" strokeWidth={1.6} />
          <text x={350} y={216} textAnchor="middle" fill="#FCA5A5" fontFamily={EP5_FONTS.mono} fontSize={15} fontWeight={700}>
            KEYBOARD LAMA • KONSLET
          </text>
        </g>
      )}

      {showNewKb && (
        <g transform={`translate(0, ${newKbY.toFixed(1)})`} opacity={Math.min(1, newSeatProgress * 1.4)}>
          <rect x={76} y={96} width={548} height={260} rx={12} fill={`url(#${newKbId})`} stroke={EP5_COLORS.blueBright} strokeWidth={2.4} />
          <rect x={92} y={114} width={516} height={224} rx={8} fill="#0F1C2A" stroke="#3B82F6" strokeWidth={1.4} />
          {[0, 1, 2, 3, 4].map((r) => (
            <line
              key={r}
              x1={106}
              y1={144 + r * 40}
              x2={594}
              y2={144 + r * 40}
              stroke="#1E3A5F"
              strokeWidth={1.8}
            />
          ))}
          <rect x={294} y={356} width={112} height={24} rx={4} fill="#D97706" stroke="#FBBF24" strokeWidth={1.6} />
          <rect x={210} y={186} width={280} height={48} rx={9} fill="rgba(0, 86, 210, 0.28)" stroke="#60A5FA" strokeWidth={1.8} />
          <text x={350} y={216} textAnchor="middle" fill={EP5_COLORS.white} fontFamily={EP5_FONTS.mono} fontSize={15.5} fontWeight={700}>
            KEYBOARD TANAM BARU ORI
          </text>
        </g>
      )}

      {RIVET_POINTS.map((pt, idx) => {
        const threshold = idx / RIVET_POINTS.length;
        const isTrimmed = trimProgress > threshold + 0.04;
        const isWelded = solderProgress > threshold + 0.04;
        const showFactoryRivet = !isTrimmed && oldLiftProgress < 0.1;
        return (
          <g key={idx} transform={`translate(${pt.x}, ${pt.y})`}>
            <circle cx={0} cy={0} r={9} fill="#1E293B" stroke="#475569" strokeWidth={1.6} />
            {showFactoryRivet && <circle cx={0} cy={0} r={6.5} fill="#94A3B8" stroke="#CBD5E1" strokeWidth={1.2} />}
            {isTrimmed && !isWelded && <circle cx={0} cy={0} r={4} fill="#334155" />}
            {isWelded && (
              <g>
                <circle cx={0} cy={0} r={7.4} fill={EP5_COLORS.blueBright} stroke="#BAE6FD" strokeWidth={1.5} />
                <circle cx={0} cy={0} r={2.8} fill={EP5_COLORS.white} />
              </g>
            )}
          </g>
        );
      })}

      {isTrimming && (
        <g transform={`translate(${bladeX.toFixed(1)}, ${bladeY.toFixed(1)}) rotate(-28)`}>
          <polygon points="0,0 14,-24 28,-12 6,6" fill={`url(#${bladeId})`} stroke="#F8FAFC" strokeWidth={1.4} />
          <rect x={16} y={-88} width={24} height={74} rx={8} fill={EP5_COLORS.blue} stroke="#93C5FD" strokeWidth={1.6} />
          <rect x={16} y={-54} width={24} height={26} fill={EP5_COLORS.charcoal} />
          <circle cx={-6} cy={4} r={3.5} fill="#CBD5E1" opacity={0.85} />
          <circle cx={-14} cy={-4} r={2.4} fill="#94A3B8" opacity={0.75} />
        </g>
      )}

      {isSoldering && (
        <g transform={`translate(${ironX.toFixed(1)}, ${ironY.toFixed(1)}) rotate(26)`}>
          <circle cx={0} cy={0} r={22 * heatPulse} fill={`url(#${ironGlowId})`} />
          <polygon points="0,0 -6,-26 6,-26" fill="#FDBA74" stroke="#F97316" strokeWidth={1.4} />
          <rect x={-7} y={-82} width={14} height={58} rx={3} fill="#94A3B8" stroke="#E2E8F0" strokeWidth={1.2} />
          <rect x={-14} y={-172} width={28} height={92} rx={10} fill={EP5_COLORS.darkBlue} stroke={EP5_COLORS.blueBright} strokeWidth={1.8} />
          <rect x={-14} y={-124} width={28} height={30} fill={EP5_COLORS.blue} />
        </g>
      )}

      {coverOpacity > 0.02 && (
        <g transform={`translate(0, ${coverOffsetY.toFixed(1)})`} opacity={coverOpacity}>
          <rect x={12} y={12} width={676} height={432} rx={24} fill={`url(#${coverId})`} stroke="#64748B" strokeWidth={2.2} />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect key={i} x={132 + i * 76} y={70} width={54} height={10} rx={5} fill="#0F172A" />
          ))}
          <text x={350} y={244} textAnchor="middle" fill="#CBD5E1" fontFamily={EP5_FONTS.heading} fontSize={26} fontWeight={800}>
            CASING BAWAH • MILIK A
          </text>
        </g>
      )}
    </svg>
  );
};

export interface LcdRepairAssemblyProps {
  width: number;
  unplugProgress: number;
  separateProgress: number;
  bezelPryProgress: number;
  bezelLiftProgress: number;
  oldLcdRemoveProgress: number;
  newLcdSeatProgress: number;
  tapeApplyProgress: number;
  bezelCloseProgress: number;
}

export const LcdRepairAssembly: React.FC<LcdRepairAssemblyProps> = ({
  width,
  unplugProgress,
  separateProgress,
  bezelPryProgress,
  bezelLiftProgress,
  oldLcdRemoveProgress,
  newLcdSeatProgress,
  tapeApplyProgress,
  bezelCloseProgress,
}) => {
  const uid = useId().replace(/:/g, '');
  const lidMetalId = `${uid}-lidMetal`;
  const moboGradId = `${uid}-moboGrad`;
  const newPanelId = `${uid}-newLcd`;
  const tapeGradId = `${uid}-tapeStrip`;

  const height = width * (456 / 700);
  const moboDropY = interpolate(separateProgress, [0, 1], [0, 190], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const moboOpacity = interpolate(separateProgress, [0, 0.72, 1], [1, 0.3, 0], clamp);

  const lidCenterShiftY = interpolate(separateProgress, [0, 1], [-18, 22], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const lidScale = interpolate(separateProgress, [0, 1], [0.84, 1.0], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });

  const effectiveBezelLift = Math.max(0, bezelLiftProgress * (1 - bezelCloseProgress));
  const bezelOffsetY = -effectiveBezelLift * 185;
  const bezelOpacity = interpolate(effectiveBezelLift, [0, 0.76, 1], [1, 0.4, 0], clamp);

  const showOldLcd = oldLcdRemoveProgress < 0.98 && newLcdSeatProgress < 0.05;
  const oldLcdX = oldLcdRemoveProgress * 120;
  const oldLcdY = -oldLcdRemoveProgress * 145;
  const oldLcdOpacity = interpolate(oldLcdRemoveProgress, [0, 0.75, 1], [1, 0.55, 0], clamp);

  const showNewLcd = newLcdSeatProgress > 0.01;
  const newLcdY = interpolate(newLcdSeatProgress, [0, 1], [-150, 0], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

  const isPrying = bezelPryProgress > 0.01 && bezelPryProgress < 0.99;
  const pryAngle = bezelPryProgress * Math.PI * 1.4;
  const pryX = 350 + Math.cos(pryAngle) * 265;
  const pryY = 205 + Math.sin(pryAngle) * 148;

  const tapeHeight = interpolate(tapeApplyProgress, [0, 1], [0, 274], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

  return (
    <svg width={width} height={height} viewBox="0 0 700 456" style={{ overflow: 'visible', display: 'block' }}>
      <defs>
        <linearGradient id={lidMetalId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E2E8F0" />
          <stop offset="100%" stopColor="#94A3B8" />
        </linearGradient>
        <linearGradient id={moboGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0E3440" />
          <stop offset="100%" stopColor="#071E26" />
        </linearGradient>
        <linearGradient id={newPanelId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0C2D48" />
          <stop offset="55%" stopColor="#082032" />
          <stop offset="100%" stopColor="#05131E" />
        </linearGradient>
        <linearGradient id={tapeGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7DD3FC" stopOpacity={0.92} />
          <stop offset="100%" stopColor="#38BDF8" stopOpacity={0.82} />
        </linearGradient>
      </defs>

      {moboOpacity > 0.02 && (
        <g transform={`translate(0, ${moboDropY.toFixed(1)})`} opacity={moboOpacity}>
          <rect x={76} y={292} width={548} height={154} rx={18} fill="#CBD5E1" stroke="#64748B" strokeWidth={2} />
          <rect x={92} y={304} width={516} height={130} rx={12} fill={`url(#${moboGradId})`} stroke="#2B5B73" strokeWidth={1.6} />
          <rect x={122} y={326} width={118} height={82} rx={8} fill="#122B38" stroke="#38BDF8" strokeWidth={1.4} />
          <text x={181} y={372} textAnchor="middle" fill="#BAE6FD" fontFamily={EP5_FONTS.mono} fontSize={13} fontWeight={700}>
            MOBO MAIN
          </text>
          <rect x={464} y={326} width={120} height={82} rx={8} fill="#1E293B" stroke="#64748B" strokeWidth={1.4} />
          <text x={524} y={372} textAnchor="middle" fill="#CBD5E1" fontFamily={EP5_FONTS.mono} fontSize={12.5} fontWeight={700}>
            BATERAI OFF
          </text>
          <rect x={312} y={306} width={76} height={22} rx={4} fill="#1E293B" stroke="#F59E0B" strokeWidth={1.6} />
          <text x={350} y={321} textAnchor="middle" fill="#FDE68A" fontFamily={EP5_FONTS.mono} fontSize={10.5} fontWeight={700}>
            eDP PORT
          </text>
          <path
            d={`M 350 ${(306 - unplugProgress * 22).toFixed(1)} L 350 ${(268 - unplugProgress * 16).toFixed(1)}`}
            stroke="#F59E0B"
            strokeWidth={12}
            strokeLinecap="round"
          />
        </g>
      )}

      <g
        transform={`translate(350, ${(206 + lidCenterShiftY).toFixed(1)}) scale(${lidScale.toFixed(4)}) translate(-350, -206)`}
      >
        <rect x={54} y={24} width={592} height={368} rx={22} fill="rgba(0, 0, 0, 0.44)" />
        <rect x={48} y={16} width={604} height={368} rx={20} fill={`url(#${lidMetalId})`} stroke="#64748B" strokeWidth={2.4} />
        <rect x={68} y={36} width={564} height={328} rx={12} fill="#111827" stroke="#334155" strokeWidth={1.8} />

        <rect x={148} y={378} width={66} height={16} rx={5} fill="#475569" />
        <rect x={486} y={378} width={66} height={16} rx={5} fill="#475569" />

        {showOldLcd && (
          <g transform={`translate(${oldLcdX.toFixed(1)}, ${oldLcdY.toFixed(1)})`} opacity={oldLcdOpacity}>
            <rect x={82} y={50} width={536} height={300} rx={7} fill="#0F172A" stroke="#64748B" strokeWidth={1.6} />
            <rect x={164} y={50} width={8} height={300} fill="#FF1F5A" opacity={0.9} />
            <rect x={242} y={50} width={5} height={300} fill="#22FF7A" opacity={0.85} />
            <rect x={368} y={50} width={10} height={300} fill="#38BDF8" opacity={0.9} />
            <rect x={492} y={50} width={6} height={300} fill="#FFE600" opacity={0.85} />
            <ellipse cx={456} cy={148} rx={56} ry={40} fill="#000000" />
            <path
              d="M 456 148 L 548 76 M 456 148 L 606 178 M 456 148 L 352 214 M 456 148 L 418 338 M 456 148 L 368 62"
              stroke="#E2E8F0"
              strokeWidth={2.4}
              strokeLinecap="round"
            />
            <rect x={198} y={178} width={304} height={46} rx={9} fill="rgba(127, 29, 29, 0.9)" stroke="#EF4444" strokeWidth={1.8} />
            <text x={350} y={207} textAnchor="middle" fill="#FFFFFF" fontFamily={EP5_FONTS.mono} fontSize={16} fontWeight={700}>
              PANEL LCD LAMA • RETAK
            </text>
          </g>
        )}

        {showNewLcd && (
          <g transform={`translate(0, ${newLcdY.toFixed(1)})`} opacity={Math.min(1, newLcdSeatProgress * 1.4)}>
            <rect x={82} y={50} width={536} height={300} rx={7} fill={`url(#${newPanelId})`} stroke={EP5_COLORS.blueBright} strokeWidth={2.4} />
            <path d="M 96 62 L 266 62 L 154 338 L 96 338 Z" fill="#FFFFFF" opacity={0.07} />
            <rect x={182} y={136} width={336} height={116} rx={12} fill="rgba(10, 42, 53, 0.88)" stroke="#38BDF8" strokeWidth={1.8} />
            <text x={350} y={174} textAnchor="middle" fill={EP5_COLORS.white} fontFamily={EP5_FONTS.heading} fontSize={23} fontWeight={800}>
              PANEL LCD BARU ORIGINAL
            </text>
            <text x={350} y={206} textAnchor="middle" fill="#86EFAC" fontFamily={EP5_FONTS.mono} fontSize={15} fontWeight={700}>
              SN: LP140WFA-SPD1 • 30-PIN eDP
            </text>
            <text x={350} y={232} textAnchor="middle" fill={EP5_COLORS.blueIce} fontFamily={EP5_FONTS.mono} fontSize={13} fontWeight={700}>
              FHD IPS • ANTI-GLARE FACTORY SEAL
            </text>
          </g>
        )}

        {tapeHeight > 1 && (
          <g>
            <rect x={86} y={62} width={16} height={tapeHeight} rx={4} fill={`url(#${tapeGradId})`} stroke="#FFFFFF" strokeWidth={1.4} />
            <rect x={598} y={62} width={16} height={tapeHeight} rx={4} fill={`url(#${tapeGradId})`} stroke="#FFFFFF" strokeWidth={1.4} />
            {tapeApplyProgress > 0.25 && (
              <g>
                <rect x={236} y={322} width={228} height={24} rx={6} fill="rgba(7, 27, 35, 0.92)" stroke="#38BDF8" strokeWidth={1.4} />
                <text x={350} y={338} textAnchor="middle" fill="#BAE6FD" fontFamily={EP5_FONTS.mono} fontSize={12.5} fontWeight={700}>
                  SOLATIP PEREKAT LCD RAPI
                </text>
              </g>
            )}
          </g>
        )}

        {bezelOpacity > 0.02 && (
          <g transform={`translate(0, ${bezelOffsetY.toFixed(1)})`} opacity={bezelOpacity}>
            <path
              d="M 62 30 H 638 V 370 H 62 Z M 88 56 V 344 H 612 V 56 Z"
              fill="#11161E"
              fillRule="evenodd"
              stroke="#475569"
              strokeWidth={2}
            />
            <circle cx={350} cy={43} r={4.5} fill="#334155" />
          </g>
        )}

        {isPrying && (
          <g transform={`translate(${pryX.toFixed(1)}, ${pryY.toFixed(1)}) rotate(-34)`}>
            <polygon points="0,0 14,-22 24,-14 6,6" fill={EP5_COLORS.blueBright} stroke="#BAE6FD" strokeWidth={1.4} />
            <rect x={14} y={-96} width={16} height={82} rx={8} fill={EP5_COLORS.blue} stroke="#60A5FA" strokeWidth={1.6} />
          </g>
        )}
      </g>
    </svg>
  );
};
