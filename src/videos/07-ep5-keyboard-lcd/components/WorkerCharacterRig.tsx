import React, { useId } from 'react';
import { useCurrentFrame } from 'remotion';

export interface WorkerCharacterRigProps {
  standProgress: number;
  walkCycle?: number;
  hurryLean?: number;
  panic?: number;
  relief?: number;
  holdingFolder?: number;
  facing?: 'right' | 'left';
  bustOnly?: boolean;
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export const WorkerCharacterRig: React.FC<WorkerCharacterRigProps> = ({
  standProgress,
  walkCycle = 0,
  hurryLean = 0,
  panic = 0,
  relief = 0,
  holdingFolder = 0,
  facing = 'right',
  bustOnly = false,
}) => {
  const frame = useCurrentFrame();
  const uid = useId().replace(/:/g, '');
  const shirtGradId = `${uid}-shirt`;
  const skinGradId = `${uid}-skin`;
  const hairGradId = `${uid}-hair`;
  const tieGradId = `${uid}-tie`;
  const pantsGradId = `${uid}-pants`;

  const st = clamp01(standProgress);
  const pnc = clamp01(panic);
  const rel = clamp01(relief) * (1 - pnc);
  const lean = clamp01(hurryLean);

  const breath = Math.sin(frame * 0.12) * 2.6;
  const panicShake = pnc > 0.2 ? Math.sin(frame * 1.4) * 2.4 * pnc : 0;

  const hipY = mix(650, 566, st) + Math.abs(Math.sin(walkCycle)) * -9 * st;
  const torsoTilt = mix(4, 10 * lean - pnc * 6, st) * (facing === 'left' ? -1 : 1);
  const headTilt = mix(6, 5 * lean, st) - pnc * 4 + panicShake;

  const blinkPhase = frame % 84;
  const blink = pnc < 0.3 && blinkPhase >= 74 && blinkPhase <= 80 ? Math.max(0.1, Math.abs(blinkPhase - 77) / 3) : 1;
  const eyeScale = 1 + pnc * 0.4;
  const pupilR = mix(5.4, 3.3, pnc);

  const strideA = Math.sin(walkCycle) * 28 * st;
  const strideB = -strideA;

  const lHipAngle = mix(-82, strideA, st);
  const lKneeAngle = mix(84, Math.max(0, -strideA * 0.7), st);
  const rHipAngle = mix(-74, strideB, st);
  const rKneeAngle = mix(76, Math.max(0, -strideB * 0.7), st);

  const lUpperArm = mix(-28, mix(-18 - strideB * 0.6, 132, pnc), st);
  const lForeArm = mix(-56, mix(-24, 96, pnc), st);
  const rUpperArm = mix(-42, mix(14 - strideA * 0.6, -132, pnc), st);
  const rForeArm = mix(-62, mix(-48, -96, pnc), st);

  const sweatAlpha = clamp01((pnc - 0.15) * 1.6);
  const sweatSlide = (frame * 0.75) % 24;

  const dir = facing === 'left' ? -1 : 1;

  return (
    <svg
      width={420}
      height={bustOnly ? 540 : 960}
      viewBox={bustOnly ? '0 90 420 540' : '0 0 420 960'}
      style={{ overflow: 'visible' }}
    >
      <defs>
        <linearGradient id={shirtGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="60%" stopColor="#E6F0FA" />
          <stop offset="100%" stopColor="#CFE0F2" />
        </linearGradient>
        <linearGradient id={skinGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F4C29C" />
          <stop offset="70%" stopColor="#E5A97F" />
          <stop offset="100%" stopColor="#D39066" />
        </linearGradient>
        <linearGradient id={hairGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3B2F2A" />
          <stop offset="55%" stopColor="#261E1B" />
          <stop offset="100%" stopColor="#171210" />
        </linearGradient>
        <linearGradient id={tieGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1E3A8A" />
          <stop offset="100%" stopColor="#0F2557" />
        </linearGradient>
        <linearGradient id={pantsGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#273244" />
          <stop offset="100%" stopColor="#1A2230" />
        </linearGradient>
      </defs>

      <g transform={`translate(210, 0) scale(${dir}, 1) translate(-210, 0)`}>
        {!bustOnly && (
          <g>
            <g transform={`translate(184, ${hipY.toFixed(1)}) rotate(${lHipAngle.toFixed(1)})`}>
              <rect x={-24} y={-8} width={48} height={194} rx={22} fill="#1E2837" />
              <g transform={`translate(0, 178) rotate(${lKneeAngle.toFixed(1)})`}>
                <rect x={-21} y={-8} width={42} height={188} rx={19} fill="#1A2230" />
                <path d="M -20 172 L 38 172 Q 52 172 52 188 L 52 196 L -22 196 Z" fill="#5B3A24" stroke="#3E2616" strokeWidth={2} />
              </g>
            </g>

            <g transform={`translate(232, ${hipY.toFixed(1)}) rotate(${rHipAngle.toFixed(1)})`}>
              <rect x={-24} y={-8} width={48} height={194} rx={22} fill={`url(#${pantsGradId})`} />
              <g transform={`translate(0, 178) rotate(${rKneeAngle.toFixed(1)})`}>
                <rect x={-21} y={-8} width={42} height={188} rx={19} fill={`url(#${pantsGradId})`} />
                <path d="M -20 172 L 38 172 Q 52 172 52 188 L 52 196 L -22 196 Z" fill="#6E462B" stroke="#472C1A" strokeWidth={2} />
              </g>
            </g>
          </g>
        )}

        <g transform={`translate(210, ${(hipY + breath * 0.6).toFixed(1)}) rotate(${torsoTilt.toFixed(1)})`}>
          <g transform={`translate(-66, -220) rotate(${lUpperArm.toFixed(1)})`}>
            <rect x={-21} y={-10} width={42} height={124} rx={20} fill="#DCE8F5" stroke="#B6CBE0" strokeWidth={2} />
            <g transform={`translate(0, 106) rotate(${lForeArm.toFixed(1)})`}>
              <rect x={-18} y={-10} width={36} height={116} rx={17} fill="#E6F0FA" stroke="#B6CBE0" strokeWidth={2} />
              <rect x={-18} y={88} width={36} height={18} rx={5} fill="#FFFFFF" stroke="#CBD5E1" strokeWidth={1.5} />
              <ellipse cx={0} cy={118} rx={18} ry={20} fill={`url(#${skinGradId})`} />
            </g>
          </g>

          <path
            d="M -78 14 L -68 -216 Q -62 -254 -14 -262 L 18 -262 Q 66 -254 74 -216 L 82 14 Z"
            fill={`url(#${shirtGradId})`}
            stroke="#B6CBE0"
            strokeWidth={2.5}
          />
          <rect x={-76} y={-12} width={154} height={28} rx={6} fill="#1E293B" />
          <rect x={-14} y={-9} width={28} height={22} rx={4} fill="#CBD5E1" stroke="#64748B" strokeWidth={2} />

          <polygon points="-10,-244 12,-244 6,-222 -4,-222" fill="#1E3A8A" />
          <polygon points="-4,-222 6,-222 16,-48 1,-26 -14,-48" fill={`url(#${tieGradId})`} />
          <polygon points="-36,-262 -4,-226 -42,-216" fill="#FFFFFF" stroke="#B6CBE0" strokeWidth={2} />
          <polygon points="38,-262 6,-226 44,-216" fill="#FFFFFF" stroke="#B6CBE0" strokeWidth={2} />
          <rect x={24} y={-174} width={34} height={38} rx={5} fill="#DCE8F5" stroke="#B6CBE0" strokeWidth={1.5} />
          <rect x={32} y={-182} width={6} height={20} rx={3} fill="#0056D2" />

          <rect x={-22} y={-304} width={44} height={52} rx={18} fill="#DCA07B" />

          <g transform={`translate(2, -356) rotate(${headTilt.toFixed(1)})`}>
            <ellipse cx={-62} cy={6} rx={12} ry={18} fill="#DF9F78" />
            <path
              d="M -56 -36 Q -56 -74 4 -74 Q 62 -74 64 -14 Q 64 36 38 58 Q 16 72 -10 66 Q -48 58 -56 18 Z"
              fill={`url(#${skinGradId})`}
            />
            <path
              d="M -64 -18 Q -66 -86 4 -90 Q 64 -90 70 -36 Q 52 -54 22 -52 Q -10 -50 -36 -30 Q -50 -20 -64 -18 Z"
              fill={`url(#${hairGradId})`}
            />
            <path d="M -28 -68 Q 6 -78 44 -66" fill="none" stroke="#604E46" strokeWidth={4} strokeLinecap="round" opacity={0.55} />

            {[
              { x: -6, rx: 9.5, ry: 11 },
              { x: 38, rx: 9, ry: 10.5 },
            ].map((eye, i) => (
              <g key={i} transform={`translate(${eye.x}, -4) scale(${eyeScale.toFixed(3)}, ${(eyeScale * blink).toFixed(3)})`}>
                <ellipse cx={0} cy={0} rx={eye.rx} ry={eye.ry} fill="#FFFFFF" />
                <circle cx={2.5} cy={1} r={pupilR} fill="#1A1D26" />
                <circle cx={4} cy={-1.5} r={1.8} fill="#FFFFFF" />
              </g>
            ))}

            <g stroke="#1E293B" strokeWidth={3} fill="rgba(219, 234, 254, 0.25)">
              <rect x={-23} y={-17} width={34} height={24} rx={6} />
              <rect x={21} y={-17} width={33} height={24} rx={6} />
              <line x1={11} y1={-6} x2={21} y2={-6} />
              <line x1={-23} y1={-6} x2={-54} y2={-2} />
            </g>

            <path
              d={`M -20 ${(-24 - pnc * 8).toFixed(1)} Q -6 ${(-30 - pnc * 8).toFixed(1)} 8 ${(-24 - pnc * 6).toFixed(1)}`}
              fill="none"
              stroke="#261E1B"
              strokeWidth={4.5}
              strokeLinecap="round"
            />
            <path
              d={`M 24 ${(-24 - pnc * 6).toFixed(1)} Q 38 ${(-30 - pnc * 8).toFixed(1)} 50 ${(-24 - pnc * 8).toFixed(1)}`}
              fill="none"
              stroke="#261E1B"
              strokeWidth={4.5}
              strokeLinecap="round"
            />

            <path d="M 24 0 Q 32 12 24 20" fill="none" stroke="#C2815D" strokeWidth={2.8} strokeLinecap="round" />

            {pnc > 0.35 ? (
              <g>
                <ellipse cx={16} cy={42} rx={9 + pnc * 4} ry={8 + pnc * 8} fill="#5B2220" stroke="#9C4D40" strokeWidth={2.2} />
                <ellipse cx={16} cy={49 + pnc * 2} rx={5.5} ry={3} fill="#C76762" />
              </g>
            ) : rel > 0.35 ? (
              <path d="M 2 36 Q 16 50 32 36" fill="none" stroke="#8C4738" strokeWidth={3.6} strokeLinecap="round" />
            ) : (
              <path d="M 4 40 Q 16 39 30 40" fill="none" stroke="#8C4738" strokeWidth={3.4} strokeLinecap="round" />
            )}

            {sweatAlpha > 0.05 && (
              <g opacity={Math.min(1, sweatAlpha).toFixed(3)}>
                {[
                  { x: -46, y: -16, d: 0 },
                  { x: 64, y: -26, d: 10 },
                ].map((drop, i) => {
                  const sy = drop.y + ((sweatSlide + drop.d) % 24);
                  return (
                    <path
                      key={i}
                      d={`M ${drop.x} ${sy - 9} C ${drop.x - 6} ${sy + 1}, ${drop.x - 6} ${sy + 8}, ${drop.x} ${sy + 9} C ${drop.x + 6} ${sy + 8}, ${drop.x + 6} ${sy + 1}, ${drop.x} ${sy - 9} Z`}
                      fill="#BAE6FD"
                      stroke="#7DD3FC"
                      strokeWidth={1.2}
                    />
                  );
                })}
              </g>
            )}
          </g>

          <g transform={`translate(66, -216) rotate(${rUpperArm.toFixed(1)})`}>
            <rect x={-21} y={-10} width={42} height={124} rx={20} fill="#F1F6FC" stroke="#B6CBE0" strokeWidth={2} />
            <g transform={`translate(0, 106) rotate(${rForeArm.toFixed(1)})`}>
              <rect x={-18} y={-10} width={36} height={116} rx={17} fill="#FFFFFF" stroke="#B6CBE0" strokeWidth={2} />
              <rect x={-19} y={84} width={38} height={12} rx={4} fill="#334155" />
              <circle cx={4} cy={90} r={5} fill="#E2E8F0" />
              <ellipse cx={0} cy={118} rx={18} ry={20} fill={`url(#${skinGradId})`} />
              {holdingFolder > 0.1 && (
                <g opacity={holdingFolder.toFixed(3)} transform="translate(8, 108) rotate(16)">
                  <rect x={-12} y={-16} width={72} height={92} rx={6} fill="#1E40AF" stroke="#1E3A8A" strokeWidth={2} />
                  <rect x={-6} y={-10} width={60} height={80} rx={3} fill="#FFFFFF" />
                  <rect x={2} y={2} width={42} height={7} rx={2} fill="#93C5FD" />
                  <rect x={2} y={16} width={36} height={6} rx={2} fill="#CBD5E1" />
                </g>
              )}
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
};
