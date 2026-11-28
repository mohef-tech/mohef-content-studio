import React, { useId } from 'react';
import { useCurrentFrame } from 'remotion';

export interface StudentCharacterRigProps {
  frustration: number;
  thoughtfulPause: number;
  sighPulse: number;
  screenHeatGlow?: number;
  screenCoolGlow?: number;
  yawnAmount?: number;
  hideChair?: boolean;
  happyTyping?: number;
}

export const StudentCharacterRig: React.FC<StudentCharacterRigProps> = ({
  frustration,
  thoughtfulPause,
  sighPulse,
  screenHeatGlow = 0,
  screenCoolGlow = 0,
  yawnAmount = 0,
  hideChair = false,
  happyTyping = 0,
}) => {
  const frame = useCurrentFrame();
  const uid = useId().replace(/:/g, '');
  const happy = Math.min(1, Math.max(0, happyTyping));

  const hoodieGradId = `${uid}-hoodieGrad`;
  const skinGradId = `${uid}-skinGrad`;
  const hairGradId = `${uid}-hairGrad`;
  const cheekHeatTintId = `${uid}-cheekHeatTint`;
  const cheekCoolScreenTintId = `${uid}-cheekCoolScreenTint`;
  const happyBlushTintId = `${uid}-happyBlushTint`;

  const baseBreath = Math.sin(frame * 0.11);
  const breathY = baseBreath * 3.4 - sighPulse * 7.5 - yawnAmount * 5.2;
  const shoulderLift = baseBreath * 2.4 - sighPulse * 5.2 - yawnAmount * 4.2;

  const blinkPhase = frame % 78;
  const blinkScaleY =
    yawnAmount > 0.25
      ? Math.max(0.12, 1 - yawnAmount * 0.9)
      : blinkPhase >= 68 && blinkPhase <= 74
      ? Math.max(0.1, Math.abs(blinkPhase - 71) / 3)
      : 1 - frustration * 0.18;

  const exasperationShake =
    frustration > 0.55 ? Math.sin(frame * 0.27) * 2.8 * (frustration - 0.45) : 0;
  const upbeatNod = happy > 0.05 ? Math.sin(frame * 0.18) * 2.6 * happy : 0;
  const headTilt =
    4 +
    frustration * 7.5 -
    thoughtfulPause * 8 -
    yawnAmount * 11 -
    happy * 2.2 +
    upbeatNod +
    exasperationShake +
    Math.sin(frame * 0.07) * 1.1;
  const headDropY =
    frustration * 9 -
    thoughtfulPause * 7 -
    yawnAmount * 6 -
    happy * 3 +
    Math.sin(frame * 0.18) * 2.0 * happy +
    breathY * 0.65;

  const browFurrow = Math.max(
    0,
    frustration * 1.05 - thoughtfulPause * 0.62 - yawnAmount * 0.9 - happy
  );
  const leftBrowRot = browFurrow * 16 - yawnAmount * 9 - happy * 7;
  const rightBrowRot = -browFurrow * 20 + yawnAmount * 9 + happy * 7;
  const browDropY = browFurrow * 5.5 - yawnAmount * 5.5 - happy * 6.5;

  const leftHandHold = Math.min(
    1,
    Math.max(0, frustration * 1.05 - thoughtfulPause * 0.45 - yawnAmount * 0.85)
  );
  const rightHandHold = Math.min(1, Math.max(0, frustration * 1.05 - thoughtfulPause * 0.85));

  const idleLUpper = 100 + leftHandHold * 34 - yawnAmount * 28 + Math.sin(frame * 0.11) * 1.4;
  const idleLFore = 118 - leftHandHold * 23 + yawnAmount * 12;
  const typingLUpper = 18 + Math.sin(frame * 0.36) * 1.6;
  const typingLFore = -54 + Math.sin(frame * 0.68) * 3.8;

  const lUpperRot = idleLUpper * (1 - happy) + typingLUpper * happy;
  const lForearmRot = idleLFore * (1 - happy) + typingLFore * happy;

  const idleRUpper =
    -43 - rightHandHold * 91 - yawnAmount * 44 + Math.cos(frame * 0.11) * 1.4;
  const idleRFore = -165 + rightHandHold * 72 + yawnAmount * 36;
  const typingRUpper = -22 + Math.cos(frame * 0.36) * 1.6;
  const typingRFore = -8 + Math.cos(frame * 0.72 + 0.6) * 3.8;

  const rUpperRot = idleRUpper * (1 - happy) + typingRUpper * happy;
  const rForearmRot = idleRFore * (1 - happy) + typingRFore * happy;

  const leftTapA = happy > 0.3 ? Math.sin(frame * 0.88) * 3.2 * happy : 0;
  const leftTapB = happy > 0.3 ? Math.cos(frame * 0.96) * 3.2 * happy : 0;
  const rightTapA = happy > 0.3 ? Math.cos(frame * 0.86) * 3.2 * happy : 0;
  const rightTapB = happy > 0.3 ? Math.sin(frame * 1.02) * 3.2 * happy : 0;

  const sweatAlpha = Math.max(0, (frustration - 0.5) * 1.9 * (1 - thoughtfulPause) * (1 - happy));
  const sweatSlideY = (frame * 0.55) % 18;

  const sighDrift = sighPulse * 28;
  const sighAlpha = Math.sin(Math.min(1, Math.max(0, sighPulse)) * Math.PI) * 0.65;

  return (
    <svg
      width={490}
      height={640}
      viewBox="0 0 490 640"
      style={{ overflow: 'visible' }}
    >
      <defs>
        <linearGradient id={hoodieGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2A4668" />
          <stop offset="55%" stopColor="#1E344F" />
          <stop offset="100%" stopColor="#142336" />
        </linearGradient>
        <linearGradient id={skinGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F4C29F" />
          <stop offset="70%" stopColor="#E5A982" />
          <stop offset="100%" stopColor="#D39069" />
        </linearGradient>
        <linearGradient id={hairGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2A2F3D" />
          <stop offset="55%" stopColor="#181B24" />
          <stop offset="100%" stopColor="#101219" />
        </linearGradient>
        <radialGradient id={cheekHeatTintId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#EF4444" stopOpacity={0.34} />
          <stop offset="100%" stopColor="#EF4444" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={cheekCoolScreenTintId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#7DD3FC" stopOpacity={0.34} />
          <stop offset="62%" stopColor="#38BDF8" stopOpacity={0.12} />
          <stop offset="100%" stopColor="#38BDF8" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={happyBlushTintId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FB7185" stopOpacity={0.32} />
          <stop offset="100%" stopColor="#FB7185" stopOpacity={0} />
        </radialGradient>
      </defs>

      {!hideChair && (
        <g>
          <rect
            x={96}
            y={278}
            width={266}
            height={320}
            rx={46}
            fill="#19212E"
            stroke="#2B374A"
            strokeWidth={4}
          />
          <rect
            x={124}
            y={316}
            width={210}
            height={240}
            rx={28}
            fill="#1F2938"
          />
        </g>
      )}

      <g transform={`translate(0, ${breathY.toFixed(2)})`}>
        <path
          d="M 118 625 L 128 386 Q 134 324 198 312 L 280 312 Q 344 324 352 386 L 366 625 Z"
          fill={`url(#${hoodieGradId})`}
          stroke="#36577E"
          strokeWidth={2.5}
        />
        <path
          d="M 178 312 Q 240 356 302 312 Q 290 296 240 302 Q 190 296 178 312 Z"
          fill="#15273C"
        />
        <path
          d="M 218 338 Q 214 384 218 418"
          fill="none"
          stroke="#CBD5E1"
          strokeWidth={4}
          strokeLinecap="round"
        />
        <path
          d="M 262 338 Q 266 382 260 416"
          fill="none"
          stroke="#CBD5E1"
          strokeWidth={4}
          strokeLinecap="round"
        />
        <path
          d="M 140 364 Q 160 322 198 316"
          fill="none"
          stroke="#FDE6B8"
          strokeOpacity={0.34}
          strokeWidth={5}
          strokeLinecap="round"
        />
      </g>

      <g transform={`translate(0, ${(breathY * 0.7).toFixed(2)})`}>
        <rect x={215} y={258} width={52} height={66} rx={22} fill="#DCA07B" />
        <path d="M 215 278 Q 241 298 267 278 L 267 258 L 215 258 Z" fill="rgba(116, 62, 34, 0.25)" />
      </g>

      <g transform={`translate(242, ${(206 + headDropY).toFixed(2)}) rotate(${headTilt.toFixed(2)})`}>
        <ellipse cx={-74} cy={8} rx={15} ry={22} fill="#DF9F78" />
        <path d="M -77 -2 Q -68 6 -75 18" fill="none" stroke="#BA7956" strokeWidth={2.5} strokeLinecap="round" />

        <path
          d="M -82 -14 Q -88 -86 -10 -98 Q 66 -98 84 -32 Q 86 4 74 26 L -72 26 Z"
          fill={`url(#${hairGradId})`}
        />

        <path
          d="M -68 -42 Q -68 -84 2 -84 Q 72 -84 74 -16 Q 74 42 46 66 Q 20 82 -12 76 Q -56 66 -66 22 Z"
          fill={`url(#${skinGradId})`}
        />

        {screenHeatGlow > 0.05 && (
          <ellipse
            cx={48}
            cy={24}
            rx={30}
            ry={24}
            fill={`url(#${cheekHeatTintId})`}
            opacity={screenHeatGlow.toFixed(3)}
          />
        )}

        {screenCoolGlow > 0.05 && (
          <ellipse
            cx={50}
            cy={14}
            rx={44}
            ry={52}
            fill={`url(#${cheekCoolScreenTintId})`}
            opacity={screenCoolGlow.toFixed(3)}
          />
        )}

        {happy > 0.35 && (
          <g opacity={(happy * 0.85).toFixed(3)}>
            <ellipse cx={-20} cy={22} rx={17} ry={10} fill={`url(#${happyBlushTintId})`} />
            <ellipse cx={50} cy={22} rx={16} ry={10} fill={`url(#${happyBlushTintId})`} />
          </g>
        )}

        <path
          d="M 32 0 Q 42 14 34 24 Q 28 26 24 23"
          fill="none"
          stroke="#C2815D"
          strokeWidth={3.2}
          strokeLinecap="round"
        />

        {happy > 0.4 ? (
          <g>
            <path
              d="M -20 2 Q -8 -12 4 2"
              fill="none"
              stroke="#181B24"
              strokeWidth={4.2}
              strokeLinecap="round"
            />
            <path
              d="M 33 2 Q 44 -12 55 2"
              fill="none"
              stroke="#181B24"
              strokeWidth={4.2}
              strokeLinecap="round"
            />
            <circle cx={-12} cy={-5} r={2.3} fill="#FFFFFF" opacity={0.94} />
            <circle cx={40} cy={-5} r={2.3} fill="#FFFFFF" opacity={0.94} />
          </g>
        ) : yawnAmount > 0.35 ? (
          <g>
            <path d="M -20 0 Q -8 8 4 -1" fill="none" stroke="#181B24" strokeWidth={3.8} strokeLinecap="round" />
            <path d="M 34 -1 Q 44 8 54 0" fill="none" stroke="#181B24" strokeWidth={3.8} strokeLinecap="round" />
            <ellipse cx={-16} cy={8} rx={3} ry={2} fill="#BAE6FD" opacity={Math.min(0.8, yawnAmount)} />
            <ellipse cx={52} cy={8} rx={3} ry={2} fill="#BAE6FD" opacity={Math.min(0.8, yawnAmount)} />
          </g>
        ) : (
          <>
            <g transform={`translate(-8, -2) scale(1, ${blinkScaleY.toFixed(3)})`}>
              <ellipse cx={0} cy={0} rx={11} ry={12.5} fill="#FFFFFF" />
              <circle cx={3.5} cy={2.2} r={6.2} fill="#1A1D26" />
              <circle cx={5.2} cy={-0.6} r={2.2} fill="#FFFFFF" />
              <path d="M -12 -5 Q 0 -13 12 -4" fill="none" stroke="#181B24" strokeWidth={3.2} strokeLinecap="round" />
            </g>

            <g transform={`translate(44, -2) scale(1, ${blinkScaleY.toFixed(3)})`}>
              <ellipse cx={0} cy={0} rx={10} ry={12} fill="#FFFFFF" />
              <circle cx={3.5} cy={2.2} r={5.8} fill="#1A1D26" />
              <circle cx={5} cy={-0.6} r={2} fill="#FFFFFF" />
              <path d="M -11 -5 Q 0 -13 11 -4" fill="none" stroke="#181B24" strokeWidth={3.2} strokeLinecap="round" />
            </g>
          </>
        )}

        {frustration > 0.3 && (
          <g opacity={(frustration * 0.45).toFixed(3)}>
            <path d="M -18 14 Q -8 18 2 14" fill="none" stroke="#A66749" strokeWidth={2.2} strokeLinecap="round" />
            <path d="M 35 14 Q 44 18 52 14" fill="none" stroke="#A66749" strokeWidth={2.2} strokeLinecap="round" />
          </g>
        )}

        <g transform={`translate(-8, ${(-22 + browDropY).toFixed(2)}) rotate(${leftBrowRot.toFixed(2)})`}>
          <path d="M -16 2 Q 0 -5 15 2" fill="none" stroke="#181B24" strokeWidth={5.2} strokeLinecap="round" />
        </g>
        <g transform={`translate(44, ${(-22 + browDropY).toFixed(2)}) rotate(${rightBrowRot.toFixed(2)})`}>
          <path d="M -14 2 Q 0 -5 14 2" fill="none" stroke="#181B24" strokeWidth={5.2} strokeLinecap="round" />
        </g>

        {happy > 0.35 ? (
          <g>
            <path
              d="M 0 38 Q 22 65 44 37 Q 22 43 0 38 Z"
              fill="#7A2E2B"
              stroke="#8C4738"
              strokeWidth={2.4}
              strokeLinejoin="round"
            />
            <path
              d="M 5 39.5 Q 22 45 39 38.8 L 36.5 45.5 Q 22 50 7.5 45.5 Z"
              fill="#FFFFFF"
            />
            <path
              d="M 13 53 Q 22 48 31 52.5 Q 22 57.5 13 53 Z"
              fill="#E07A74"
            />
          </g>
        ) : yawnAmount > 0.15 ? (
          <g>
            <ellipse
              cx={22}
              cy={47 + yawnAmount * 4}
              rx={10 + yawnAmount * 12}
              ry={7 + yawnAmount * 17}
              fill="#5B2220"
              stroke="#9C4D40"
              strokeWidth={2.4}
            />
            <ellipse
              cx={22}
              cy={56 + yawnAmount * 7}
              rx={7 + yawnAmount * 7}
              ry={4 + yawnAmount * 4.5}
              fill="#C76762"
            />
          </g>
        ) : sighPulse > 0.22 ? (
          <ellipse
            cx={22}
            cy={46}
            rx={11}
            ry={6.5 + sighPulse * 4}
            fill="#6D322A"
            stroke="#9C4D40"
            strokeWidth={2}
          />
        ) : (
          <path
            d={
              thoughtfulPause > 0.55
                ? 'M 6 44 Q 22 48 38 42'
                : frustration > 0.35
                ? 'M 6 49 Q 22 39 39 48'
                : 'M 8 45 Q 22 44 37 45'
            }
            fill="none"
            stroke="#8C4738"
            strokeWidth={3.8}
            strokeLinecap="round"
          />
        )}

        {sighAlpha > 0.04 && (
          <g
            transform={`translate(${(42 + sighDrift).toFixed(1)}, ${(46 + sighDrift * 0.25).toFixed(1)})`}
            opacity={sighAlpha.toFixed(3)}
          >
            <path
              d="M 0 0 Q 16 -6 32 -2"
              fill="none"
              stroke="#E2E8F0"
              strokeWidth={3}
              strokeLinecap="round"
            />
            <path
              d="M 4 8 Q 22 10 38 16"
              fill="none"
              stroke="#E2E8F0"
              strokeWidth={2.6}
              strokeLinecap="round"
            />
            <circle cx={44} cy={6} r={5} fill="#F1F5F9" opacity={0.6} />
          </g>
        )}

        <path
          d="M -76 -26 Q -72 -92 6 -98 Q 68 -98 84 -42 Q 66 -54 46 -46 Q 28 -70 -6 -54 Q -32 -42 -50 -24 Q -62 -10 -76 -26 Z"
          fill={`url(#${hairGradId})`}
        />
        <path
          d="M -46 -76 Q -8 -90 30 -82"
          fill="none"
          stroke="#FFE099"
          strokeOpacity={0.28}
          strokeWidth={4}
          strokeLinecap="round"
        />

        {sweatAlpha > 0.05 && (
          <path
            d={`M -42 ${-8 + sweatSlideY} C -48 ${2 + sweatSlideY}, -49 ${10 + sweatSlideY}, -42 ${12 + sweatSlideY} C -35 ${10 + sweatSlideY}, -36 ${2 + sweatSlideY}, -42 ${-8 + sweatSlideY} Z`}
            fill="#BAE6FD"
            opacity={sweatAlpha.toFixed(3)}
          />
        )}
      </g>

      <g transform={`translate(148, ${(348 + shoulderLift).toFixed(2)}) rotate(${lUpperRot.toFixed(2)})`}>
        <rect x={-24} y={-14} width={48} height={136} rx={24} fill="#243E5C" stroke="#36577E" strokeWidth={2} />
        <g transform={`translate(0, 112) rotate(${lForearmRot.toFixed(2)})`}>
          <rect x={-20} y={-14} width={40} height={138} rx={20} fill="#2A4668" stroke="#3B5F88" strokeWidth={2} />
          <rect x={-20} y={102} width={40} height={20} rx={7} fill="#182C42" />
          <g transform="translate(0, 132)">
            <ellipse cx={0} cy={4} rx={20} ry={22} fill={`url(#${skinGradId})`} />
            <rect x={-14} y={12 + leftTapA} width={9} height={22} rx={4.5} fill="#E6AB84" />
            <rect x={-4} y={14 + leftTapB} width={9} height={24} rx={4.5} fill="#E6AB84" />
            <rect x={6} y={12 + leftTapA * 0.7} width={9} height={20} rx={4.5} fill="#DF9E76" />
          </g>
        </g>
      </g>

      <g transform={`translate(328, ${(348 + shoulderLift).toFixed(2)}) rotate(${rUpperRot.toFixed(2)})`}>
        <rect x={-24} y={-14} width={48} height={136} rx={24} fill="#1D334D" stroke="#304E70" strokeWidth={2} />
        <g transform={`translate(0, 112) rotate(${rForearmRot.toFixed(2)})`}>
          <rect x={-20} y={-14} width={40} height={138} rx={20} fill="#233C5A" stroke="#36577E" strokeWidth={2} />
          <rect x={-20} y={102} width={40} height={20} rx={7} fill="#142437" />
          <g transform="translate(0, 132)">
            <ellipse cx={0} cy={4} rx={20} ry={22} fill={`url(#${skinGradId})`} />
            <rect x={-15} y={12 + rightTapA} width={9} height={20} rx={4.5} fill="#DF9E76" />
            <rect x={-5} y={14 + rightTapB} width={9} height={24} rx={4.5} fill="#E6AB84" />
            <rect x={5} y={12 + rightTapA * 0.7} width={9} height={22} rx={4.5} fill="#E6AB84" />
          </g>
        </g>
      </g>
    </svg>
  );
};
