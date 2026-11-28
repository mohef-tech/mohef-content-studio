import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { SfxCue } from '../../lib/motion-craft';
import { FinalQcScreen } from './components/FinalQcAndWorkScreens';
import { FreshDesktopView } from './components/FreshDesktopScreen';
import { LaptopRig } from './components/LaptopRig';
import { PhraseSubtitle } from './components/PhraseSubtitle';
import { ServiceBenchStage } from './components/ServiceBenchStage';
import { StudentCharacterRig } from './components/StudentCharacterRig';
import { StudyRoomStage } from './components/StudyRoomStage';
import {
  MOHEF_COLORS,
  SCENE1_WORLD,
  SERVICE_BENCH_LAPTOP_POSE,
  SERVIS_FONTS,
  SERVIS_LAPTOP_HEIGHT,
  SERVIS_LAPTOP_WIDTH,
  SERVIS_SAFE_ZONE,
  STUDY_DESK_LAPTOP_POSE,
} from './constants';
import { SCENE5_CUES, SCENE5_PHRASES } from './timing';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

interface CameraPose {
  focusX: number;
  focusY: number;
  zoom: number;
}

const resolveScene5Camera = (frame: number): CameraPose => {
  const { jadiStart } = SCENE5_CUES;
  const benchCenterX = SCENE1_WORLD.benchZoneX + SERVIS_LAPTOP_WIDTH / 2;

  const zoomInStart = 10;
  const zoomInEnd = 28;
  const relaxStart = jadiStart - 22;
  const panStart = jadiStart - 2;
  const panEnd = jadiStart + 36;

  if (frame <= zoomInStart) {
    return { focusX: benchCenterX, focusY: 960, zoom: 1.0 };
  }

  if (frame <= zoomInEnd) {
    const t = interpolate(frame, [zoomInStart, zoomInEnd], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.cubic),
    });
    return {
      focusX: benchCenterX,
      focusY: interpolate(t, [0, 1], [960, 974], clamp),
      zoom: interpolate(t, [0, 1], [1.0, 1.34], clamp),
    };
  }

  if (frame <= relaxStart) {
    return { focusX: benchCenterX, focusY: 974, zoom: 1.34 };
  }

  if (frame <= panStart) {
    const t = interpolate(frame, [relaxStart, panStart], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.quad),
    });
    return {
      focusX: benchCenterX,
      focusY: interpolate(t, [0, 1], [974, 966], clamp),
      zoom: interpolate(t, [0, 1], [1.34, 1.08], clamp),
    };
  }

  if (frame <= panEnd) {
    const t = interpolate(frame, [panStart, panEnd], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.cubic),
    });
    return {
      focusX: interpolate(t, [0, 1], [benchCenterX, 540], clamp),
      focusY: interpolate(t, [0, 1], [966, 960], clamp),
      zoom: interpolate(t, [0, 1], [1.08, 1.0], clamp),
    };
  }

  return { focusX: 540, focusY: 960, zoom: 1.0 };
};

const Phase1QcTopHud: React.FC<{
  opacity: number;
  allChecked: boolean;
  warrantySpring: number;
}> = ({ opacity, allChecked, warrantySpring }) => {
  if (opacity <= 0.01) return null;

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
        zIndex: 32,
        opacity,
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
          QUALITY CONTROL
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
        Uji Kestabilan &amp; Fungsi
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
        Dipastikan berfungsi normal, dingin &amp; aman sebelum diserahkan
      </div>

      <div style={{ display: 'flex', gap: 12, marginTop: 4 }}>
        <div
          style={{
            padding: '8px 16px',
            borderRadius: 11,
            backgroundColor: allChecked
              ? 'rgba(34, 197, 94, 0.22)'
              : 'rgba(7, 27, 35, 0.9)',
            border: `1.8px solid ${
              allChecked ? MOHEF_COLORS.healthy : 'rgba(96, 165, 250, 0.34)'
            }`,
            fontFamily: SERVIS_FONTS.mono,
            fontSize: 15,
            fontWeight: 700,
            color: allChecked ? '#DCFCE7' : MOHEF_COLORS.blueIce,
          }}
        >
          46°C • Semua Fungsi Normal
        </div>

        {warrantySpring > 0.02 && (
          <div
            style={{
              padding: '8px 18px',
              borderRadius: 11,
              background: 'linear-gradient(135deg, #15803D 0%, #0056D2 100%)',
              border: '2px solid #86EFAC',
              boxShadow: '0 8px 22px rgba(34, 197, 94, 0.44)',
              fontFamily: SERVIS_FONTS.heading,
              fontSize: 16,
              fontWeight: 800,
              color: '#FFFFFF',
              letterSpacing: 0.3,
              opacity: warrantySpring,
              transform: `scale(${(0.76 + warrantySpring * 0.24).toFixed(3)})`,
            }}
          >
            LOLOS UJI &amp; BERGARANSI
          </div>
        )}
      </div>
    </div>
  );
};

const Phase2ClosingCtaOverlay: React.FC<{
  scrimOpacity: number;
  headerSpring: number;
  cekGratisSpring: number;
  ctaCardSpring: number;
  speechBubbleSpring: number;
}> = ({
  scrimOpacity,
  headerSpring,
  cekGratisSpring,
  ctaCardSpring,
  speechBubbleSpring,
}) => {
  const frame = useCurrentFrame();
  if (scrimOpacity <= 0.01) return null;

  const pulse = 0.84 + 0.16 * Math.sin(frame * 0.2);

  return (
    <>
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 585,
          pointerEvents: 'none',
          zIndex: 30,
          opacity: scrimOpacity,
          background:
            'linear-gradient(180deg, rgba(8, 16, 26, 0.88) 0%, rgba(10, 24, 34, 0.72) 70%, rgba(10, 24, 34, 0) 100%)',
        }}
      />

      <div
        style={{
          position: 'absolute',
          top: SERVIS_SAFE_ZONE.topMin,
          left: SERVIS_SAFE_ZONE.sideX,
          right: SERVIS_SAFE_ZONE.sideX,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 10,
          pointerEvents: 'none',
          zIndex: 34,
          opacity: scrimOpacity,
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            padding: '6px 18px',
            borderRadius: 10,
            backgroundColor: 'rgba(10, 42, 53, 0.95)',
            border: `1.5px solid ${MOHEF_COLORS.blue}`,
            opacity: headerSpring,
            transform: `translate3d(0, ${((1 - headerSpring) * 16).toFixed(1)}px, 0)`,
          }}
        >
          <svg width={18} height={18} viewBox="0 0 20 20">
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
              fontSize: 19,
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
              fontSize: 15,
              fontWeight: 700,
              color: MOHEF_COLORS.blueIce,
              letterSpacing: 0.4,
            }}
          >
            SOLUSI LAPTOP NGEBUT
          </span>
        </div>

        {cekGratisSpring > 0.01 && (
          <div
            style={{
              width: '100%',
              maxWidth: 880,
              padding: '10px 22px',
              borderRadius: 16,
              background: `linear-gradient(135deg, ${MOHEF_COLORS.blue} 0%, #0D47A1 60%, #0A2A35 100%)`,
              border: '2px solid #7DD3FC',
              boxShadow: `0 12px 32px rgba(0, 86, 210, ${(0.45 * pulse).toFixed(2)})`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              opacity: cekGratisSpring,
              transform: `scale(${(0.88 + cekGratisSpring * 0.12).toFixed(4)}) translate3d(0, ${((1 - cekGratisSpring) * 16).toFixed(1)}px, 0)`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 11,
                  backgroundColor: 'rgba(34, 197, 94, 0.24)',
                  border: `2px solid ${MOHEF_COLORS.healthy}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <svg width={22} height={22} viewBox="0 0 24 24">
                  <path
                    d="M5 12.5 L10 17.5 L19 7.5"
                    fill="none"
                    stroke="#86EFAC"
                    strokeWidth={3}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <span
                  style={{
                    fontFamily: SERVIS_FONTS.heading,
                    fontSize: 31,
                    fontWeight: 800,
                    lineHeight: 1.06,
                    letterSpacing: -0.5,
                    color: MOHEF_COLORS.white,
                  }}
                >
                  CEK AWAL GRATIS
                </span>
                <span
                  style={{
                    fontFamily: SERVIS_FONTS.body,
                    fontSize: 15.5,
                    fontWeight: 600,
                    color: '#DBEAFE',
                  }}
                >
                  Diagnosa menyeluruh • Transparan • Bergaransi
                </span>
              </div>
            </div>

            <div
              style={{
                padding: '6px 14px',
                borderRadius: 9,
                backgroundColor: MOHEF_COLORS.healthy,
                fontFamily: SERVIS_FONTS.mono,
                fontSize: 16,
                fontWeight: 700,
                color: '#052E16',
              }}
            >
              RP 0
            </div>
          </div>
        )}

        {ctaCardSpring > 0.01 && (
          <div
            style={{
              width: '100%',
              maxWidth: 880,
              padding: '12px 22px',
              borderRadius: 18,
              backgroundColor: 'rgba(10, 42, 53, 0.96)',
              border: `2.5px solid ${MOHEF_COLORS.blue}`,
              boxShadow: '0 18px 42px rgba(0, 0, 0, 0.55)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 9,
              opacity: ctaCardSpring,
              transform: `translate3d(0, ${((1 - ctaCardSpring) * 18).toFixed(1)}px, 0) scale(${(
                0.94 +
                ctaCardSpring * 0.06
              ).toFixed(4)})`,
            }}
          >
            <div
              style={{
                fontFamily: SERVIS_FONTS.heading,
                fontSize: 22,
                fontWeight: 800,
                lineHeight: 1.22,
                color: MOHEF_COLORS.white,
                textAlign: 'center',
              }}
            >
              Konsultasikan kebutuhanmu sekarang bersama Mohef Tech
            </div>

            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 13,
                padding: '7px 22px',
                borderRadius: 13,
                backgroundColor: MOHEF_COLORS.blue,
                border: '1.8px solid #93C5FD',
                boxShadow: '0 8px 24px rgba(0, 86, 210, 0.5)',
              }}
            >
              <div
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 9,
                  backgroundColor: MOHEF_COLORS.healthy,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <svg width={18} height={18} viewBox="0 0 24 24">
                  <path
                    d="M12 3 C7 3 3 6.8 3 11.5 C3 13.4 3.7 15.1 4.8 16.5 L3.6 20.6 L7.9 19.4 C9.2 20.1 10.5 20.4 12 20.4 C17 20.4 21 16.4 21 11.7 C21 6.8 17 3 12 3 Z"
                    fill="none"
                    stroke="#052E16"
                    strokeWidth={2.2}
                    strokeLinejoin="round"
                  />
                  <path
                    d="M9.4 8.6 C9.8 8.6 10.2 9.5 10.4 10 C10.5 10.4 10.1 10.8 9.9 11.1 C10.3 11.9 11.1 12.6 12 13 C12.3 12.8 12.7 12.4 13.1 12.6 C13.6 12.8 14.5 13.2 14.5 13.6 C14.5 14.4 13.6 15 12.8 15 C11.1 15 8.6 12.6 8.6 10.6 C8.6 9.8 9 8.6 9.4 8.6 Z"
                    fill="#052E16"
                  />
                </svg>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <span
                  style={{
                    fontFamily: SERVIS_FONTS.mono,
                    fontSize: 12,
                    fontWeight: 700,
                    color: '#DBEAFE',
                    letterSpacing: 0.5,
                  }}
                >
                  WHATSAPP KONSULTASI RESMI
                </span>
                <span
                  style={{
                    fontFamily: SERVIS_FONTS.mono,
                    fontSize: 27,
                    fontWeight: 700,
                    lineHeight: 1.05,
                    color: MOHEF_COLORS.white,
                    letterSpacing: 1,
                  }}
                >
                  082336744354
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {speechBubbleSpring > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: 446,
            top: 682,
            width: 566,
            pointerEvents: 'none',
            zIndex: 33,
            opacity: scrimOpacity * speechBubbleSpring,
            transformOrigin: 'left center',
            transform: `translate3d(${((1 - speechBubbleSpring) * 18).toFixed(1)}px, 0, 0) scale(${(
              0.88 +
              speechBubbleSpring * 0.12
            ).toFixed(4)})`,
          }}
        >
          <div
            style={{
              position: 'relative',
              padding: '18px 22px',
              borderRadius: 22,
              backgroundColor: '#FFFFFF',
              border: `3px solid ${MOHEF_COLORS.blue}`,
              boxShadow: '0 18px 40px rgba(0, 0, 0, 0.45)',
              display: 'flex',
              alignItems: 'center',
              gap: 16,
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: -13,
                top: '50%',
                marginTop: -11,
                width: 22,
                height: 22,
                backgroundColor: '#FFFFFF',
                borderLeft: `3px solid ${MOHEF_COLORS.blue}`,
                borderBottom: `3px solid ${MOHEF_COLORS.blue}`,
                transform: 'rotate(45deg)',
              }}
            />

            <svg width={56} height={56} viewBox="0 0 56 56" style={{ flexShrink: 0 }}>
              <circle cx={28} cy={28} r={25} fill="#FDE047" stroke="#EAB308" strokeWidth={2.5} />
              <ellipse cx={16} cy={31} rx={4.5} ry={2.8} fill="#FB7185" opacity={0.55} />
              <ellipse cx={40} cy={31} rx={4.5} ry={2.8} fill="#FB7185" opacity={0.55} />
              <path
                d="M 15 24 Q 20 17 25 24"
                fill="none"
                stroke="#0F172A"
                strokeWidth={3.2}
                strokeLinecap="round"
              />
              <path
                d="M 31 24 Q 36 17 41 24"
                fill="none"
                stroke="#0F172A"
                strokeWidth={3.2}
                strokeLinecap="round"
              />
              <path
                d="M 16 32 Q 28 45 40 32 Z"
                fill="#7A2E2B"
                stroke="#0F172A"
                strokeWidth={2.2}
                strokeLinejoin="round"
              />
              <path
                d="M 19 33 Q 28 36 37 33 L 35.5 37 Q 28 39 20.5 37 Z"
                fill="#FFFFFF"
              />
            </svg>

            <div
              style={{
                fontFamily: SERVIS_FONTS.heading,
                fontSize: 25,
                fontWeight: 800,
                lineHeight: 1.28,
                letterSpacing: -0.3,
                color: MOHEF_COLORS.darkBlue,
              }}
            >
              &ldquo;Mohef Tech sangat rekomendasi dan pasti tenang!&rdquo;
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export const Scene5UjiGaransiCta: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const {
    cekUjiStart,
    dibarengiStart,
    garansiStart,
    jadiStart,
    bawaStart,
    cekGratisStart,
    konsultasikanStart,
  } = SCENE5_CUES;

  const qcWindowSpring = spring({
    frame: frame - 12,
    fps,
    config: { damping: 16, stiffness: 175, mass: 0.75 },
  });

  const checkStartFrame = Math.max(38, cekUjiStart - 6);
  const checkStagger = 15;
  const allChecked = frame >= checkStartFrame + 3 * checkStagger + 6;

  const warrantyTrigger = Math.min(garansiStart, dibarengiStart + 8);
  const warrantySpring = spring({
    frame: frame - warrantyTrigger,
    fps,
    config: { damping: 13, stiffness: 195, mass: 0.72 },
  });

  const panStart = jadiStart - 2;
  const panEnd = jadiStart + 36;

  const phase1HudOpacity = interpolate(frame, [panStart - 6, panStart + 10], [1, 0], clamp);
  const phase2ScrimOpacity = interpolate(frame, [panEnd - 12, panEnd + 8], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

  const phase2HeaderSpring = spring({
    frame: frame - (panEnd - 6),
    fps,
    config: { damping: 16, stiffness: 170, mass: 0.8 },
  });

  const cekGratisTrigger = Math.max(panEnd + 4, Math.min(cekGratisStart - 6, bawaStart + 12));
  const cekGratisSpring = spring({
    frame: frame - cekGratisTrigger,
    fps,
    config: { damping: 14, stiffness: 185, mass: 0.75 },
  });

  const ctaCardSpring = spring({
    frame: frame - (konsultasikanStart - 6),
    fps,
    config: { damping: 16, stiffness: 170, mass: 0.8 },
  });

  const speechBubbleSpring = spring({
    frame: frame - (panEnd + 6),
    fps,
    config: { damping: 14, stiffness: 185, mass: 0.72 },
  });

  const cam = resolveScene5Camera(frame);
  const tx = SERVIS_LAPTOP_WIDTH / 2 - cam.focusX * cam.zoom;
  const ty = SERVIS_LAPTOP_HEIGHT / 2 - cam.focusY * cam.zoom;

  const studyLaptopH = STUDY_DESK_LAPTOP_POSE.width * (600 / 800);
  const studyLaptopLeft = STUDY_DESK_LAPTOP_POSE.centerX - STUDY_DESK_LAPTOP_POSE.width / 2;
  const studyLaptopTop = STUDY_DESK_LAPTOP_POSE.baseY - studyLaptopH;

  const benchLaptopH = SERVICE_BENCH_LAPTOP_POSE.width * (600 / 800);
  const benchLaptopLeft = SERVICE_BENCH_LAPTOP_POSE.centerX - SERVICE_BENCH_LAPTOP_POSE.width / 2;
  const benchLaptopTop = SERVICE_BENCH_LAPTOP_POSE.baseY - benchLaptopH;

  return (
    <AbsoluteFill style={{ backgroundColor: MOHEF_COLORS.deepSurface, overflow: 'hidden' }}>
      <Audio src={staticFile('audio/vo/ep4/ep4-scene5.mp3')} volume={1.0} />

      <SfxCue frame={14} sfx="pop-in" volume={0.16} durationInFrames={14} />
      {[0, 1, 2, 3].map((idx) => (
        <SfxCue
          key={`qc-tick-${idx}`}
          frame={checkStartFrame + idx * checkStagger}
          sfx={idx % 2 === 0 ? 'tick-soft' : 'pop-pluck'}
          volume={0.18}
          durationInFrames={10}
        />
      ))}
      <SfxCue frame={warrantyTrigger} sfx="confirm-chime" volume={0.26} durationInFrames={26} />
      <SfxCue frame={panStart} sfx="transition-swipe" volume={0.32} durationInFrames={28} />
      <SfxCue frame={panEnd + 4} sfx="typing-soft" volume={0.12} durationInFrames={42} />
      <SfxCue frame={cekGratisTrigger} sfx="pop-in" volume={0.22} durationInFrames={16} />
      <SfxCue frame={konsultasikanStart - 4} sfx="confirm-glass" volume={0.22} durationInFrames={22} />
      <SfxCue frame={konsultasikanStart + 18} sfx="confirm-chime" volume={0.22} durationInFrames={28} />

      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: SCENE1_WORLD.totalWidth,
          height: SCENE1_WORLD.height,
          transformOrigin: '0px 0px',
          transform: `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${cam.zoom.toFixed(4)})`,
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: SCENE1_WORLD.studyZoneX,
            top: 0,
            width: SCENE1_WORLD.studyZoneWidth,
            height: SCENE1_WORLD.height,
          }}
        >
          <StudyRoomStage
            laptopHeatGlow={0}
            behindDesk={
              <div
                style={{
                  position: 'absolute',
                  left: 72,
                  top: 572,
                }}
              >
                <StudentCharacterRig
                  frustration={0}
                  thoughtfulPause={0.45}
                  sighPulse={0}
                  screenHeatGlow={0}
                  screenCoolGlow={0.75}
                  happyTyping={1}
                />
              </div>
            }
            onDesk={
              <div
                style={{
                  position: 'absolute',
                  left: studyLaptopLeft,
                  top: studyLaptopTop,
                }}
              >
                <LaptopRig
                  width={STUDY_DESK_LAPTOP_POSE.width}
                  screenMode="custom"
                  heatIntensity={0}
                  fanVibration={0}
                  loadingStutter={0}
                  ambientTint="warm"
                  customScreenContent={
                    <FreshDesktopView showGratisBadge={false} clockText="20:15" />
                  }
                />
              </div>
            }
          />
        </div>

        <div
          style={{
            position: 'absolute',
            left: SCENE1_WORLD.dividerX,
            top: 0,
            width: SCENE1_WORLD.dividerWidth,
            height: SCENE1_WORLD.height,
            background: `linear-gradient(90deg, #171316 0%, ${MOHEF_COLORS.charcoal} 45%, #0B202A 100%)`,
            borderRight: `4px solid ${MOHEF_COLORS.blue}`,
            boxShadow: '18px 0 42px rgba(0, 86, 210, 0.35)',
          }}
        />

        <div
          style={{
            position: 'absolute',
            left: SCENE1_WORLD.benchZoneX,
            top: 0,
            width: SCENE1_WORLD.benchZoneWidth,
            height: SCENE1_WORLD.height,
          }}
        >
          <ServiceBenchStage>
            <div
              style={{
                position: 'absolute',
                left: benchLaptopLeft,
                top: benchLaptopTop,
              }}
            >
              <LaptopRig
                width={SERVICE_BENCH_LAPTOP_POSE.width}
                screenMode="custom"
                heatIntensity={0}
                fanVibration={0}
                ambientTint="cool"
                customScreenContent={
                  <FinalQcScreen
                    windowScale={qcWindowSpring}
                    checkStartFrame={checkStartFrame}
                    checkStagger={checkStagger}
                    warrantyStampScale={warrantySpring}
                  />
                }
              />
            </div>
          </ServiceBenchStage>
        </div>
      </div>

      <Phase1QcTopHud
        opacity={phase1HudOpacity}
        allChecked={allChecked}
        warrantySpring={warrantySpring}
      />

      <Phase2ClosingCtaOverlay
        scrimOpacity={phase2ScrimOpacity}
        headerSpring={phase2HeaderSpring}
        cekGratisSpring={cekGratisSpring}
        ctaCardSpring={ctaCardSpring}
        speechBubbleSpring={speechBubbleSpring}
      />

      <PhraseSubtitle
        phrases={SCENE5_PHRASES}
        bottomOffset={SERVIS_SAFE_ZONE.subtitleBottom}
      />
    </AbsoluteFill>
  );
};

export default Scene5UjiGaransiCta;
