import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { SfxCue } from '../../lib/motion-craft';
import {
  CHASSIS_SCREW_POSITIONS,
  LaptopInternalChassis,
} from './components/LaptopInternalHardware';
import { LaptopRig } from './components/LaptopRig';
import { PhraseSubtitle } from './components/PhraseSubtitle';
import { ServiceBenchStage } from './components/ServiceBenchStage';
import { StudentCharacterRig } from './components/StudentCharacterRig';
import { TaskManagerScreen } from './components/TaskManagerScreen';
import { TechnicianHandTool } from './components/TechnicianHandTool';
import {
  LAPTOP_OPEN_CHASSIS_POSE,
  MOHEF_COLORS,
  SERVICE_BENCH_LAPTOP_POSE,
  SERVIS_FONTS,
  SERVIS_SAFE_ZONE,
} from './constants';
import { SCENE2_CUES, SCENE2_PHRASES } from './timing';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const SCREW_STEP_FRAMES = 8.5;

const Scene2TopHud: React.FC<{
  diskFocus: number;
  ramFocus: number;
  yawnOverlayActive: number;
  phase2Progress: number;
  ssdActive: number;
  ramUpgradeActive: number;
}> = ({
  diskFocus,
  ramFocus,
  yawnOverlayActive,
  phase2Progress,
  ssdActive,
  ramUpgradeActive,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { cekStart, hddStart, ramSectionStart, solusinyaStart } = SCENE2_CUES;

  const headerEnter = spring({
    frame: frame - cekStart,
    fps,
    config: { damping: 18, stiffness: 170, mass: 0.8 },
  });

  const diskCardSpring = spring({
    frame: frame - Math.max(4, hddStart - 16),
    fps,
    config: { damping: 16, stiffness: 175, mass: 0.75 },
  });

  const ramCardSpring = spring({
    frame: frame - Math.max(10, ramSectionStart - 14),
    fps,
    config: { damping: 16, stiffness: 175, mass: 0.75 },
  });

  const phase2Spring = spring({
    frame: frame - (solusinyaStart - 2),
    fps,
    config: { damping: 18, stiffness: 165, mass: 0.8 },
  });

  const phase1CardsOpacity = Math.max(
    0,
    (1 - yawnOverlayActive * 1.15) * (1 - phase2Progress * 1.3)
  );
  const pulse = 0.76 + 0.24 * Math.sin(frame * 0.28);

  const isPhase2 = phase2Progress > 0.45;

  return (
    <div
      style={{
        position: 'absolute',
        top: SERVIS_SAFE_ZONE.topMin,
        left: SERVIS_SAFE_ZONE.sideX,
        right: SERVIS_SAFE_ZONE.sideX,
        display: 'flex',
        flexDirection: 'column',
        gap: 18,
        pointerEvents: 'none',
        zIndex: 30,
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 10,
          opacity: Math.max(0.95, headerEnter),
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            padding: '8px 18px',
            borderRadius: 10,
            backgroundColor: 'rgba(10, 42, 53, 0.92)',
            border: `1.5px solid ${MOHEF_COLORS.blue}`,
          }}
        >
          <svg width={20} height={20} viewBox="0 0 20 20">
            <rect x={1} y={1} width={18} height={18} rx={4.5} fill={MOHEF_COLORS.blue} />
            <path
              d="M 5.5 10.2 L 8.5 13.2 L 14.5 7"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth={2.2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span
            style={{
              fontFamily: SERVIS_FONTS.heading,
              fontSize: 21,
              fontWeight: 800,
              letterSpacing: 0.6,
              color: MOHEF_COLORS.white,
            }}
          >
            MOHEF TECH
          </span>
          <span style={{ color: 'rgba(147, 197, 253, 0.5)', fontWeight: 700 }}>|</span>
          <span
            style={{
              fontFamily: SERVIS_FONTS.mono,
              fontSize: 17,
              fontWeight: 700,
              color: MOHEF_COLORS.blueIce,
              letterSpacing: 0.4,
            }}
          >
            {isPhase2 ? 'BONGKAR UNIT' : 'CEK SISTEM'}
          </span>
        </div>

        <div
          style={{
            fontFamily: SERVIS_FONTS.heading,
            fontSize: 48,
            fontWeight: 800,
            lineHeight: 1.1,
            letterSpacing: -0.9,
            color: MOHEF_COLORS.white,
            textShadow: '0 4px 18px rgba(0, 0, 0, 0.45)',
            textAlign: 'center',
          }}
        >
          {isPhase2 ? 'Upgrade SSD & Tambah RAM' : 'Cek Performa Sistem'}
        </div>
        <div
          style={{
            fontFamily: SERVIS_FONTS.body,
            fontSize: 22,
            fontWeight: 600,
            color: MOHEF_COLORS.blueIce,
            opacity: 0.88,
            textAlign: 'center',
          }}
        >
          {isPhase2
            ? 'Buka penutup bawah untuk akses komponen internal'
            : 'Analisis beban Disk HDD & kapasitas memori RAM'}
        </div>
      </div>

      {phase1CardsOpacity > 0.01 && (
        <div
          style={{
            display: 'flex',
            gap: 18,
            opacity: phase1CardsOpacity,
          }}
        >
          <div
            style={{
              flex: 1,
              padding: '16px 20px',
              borderRadius: 16,
              backgroundColor: 'rgba(7, 27, 35, 0.92)',
              border: `2px solid ${
                diskFocus > 0.25 ? MOHEF_COLORS.heatRed : 'rgba(239, 68, 68, 0.48)'
              }`,
              boxShadow:
                diskFocus > 0.25
                  ? `0 14px 32px rgba(239, 68, 68, ${(0.32 * pulse).toFixed(2)})`
                  : '0 14px 32px rgba(0, 0, 0, 0.36)',
              display: 'flex',
              flexDirection: 'column',
              gap: 9,
              opacity: diskCardSpring,
              transform: `translate3d(0, ${((1 - diskCardSpring) * 20).toFixed(1)}px, 0) scale(${(
                1 +
                diskFocus * 0.025
              ).toFixed(4)})`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span
                style={{
                  fontFamily: SERVIS_FONTS.mono,
                  fontSize: 16,
                  fontWeight: 700,
                  color: '#FECACA',
                }}
              >
                DISK 0 (HDD)
              </span>
              <div
                style={{
                  width: 9,
                  height: 9,
                  borderRadius: 5,
                  backgroundColor: MOHEF_COLORS.heatRed,
                  opacity: pulse,
                }}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
              <span
                style={{
                  fontFamily: SERVIS_FONTS.heading,
                  fontSize: 42,
                  fontWeight: 800,
                  lineHeight: 1,
                  color: MOHEF_COLORS.heatRed,
                }}
              >
                100%
              </span>
              <span
                style={{
                  fontFamily: SERVIS_FONTS.mono,
                  fontSize: 14,
                  fontWeight: 700,
                  color: '#FCA5A5',
                }}
              >
                LEMOT PARAH
              </span>
            </div>

            <div
              style={{
                width: '100%',
                height: 9,
                borderRadius: 5,
                backgroundColor: 'rgba(127, 29, 29, 0.45)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  borderRadius: 5,
                  background: `linear-gradient(90deg, ${MOHEF_COLORS.heatOrange} 0%, ${MOHEF_COLORS.heatRed} 100%)`,
                }}
              />
            </div>
          </div>

          <div
            style={{
              flex: 1,
              padding: '16px 20px',
              borderRadius: 16,
              backgroundColor: 'rgba(7, 27, 35, 0.92)',
              border: `2px solid ${
                ramFocus > 0.25 ? MOHEF_COLORS.heatOrange : 'rgba(249, 115, 22, 0.44)'
              }`,
              boxShadow:
                ramFocus > 0.25
                  ? `0 14px 32px rgba(249, 115, 22, ${(0.3 * pulse).toFixed(2)})`
                  : '0 14px 32px rgba(0, 0, 0, 0.36)',
              display: 'flex',
              flexDirection: 'column',
              gap: 9,
              opacity: ramCardSpring,
              transform: `translate3d(0, ${((1 - ramCardSpring) * 20).toFixed(1)}px, 0) scale(${(
                1 +
                ramFocus * 0.025
              ).toFixed(4)})`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span
                style={{
                  fontFamily: SERVIS_FONTS.mono,
                  fontSize: 16,
                  fontWeight: 700,
                  color: '#FED7AA',
                }}
              >
                MEMORY RAM
              </span>
              <div
                style={{
                  width: 9,
                  height: 9,
                  borderRadius: 5,
                  backgroundColor: MOHEF_COLORS.heatOrange,
                  opacity: pulse,
                }}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
              <span
                style={{
                  fontFamily: SERVIS_FONTS.heading,
                  fontSize: 36,
                  fontWeight: 800,
                  lineHeight: 1.05,
                  color: MOHEF_COLORS.heatAmber,
                }}
              >
                3.9/4.0 GB
              </span>
              <span
                style={{
                  fontFamily: SERVIS_FONTS.mono,
                  fontSize: 14,
                  fontWeight: 700,
                  color: '#FDBA74',
                }}
              >
                97% PENUH
              </span>
            </div>

            <div
              style={{
                width: '100%',
                height: 9,
                borderRadius: 5,
                backgroundColor: 'rgba(124, 45, 18, 0.45)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: '97%',
                  height: '100%',
                  borderRadius: 5,
                  background: `linear-gradient(90deg, ${MOHEF_COLORS.heatAmber} 0%, ${MOHEF_COLORS.heatOrange} 70%, ${MOHEF_COLORS.heatRed} 100%)`,
                }}
              />
            </div>
          </div>
        </div>
      )}

      {phase2Progress > 0.02 && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: 16,
            opacity: phase2Progress * phase2Spring,
            transform: `translate3d(0, ${((1 - phase2Spring) * 18).toFixed(1)}px, 0)`,
          }}
        >
          <div
            style={{
              padding: '12px 22px',
              borderRadius: 14,
              backgroundColor:
                ssdActive > 0.2 ? 'rgba(0, 86, 210, 0.34)' : 'rgba(7, 27, 35, 0.9)',
              border: `2px solid ${
                ssdActive > 0.2 ? MOHEF_COLORS.blueBright : 'rgba(96, 165, 250, 0.35)'
              }`,
              display: 'flex',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <svg width={22} height={22} viewBox="0 0 24 24">
              <rect
                x={3}
                y={5}
                width={18}
                height={14}
                rx={3}
                fill="none"
                stroke={MOHEF_COLORS.blueSky}
                strokeWidth={2}
              />
              <rect x={7} y={9} width={10} height={6} rx={1.5} fill={MOHEF_COLORS.blueBright} />
            </svg>
            <span
              style={{
                fontFamily: SERVIS_FONTS.heading,
                fontSize: 22,
                fontWeight: 800,
                color: MOHEF_COLORS.white,
              }}
            >
              Upgrade ke SSD
            </span>
          </div>

          <div
            style={{
              padding: '12px 22px',
              borderRadius: 14,
              backgroundColor:
                ramUpgradeActive > 0.2 ? 'rgba(0, 86, 210, 0.34)' : 'rgba(7, 27, 35, 0.9)',
              border: `2px solid ${
                ramUpgradeActive > 0.2 ? MOHEF_COLORS.blueBright : 'rgba(96, 165, 250, 0.35)'
              }`,
              display: 'flex',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <svg width={22} height={22} viewBox="0 0 24 24">
              <rect
                x={3}
                y={7}
                width={18}
                height={10}
                rx={2.5}
                fill="none"
                stroke={MOHEF_COLORS.healthy}
                strokeWidth={2}
              />
              <rect x={6.5} y={10} width={3.5} height={4} rx={0.8} fill={MOHEF_COLORS.healthy} />
              <rect x={11} y={10} width={3.5} height={4} rx={0.8} fill={MOHEF_COLORS.healthy} />
              <rect x={15.5} y={10} width={2.5} height={4} rx={0.8} fill={MOHEF_COLORS.healthy} />
            </svg>
            <span
              style={{
                fontFamily: SERVIS_FONTS.heading,
                fontSize: 22,
                fontWeight: 800,
                color: MOHEF_COLORS.white,
              }}
            >
              Tambah RAM
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

const SleepyStudentReaction: React.FC<{
  visibility: number;
  yawnAmount: number;
}> = ({ visibility, yawnAmount }) => {
  const frame = useCurrentFrame();

  if (visibility <= 0.01) return null;

  const zItems = [
    { char: 'Z', delay: 0, baseX: 288, baseY: 138, size: 52 },
    { char: 'z', delay: 10, baseX: 334, baseY: 102, size: 40 },
    { char: 'z', delay: 20, baseX: 368, baseY: 70, size: 30 },
  ];

  return (
    <div
      style={{
        position: 'absolute',
        top: 422,
        left: 310,
        width: 460,
        height: 316,
        pointerEvents: 'none',
        zIndex: 28,
        opacity: visibility,
        transform: `translate3d(0, ${((1 - visibility) * 26).toFixed(1)}px, 0) scale(${(
          0.92 +
          visibility * 0.08
        ).toFixed(4)})`,
      }}
    >
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          borderRadius: 28,
          overflow: 'hidden',
          background:
            'radial-gradient(circle at 46% 36%, rgba(45, 58, 78, 0.92) 0%, rgba(12, 34, 46, 0.94) 68%, rgba(7, 22, 30, 0.96) 100%)',
          border: '2px solid rgba(96, 165, 250, 0.45)',
          boxShadow: '0 22px 48px rgba(0, 0, 0, 0.52)',
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: -26,
            top: -18,
            transformOrigin: 'top left',
            transform: 'scale(0.84)',
          }}
        >
          <StudentCharacterRig
            frustration={0.1}
            thoughtfulPause={0.25}
            sighPulse={0}
            yawnAmount={yawnAmount}
            hideChair
          />
        </div>

        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, rgba(7,22,30,0) 64%, rgba(7,22,30,0.88) 100%)',
          }}
        />

        <div
          style={{
            position: 'absolute',
            right: 20,
            bottom: 16,
            padding: '6px 14px',
            borderRadius: 10,
            backgroundColor: 'rgba(15, 23, 42, 0.85)',
            border: '1.5px solid rgba(251, 191, 36, 0.6)',
            fontFamily: SERVIS_FONTS.heading,
            fontSize: 20,
            fontWeight: 800,
            color: MOHEF_COLORS.heatAmber,
          }}
        >
          Ngantuk Nunggu...
        </div>
      </div>

      {zItems.map((item, idx) => {
        const cycle = ((frame * 0.038 + idx * 0.31) % 1);
        const floatY = -cycle * 96;
        const swayX = Math.sin(frame * 0.14 + idx * 1.9) * 14;
        const alpha = Math.sin(cycle * Math.PI) * visibility;
        const rot = -8 + Math.sin(frame * 0.11 + idx) * 9;

        return (
          <div
            key={idx}
            style={{
              position: 'absolute',
              left: item.baseX + swayX,
              top: item.baseY + floatY,
              fontFamily: SERVIS_FONTS.heading,
              fontSize: item.size,
              fontWeight: 800,
              color: MOHEF_COLORS.blueIce,
              textShadow: '0 4px 18px rgba(0, 86, 210, 0.85)',
              opacity: alpha,
              transform: `rotate(${rot.toFixed(1)}deg)`,
            }}
          >
            {item.char}
          </div>
        );
      })}
    </div>
  );
};

const InternalCalloutBadges: React.FC<{ opacity: number }> = ({ opacity }) => {
  if (opacity <= 0.01) return null;

  const callouts = [
    {
      label: 'Kipas Berdebu',
      dotColor: MOHEF_COLORS.heatAmber,
      x: 112,
      y: 944,
      targetX: 298,
      targetY: 1142,
    },
    {
      label: 'Heatsink CPU',
      dotColor: MOHEF_COLORS.heatOrange,
      x: 416,
      y: 906,
      targetX: 540,
      targetY: 1148,
    },
    {
      label: 'Slot RAM (1 Kosong)',
      dotColor: MOHEF_COLORS.blueBright,
      x: 696,
      y: 944,
      targetX: 742,
      targetY: 1172,
    },
    {
      label: 'HDD Lama',
      dotColor: MOHEF_COLORS.heatRed,
      x: 110,
      y: 1510,
      targetX: 288,
      targetY: 1388,
    },
  ];

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        opacity,
        zIndex: 24,
      }}
    >
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0 }}
      >
        {callouts.map((c) => {
          const anchorX = c.x + 112;
          const anchorY = c.y > 1400 ? c.y : c.y + 44;
          return (
            <g key={c.label}>
              <line
                x1={anchorX}
                y1={anchorY}
                x2={c.targetX}
                y2={c.targetY}
                stroke={c.dotColor}
                strokeWidth={2.4}
                strokeDasharray="6 4"
                opacity={0.85}
              />
              <circle cx={c.targetX} cy={c.targetY} r={6} fill={c.dotColor} stroke="#FFFFFF" strokeWidth={2} />
            </g>
          );
        })}
      </svg>

      {callouts.map((c) => (
        <div
          key={c.label}
          style={{
            position: 'absolute',
            left: c.x,
            top: c.y,
            padding: '8px 15px',
            borderRadius: 11,
            backgroundColor: 'rgba(7, 24, 33, 0.94)',
            border: `2px solid ${c.dotColor}`,
            boxShadow: '0 8px 22px rgba(0, 0, 0, 0.42)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <div
            style={{
              width: 9,
              height: 9,
              borderRadius: 5,
              backgroundColor: c.dotColor,
            }}
          />
          <span
            style={{
              fontFamily: SERVIS_FONTS.heading,
              fontSize: 19,
              fontWeight: 800,
              color: MOHEF_COLORS.white,
              whiteSpace: 'nowrap',
            }}
          >
            {c.label}
          </span>
        </div>
      ))}
    </div>
  );
};

export const Scene2CekSistemBongkar: React.FC = () => {
  const frame = useCurrentFrame();
  const {
    cekStart,
    hddStart,
    nggakMampuEnd,
    ramSectionStart,
    ram4gbStart,
    yawnStart,
    yawnPeak,
    yawnEnd,
    solusinyaStart,
    ssdStart,
    tambahRamStart,
  } = SCENE2_CUES;

  const taskRevealProgress = interpolate(frame, [cekStart, hddStart], [0, 1], clamp);

  const diskFocus = interpolate(
    frame,
    [hddStart - 8, hddStart + 4, nggakMampuEnd + 4, ramSectionStart - 4],
    [0, 1, 1, 0],
    clamp
  );

  const ramFocus = interpolate(
    frame,
    [ramSectionStart - 4, ram4gbStart, yawnStart - 8, yawnStart + 4],
    [0, 1, 1, 0],
    clamp
  );

  const yawnVisibility = interpolate(
    frame,
    [yawnStart - 10, yawnStart + 2, solusinyaStart - 14, solusinyaStart - 2],
    [0, 1, 1, 0],
    { ...clamp, easing: Easing.inOut(Easing.cubic) }
  );

  const yawnAmount = interpolate(
    frame,
    [yawnStart - 4, yawnPeak + 6, yawnEnd + 10, solusinyaStart - 4],
    [0, 1, 0.92, 0.2],
    { ...clamp, easing: Easing.inOut(Easing.quad) }
  );

  const softOffStart = solusinyaStart - 4;
  const softOffEnd = solusinyaStart + 12;
  const lidCloseStart = solusinyaStart + 6;
  const lidCloseEnd = solusinyaStart + 34;
  const flipStart = solusinyaStart + 36;
  const flipMid = solusinyaStart + 51;
  const flipEnd = solusinyaStart + 66;
  const screwStart = solusinyaStart + 66;
  const screwEnd = screwStart + CHASSIS_SCREW_POSITIONS.length * SCREW_STEP_FRAMES;
  const coverPopFrame = Math.round(screwEnd + 5);
  const coverLiftEnd = coverPopFrame + 28;
  const labelRevealStart = coverPopFrame + 16;
  const labelRevealEnd = labelRevealStart + 14;

  const phase2Progress = interpolate(
    frame,
    [solusinyaStart - 4, solusinyaStart + 12],
    [0, 1],
    { ...clamp, easing: Easing.out(Easing.cubic) }
  );

  const ssdActive = interpolate(frame, [ssdStart - 4, ssdStart + 8], [0, 1], clamp);
  const ramUpgradeActive = interpolate(
    frame,
    [tambahRamStart - 4, tambahRamStart + 8],
    [0, 1],
    clamp
  );

  const screenPower = interpolate(frame, [softOffStart, softOffEnd], [1, 0], {
    ...clamp,
    easing: Easing.inOut(Easing.quad),
  });

  const lidCloseProgress = interpolate(frame, [lidCloseStart, lidCloseEnd], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });

  const flipT = interpolate(frame, [flipStart, flipEnd], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });

  const flipLiftY = -Math.sin(flipT * Math.PI) * 64;
  const isShowingFrontLaptop = frame < flipMid;
  const frontFlipDeg = interpolate(flipT, [0, 0.5], [0, 90], clamp);
  const backFlipDeg = interpolate(flipT, [0.5, 1], [-90, 0], clamp);

  const benchLaptopH = SERVICE_BENCH_LAPTOP_POSE.width * (600 / 800);
  const benchLaptopLeft = SERVICE_BENCH_LAPTOP_POSE.centerX - SERVICE_BENCH_LAPTOP_POSE.width / 2;
  const benchLaptopTop = SERVICE_BENCH_LAPTOP_POSE.baseY - benchLaptopH;

  const frontShiftY = interpolate(flipT, [0, 0.5], [0, 62], clamp) + flipLiftY;

  const chassisLeft = LAPTOP_OPEN_CHASSIS_POSE.centerX - LAPTOP_OPEN_CHASSIS_POSE.width / 2;
  const chassisTop = LAPTOP_OPEN_CHASSIS_POSE.centerY - LAPTOP_OPEN_CHASSIS_POSE.height / 2;

  const screwStates = CHASSIS_SCREW_POSITIONS.map((_, idx) => {
    const start = screwStart + idx * SCREW_STEP_FRAMES + 2.5;
    const end = start + (SCREW_STEP_FRAMES - 2.5);
    return interpolate(frame, [start, end], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.quad),
    });
  });

  const backCoverLift = interpolate(frame, [coverPopFrame, coverPopFrame + 14], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const backCoverSlideY = interpolate(frame, [coverPopFrame, coverLiftEnd], [0, -340], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const backCoverOpacity = interpolate(
    frame,
    [coverPopFrame + 16, coverLiftEnd],
    [1, 0],
    clamp
  );

  const labelOpacity = interpolate(frame, [labelRevealStart, labelRevealEnd], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

  const matScrewdriverTipX = 103;
  const matScrewdriverTipY = 1512;

  const screwdriverReturnEnd = screwEnd + 10;
  const hideMatScrewdriver = frame >= screwStart - 4 && frame < screwdriverReturnEnd - 2;

  let toolTipX = matScrewdriverTipX;
  let toolTipY = matScrewdriverTipY;
  let toolSpinPhase = 0;
  let toolIsUnscrewing = false;
  let toolOpacity = 0;

  if (frame >= screwStart - 8 && frame <= screwdriverReturnEnd + 4) {
    if (frame < screwStart) {
      const t = interpolate(frame, [screwStart - 8, screwStart], [0, 1], {
        ...clamp,
        easing: Easing.out(Easing.cubic),
      });
      const first = CHASSIS_SCREW_POSITIONS[0];
      toolTipX = interpolate(t, [0, 1], [matScrewdriverTipX, chassisLeft + first.x], clamp);
      toolTipY = interpolate(t, [0, 1], [matScrewdriverTipY, chassisTop + first.y], clamp);
      toolOpacity = interpolate(frame, [screwStart - 8, screwStart - 3], [0, 1], clamp);
    } else if (frame <= screwEnd) {
      toolOpacity = 1;
      const elapsed = frame - screwStart;
      const idx = Math.min(
        CHASSIS_SCREW_POSITIONS.length - 1,
        Math.floor(elapsed / SCREW_STEP_FRAMES)
      );
      const local = elapsed - idx * SCREW_STEP_FRAMES;
      const curr = CHASSIS_SCREW_POSITIONS[idx];
      const prev = idx > 0 ? CHASSIS_SCREW_POSITIONS[idx - 1] : curr;

      if (local < 2.5 && idx > 0) {
        const moveT = interpolate(local, [0, 2.5], [0, 1], {
          ...clamp,
          easing: Easing.inOut(Easing.cubic),
        });
        toolTipX = interpolate(moveT, [0, 1], [chassisLeft + prev.x, chassisLeft + curr.x], clamp);
        toolTipY = interpolate(moveT, [0, 1], [chassisTop + prev.y, chassisTop + curr.y], clamp);
      } else {
        toolTipX = chassisLeft + curr.x;
        toolTipY = chassisTop + curr.y;
        toolIsUnscrewing = true;
        toolSpinPhase = (local - 2.5) / (SCREW_STEP_FRAMES - 2.5);
      }
    } else {
      const last = CHASSIS_SCREW_POSITIONS[CHASSIS_SCREW_POSITIONS.length - 1];
      const retT = interpolate(frame, [screwEnd, screwdriverReturnEnd], [0, 1], {
        ...clamp,
        easing: Easing.inOut(Easing.cubic),
      });
      toolTipX = interpolate(retT, [0, 1], [chassisLeft + last.x, matScrewdriverTipX], clamp);
      toolTipY = interpolate(retT, [0, 1], [chassisTop + last.y, matScrewdriverTipY], clamp);
      toolOpacity = interpolate(
        frame,
        [screwdriverReturnEnd - 3, screwdriverReturnEnd + 2],
        [1, 0],
        clamp
      );
    }
  }

  const edgeFlashOpacity = interpolate(
    flipT,
    [0.42, 0.5, 0.58],
    [0, 1, 0],
    clamp
  );

  return (
    <AbsoluteFill style={{ backgroundColor: MOHEF_COLORS.deepSurface, overflow: 'hidden' }}>
      <Audio src={staticFile('audio/vo/ep4/ep4-scene2.mp3')} volume={1.0} />

      <SfxCue frame={hddStart} sfx="transition-glitch" volume={0.14} durationInFrames={16} />
      <SfxCue frame={ram4gbStart} sfx="pop-in" volume={0.2} durationInFrames={16} />
      <SfxCue frame={yawnStart} sfx="pop-plop" volume={0.18} durationInFrames={18} />
      <SfxCue frame={softOffStart} sfx="toggle-off" volume={0.26} durationInFrames={14} />
      <SfxCue frame={lidCloseEnd - 2} sfx="impact-soft" volume={0.26} durationInFrames={18} />
      <SfxCue frame={flipStart} sfx="transition-whoosh-soft" volume={0.24} durationInFrames={24} />
      <SfxCue frame={flipEnd - 1} sfx="k2" volume={0.22} durationInFrames={14} />

      {CHASSIS_SCREW_POSITIONS.map((s, idx) => {
        const sFrame = Math.round(screwStart + idx * SCREW_STEP_FRAMES + 3);
        return (
          <SfxCue
            key={`screw-sfx-${s.id}`}
            frame={sFrame}
            sfx={idx % 2 === 0 ? 'tick-soft' : 'click-soft'}
            volume={0.18}
            durationInFrames={10}
          />
        );
      })}

      <Sequence from={coverPopFrame} durationInFrames={24}>
        <Audio src={staticFile('audio/sfx/pc-panel-open.mp3')} volume={0.44} />
      </Sequence>
      <SfxCue frame={coverPopFrame + 4} sfx="transition-whoosh-soft" volume={0.2} durationInFrames={24} />
      <SfxCue frame={labelRevealStart} sfx="confirm-glass" volume={0.18} durationInFrames={18} />

      <ServiceBenchStage hideScrewdriver={hideMatScrewdriver}>
        <Scene2TopHud
          diskFocus={diskFocus}
          ramFocus={ramFocus}
          yawnOverlayActive={yawnVisibility}
          phase2Progress={phase2Progress}
          ssdActive={ssdActive}
          ramUpgradeActive={ramUpgradeActive}
        />

        <SleepyStudentReaction visibility={yawnVisibility} yawnAmount={yawnAmount} />

        {isShowingFrontLaptop && (
          <div
            style={{
              position: 'absolute',
              left: benchLaptopLeft,
              top: benchLaptopTop,
              transformOrigin: '405px 460px',
              transform:
                flipT > 0.001
                  ? `translate3d(0, ${frontShiftY.toFixed(1)}px, 0) perspective(1400px) rotateY(${frontFlipDeg.toFixed(2)}deg)`
                  : 'none',
            }}
          >
            <LaptopRig
              width={SERVICE_BENCH_LAPTOP_POSE.width}
              screenMode="custom"
              ambientTint="cool"
              lidCloseProgress={lidCloseProgress}
              screenPower={screenPower}
              customScreenContent={
                <TaskManagerScreen
                  revealProgress={taskRevealProgress}
                  diskFocus={diskFocus}
                  ramFocus={ramFocus}
                />
              }
            />
          </div>
        )}

        {edgeFlashOpacity > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: LAPTOP_OPEN_CHASSIS_POSE.centerX - 18,
              top: LAPTOP_OPEN_CHASSIS_POSE.centerY - 220 + flipLiftY,
              width: 36,
              height: 440,
              borderRadius: 12,
              background: 'linear-gradient(90deg, #1E242E 0%, #64748B 50%, #1E242E 100%)',
              boxShadow: '0 22px 44px rgba(0, 0, 0, 0.55)',
              opacity: edgeFlashOpacity,
              pointerEvents: 'none',
            }}
          />
        )}

        {!isShowingFrontLaptop && (
          <div
            style={{
              position: 'absolute',
              left: chassisLeft,
              top: chassisTop,
              transformOrigin: '350px 228px',
              transform:
                flipT < 0.999
                  ? `translate3d(0, ${flipLiftY.toFixed(1)}px, 0) perspective(1400px) rotateY(${backFlipDeg.toFixed(2)}deg)`
                  : 'none',
            }}
          >
            <LaptopInternalChassis
              width={LAPTOP_OPEN_CHASSIS_POSE.width}
              height={LAPTOP_OPEN_CHASSIS_POSE.height}
              dustLevel={1}
              fanSpinAngle={0}
              heatsinkDetached={false}
              pasteState="dry"
              driveType="hdd"
              ramSlot1="4gb"
              ramSlot2="empty"
              screwStates={screwStates}
              backCoverLift={backCoverLift}
              backCoverSlideY={backCoverSlideY}
              backCoverOpacity={backCoverOpacity}
              highlightFan={labelOpacity > 0.4}
              highlightHeatsink={labelOpacity > 0.4}
              highlightStorage={labelOpacity > 0.4}
              highlightRam={labelOpacity > 0.4}
            />
          </div>
        )}

        <svg
          width={1080}
          height={1920}
          viewBox="0 0 1080 1920"
          style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 25 }}
        >
          {CHASSIS_SCREW_POSITIONS.map((s, idx) => {
            const releaseFrame = screwStart + idx * SCREW_STEP_FRAMES + SCREW_STEP_FRAMES - 1;
            if (frame < releaseFrame) return null;

            const flyT = interpolate(frame, [releaseFrame, releaseFrame + 9], [0, 1], {
              ...clamp,
              easing: Easing.out(Easing.cubic),
            });
            const startX = chassisLeft + s.x;
            const startY = chassisTop + s.y - 12;
            const arcLift = Math.sin(flyT * Math.PI) * 56;
            const cx = interpolate(flyT, [0, 1], [startX, s.trayX], clamp);
            const cy = interpolate(flyT, [0, 1], [startY, s.trayY], clamp) - arcLift;

            return (
              <g key={`tray-screw-${s.id}`} transform={`translate(${cx.toFixed(1)}, ${cy.toFixed(1)})`}>
                <circle cx={0} cy={0} r={5.4} fill="#CBD5E1" stroke="#475569" strokeWidth={1.1} />
                <line x1={-3} y1={0} x2={3} y2={0} stroke="#1E293B" strokeWidth={1.3} />
                <line x1={0} y1={-3} x2={0} y2={3} stroke="#1E293B" strokeWidth={1.3} />
              </g>
            );
          })}
        </svg>

        <InternalCalloutBadges opacity={labelOpacity} />

        <TechnicianHandTool
          tipX={toolTipX}
          tipY={toolTipY}
          tiltDeg={28}
          spinPhase={toolSpinPhase}
          isUnscrewing={toolIsUnscrewing}
          opacity={toolOpacity}
        />
      </ServiceBenchStage>

      <PhraseSubtitle
        phrases={SCENE2_PHRASES}
        bottomOffset={SERVIS_SAFE_ZONE.subtitleBottom}
      />
    </AbsoluteFill>
  );
};

export default Scene2CekSistemBongkar;
