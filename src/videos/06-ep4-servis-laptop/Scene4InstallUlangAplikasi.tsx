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
  FRESH_DESKTOP_APPS,
  FreshOsWorkflowScreen,
} from './components/FreshDesktopScreen';
import {
  CHASSIS_SCREW_POSITIONS,
  LaptopInternalChassis,
} from './components/LaptopInternalHardware';
import { LaptopRig } from './components/LaptopRig';
import { PhraseSubtitle } from './components/PhraseSubtitle';
import { ServiceBenchStage } from './components/ServiceBenchStage';
import { TechnicianHandTool } from './components/TechnicianHandTool';
import { PowerPressFinger, UsbFlashDisk } from './components/UsbAndPowerTools';
import {
  LAPTOP_OPEN_CHASSIS_POSE,
  MOHEF_COLORS,
  SCENE3_FINAL_INTERNAL_STATE,
  SERVICE_BENCH_LAPTOP_POSE,
  SERVIS_FONTS,
  SERVIS_SAFE_ZONE,
} from './constants';
import { SCENE4_CUES, SCENE4_PHRASES } from './timing';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const SCREW_TIGHTEN_STEP = 5.2;

const Scene4TopHud: React.FC<{
  stage: 'reassemble' | 'backup' | 'install' | 'apps';
  backupDone: boolean;
  osDone: boolean;
  gratisSpring: number;
}> = ({ stage, backupDone, osDone, gratisSpring }) => {
  const titleText =
    stage === 'reassemble'
      ? 'Rakit Kembali & Nyalakan'
      : stage === 'backup'
      ? 'Backup Data 100% Aman'
      : stage === 'install'
      ? 'Install Ulang OS Bersih'
      : 'Free Request Aplikasi';

  const subtitleText =
    stage === 'reassemble'
      ? 'Tutup casing bawah, pasang USB installer & tekan power'
      : stage === 'backup'
      ? 'Seluruh file penting diamankan sebelum install ulang'
      : stage === 'install'
      ? 'Sistem fresh bebas bloatware & makin kencang di SSD'
      : 'Aplikasi kerja, kuliah & desain siap pakai tanpa biaya';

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
        zIndex: 35,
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
          INSTALL &amp; APLIKASI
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
          gap: 12,
          marginTop: 4,
        }}
      >
        <div
          style={{
            padding: '8px 16px',
            borderRadius: 11,
            backgroundColor: backupDone
              ? 'rgba(34, 197, 94, 0.22)'
              : 'rgba(7, 27, 35, 0.9)',
            border: `1.8px solid ${
              backupDone ? MOHEF_COLORS.healthy : 'rgba(96, 165, 250, 0.34)'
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
              fill={backupDone ? MOHEF_COLORS.healthy : 'rgba(148, 163, 184, 0.24)'}
            />
            {backupDone && (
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
              color: backupDone ? '#DCFCE7' : MOHEF_COLORS.blueIce,
            }}
          >
            Backup Data: 100% Aman
          </span>
        </div>

        <div
          style={{
            padding: '8px 16px',
            borderRadius: 11,
            backgroundColor: osDone
              ? 'rgba(0, 86, 210, 0.34)'
              : 'rgba(7, 27, 35, 0.9)',
            border: `1.8px solid ${
              osDone ? MOHEF_COLORS.blueBright : 'rgba(96, 165, 250, 0.34)'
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
              fill={osDone ? MOHEF_COLORS.blueBright : 'rgba(148, 163, 184, 0.24)'}
            />
            {osDone && (
              <path
                d="M 4.5 8.2 L 7 10.7 L 11.5 5.5"
                fill="none"
                stroke="#FFFFFF"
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
              color: MOHEF_COLORS.white,
            }}
          >
            OS Fresh
          </span>
        </div>

        {gratisSpring > 0.02 && (
          <div
            style={{
              padding: '8px 18px',
              borderRadius: 11,
              background: 'linear-gradient(135deg, #16A34A 0%, #0056D2 100%)',
              border: '2px solid #BBF7D0',
              boxShadow: '0 8px 22px rgba(22, 163, 74, 0.45)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              opacity: gratisSpring,
              transform: `scale(${(0.75 + gratisSpring * 0.25).toFixed(3)})`,
            }}
          >
            <span
              style={{
                fontFamily: SERVIS_FONTS.heading,
                fontSize: 17,
                fontWeight: 800,
                color: '#FFFFFF',
                letterSpacing: 0.4,
              }}
            >
              GRATIS REQUEST
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export const Scene4InstallUlangAplikasi: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const {
    backupStart,
    amanStart,
    hilangEnd,
    requestStart,
    gratisStart,
    gratisEnd,
  } = SCENE4_CUES;

  const coverCloseStart = 4;
  const coverCloseEnd = 20;
  const screwStart = 20;
  const screwEnd = screwStart + CHASSIS_SCREW_POSITIONS.length * SCREW_TIGHTEN_STEP;
  const screwdriverReturnEnd = Math.round(screwEnd + 6);
  const flipStart = Math.round(screwEnd + 1);
  const flipMid = flipStart + 10;
  const flipEnd = flipStart + 20;
  const lidOpenStart = flipEnd;
  const lidOpenEnd = lidOpenStart + 14;
  const usbInsertStart = lidOpenEnd - 4;
  const usbInsertEnd = usbInsertStart + 12;
  const powerEnterStart = usbInsertEnd - 3;
  const powerPressFrame = Math.min(backupStart - 2, powerEnterStart + 7);
  const powerExitEnd = powerPressFrame + 9;
  const screenBootStart = powerPressFrame;
  const screenBootEnd = screenBootStart + 9;

  const backupDoneFrame = Math.max(screenBootEnd + 20, amanStart);
  const installStartFrame = hilangEnd + 4;
  const installEndFrame = Math.min(requestStart - 6, installStartFrame + 56);
  const desktopBootFrame = installEndFrame + 2;
  const appRevealStartFrame = Math.max(desktopBootFrame + 4, requestStart);

  const usbUnplugStart = gratisEnd - 4;
  const usbUnplugEnd = usbUnplugStart + 14;

  const zoomInStart = screenBootEnd + 2;
  const zoomInEnd = zoomInStart + 22;
  const zoomOutStart = gratisEnd - 4;
  const zoomOutEnd = zoomOutStart + 22;

  const cameraZoomT =
    frame < zoomInStart
      ? 0
      : frame <= zoomInEnd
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

  const cameraScale = interpolate(cameraZoomT, [0, 1], [1, 1.38], clamp);
  const cameraTranslateY = interpolate(cameraZoomT, [0, 1], [0, 20], clamp);

  const chassisLeft = LAPTOP_OPEN_CHASSIS_POSE.centerX - LAPTOP_OPEN_CHASSIS_POSE.width / 2;
  const chassisTop = LAPTOP_OPEN_CHASSIS_POSE.centerY - LAPTOP_OPEN_CHASSIS_POSE.height / 2;

  const benchLaptopH = SERVICE_BENCH_LAPTOP_POSE.width * (600 / 800);
  const benchLaptopLeft = SERVICE_BENCH_LAPTOP_POSE.centerX - SERVICE_BENCH_LAPTOP_POSE.width / 2;
  const benchLaptopTop = SERVICE_BENCH_LAPTOP_POSE.baseY - benchLaptopH;

  const backCoverOpacity = interpolate(frame, [coverCloseStart, coverCloseStart + 6], [0, 1], clamp);
  const backCoverSlideY = interpolate(frame, [coverCloseStart, coverCloseEnd], [-280, 0], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const backCoverLift = interpolate(frame, [coverCloseStart, coverCloseEnd], [1, 0], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

  const screwStates = CHASSIS_SCREW_POSITIONS.map((_, idx) => {
    const start = screwStart + idx * SCREW_TIGHTEN_STEP + 1.8;
    const end = start + (SCREW_TIGHTEN_STEP - 1.8);
    return interpolate(frame, [start, end], [1, 0], {
      ...clamp,
      easing: Easing.inOut(Easing.quad),
    });
  });

  const matScrewdriverTipX = 103;
  const matScrewdriverTipY = 1512;
  const hideMatScrewdriver = frame >= screwStart - 4 && frame < screwdriverReturnEnd - 1;

  let toolTipX = matScrewdriverTipX;
  let toolTipY = matScrewdriverTipY;
  let toolSpinPhase = 0;
  let toolIsTightening = false;
  let toolOpacity = 0;

  if (frame >= screwStart - 6 && frame <= screwdriverReturnEnd + 2) {
    if (frame < screwStart) {
      const t = interpolate(frame, [screwStart - 6, screwStart], [0, 1], {
        ...clamp,
        easing: Easing.out(Easing.cubic),
      });
      const first = CHASSIS_SCREW_POSITIONS[0];
      toolTipX = interpolate(t, [0, 1], [matScrewdriverTipX, chassisLeft + first.x], clamp);
      toolTipY = interpolate(t, [0, 1], [matScrewdriverTipY, chassisTop + first.y], clamp);
      toolOpacity = interpolate(frame, [screwStart - 6, screwStart - 2], [0, 1], clamp);
    } else if (frame <= screwEnd) {
      toolOpacity = 1;
      const elapsed = frame - screwStart;
      const idx = Math.min(
        CHASSIS_SCREW_POSITIONS.length - 1,
        Math.floor(elapsed / SCREW_TIGHTEN_STEP)
      );
      const local = elapsed - idx * SCREW_TIGHTEN_STEP;
      const curr = CHASSIS_SCREW_POSITIONS[idx];
      const prev = idx > 0 ? CHASSIS_SCREW_POSITIONS[idx - 1] : curr;

      if (local < 1.8 && idx > 0) {
        const moveT = interpolate(local, [0, 1.8], [0, 1], {
          ...clamp,
          easing: Easing.inOut(Easing.cubic),
        });
        toolTipX = interpolate(moveT, [0, 1], [chassisLeft + prev.x, chassisLeft + curr.x], clamp);
        toolTipY = interpolate(moveT, [0, 1], [chassisTop + prev.y, chassisTop + curr.y], clamp);
      } else {
        toolTipX = chassisLeft + curr.x;
        toolTipY = chassisTop + curr.y;
        toolIsTightening = true;
        toolSpinPhase = -((local - 1.8) / (SCREW_TIGHTEN_STEP - 1.8));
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
        [screwdriverReturnEnd - 2, screwdriverReturnEnd + 1],
        [1, 0],
        clamp
      );
    }
  }

  const flipT = interpolate(frame, [flipStart, flipEnd], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const flipLiftY = -Math.sin(flipT * Math.PI) * 58;
  const isShowingChassis = frame < flipMid;
  const chassisFlipDeg = interpolate(flipT, [0, 0.5], [0, 90], clamp);
  const frontFlipDeg = interpolate(flipT, [0.5, 1], [-90, 0], clamp);
  const frontShiftY = interpolate(flipT, [0.5, 1], [54, 0], clamp) + flipLiftY;
  const edgeFlashOpacity = interpolate(flipT, [0.42, 0.5, 0.58], [0, 1, 0], clamp);

  const lidCloseProgress = interpolate(frame, [lidOpenStart, lidOpenEnd], [1, 0], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

  const screenPower = interpolate(frame, [screenBootStart, screenBootEnd], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

  const usbInsertProgress =
    frame < usbUnplugStart
      ? interpolate(frame, [usbInsertStart, usbInsertEnd], [0, 1], {
          ...clamp,
          easing: Easing.out(Easing.cubic),
        })
      : interpolate(frame, [usbUnplugStart, usbUnplugEnd], [1, 0], {
          ...clamp,
          easing: Easing.inOut(Easing.cubic),
        });
  const usbOpacity =
    frame < usbInsertStart - 2 || frame > usbUnplugEnd + 2
      ? 0
      : frame < usbUnplugStart
      ? interpolate(frame, [usbInsertStart - 2, usbInsertStart + 3], [0, 1], clamp)
      : interpolate(frame, [usbUnplugEnd - 4, usbUnplugEnd + 1], [1, 0], clamp);
  const usbHandOpacity =
    frame >= usbInsertStart - 2 && frame <= usbInsertEnd + 6
      ? interpolate(
          frame,
          [usbInsertStart - 2, usbInsertStart + 2, usbInsertEnd + 1, usbInsertEnd + 6],
          [0, 1, 1, 0],
          clamp
        )
      : 0;
  const usbLedPulse =
    frame >= screenBootStart && frame < usbUnplugStart
      ? 0.25 + 0.75 * (0.5 + 0.5 * Math.sin((frame - screenBootStart) * 0.42))
      : frame >= usbInsertEnd && frame < screenBootStart
      ? 0.2
      : 0;

  const powerFingerOpacity = interpolate(
    frame,
    [powerEnterStart, powerEnterStart + 4, powerPressFrame + 3, powerExitEnd],
    [0, 1, 1, 0],
    clamp
  );
  const powerPressAmount = interpolate(
    frame,
    [powerEnterStart + 3, powerPressFrame, powerPressFrame + 3, powerExitEnd],
    [0, 1, 0.8, 0],
    clamp
  );
  const powerRipple = interpolate(frame, [powerPressFrame, powerPressFrame + 14], [0, 1], clamp);

  const backupProgress = interpolate(frame, [screenBootStart + 2, backupDoneFrame], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const backupSafeBadge = spring({
    frame: frame - backupDoneFrame,
    fps,
    config: { damping: 14, stiffness: 190, mass: 0.7 },
  });

  const installProgress = interpolate(frame, [installStartFrame, installEndFrame], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });

  const gratisSpring = spring({
    frame: frame - gratisStart,
    fps,
    config: { damping: 13, stiffness: 195, mass: 0.7 },
  });

  const screenStageMode: 'backup' | 'install' | 'desktop' =
    frame < installStartFrame
      ? 'backup'
      : frame < desktopBootFrame
      ? 'install'
      : 'desktop';

  const hudStage: 'reassemble' | 'backup' | 'install' | 'apps' =
    frame < screenBootStart
      ? 'reassemble'
      : frame < installStartFrame
      ? 'backup'
      : frame < desktopBootFrame
      ? 'install'
      : 'apps';

  const fanSpinAngle = (frame * 11.5) % 360;

  return (
    <AbsoluteFill style={{ backgroundColor: MOHEF_COLORS.deepSurface, overflow: 'hidden' }}>
      <Audio src={staticFile('audio/vo/ep4/ep4-scene4.mp3')} volume={1.0} />

      <SfxCue frame={coverCloseStart} sfx="transition-whoosh-soft" volume={0.18} durationInFrames={16} />
      <Sequence from={coverCloseEnd - 2} durationInFrames={18}>
        <Audio src={staticFile('audio/sfx/pc-panel-open.mp3')} volume={0.36} />
      </Sequence>

      {CHASSIS_SCREW_POSITIONS.map((s, idx) => {
        const sFrame = Math.round(screwStart + idx * SCREW_TIGHTEN_STEP + 2);
        return (
          <SfxCue
            key={`tighten-sfx-${s.id}`}
            frame={sFrame}
            sfx={idx % 2 === 0 ? 'tick-soft' : 'click-soft'}
            volume={0.16}
            durationInFrames={8}
          />
        );
      })}

      <SfxCue frame={flipStart} sfx="transition-whoosh-soft" volume={0.22} durationInFrames={20} />
      <SfxCue frame={flipEnd - 1} sfx="k2" volume={0.2} durationInFrames={12} />
      <SfxCue frame={lidOpenStart} sfx="transition-whoosh-soft" volume={0.16} durationInFrames={14} />
      <Sequence from={usbInsertEnd - 2} durationInFrames={16}>
        <Audio src={staticFile('audio/sfx/pc-chip-snap.mp3')} volume={0.38} />
      </Sequence>
      <SfxCue frame={powerPressFrame - 1} sfx="click" volume={0.28} durationInFrames={10} />
      <SfxCue frame={screenBootStart + 2} sfx="toggle-on" volume={0.24} durationInFrames={14} />
      <SfxCue frame={backupDoneFrame} sfx="confirm-chime" volume={0.24} durationInFrames={24} />
      <SfxCue frame={installStartFrame + 2} sfx="data-reveal" volume={0.18} durationInFrames={36} />
      <SfxCue frame={desktopBootFrame} sfx="confirm-glass" volume={0.22} durationInFrames={18} />

      {FRESH_DESKTOP_APPS.map((app, idx) => (
        <SfxCue
          key={`app-pop-${app.id}`}
          frame={appRevealStartFrame + idx * 7}
          sfx={idx % 2 === 0 ? 'pop-in' : 'pop-pluck'}
          volume={0.14}
          durationInFrames={10}
        />
      ))}

      <SfxCue frame={gratisStart} sfx="confirm-chime" volume={0.26} durationInFrames={24} />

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
        <ServiceBenchStage hideScrewdriver={hideMatScrewdriver}>
          {isShowingChassis && (
            <div
              style={{
                position: 'absolute',
                left: chassisLeft,
                top: chassisTop,
                transformOrigin: '350px 228px',
                transform:
                  flipT > 0.001
                    ? `translate3d(0, ${flipLiftY.toFixed(1)}px, 0) perspective(1400px) rotateY(${chassisFlipDeg.toFixed(2)}deg)`
                    : 'none',
              }}
            >
              <LaptopInternalChassis
                width={LAPTOP_OPEN_CHASSIS_POSE.width}
                height={LAPTOP_OPEN_CHASSIS_POSE.height}
                dustLevel={SCENE3_FINAL_INTERNAL_STATE.dustLevel}
                fanSpinAngle={fanSpinAngle}
                heatsinkDetached={false}
                pasteState={SCENE3_FINAL_INTERNAL_STATE.pasteState}
                coolGlow={SCENE3_FINAL_INTERNAL_STATE.coolGlow}
                driveType={SCENE3_FINAL_INTERNAL_STATE.driveType}
                ramSlot1={SCENE3_FINAL_INTERNAL_STATE.ramSlot1}
                ramSlot2={SCENE3_FINAL_INTERNAL_STATE.ramSlot2}
                screwStates={screwStates}
                backCoverLift={backCoverLift}
                backCoverSlideY={backCoverSlideY}
                backCoverOpacity={backCoverOpacity}
              />
            </div>
          )}

          {isShowingChassis && (
            <svg
              width={1080}
              height={1920}
              viewBox="0 0 1080 1920"
              style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 25 }}
            >
              {CHASSIS_SCREW_POSITIONS.map((s, idx) => {
                const start = screwStart + idx * SCREW_TIGHTEN_STEP;
                const seatedStart = start + 1.8;
                if (frame >= seatedStart) return null;

                const hopT = interpolate(frame, [start - 3, seatedStart], [0, 1], {
                  ...clamp,
                  easing: Easing.out(Easing.cubic),
                });
                const arcLift = Math.sin(hopT * Math.PI) * 44;
                const cx = interpolate(hopT, [0, 1], [s.trayX, chassisLeft + s.x], clamp);
                const cy =
                  interpolate(hopT, [0, 1], [s.trayY, chassisTop + s.y], clamp) - arcLift;

                return (
                  <g key={`return-screw-${s.id}`} transform={`translate(${cx.toFixed(1)}, ${cy.toFixed(1)})`}>
                    <circle cx={0} cy={0} r={5.4} fill="#CBD5E1" stroke="#475569" strokeWidth={1.1} />
                    <line x1={-3} y1={0} x2={3} y2={0} stroke="#1E293B" strokeWidth={1.3} />
                    <line x1={0} y1={-3} x2={0} y2={3} stroke="#1E293B" strokeWidth={1.3} />
                  </g>
                );
              })}
            </svg>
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

          {!isShowingChassis && (
            <UsbFlashDisk
              portX={895}
              portY={1291}
              insertProgress={usbInsertProgress}
              angleDeg={-25.06}
              handOpacity={usbHandOpacity}
              ledPulse={usbLedPulse}
              opacity={usbOpacity}
            />
          )}

          {!isShowingChassis && (
            <div
              style={{
                position: 'absolute',
                left: benchLaptopLeft,
                top: benchLaptopTop,
                zIndex: 20,
                transformOrigin: '405px 460px',
                transform:
                  flipT < 0.999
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
                  <FreshOsWorkflowScreen
                    backupProgress={backupProgress}
                    backupSafeBadge={backupSafeBadge}
                    installProgress={installProgress}
                    mode={screenStageMode}
                    appRevealStartFrame={appRevealStartFrame}
                    gratisBadgeScale={gratisSpring}
                  />
                }
              />
            </div>
          )}

          <PowerPressFinger
            buttonX={787}
            buttonY={1187}
            pressAmount={powerPressAmount}
            rippleProgress={powerRipple}
            opacity={powerFingerOpacity}
          />

          <TechnicianHandTool
            tipX={toolTipX}
            tipY={toolTipY}
            tiltDeg={28}
            spinPhase={toolSpinPhase}
            isUnscrewing={toolIsTightening}
            opacity={toolOpacity}
          />
        </ServiceBenchStage>
      </div>

      <Scene4TopHud
        stage={hudStage}
        backupDone={frame >= backupDoneFrame}
        osDone={frame >= desktopBootFrame}
        gratisSpring={gratisSpring}
      />

      <PhraseSubtitle
        phrases={SCENE4_PHRASES}
        bottomOffset={SERVIS_SAFE_ZONE.subtitleBottom}
      />
    </AbsoluteFill>
  );
};

export default Scene4InstallUlangAplikasi;
