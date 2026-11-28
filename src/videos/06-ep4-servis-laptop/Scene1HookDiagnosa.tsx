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
import { LaptopRig } from './components/LaptopRig';
import { PhraseSubtitle } from './components/PhraseSubtitle';
import { ServiceBenchStage } from './components/ServiceBenchStage';
import { StudentCharacterRig } from './components/StudentCharacterRig';
import { StudyRoomStage } from './components/StudyRoomStage';
import {
  MOHEF_COLORS,
  SCENE1_WORLD,
  SERVIS_FONTS,
  SERVIS_LAPTOP_HEIGHT,
  SERVIS_LAPTOP_WIDTH,
  SERVIS_SAFE_ZONE,
  SERVICE_BENCH_LAPTOP_POSE,
  STUDY_DESK_LAPTOP_POSE,
} from './constants';
import { SCENE1_CUES, SCENE1_PHRASES } from './timing';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

interface CameraPose {
  focusX: number;
  focusY: number;
  zoom: number;
}

/**
 * Resolusi pose kamera kontinu dari Meja Belajar Mahasiswa -> Zoom Laptop Panas
 * -> Pan & Zoom Halus ke Meja Servis Mohef Tech -> Berhenti Stabil (1:1) di akhir Scene 1.
 * Seluruh titik waktu diikat langsung ke timestamp kata ep4-scene1-words.json.
 */
const resolveScene1Camera = (frame: number): CameraPose => {
  const { fanStart, heatHoldEnd, reassureStart, transitionStart, benchSettle } = SCENE1_CUES;

  const zoomStart = Math.max(0, fanStart - 8);
  const zoomPeakEnd = heatHoldEnd;
  const calmEnd = Math.max(reassureStart + 24, transitionStart - 6);
  const panEnd = Math.max(transitionStart + 36, benchSettle + 4);

  const benchCenterX = SCENE1_WORLD.benchZoneX + SERVIS_LAPTOP_WIDTH / 2;

  // 1. Wide establishing meja belajar mahasiswa
  if (frame <= zoomStart) {
    return { focusX: 540, focusY: 960, zoom: 1.0 };
  }

  // 2. Push-in halus ke laptop saat kipas berisik & cepat panas
  if (frame <= zoomPeakEnd) {
    const t = interpolate(frame, [zoomStart, zoomPeakEnd], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.cubic),
    });
    return {
      focusX: interpolate(t, [0, 1], [540, 636], clamp),
      focusY: interpolate(t, [0, 1], [960, 1138], clamp),
      zoom: interpolate(t, [0, 1], [1.0, 1.24], clamp),
    };
  }

  // 3. Relaksasi tipis saat "Jangan buru-buru mau ganti baru..."
  if (frame <= transitionStart) {
    const t = interpolate(frame, [reassureStart, calmEnd], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.quad),
    });
    return {
      focusX: interpolate(t, [0, 1], [636, 594], clamp),
      focusY: interpolate(t, [0, 1], [1138, 1066], clamp),
      zoom: interpolate(t, [0, 1], [1.24, 1.13], clamp),
    };
  }

  // 4. Transisi geser kamera mulus tepat pada frasa "di Mohef Tech, setiap laptop pelanggan kami cek..."
  if (frame <= panEnd) {
    const t = interpolate(frame, [transitionStart, panEnd], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.cubic),
    });
    return {
      focusX: interpolate(t, [0, 1], [594, benchCenterX], clamp),
      focusY: interpolate(t, [0, 1], [1066, 960], clamp),
      zoom: interpolate(t, [0, 1], [1.13, 1.0], clamp),
    };
  }

  // 5. Terkunci 100% stabil di posisi close-up laptop pada Meja Servis Mohef Tech (kontinuitas ke Scene 2)
  return { focusX: benchCenterX, focusY: 960, zoom: 1.0 };
};

/**
 * Judul pembuka di area aman atas (top: 255px >= 240px), kontras tinggi,
 * lalu memudar halus begitu kamera mulai zoom-in ke laptop.
 */
const OpeningTitleOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { introStart, fanStart } = SCENE1_CUES;

  const line1Spring = spring({
    frame: frame - introStart,
    fps,
    config: { damping: 16, stiffness: 170, mass: 0.75 },
  });
  const line2Spring = spring({
    frame: frame - (introStart + 6),
    fps,
    config: { damping: 16, stiffness: 170, mass: 0.75 },
  });

  // Memudar halus saat kamera mulai zoom-in menuju laptop
  const fadeOut = interpolate(frame, [fanStart - 10, fanStart + 18], [1, 0], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const liftOut = interpolate(frame, [fanStart - 10, fanStart + 18], [0, -28], {
    ...clamp,
    easing: Easing.in(Easing.cubic),
  });

  if (fadeOut <= 0.005) return null;

  return (
    <>
      {/* Scrim lembut di bagian atas latar kamar agar teks judul punya kontras maksimal */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 520,
          pointerEvents: 'none',
          background:
            'linear-gradient(180deg, rgba(16, 18, 28, 0.78) 0%, rgba(16, 18, 28, 0.42) 66%, rgba(16, 18, 28, 0) 100%)',
          opacity: fadeOut,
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
          textAlign: 'center',
          pointerEvents: 'none',
          opacity: fadeOut,
          transform: `translate3d(0, ${liftOut.toFixed(1)}px, 0)`,
        }}
      >
        <div style={{ overflow: 'hidden', paddingBottom: 6 }}>
          <div
            style={{
              fontFamily: SERVIS_FONTS.heading,
              fontSize: 70,
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: -1.4,
              color: MOHEF_COLORS.white,
              textShadow: '0 6px 26px rgba(0, 0, 0, 0.62)',
              transform: `translate3d(0, ${((1 - line1Spring) * 105).toFixed(1)}%, 0)`,
            }}
          >
            Laptop Lemot
          </div>
        </div>

        <div style={{ overflow: 'hidden', paddingBottom: 8 }}>
          <div
            style={{
              fontFamily: SERVIS_FONTS.heading,
              fontSize: 70,
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: -1.4,
              color: MOHEF_COLORS.heatAmber,
              textShadow: '0 6px 26px rgba(0, 0, 0, 0.68)',
              transform: `translate3d(0, ${((1 - line2Spring) * 105).toFixed(1)}%, 0)`,
            }}
          >
            dan Bermasalah?
          </div>
        </div>

        {/* Garis aksen singkat Biru Mohef sebagai jangkar visual judul */}
        <div
          style={{
            marginTop: 10,
            width: Math.round(132 * line2Spring),
            height: 6,
            borderRadius: 3,
            backgroundColor: MOHEF_COLORS.blueBright,
            boxShadow: '0 4px 16px rgba(0, 86, 210, 0.55)',
          }}
        />
      </div>
    </>
  );
};

/**
 * Panel Indikator Awal Pengecekan Mohef Tech di atas laptop servis (mulai top: 255px).
 * Bebas label EP/EPISODE/SCENE; muncul selaras dengan frasa "suhu prosesor" & "kesehatan penyimpanan".
 */
const ServiceDiagnosticHud: React.FC<{
  cpuScanProgress: number;
  storageScanProgress: number;
}> = ({ cpuScanProgress, storageScanProgress }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { benchSettle, cpuScanStart, storageScanStart } = SCENE1_CUES;

  const headerEnter = spring({
    frame: frame - (benchSettle - 6),
    fps,
    config: { damping: 18, stiffness: 165, mass: 0.8 },
  });

  const cpuCardEnter = spring({
    frame: frame - (cpuScanStart - 4),
    fps,
    config: { damping: 16, stiffness: 170, mass: 0.75 },
  });

  const storageCardEnter = spring({
    frame: frame - (storageScanStart - 4),
    fps,
    config: { damping: 16, stiffness: 170, mass: 0.75 },
  });

  if (headerEnter <= 0.01) return null;

  const liveTemp = Math.round(
    interpolate(cpuScanProgress, [0, 1], [62, 91], {
      ...clamp,
      easing: Easing.out(Easing.cubic),
    })
  );
  const cpuBarPct = interpolate(cpuScanProgress, [0, 1], [35, 90], clamp);
  const storageBarPct = interpolate(storageScanProgress, [0, 1], [15, 76], clamp);
  const pulse = 0.75 + 0.25 * Math.sin(frame * 0.28);

  return (
    <div
      style={{
        position: 'absolute',
        top: SERVIS_SAFE_ZONE.topMin,
        left: SERVIS_SAFE_ZONE.sideX,
        right: SERVIS_SAFE_ZONE.sideX,
        display: 'flex',
        flexDirection: 'column',
        gap: 20,
        pointerEvents: 'none',
      }}
    >
      {/* Bar Identitas Brand Mohef Tech + Judul Tahap Pengecekan (mulai top: 255px) */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 10,
          opacity: headerEnter,
          transform: `translate3d(0, ${((1 - headerEnter) * 18).toFixed(1)}px, 0)`,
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
            CEK MENYELURUH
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
          }}
        >
          Diagnosa Awal Unit
        </div>
        <div
          style={{
            fontFamily: SERVIS_FONTS.body,
            fontSize: 23,
            fontWeight: 600,
            color: MOHEF_COLORS.blueIce,
            opacity: 0.88,
          }}
        >
          Suhu prosesor dan kesehatan penyimpanan mulai dipindai
        </div>
      </div>

      {/* Dua Kartu Indikator Pengecekan: Suhu Prosesor & Kesehatan Penyimpanan */}
      <div style={{ display: 'flex', gap: 18 }}>
        {/* Kartu 1: Suhu Prosesor */}
        <div
          style={{
            flex: 1,
            padding: '18px 20px',
            borderRadius: 16,
            backgroundColor: 'rgba(7, 27, 35, 0.92)',
            border: `2px solid ${
              cpuScanProgress > 0.35 ? MOHEF_COLORS.heatOrange : MOHEF_COLORS.blue
            }`,
            boxShadow: '0 14px 32px rgba(0, 0, 0, 0.38)',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            opacity: cpuCardEnter,
            transform: `translate3d(0, ${((1 - cpuCardEnter) * 24).toFixed(1)}px, 0)`,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
              {/* Ikon termometer prosesor custom SVG */}
              <svg width={24} height={24} viewBox="0 0 24 24">
                <rect
                  x={9}
                  y={3}
                  width={6}
                  height={12}
                  rx={3}
                  fill="none"
                  stroke={MOHEF_COLORS.heatOrange}
                  strokeWidth={2}
                />
                <circle cx={12} cy={17.5} r={4} fill={MOHEF_COLORS.heatRed} />
                <rect x={11} y={7} width={2} height={9} fill={MOHEF_COLORS.heatOrange} />
              </svg>
              <span
                style={{
                  fontFamily: SERVIS_FONTS.mono,
                  fontSize: 16,
                  fontWeight: 700,
                  color: MOHEF_COLORS.blueIce,
                }}
              >
                SUHU PROSESOR
              </span>
            </div>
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
                fontSize: 44,
                fontWeight: 800,
                lineHeight: 1,
                color: cpuScanProgress > 0.45 ? MOHEF_COLORS.heatOrange : MOHEF_COLORS.white,
              }}
            >
              {liveTemp}°C
            </span>
            <span
              style={{
                fontFamily: SERVIS_FONTS.mono,
                fontSize: 14,
                fontWeight: 700,
                color: cpuScanProgress > 0.6 ? '#FCA5A5' : MOHEF_COLORS.blueSky,
              }}
            >
              {cpuScanProgress > 0.6 ? 'PANAS TINGGI' : 'MEMINDAI...'}
            </span>
          </div>

          <div
            style={{
              width: '100%',
              height: 9,
              borderRadius: 5,
              backgroundColor: 'rgba(148, 163, 184, 0.22)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${cpuBarPct.toFixed(1)}%`,
                height: '100%',
                borderRadius: 5,
                background: `linear-gradient(90deg, ${MOHEF_COLORS.blueBright} 0%, ${MOHEF_COLORS.heatOrange} 60%, ${MOHEF_COLORS.heatRed} 100%)`,
              }}
            />
          </div>
        </div>

        {/* Kartu 2: Kesehatan Penyimpanan */}
        <div
          style={{
            flex: 1,
            padding: '18px 20px',
            borderRadius: 16,
            backgroundColor: 'rgba(7, 27, 35, 0.92)',
            border: `2px solid ${
              storageScanProgress > 0.35 ? MOHEF_COLORS.blueBright : MOHEF_COLORS.blue
            }`,
            boxShadow: '0 14px 32px rgba(0, 0, 0, 0.38)',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            opacity: storageCardEnter,
            transform: `translate3d(0, ${((1 - storageCardEnter) * 24).toFixed(1)}px, 0)`,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
              {/* Ikon drive penyimpanan custom SVG */}
              <svg width={24} height={24} viewBox="0 0 24 24">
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
                <circle cx={9} cy={12} r={3.2} fill="none" stroke="#93C5FD" strokeWidth={1.8} />
                <circle cx={16.5} cy={15} r={1.4} fill={MOHEF_COLORS.heatAmber} />
              </svg>
              <span
                style={{
                  fontFamily: SERVIS_FONTS.mono,
                  fontSize: 16,
                  fontWeight: 700,
                  color: MOHEF_COLORS.blueIce,
                }}
              >
                PENYIMPANAN
              </span>
            </div>
            <div
              style={{
                width: 9,
                height: 9,
                borderRadius: 5,
                backgroundColor: MOHEF_COLORS.blueSky,
                opacity: pulse,
              }}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <span
              style={{
                fontFamily: SERVIS_FONTS.heading,
                fontSize: 32,
                fontWeight: 800,
                lineHeight: 1.2,
                color: MOHEF_COLORS.white,
              }}
            >
              {storageScanProgress > 0.6 ? 'Cek S.M.A.R.T' : 'Memindai...'}
            </span>
            <span
              style={{
                fontFamily: SERVIS_FONTS.mono,
                fontSize: 14,
                fontWeight: 700,
                color: storageScanProgress > 0.65 ? MOHEF_COLORS.heatAmber : MOHEF_COLORS.blueSky,
              }}
            >
              {storageScanProgress > 0.65 ? 'LAMBAT' : 'AKTIF'}
            </span>
          </div>

          <div
            style={{
              width: '100%',
              height: 9,
              borderRadius: 5,
              backgroundColor: 'rgba(148, 163, 184, 0.22)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${storageBarPct.toFixed(1)}%`,
                height: '100%',
                borderRadius: 5,
                background: `linear-gradient(90deg, ${MOHEF_COLORS.blue} 0%, ${MOHEF_COLORS.blueSky} 65%, ${MOHEF_COLORS.heatAmber} 100%)`,
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Scene 1: Hook & Diagnosa Awal Servis Laptop Mohef Tech (1080x1920, 30 FPS).
 * - Audio VO Pola C dari public/audio/vo/ep4/ep4-scene1.mp3 tanpa BGM
 * - Pemicu animasi & subtitle dinamis 100% terikat ep4-scene1-words.json
 * - 2D Modern Rigged SVG/DOM kontinu 30 FPS
 * - Frame akhir berhenti stabil di close-up laptop pada Meja Servis Mohef Tech untuk kontinuitas Scene 2
 */
export const Scene1HookDiagnosa: React.FC = () => {
  const frame = useCurrentFrame();
  const {
    introStart,
    loadingStart,
    fanStart,
    fanPeak,
    heatStart,
    heatPeak,
    heatHoldEnd,
    reassureStart,
    careStart,
    transitionStart,
    benchSettle,
    checkAllStart,
    cpuScanStart,
    cpuScanEnd,
    storageScanStart,
    storageScanEnd,
  } = SCENE1_CUES;

  // 1. State animasi bagian Meja Belajar Mahasiswa (terikat timestamp kata)
  const loadingStutter = interpolate(
    frame,
    [introStart, loadingStart, fanPeak],
    [0.35, 0.9, 1.0],
    clamp
  );

  const fanVibration = interpolate(
    frame,
    [fanStart - 4, fanPeak, heatHoldEnd + 10, reassureStart + 26],
    [0, 1.0, 0.92, 0.22],
    clamp
  );

  const heatIntensity = interpolate(
    frame,
    [fanStart, heatStart, heatPeak + 6, heatHoldEnd + 12, careStart],
    [0.12, 0.65, 1.0, 0.95, 0.32],
    clamp
  );

  const frustration = interpolate(
    frame,
    [introStart, loadingStart - 6, loadingStart + 18, fanStart, heatPeak, heatHoldEnd + 14],
    [0.06, 0.14, 0.58, 0.84, 1.0, 0.95],
    clamp
  );

  const thoughtfulPause = interpolate(
    frame,
    [reassureStart - 4, reassureStart + 22, careStart],
    [0, 0.72, 0.92],
    { ...clamp, easing: Easing.inOut(Easing.quad) }
  );

  // Kurva helaan napas frustrasi mahasiswa tepat setelah "cepat panas"
  const sighPulse = interpolate(
    frame,
    [heatHoldEnd - 6, heatHoldEnd + 6, heatHoldEnd + 22],
    [0, 1, 0],
    clamp
  );

  // 2. State animasi bagian Meja Servis Mohef Tech (terikat timestamp kata)
  const diagnosticProgress = interpolate(
    frame,
    [checkAllStart - 6, storageScanEnd],
    [0, 1],
    { ...clamp, easing: Easing.out(Easing.cubic) }
  );

  const cpuScanProgress = interpolate(
    frame,
    [cpuScanStart - 4, cpuScanEnd + 10],
    [0, 1],
    { ...clamp, easing: Easing.out(Easing.cubic) }
  );

  const storageScanProgress = interpolate(
    frame,
    [storageScanStart - 4, storageScanEnd],
    [0, 1],
    { ...clamp, easing: Easing.out(Easing.cubic) }
  );

  // 3. Transform kamera dunia kontinu (2360 x 1920) -> viewport (1080 x 1920)
  const cam = resolveScene1Camera(frame);
  const tx = SERVIS_LAPTOP_WIDTH / 2 - cam.focusX * cam.zoom;
  const ty = SERVIS_LAPTOP_HEIGHT / 2 - cam.focusY * cam.zoom;

  // Koordinat penempatan laptop di Meja Belajar dan di Meja Servis
  const studyLaptopH = STUDY_DESK_LAPTOP_POSE.width * (600 / 800);
  const studyLaptopLeft = STUDY_DESK_LAPTOP_POSE.centerX - STUDY_DESK_LAPTOP_POSE.width / 2;
  const studyLaptopTop = STUDY_DESK_LAPTOP_POSE.baseY - studyLaptopH;

  const benchLaptopH = SERVICE_BENCH_LAPTOP_POSE.width * (600 / 800);
  const benchLaptopLeft = SERVICE_BENCH_LAPTOP_POSE.centerX - SERVICE_BENCH_LAPTOP_POSE.width / 2;
  const benchLaptopTop = SERVICE_BENCH_LAPTOP_POSE.baseY - benchLaptopH;

  return (
    <AbsoluteFill style={{ backgroundColor: MOHEF_COLORS.deepSurface, overflow: 'hidden' }}>
      {/* AUDIO VO POLA C (TANPA BGM!) */}
      <Audio src={staticFile('audio/vo/ep4/ep4-scene1.mp3')} volume={1.0} />

      {/* SFX Halus dari src/lib/motion-craft (terikat timestamp ep4-scene1-words.json) */}
      <SfxCue frame={loadingStart} sfx="click-soft" volume={0.22} durationInFrames={14} />
      <SfxCue frame={fanStart} sfx="riser-short" volume={0.18} durationInFrames={64} />
      <SfxCue frame={heatPeak} sfx="transition-glitch" volume={0.12} durationInFrames={22} />
      <SfxCue frame={transitionStart} sfx="transition-swipe" volume={0.34} durationInFrames={28} />
      <SfxCue frame={benchSettle - 4} sfx="confirm-glass" volume={0.22} durationInFrames={18} />
      <SfxCue frame={cpuScanStart} sfx="data-reveal" volume={0.22} durationInFrames={44} />
      <SfxCue frame={storageScanStart} sfx="pop-in" volume={0.24} durationInFrames={18} />

      {/* PANGGUNG DUNIA KONTINU 2D (Study Room -> Divider Studio -> Meja Servis Mohef Tech) */}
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
        {/* ZONA A (X: 0..1180): Kamar & Meja Belajar Mahasiswa */}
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
            laptopHeatGlow={heatIntensity}
            behindDesk={
              <div
                style={{
                  position: 'absolute',
                  left: 72,
                  top: 572,
                }}
              >
                <StudentCharacterRig
                  frustration={frustration}
                  thoughtfulPause={thoughtfulPause}
                  sighPulse={sighPulse}
                  screenHeatGlow={heatIntensity}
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
                  screenMode="frozen-os"
                  heatIntensity={heatIntensity}
                  fanVibration={fanVibration}
                  loadingStutter={loadingStutter}
                  ambientTint="warm"
                />
              </div>
            }
          />
        </div>

        {/* PEMBATAS ARSITEKTURAL STUDIO (X: 1180..1280) — Melintas mulus saat camera pan */}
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

        {/* ZONA B (X: 1280..2360): Meja Servis Profesional Mohef Tech (Posisi Kontinuitas ke Scene 2) */}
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
            {/* Indikator Diagnosa Awal di Area Aman Atas (top: 255px) */}
            <ServiceDiagnosticHud
              cpuScanProgress={cpuScanProgress}
              storageScanProgress={storageScanProgress}
            />

            {/* Close-Up Laptop Terbuka Menghadap Depan (Posisi Terkunci Stabil untuk Scene 2) */}
            <div
              style={{
                position: 'absolute',
                left: benchLaptopLeft,
                top: benchLaptopTop,
              }}
            >
              <LaptopRig
                width={SERVICE_BENCH_LAPTOP_POSE.width}
                screenMode="diagnostic-scan"
                heatIntensity={0}
                fanVibration={0}
                diagnosticProgress={diagnosticProgress}
                cpuScanProgress={cpuScanProgress}
                storageScanProgress={storageScanProgress}
                ambientTint="cool"
              />
            </div>
          </ServiceBenchStage>
        </div>
      </div>

      {/* JUDUL PEMBUKA SCREEN-SPACE (top: 255px, pudar halus saat zoom-in laptop) */}
      <OpeningTitleOverlay />

      {/* SUBTITLE DINAMIS PER FRASA PENDEK (bottom: 260px, aktif ikut ep4-scene1-words.json) */}
      <PhraseSubtitle
        phrases={SCENE1_PHRASES}
        bottomOffset={SERVIS_SAFE_ZONE.subtitleBottom}
      />
    </AbsoluteFill>
  );
};

export default Scene1HookDiagnosa;
