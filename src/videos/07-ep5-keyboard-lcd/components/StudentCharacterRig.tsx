import React, { useId } from 'react';
import { useCurrentFrame } from 'remotion';

export interface StudentCharacterRigProps {
  typing?: number;
  confusion?: number;
  panic?: number;
  relief?: number;
  hideChair?: boolean;
  hideArms?: boolean;
  armsOnly?: boolean;
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export const StudentCharacterRig: React.FC<StudentCharacterRigProps> = ({
  typing = 0,
  confusion = 0,
  panic = 0,
  relief = 0,
  hideChair = false,
  hideArms = false,
  armsOnly = false,
}) => {
  const frame = useCurrentFrame();
  const uid = useId().replace(/:/g, '');
  const hoodieGradId = `${uid}-hoodie`;
  const skinGradId = `${uid}-skin`;
  const hairGradId = `${uid}-hair`;
  const blushId = `${uid}-blush`;

  const pnc = clamp01(panic);
  const cnf = clamp01(confusion) * (1 - pnc);
  const rel = clamp01(relief) * (1 - pnc);
  const typ = clamp01(typing) * (1 - pnc);

  const breath = Math.sin(frame * 0.11);
  const panicShake = pnc > 0.2 ? Math.sin(frame * 1.3) * 2.2 * pnc : 0;
  const breathY = breath * 3.2 - pnc * 10;
  const typingBob = typ > 0.05 ? Math.sin(frame * 0.5) * 1.6 * typ : 0;

  const headTilt = 3 + cnf * 11 - pnc * 2 - rel * 4 + panicShake + Math.sin(frame * 0.07) * 1.1;
  const headDropY = breathY * 0.65 + typingBob + cnf * 4 - pnc * 6;

  const blinkPhase = frame % 80;
  const blink = pnc < 0.3 && blinkPhase >= 70 && blinkPhase <= 76 ? Math.max(0.1, Math.abs(blinkPhase - 73) / 3) : 1;
  const eyeScale = 1 + pnc * 0.42;
  const pupilR = mix(6, 3.6, pnc);
  const pupilShiftX = mix(3.5, 0, pnc) + cnf * 2.5;

  const leftBrowRot = mix(0, 18, cnf) - pnc * 14 - rel * 6;
  const rightBrowRot = mix(0, -24, cnf) + pnc * 14 + rel * 6;
  const leftBrowY = -22 + cnf * 5 - pnc * 12 - rel * 4;
  const rightBrowY = -22 - cnf * 4 - pnc * 12 - rel * 4;

  const tapSpeed = cnf > 0.25 ? 1.18 : 0.76;
  const leftTap = typ > 0.05 ? Math.sin(frame * tapSpeed) * (3.2 + cnf * 3.8) * typ : 0;
  const rightTap = typ > 0.05 ? Math.cos(frame * tapSpeed * 1.15) * (3.6 + cnf * 4.2) * typ : 0;
  const fingerTap = (phase: number) => (typ > 0.05 ? Math.sin(frame * tapSpeed * 1.35 + phase) * 3.4 * typ : 0);

  const handsUp = pnc;
  const lShoulderX = mix(148, 176, typ * (1 - handsUp));
  const lUpper = mix(mix(14, -16, typ), 72, handsUp) + Math.sin(frame * 0.11) * 1.1;
  const lFore = mix(mix(-8, -36, typ), 112, handsUp) + leftTap;
  const rUpper = mix(mix(-14, -12, typ), -72, handsUp) + Math.cos(frame * 0.11) * 1.1;
  const rFore = mix(mix(8, -38, typ), -112, handsUp) + rightTap;
  const handShake = pnc > 0.3 ? Math.sin(frame * 1.6) * 3 * pnc : 0;

  const sweatAlpha = clamp01((pnc - 0.15) * 1.6) + cnf * 0.35;
  const sweatSlide = (frame * 0.7) % 22;

  return (
    <svg width={490} height={640} viewBox="0 0 490 640" style={{ overflow: 'visible' }}>
      <defs>
        <linearGradient id={hoodieGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2F5A86" />
          <stop offset="55%" stopColor="#24476C" />
          <stop offset="100%" stopColor="#1A3552" />
        </linearGradient>
        <linearGradient id={skinGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F6C8A6" />
          <stop offset="70%" stopColor="#E9AF88" />
          <stop offset="100%" stopColor="#D8966F" />
        </linearGradient>
        <linearGradient id={hairGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2A2F3D" />
          <stop offset="55%" stopColor="#181B24" />
          <stop offset="100%" stopColor="#101219" />
        </linearGradient>
        <radialGradient id={blushId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FB7185" stopOpacity={0.34} />
          <stop offset="100%" stopColor="#FB7185" stopOpacity={0} />
        </radialGradient>
      </defs>

      {!armsOnly && (
        <>
          {!hideChair && (
            <g>
              <rect x={96} y={278} width={266} height={320} rx={46} fill="#2C3A4E" stroke="#3E5068" strokeWidth={4} />
              <rect x={124} y={316} width={210} height={240} rx={28} fill="#34445B" />
            </g>
          )}

          <g transform={`translate(0, ${breathY.toFixed(2)})`}>
            <path
              d="M 118 625 L 128 386 Q 134 324 198 312 L 280 312 Q 344 324 352 386 L 366 625 Z"
              fill={`url(#${hoodieGradId})`}
              stroke="#3E6A96"
              strokeWidth={2.5}
            />
            <path d="M 178 312 Q 240 356 302 312 Q 290 296 240 302 Q 190 296 178 312 Z" fill="#1A3552" />
            <path d="M 218 338 Q 214 384 218 418" fill="none" stroke="#E2E8F0" strokeWidth={4} strokeLinecap="round" />
            <path d="M 262 338 Q 266 382 260 416" fill="none" stroke="#E2E8F0" strokeWidth={4} strokeLinecap="round" />
            <path d="M 140 364 Q 160 322 198 316" fill="none" stroke="#FFF4DA" strokeOpacity={0.4} strokeWidth={5} strokeLinecap="round" />
          </g>

          <g transform={`translate(0, ${(breathY * 0.7).toFixed(2)})`}>
            <rect x={215} y={258} width={52} height={66} rx={22} fill="#DFA47F" />
          </g>

          <g transform={`translate(242, ${(206 + headDropY).toFixed(2)}) rotate(${headTilt.toFixed(2)})`}>
            <ellipse cx={-74} cy={8} rx={15} ry={22} fill="#E3A47D" />
            <path d="M -82 -14 Q -88 -86 -10 -98 Q 66 -98 84 -32 Q 86 4 74 26 L -72 26 Z" fill={`url(#${hairGradId})`} />
            <path
              d="M -68 -42 Q -68 -84 2 -84 Q 72 -84 74 -16 Q 74 42 46 66 Q 20 82 -12 76 Q -56 66 -66 22 Z"
              fill={`url(#${skinGradId})`}
            />
            {rel > 0.3 && (
              <g opacity={rel.toFixed(3)}>
                <ellipse cx={-20} cy={22} rx={17} ry={10} fill={`url(#${blushId})`} />
                <ellipse cx={50} cy={22} rx={16} ry={10} fill={`url(#${blushId})`} />
              </g>
            )}
            <path d="M 32 0 Q 42 14 34 24 Q 28 26 24 23" fill="none" stroke="#C2815D" strokeWidth={3.2} strokeLinecap="round" />

            {[
              { x: -8, rx: 11, ry: 12.5 },
              { x: 44, rx: 10, ry: 12 },
            ].map((eye, i) => (
              <g key={i} transform={`translate(${eye.x}, -2) scale(${eyeScale.toFixed(3)}, ${(eyeScale * blink).toFixed(3)})`}>
                <ellipse cx={0} cy={0} rx={eye.rx} ry={eye.ry} fill="#FFFFFF" stroke={pnc > 0.3 ? '#3B2A20' : 'none'} strokeWidth={1.2} />
                <circle cx={pupilShiftX} cy={pnc > 0.3 ? 0 : 2.2} r={pupilR} fill="#1A1D26" />
                <circle cx={pupilShiftX + 1.6} cy={-0.8} r={pnc > 0.3 ? 1.2 : 2.1} fill="#FFFFFF" />
              </g>
            ))}

            <g transform={`translate(-8, ${leftBrowY.toFixed(2)}) rotate(${leftBrowRot.toFixed(2)})`}>
              <path d="M -16 2 Q 0 -5 15 2" fill="none" stroke="#181B24" strokeWidth={5.2} strokeLinecap="round" />
            </g>
            <g transform={`translate(44, ${rightBrowY.toFixed(2)}) rotate(${rightBrowRot.toFixed(2)})`}>
              <path d="M -14 2 Q 0 -5 14 2" fill="none" stroke="#181B24" strokeWidth={5.2} strokeLinecap="round" />
            </g>
            {cnf > 0.35 && (
              <path d="M 14 -26 L 17 -16 M 22 -27 L 21 -17" stroke="#B9785A" strokeWidth={2} strokeLinecap="round" opacity={cnf} />
            )}

            {pnc > 0.35 ? (
              <g>
                <ellipse cx={22} cy={50} rx={9 + pnc * 4} ry={8 + pnc * 9} fill="#5B2220" stroke="#9C4D40" strokeWidth={2.4} />
                <ellipse cx={22} cy={58 + pnc * 3} rx={6} ry={3.5} fill="#C76762" />
              </g>
            ) : rel > 0.35 ? (
              <path d="M 4 42 Q 22 58 40 42" fill="none" stroke="#8C4738" strokeWidth={4} strokeLinecap="round" />
            ) : cnf > 0.3 ? (
              <path d="M 6 47 Q 13 42 20 47 Q 27 52 36 45" fill="none" stroke="#8C4738" strokeWidth={3.8} strokeLinecap="round" />
            ) : (
              <path d="M 8 45 Q 22 47 37 44" fill="none" stroke="#8C4738" strokeWidth={3.8} strokeLinecap="round" />
            )}

            <path
              d="M -76 -26 Q -72 -92 6 -98 Q 68 -98 84 -42 Q 66 -54 46 -46 Q 28 -70 -6 -54 Q -32 -42 -50 -24 Q -62 -10 -76 -26 Z"
              fill={`url(#${hairGradId})`}
            />
            <path d="M -46 -76 Q -8 -90 30 -82" fill="none" stroke="#FFE7B0" strokeOpacity={0.4} strokeWidth={4} strokeLinecap="round" />

            {sweatAlpha > 0.05 && (
              <g opacity={Math.min(1, sweatAlpha).toFixed(3)}>
                {[
                  { x: -50, y: -14, d: 0 },
                  { x: 70, y: -30, d: 9 },
                  { x: -36, y: -46, d: 15 },
                ].map((drop, i) => {
                  const sy = drop.y + ((sweatSlide + drop.d) % 22);
                  return (
                    <path
                      key={i}
                      d={`M ${drop.x} ${sy - 10} C ${drop.x - 7} ${sy + 1}, ${drop.x - 7} ${sy + 9}, ${drop.x} ${sy + 10} C ${drop.x + 7} ${sy + 9}, ${drop.x + 7} ${sy + 1}, ${drop.x} ${sy - 10} Z`}
                      fill="#BAE6FD"
                      stroke="#7DD3FC"
                      strokeWidth={1.2}
                    />
                  );
                })}
              </g>
            )}
          </g>
        </>
      )}

      {!hideArms && (
        <>
          <g transform={`translate(${lShoulderX.toFixed(1)}, ${(352 + breathY * 0.7).toFixed(2)}) rotate(${(lUpper + handShake).toFixed(2)})`}>
            <rect x={-24} y={-14} width={48} height={136} rx={24} fill="#2A5078" stroke="#3E6A96" strokeWidth={2} />
            <g transform={`translate(0, 112) rotate(${lFore.toFixed(2)})`}>
              <rect x={-20} y={-14} width={40} height={138} rx={20} fill="#2F5A86" stroke="#4673A2" strokeWidth={2} />
              <rect x={-20} y={102} width={40} height={20} rx={7} fill="#1A3552" />
              <g transform="translate(0, 132)">
                <ellipse cx={0} cy={6} rx={21} ry={23} fill={`url(#${skinGradId})`} />
                {[-14, -4, 6].map((fx, i) => (
                  <rect key={i} x={fx} y={14 + fingerTap(i * 1.5)} width={9} height={22 + pnc * 4} rx={4.5} fill="#E9AF88" />
                ))}
              </g>
            </g>
          </g>
          <g transform={`translate(328, ${(348 + breathY * 0.7).toFixed(2)}) rotate(${(rUpper - handShake).toFixed(2)})`}>
            <rect x={-24} y={-14} width={48} height={136} rx={24} fill="#24476C" stroke="#3A6390" strokeWidth={2} />
            <g transform={`translate(0, 112) rotate(${rFore.toFixed(2)})`}>
              <rect x={-20} y={-14} width={40} height={138} rx={20} fill="#2A5078" stroke="#3E6A96" strokeWidth={2} />
              <rect x={-20} y={102} width={40} height={20} rx={7} fill="#1A3552" />
              <g transform="translate(0, 132)">
                <ellipse cx={0} cy={6} rx={21} ry={23} fill={`url(#${skinGradId})`} />
                {[-15, -5, 5].map((fx, i) => (
                  <rect key={i} x={fx} y={14 + fingerTap(i * 1.7 + 0.9)} width={9} height={22 + pnc * 4} rx={4.5} fill="#E9AF88" />
                ))}
              </g>
            </g>
          </g>
        </>
      )}
    </svg>
  );
};
