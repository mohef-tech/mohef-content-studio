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
  NewSsdDriveGraphic,
  OldHddDriveGraphic,
  RamStickGraphic,
} from './components/LaptopInternalHardware';
import { PhraseSubtitle } from './components/PhraseSubtitle';
import { ServiceBenchStage } from './components/ServiceBenchStage';
import {
  CleaningBrushTool,
  ThermalPasteSyringeTool,
  TissueWipeTool,
} from './components/TechnicianServiceTools';
import {
  LAPTOP_OPEN_CHASSIS_POSE,
  MOHEF_COLORS,
  SERVIS_FONTS,
  SERVIS_SAFE_ZONE,
} from './constants';
import { SCENE3_CUES, SCENE3_PHRASES } from './timing';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const Scene3TopHud: React.FC<{
  fanDone: boolean;
  repastaDone: boolean;
  ssdDone: boolean;
  ramDone: boolean;
  stagePhase: 'fan' | 'paste' | 'upgrade';
}> = ({ fanDone, repastaDone, ssdDone, ramDone, stagePhase }) => {
  const titleText =
    stagePhase === 'fan'
      ? 'Bersihkan Debu Kipas'
      : stagePhase === 'paste'
      ? 'Ganti Thermal Pasta Baru'
      : 'Dingin, Senyap & Upgrade';

  const subtitleText =
    stagePhase === 'fan'
      ? 'Sapu gumpalan debu menahun di bilah kipas & ventilasi'
      : stagePhase === 'paste'
      ? 'Usap pasta kering dengan tisu lalu oles pasta termal baru'
      : 'Suhu CPU turun dingin, pasang SSD SATA & tambah RAM';

  const items = [
    { label: 'Kipas Bersih', done: fanDone },
    { label: 'Repasta CPU', done: repastaDone },
    { label: 'SSD SATA', done: ssdDone },
    { label: 'Tambah RAM', done: ramDone },
  ];

  return (
    <div
      style={{
        position: 'absolute',
        top: SERVIS_SAFE_ZONE.topMin,
        left: SERVIS_SAFE_ZONE.sideX,
        right: SERVIS_SAFE_ZONE.sideX,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 12,
        pointerEvents: 'none',
        zIndex: 30,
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
          SERVIS &amp; UPGRADE
        </span>
      </div>

      <div
        style={{
          fontFamily: SERVIS_FONTS.heading,
          fontSize: 46,
          fontWeight: 800,
          lineHeight: 1.1,
          letterSpacing: -0.9,
          color: MOHEF_COLORS.white,
          textShadow: '0 4px 18px rgba(0, 0, 0, 0.45)',
          textAlign: 'center',
        }}
      >
        {titleText}
      </div>

      <div
        style={{
          fontFamily: SERVIS_FONTS.body,
          fontSize: 21,
          fontWeight: 600,
          color: MOHEF_COLORS.blueIce,
          opacity: 0.9,
          textAlign: 'center',
        }}
      >
        {subtitleText}
      </div>

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: 10,
          marginTop: 4,
        }}
      >
        {items.map((item) => (
          <div
            key={item.label}
            style={{
              padding: '8px 14px',
              borderRadius: 11,
              backgroundColor: item.done
                ? 'rgba(34, 197, 94, 0.2)'
                : 'rgba(7, 27, 35, 0.9)',
              border: `1.8px solid ${
                item.done ? MOHEF_COLORS.healthy : 'rgba(96, 165, 250, 0.34)'
              }`,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <svg width={16} height={16} viewBox="0 0 16 16">
              <circle
                cx={8}
                cy={8}
                r={7}
                fill={item.done ? MOHEF_COLORS.healthy : 'rgba(148, 163, 184, 0.22)'}
              />
              {item.done && (
                <path
                  d="M 4.5 8.2 L 7 10.7 L 11.5 5.5"
                  fill="none"
                  stroke="#052E16"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}
            </svg>
            <span
              style={{
                fontFamily: SERVIS_FONTS.mono,
                fontSize: 15,
                fontWeight: 700,
                color: item.done ? '#DCFCE7' : MOHEF_COLORS.blueIce,
              }}
            >
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export const Scene3BersihRepastaUpgrade: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const {
    bersihinStart,
    debuEnd,
    dilanjutStart,
    digantiEnd,
    repastaStart,
    repastaEnd,
    hasilnyaStart,
    suhuDinginStart,
  } = SCENE3_CUES;

  const chassisLeft = LAPTOP_OPEN_CHASSIS_POSE.centerX - LAPTOP_OPEN_CHASSIS_POSE.width / 2;
  const chassisTop = LAPTOP_OPEN_CHASSIS_POSE.centerY - LAPTOP_OPEN_CHASSIS_POSE.height / 2;

  const fanCenterX = chassisLeft + 52 + 88;
  const fanCenterY = chassisTop + 56 + 86;
  const cpuCenterX = chassisLeft + 224 + 162;
  const cpuCenterY = chassisTop + 62 + 88;
  const driveBayX = chassisLeft + 52 + 12;
  const driveBayY = chassisTop + 246 + 12;
  const ramSlot2X = chassisLeft + 476;
  const ramSlot2Y = chassisTop + 68 + 78;

  const brushEnterFrame = Math.max(46, bersihinStart - 16);
  const brushCleanStart = Math.max(66, bersihinStart - 2);
  const brushCleanEnd = Math.min(dilanjutStart - 4, debuEnd + 3);
  const brushExitEnd = brushCleanEnd + 10;

  const dustLevel = interpolate(frame, [brushCleanStart, brushCleanEnd], [1, 0], {
    ...clamp,
    easing: Easing.inOut(Easing.quad),
  });

  const brushOpacity = interpolate(
    frame,
    [brushEnterFrame, brushEnterFrame + 8, brushCleanEnd, brushExitEnd],
    [0, 1, 1, 0],
    clamp
  );
  const brushSweepT = interpolate(frame, [brushCleanStart, brushCleanEnd], [0, 1], clamp);
  const brushTipX =
    fanCenterX +
    Math.sin(brushSweepT * Math.PI * 6) * 58 +
    interpolate(brushOpacity, [0, 1], [-80, 0], clamp);
  const brushTipY = fanCenterY - 26 + Math.cos(brushSweepT * Math.PI * 3) * 32;

  const heatsinkLiftStart = dilanjutStart - 2;
  const heatsinkLiftDone = dilanjutStart + 16;
  const heatsinkReinstallStart = repastaEnd + 4;
  const heatsinkReinstallDone = heatsinkReinstallStart + 22;

  const heatsinkLiftT =
    frame < heatsinkReinstallStart
      ? interpolate(frame, [heatsinkLiftStart, heatsinkLiftDone], [0, 1], {
          ...clamp,
          easing: Easing.out(Easing.cubic),
        })
      : interpolate(frame, [heatsinkReinstallStart, heatsinkReinstallDone], [1, 0], {
          ...clamp,
          easing: Easing.inOut(Easing.cubic),
        });

  const heatsinkOffsetX = heatsinkLiftT * 52;
  const heatsinkOffsetY = -heatsinkLiftT * 176;
  const heatsinkLiftScale = 1 + heatsinkLiftT * 0.04;

  const tissueStart = heatsinkLiftDone + 2;
  const tissueWipeStart = tissueStart + 10;
  const tissueWipeEnd = Math.min(repastaStart - 12, digantiEnd + 8);
  const tissueExitEnd = tissueWipeEnd + 10;

  const oldPasteOpacity = interpolate(frame, [tissueWipeStart, tissueWipeEnd], [1, 0], {
    ...clamp,
    easing: Easing.inOut(Easing.quad),
  });
  const tissueOpacity = interpolate(
    frame,
    [tissueStart, tissueWipeStart, tissueWipeEnd, tissueExitEnd],
    [0, 1, 1, 0],
    clamp
  );
  const tissueWipeT = interpolate(frame, [tissueWipeStart, tissueWipeEnd], [0, 1], clamp);
  const tissueX =
    cpuCenterX +
    Math.sin(tissueWipeT * Math.PI * 7) * 24 +
    interpolate(tissueOpacity, [0, 1], [110, 0], clamp);
  const tissueY = cpuCenterY + Math.cos(tissueWipeT * Math.PI * 5) * 14;

  const syringeEnterStart = repastaStart - 6;
  const syringeApplyStart = repastaStart + 6;
  const syringeApplyEnd = repastaEnd;
  const syringeReturnEnd = repastaEnd + 12;

  const matSyringeTipX = 948;
  const matSyringeTipY = 1476;
  const hideMatSyringe = frame >= syringeEnterStart + 2 && frame <= syringeReturnEnd - 2;

  let syringeX = matSyringeTipX;
  let syringeY = matSyringeTipY;
  let syringeOpacity = 0;

  if (frame >= syringeEnterStart && frame <= syringeReturnEnd) {
    if (frame < syringeApplyStart) {
      const t = interpolate(frame, [syringeEnterStart, syringeApplyStart], [0, 1], {
        ...clamp,
        easing: Easing.out(Easing.cubic),
      });
      syringeX = interpolate(t, [0, 1], [matSyringeTipX, cpuCenterX], clamp);
      syringeY = interpolate(t, [0, 1], [matSyringeTipY, cpuCenterY], clamp);
      syringeOpacity = interpolate(frame, [syringeEnterStart, syringeEnterStart + 4], [0, 1], clamp);
    } else if (frame <= syringeApplyEnd) {
      syringeX = cpuCenterX;
      syringeY = cpuCenterY;
      syringeOpacity = 1;
    } else {
      const t = interpolate(frame, [syringeApplyEnd, syringeReturnEnd], [0, 1], {
        ...clamp,
        easing: Easing.inOut(Easing.cubic),
      });
      syringeX = interpolate(t, [0, 1], [cpuCenterX, matSyringeTipX], clamp);
      syringeY = interpolate(t, [0, 1], [cpuCenterY, matSyringeTipY], clamp);
      syringeOpacity = interpolate(frame, [syringeReturnEnd - 4, syringeReturnEnd], [1, 0], clamp);
    }
  }

  const freshPasteAmount = interpolate(frame, [syringeApplyStart + 2, syringeApplyEnd - 2], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

  const heatGlow = interpolate(
    frame,
    [0, heatsinkReinstallStart, heatsinkReinstallDone + 4],
    [0.82, 0.72, 0],
    clamp
  );

  const coolGlow = interpolate(
    frame,
    [heatsinkReinstallDone - 4, hasilnyaStart + 28, suhuDinginStart, suhuDinginStart + 24],
    [0, 0.58, 0.72, 1],
    { ...clamp, easing: Easing.out(Easing.cubic) }
  );

  const fanSpinStart = heatsinkReinstallDone;
  const fanSpinElapsed = Math.max(0, frame - fanSpinStart);
  const fanSpinRamp = Math.min(1, fanSpinElapsed / 24);
  const fanSpinAngle = fanSpinElapsed * (4 + fanSpinRamp * 7.5);

  const hddEjectStart = heatsinkReinstallDone + 4;
  const hddEjectEnd = hddEjectStart + 36;
  const hddBalloonStart = hddEjectEnd - 4;
  const ssdInstallStart = hddEjectEnd + 2;
  const ssdLockFrame = ssdInstallStart + 34;
  const ramInstallStart = ssdLockFrame + 8;
  const ramLockFrame = ramInstallStart + 34;

  const zoomInStart = 12;
  const zoomInEnd = 28;
  const zoomOutStart = heatsinkReinstallDone - 18;
  const zoomOutEnd = hddEjectStart;

  const cameraZoomT =
    frame <= zoomInEnd
      ? interpolate(frame, [zoomInStart, zoomInEnd], [0, 1], {
          ...clamp,
          easing: Easing.inOut(Easing.cubic),
        })
      : frame < zoomOutStart
      ? 1
      : interpolate(frame, [zoomOutStart, zoomOutEnd], [1, 0], {
          ...clamp,
          easing: Easing.inOut(Easing.cubic),
        });

  const cameraScale = interpolate(cameraZoomT, [0, 1], [1, 1.32], clamp);
  const cameraTranslateY = interpolate(cameraZoomT, [0, 1], [0, -162], clamp);

  const hddEjectT = interpolate(frame, [hddEjectStart, hddEjectEnd], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const hddBenchX = 88;
  const hddBenchY = 858;
  const hddCurrentX = interpolate(hddEjectT, [0, 1], [driveBayX, hddBenchX], clamp);
  const hddCurrentY =
    interpolate(hddEjectT, [0, 1], [driveBayY, hddBenchY], clamp) -
    Math.sin(hddEjectT * Math.PI) * 56;
  const hddCurrentScale = interpolate(hddEjectT, [0, 1], [1, 0.88], clamp);

  const balloonSpring = spring({
    frame: frame - hddBalloonStart,
    fps,
    config: { damping: 16, stiffness: 165, mass: 0.8 },
  });

  const ssdMoveT = interpolate(frame, [ssdInstallStart, ssdLockFrame], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const ssdStartX = 580;
  const ssdStartY = 1545;
  const ssdCurrentX = interpolate(ssdMoveT, [0, 1], [ssdStartX, driveBayX], clamp);
  const ssdCurrentY =
    interpolate(ssdMoveT, [0, 1], [ssdStartY, driveBayY], clamp) -
    Math.sin(ssdMoveT * Math.PI) * 44;
  const showFlyingSsd = frame >= ssdInstallStart && frame < ssdLockFrame;
  const ssdLocked = frame >= ssdLockFrame;
  const ssdSnapPulse = interpolate(frame, [ssdLockFrame, ssdLockFrame + 6, ssdLockFrame + 16], [0, 1, 0], clamp);

  const ramMoveT = interpolate(frame, [ramInstallStart, ramLockFrame], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const ramStartX = 860;
  const ramStartY = 930;
  const ramCurrentX = interpolate(ramMoveT, [0, 1], [ramStartX, ramSlot2X], clamp);
  const ramCurrentY =
    interpolate(ramMoveT, [0, 1], [ramStartY, ramSlot2Y], clamp) -
    Math.sin(ramMoveT * Math.PI) * 32;
  const showFlyingRam = frame >= ramInstallStart && frame < ramLockFrame;
  const ramLocked = frame >= ramLockFrame;
  const ramSnapPulse = interpolate(frame, [ramLockFrame, ramLockFrame + 6, ramLockFrame + 16], [0, 1, 0], clamp);

  const chassisDriveType: 'hdd' | 'ssd' | 'empty' =
    frame < hddEjectStart ? 'hdd' : ssdLocked ? 'ssd' : 'empty';

  const stagePhase: 'fan' | 'paste' | 'upgrade' =
    frame < heatsinkLiftStart
      ? 'fan'
      : frame < heatsinkReinstallDone
      ? 'paste'
      : 'upgrade';

  const dustParticles = Array.from({ length: 10 }, (_, idx) => {
    const startF = brushCleanStart + idx * 5;
    const t = interpolate(frame, [startF, startF + 24], [0, 1], clamp);
    if (t <= 0 || t >= 1) return null;
    const px = fanCenterX - 38 + (idx % 5) * 20 - t * (34 + (idx % 3) * 18);
    const py = fanCenterY - 22 + Math.floor(idx / 5) * 30 - t * (28 + (idx % 4) * 14);
    const alpha = Math.sin(t * Math.PI) * 0.85;
    return { id: idx, x: px, y: py, r: 5 + (idx % 3) * 2.5, alpha };
  });

  const chillRingT = interpolate(frame, [suhuDinginStart, suhuDinginStart + 30], [0, 1], clamp);

  return (
    <AbsoluteFill style={{ backgroundColor: MOHEF_COLORS.deepSurface, overflow: 'hidden' }}>
      <Audio src={staticFile('audio/vo/ep4/ep4-scene3.mp3')} volume={1.0} />

      <SfxCue frame={brushCleanStart + 4} sfx="k1" volume={0.22} durationInFrames={16} />
      <SfxCue frame={brushCleanStart + 28} sfx="k3" volume={0.2} durationInFrames={16} />
      <SfxCue frame={brushCleanStart + 50} sfx="transition-whoosh-soft" volume={0.14} durationInFrames={18} />
      <SfxCue frame={heatsinkLiftStart} sfx="click-soft" volume={0.2} durationInFrames={14} />
      <SfxCue frame={tissueWipeStart + 4} sfx="k4" volume={0.18} durationInFrames={16} />
      <SfxCue frame={tissueWipeStart + 32} sfx="k5" volume={0.18} durationInFrames={16} />
      <SfxCue frame={syringeApplyStart + 4} sfx="pop-drop" volume={0.24} durationInFrames={16} />
      <SfxCue frame={heatsinkReinstallDone - 2} sfx="impact-soft" volume={0.22} durationInFrames={16} />
      <SfxCue frame={hddEjectStart + 2} sfx="transition-whoosh-soft" volume={0.18} durationInFrames={22} />
      <SfxCue frame={hddBalloonStart + 2} sfx="pop-in" volume={0.18} durationInFrames={14} />
      <Sequence from={ssdLockFrame - 1} durationInFrames={20}>
        <Audio src={staticFile('audio/sfx/pc-chip-snap.mp3')} volume={0.4} />
      </Sequence>
      <Sequence from={ramLockFrame - 1} durationInFrames={20}>
        <Audio src={staticFile('audio/sfx/pc-ram-click.mp3')} volume={0.44} />
      </Sequence>
      <SfxCue frame={suhuDinginStart + 6} sfx="confirm-chime" volume={0.22} durationInFrames={26} />

      <div
        style={{
          position: 'absolute',
          inset: 0,
          transformOrigin: '540px 960px',
          transform:
            cameraZoomT > 0.0005
              ? `translate3d(0, ${cameraTranslateY.toFixed(2)}px, 0) scale(${cameraScale.toFixed(4)})`
              : 'none',
        }}
      >
        <ServiceBenchStage hidePasteSyringe={hideMatSyringe}>
          <div
            style={{
              position: 'absolute',
              left: chassisLeft,
              top: chassisTop,
            }}
          >
            <LaptopInternalChassis
              width={LAPTOP_OPEN_CHASSIS_POSE.width}
              height={LAPTOP_OPEN_CHASSIS_POSE.height}
              dustLevel={dustLevel}
              fanSpinAngle={fanSpinAngle}
              heatsinkDetached={false}
              heatsinkOffsetX={heatsinkOffsetX}
              heatsinkOffsetY={heatsinkOffsetY}
              heatsinkLiftScale={heatsinkLiftScale}
              pasteState={freshPasteAmount > 0.5 ? 'fresh' : oldPasteOpacity < 0.2 ? 'clean' : 'dry'}
              oldPasteOpacity={oldPasteOpacity}
              freshPasteAmount={freshPasteAmount}
              heatGlow={heatGlow}
              coolGlow={coolGlow}
              driveType={chassisDriveType}
              ramSlot1="4gb"
              ramSlot2={ramLocked ? '8gb' : 'empty'}
              screwStates={[1, 1, 1, 1, 1, 1]}
              backCoverOpacity={0}
              highlightFan={frame >= brushCleanStart && frame <= brushExitEnd}
              highlightHeatsink={frame >= heatsinkLiftStart && frame <= heatsinkReinstallDone + 12}
              highlightStorage={frame >= hddEjectStart && frame <= ssdLockFrame + 14}
              highlightRam={frame >= ramInstallStart && frame <= ramLockFrame + 16}
            />
          </div>

          <svg
            width={1080}
            height={1920}
            viewBox="0 0 1080 1920"
            style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 25 }}
          >
            {CHASSIS_SCREW_POSITIONS.map((s) => (
              <g key={`mat-screw-${s.id}`} transform={`translate(${s.trayX}, ${s.trayY})`}>
                <circle cx={0} cy={0} r={5.4} fill="#CBD5E1" stroke="#475569" strokeWidth={1.1} />
                <line x1={-3} y1={0} x2={3} y2={0} stroke="#1E293B" strokeWidth={1.3} />
                <line x1={0} y1={-3} x2={0} y2={3} stroke="#1E293B" strokeWidth={1.3} />
              </g>
            ))}

            {dustParticles.map((p) =>
              p ? (
                <circle
                  key={p.id}
                  cx={p.x}
                  cy={p.y}
                  r={p.r}
                  fill="#A89F94"
                  opacity={p.alpha.toFixed(3)}
                />
              ) : null
            )}

            {coolGlow > 0.25 && (
              <g opacity={(Math.sin(chillRingT * Math.PI) * 0.85).toFixed(3)}>
                <circle
                  cx={cpuCenterX}
                  cy={cpuCenterY}
                  r={42 + chillRingT * 74}
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth={3.5}
                />
                <circle
                  cx={fanCenterX}
                  cy={fanCenterY}
                  r={36 + chillRingT * 64}
                  fill="none"
                  stroke="#7DD3FC"
                  strokeWidth={2.8}
                />
              </g>
            )}

            {frame >= hddEjectStart && (
              <g
                transform={`translate(${hddCurrentX.toFixed(1)}, ${hddCurrentY.toFixed(1)}) scale(${hddCurrentScale.toFixed(4)})`}
              >
                <rect
                  x={6}
                  y={10}
                  width={186}
                  height={130}
                  rx={10}
                  fill="rgba(0, 0, 0, 0.44)"
                />
                <OldHddDriveGraphic />
              </g>
            )}

            {showFlyingSsd && (
              <g
                transform={`translate(${ssdCurrentX.toFixed(1)}, ${ssdCurrentY.toFixed(1)}) scale(${(
                  1 +
                  Math.sin(ssdMoveT * Math.PI) * 0.08
                ).toFixed(4)})`}
              >
                <rect x={8} y={14} width={186} height={130} rx={10} fill="rgba(0, 0, 0, 0.44)" />
                <NewSsdDriveGraphic />
              </g>
            )}

            {ssdSnapPulse > 0.02 && (
              <rect
                x={driveBayX - 6}
                y={driveBayY - 6}
                width={198}
                height={142}
                rx={12}
                fill="none"
                stroke="#38BDF8"
                strokeWidth={4}
                opacity={ssdSnapPulse.toFixed(3)}
              />
            )}

            {showFlyingRam && (
              <g
                transform={`translate(${ramCurrentX.toFixed(1)}, ${ramCurrentY.toFixed(1)}) scale(${(
                  1 +
                  Math.sin(ramMoveT * Math.PI) * 0.1
                ).toFixed(4)})`}
              >
                <rect x={6} y={10} width={172} height={54} rx={7} fill="rgba(0, 0, 0, 0.42)" />
                <RamStickGraphic capacity="8gb" />
              </g>
            )}

            {ramSnapPulse > 0.02 && (
              <rect
                x={ramSlot2X - 6}
                y={ramSlot2Y - 6}
                width={184}
                height={66}
                rx={9}
                fill="none"
                stroke={MOHEF_COLORS.healthy}
                strokeWidth={4}
                opacity={ramSnapPulse.toFixed(3)}
              />
            )}
          </svg>

          <CleaningBrushTool
            tipX={brushTipX}
            tipY={brushTipY}
            tiltDeg={30}
            opacity={brushOpacity}
            sweepPhase={brushSweepT}
          />

          <TissueWipeTool
            centerX={tissueX}
            centerY={tissueY}
            smudgeAmount={1 - oldPasteOpacity}
            tiltDeg={-12 + Math.sin(tissueWipeT * Math.PI * 6) * 8}
            opacity={tissueOpacity}
          />

          <ThermalPasteSyringeTool
            tipX={syringeX}
            tipY={syringeY}
            plungerPress={freshPasteAmount}
            tiltDeg={30}
            opacity={syringeOpacity}
          />
        </ServiceBenchStage>
      </div>

      <Scene3TopHud
        fanDone={dustLevel < 0.08}
        repastaDone={frame >= heatsinkReinstallDone}
        ssdDone={ssdLocked}
        ramDone={ramLocked}
        stagePhase={stagePhase}
      />

      {balloonSpring > 0.02 && (
        <div
          style={{
            position: 'absolute',
            left: 72,
            top: 636,
            width: 576,
            pointerEvents: 'none',
            zIndex: 32,
            opacity: balloonSpring,
            transform: `translate3d(0, ${((1 - balloonSpring) * 18).toFixed(1)}px, 0) scale(${(
              0.94 +
              balloonSpring * 0.06
            ).toFixed(4)})`,
            transformOrigin: '100px bottom',
          }}
        >
          <div
            style={{
              position: 'relative',
              padding: '16px 20px',
              borderRadius: 18,
              backgroundColor: 'rgba(8, 28, 38, 0.95)',
              border: `2px solid ${MOHEF_COLORS.blueBright}`,
              boxShadow: '0 16px 36px rgba(0, 0, 0, 0.48)',
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 5,
                  backgroundColor: MOHEF_COLORS.blueSky,
                }}
              />
              <span
                style={{
                  fontFamily: SERVIS_FONTS.mono,
                  fontSize: 15,
                  fontWeight: 700,
                  color: MOHEF_COLORS.blueIce,
                  letterSpacing: 0.4,
                }}
              >
                INFO HDD LAMA
              </span>
            </div>
            <div
              style={{
                fontFamily: SERVIS_FONTS.body,
                fontSize: 22,
                fontWeight: 700,
                lineHeight: 1.32,
                color: MOHEF_COLORS.white,
              }}
            >
              Bisa dipakai lagi sebagai penyimpanan tambahan/eksternal (dengan catatan tertentu)
            </div>

            <div
              style={{
                position: 'absolute',
                left: 84,
                bottom: -12,
                width: 22,
                height: 22,
                backgroundColor: 'rgba(8, 28, 38, 0.95)',
                borderRight: `2px solid ${MOHEF_COLORS.blueBright}`,
                borderBottom: `2px solid ${MOHEF_COLORS.blueBright}`,
                transform: 'rotate(45deg)',
              }}
            />
          </div>
        </div>
      )}

      {coolGlow > 0.45 && (
        <div
          style={{
            position: 'absolute',
            right: 72,
            top: 866,
            padding: '12px 18px',
            borderRadius: 15,
            backgroundColor: 'rgba(7, 29, 42, 0.94)',
            border: '2px solid #38BDF8',
            boxShadow: '0 12px 30px rgba(56, 189, 248, 0.28)',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            pointerEvents: 'none',
            zIndex: 29,
            opacity: interpolate(coolGlow, [0.45, 0.85], [0, 1], clamp),
          }}
        >
          <svg width={26} height={26} viewBox="0 0 24 24">
            <circle cx={12} cy={12} r={10} fill="rgba(56, 189, 248, 0.22)" stroke="#38BDF8" strokeWidth={1.8} />
            <path
              d="M 12 6 L 12 18 M 6 12 L 18 12 M 8 8 L 16 16 M 16 8 L 8 16"
              stroke="#BAE6FD"
              strokeWidth={1.8}
              strokeLinecap="round"
            />
          </svg>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <span
              style={{
                fontFamily: SERVIS_FONTS.mono,
                fontSize: 14,
                fontWeight: 700,
                color: '#7DD3FC',
              }}
            >
              SUHU STABIL DINGIN
            </span>
            <span
              style={{
                fontFamily: SERVIS_FONTS.heading,
                fontSize: 28,
                fontWeight: 800,
                lineHeight: 1.05,
                color: MOHEF_COLORS.white,
              }}
            >
              46°C • Senyap
            </span>
          </div>
        </div>
      )}

      <PhraseSubtitle
        phrases={SCENE3_PHRASES}
        bottomOffset={SERVIS_SAFE_ZONE.subtitleBottom}
      />
    </AbsoluteFill>
  );
};

export default Scene3BersihRepastaUpgrade;
