import React from 'react';
import { CheckCircle2, WifiOff } from 'lucide-react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  Series,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import { SceneEndHeadline, SceneHeadlineSpec } from '../09-cctv/components/SceneEndHeadline';
import { Scene1JadwalSholatMasjid } from './Scene1JadwalSholatMasjid';
import { Scene2JadwalSholatMasjid } from './Scene2JadwalSholatMasjid';
import { Scene3JadwalSholatMasjid } from './Scene3JadwalSholatMasjid';
import { Scene4JadwalSholatMasjid } from './Scene4JadwalSholatMasjid';
import { Scene5JadwalSholatMasjid } from './Scene5JadwalSholatMasjid';
import {
  MASJID_FONTS as F,
  MASJID_FULL_BGM,
  MASJID_FULL_DURATION,
  MASJID_PALETTE as P,
  MASJID_S1_DURATION,
  MASJID_S2_DURATION,
  MASJID_S3_DURATION,
  MASJID_S4_DURATION,
  MASJID_S5_DURATION,
} from './timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const S1_EXIT_FRAMES = 14;
const S2_EXIT_FRAMES = 14;

const S1_END_HEADLINE_SPEC: SceneHeadlineSpec = {
  top: 224,
  startFrame: 0,
  secondFrame: 0,
  line1Text: 'Tanpa internet,',
  line1Size: 78,
  line1LetterSpacing: -1.6,
  line1Color: P.navyDeep,
  line1Shadow:
    '0 4px 24px rgba(255, 252, 245, 0.96), 0 1px 6px rgba(255, 255, 255, 0.92)',
  line2Text: 'tetap jalan',
  line2Size: 90,
  line2LineHeight: 1.05,
  line2LetterSpacing: -2.0,
  line2Color: P.orangeDeep,
  line2Shadow:
    '0 4px 24px rgba(255, 252, 245, 0.96), 0 2px 10px rgba(255, 255, 255, 0.88)',
  barWidth: 164,
  barStartColor: P.emerald,
};

const S1InternetOffBadgeExit: React.FC<{ exitFrames: number }> = ({ exitFrames }) => {
  const frame = useCurrentFrame();
  const exitT = interpolate(frame, [0, exitFrames], [1, 0], {
    ...clamp,
    easing: Easing.in(Easing.cubic),
  });
  if (exitT <= 0.01) return null;

  return (
    <div
      style={{
        position: 'absolute',
        top: 562,
        right: 68,
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        padding: '15px 26px',
        borderRadius: 999,
        backgroundColor: 'rgba(11, 22, 44, 0.92)',
        border: '3px solid #EF4444',
        boxShadow:
          '0 12px 30px rgba(11, 22, 44, 0.26), 0 0 0 4px rgba(239, 68, 68, 0.16)',
        opacity: exitT,
        scale: `${0.94 + 0.06 * exitT}`,
        translate: `0px ${(1 - exitT) * -14}px`,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          width: 44,
          height: 44,
          borderRadius: 999,
          backgroundColor: 'rgba(239, 68, 68, 0.2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <WifiOff size={25} color="#FCA5A5" strokeWidth={2.6} />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.12 }}>
        <span
          style={{
            fontFamily: F.heading,
            fontWeight: 800,
            fontSize: 28,
            letterSpacing: -0.4,
            color: P.white,
          }}
        >
          Internet Mati
        </span>
      </div>
      <div
        style={{
          width: 12,
          height: 12,
          borderRadius: 999,
          backgroundColor: '#EF4444',
          marginLeft: 2,
        }}
      />
    </div>
  );
};

const S2NoAppBadgeExit: React.FC<{ exitFrames: number }> = ({ exitFrames }) => {
  const frame = useCurrentFrame();
  const exitT = interpolate(frame, [0, exitFrames], [1, 0], {
    ...clamp,
    easing: Easing.in(Easing.cubic),
  });
  if (exitT <= 0.01) return null;

  return (
    <div
      style={{
        position: 'absolute',
        top: 146,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '14px 28px',
          borderRadius: 999,
          backgroundColor: 'rgba(11, 22, 44, 0.92)',
          border: '2.5px solid #34D399',
          boxShadow: '0 10px 26px rgba(11, 22, 44, 0.22)',
          opacity: exitT,
          scale: `${0.94 + 0.06 * exitT}`,
          translate: `0px ${(1 - exitT) * -12}px`,
        }}
      >
        <CheckCircle2 size={26} color="#34D399" strokeWidth={2.5} />
        <span
          style={{
            fontFamily: F.heading,
            fontWeight: 700,
            fontSize: 28,
            letterSpacing: -0.3,
            color: P.white,
          }}
        >
          Tanpa pasang aplikasi tambahan
        </span>
      </div>
    </div>
  );
};

export const JadwalSholatMasjidFull: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: P.ivoryWall, overflow: 'hidden' }}>
      <Audio
        src={staticFile(MASJID_FULL_BGM)}
        loop
        volume={(f) => {
          const fadeIn = Math.min(1, f / 45);
          const fadeOut = Math.min(
            1,
            Math.max(0, MASJID_FULL_DURATION - f) / 90
          );
          return 0.055 * fadeIn * fadeOut;
        }}
      />

      <Series>
        <Series.Sequence durationInFrames={MASJID_S1_DURATION}>
          <Scene1JadwalSholatMasjid />
        </Series.Sequence>

        <Series.Sequence durationInFrames={MASJID_S2_DURATION}>
          <Scene2JadwalSholatMasjid />
        </Series.Sequence>

        <Series.Sequence durationInFrames={MASJID_S3_DURATION}>
          <Scene3JadwalSholatMasjid />
        </Series.Sequence>

        <Series.Sequence durationInFrames={MASJID_S4_DURATION}>
          <Scene4JadwalSholatMasjid />
        </Series.Sequence>

        <Series.Sequence durationInFrames={MASJID_S5_DURATION}>
          <Scene5JadwalSholatMasjid />
        </Series.Sequence>
      </Series>

      <Sequence
        from={MASJID_S1_DURATION}
        durationInFrames={S1_EXIT_FRAMES + 1}
      >
        <SceneEndHeadline
          spec={S1_END_HEADLINE_SPEC}
          mode="exit"
          exitFrames={S1_EXIT_FRAMES}
        />
        <S1InternetOffBadgeExit exitFrames={S1_EXIT_FRAMES} />
      </Sequence>

      <Sequence
        from={MASJID_S1_DURATION + MASJID_S2_DURATION}
        durationInFrames={S2_EXIT_FRAMES + 1}
      >
        <S2NoAppBadgeExit exitFrames={S2_EXIT_FRAMES} />
      </Sequence>
    </AbsoluteFill>
  );
};
