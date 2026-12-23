import React, { useEffect } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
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
import { BottomSubtitleBar, SfxCue } from '../../lib/motion-craft';
import {
  FONTS,
  PALETTE,
  PC_VS_TAB_HEIGHT,
  PC_VS_TAB_WIDTH,
  SUBTITLE_PRESET,
  Vec3,
} from './constants';
import { DeskArena3D } from './HardwareModels';
import { VsScoreboardScene2Gantry3D } from './Scene2Models';
import {
  BackgroundQueue3D,
  CostScale3D,
  PcKasirScene4Rig3D,
  TabletPosScene4Rig3D,
} from './scene4Models';
import {
  PC_VS_TAB_S4_DURATION,
  PC_VS_TAB_S4_VO_PATH,
  SCENE4_BEATS,
  SCENE4_START_STATE,
  SCENE4_WORDS,
} from './scene4Constants';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

function lerpVec3(a: Vec3, b: Vec3, t: number): Vec3 {
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ];
}

function sampleCamera(frame: number): { pos: Vec3; target: Vec3 } {
  const keys: { f: number; pos: Vec3; target: Vec3 }[] = [
    { f: 0, pos: SCENE4_START_STATE.cameraPos, target: SCENE4_START_STATE.target },
    { f: 58, pos: [0.16, 1.92, 5.42], target: [0, 1.24, 0.08] },
    { f: 112, pos: [1.74, 1.62, 3.68], target: [0.24, 1.18, 0.16] },
    { f: 162, pos: [1.44, 1.52, 3.32], target: [0.14, 1.16, 0.2] },
    { f: 204, pos: [1.34, 1.5, 3.24], target: [0.1, 1.15, 0.2] },
    { f: 248, pos: [-1.68, 1.66, 3.74], target: [-0.18, 1.2, -0.08] },
    { f: 288, pos: [-1.52, 1.68, 3.92], target: [-0.14, 1.22, -0.08] },
    { f: 332, pos: [0, 2.08, 5.75], target: [0, 1.48, -0.04] },
    { f: 374, pos: [0, 2.06, 5.82], target: [0, 1.44, -0.04] },
    { f: 422, pos: [0, 1.96, 5.88], target: [0, 1.26, -0.02] },
    { f: PC_VS_TAB_S4_DURATION, pos: [0, 1.96, 5.88], target: [0, 1.26, -0.02] },
  ];

  if (frame <= keys[0].f) return { pos: keys[0].pos, target: keys[0].target };
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (frame <= b.f) {
      const t = interpolate(frame, [a.f, b.f], [0, 1], {
        ...clamp,
        easing: Easing.inOut(Easing.cubic),
      });
      return {
        pos: lerpVec3(a.pos, b.pos, t),
        target: lerpVec3(a.target, b.target, t),
      };
    }
  }
  const last = keys[keys.length - 1];
  return { pos: last.pos, target: last.target };
}

const CameraDriver: React.FC<{ frame: number }> = ({ frame }) => {
  const { camera } = useThree();
  const { pos, target } = sampleCamera(frame);
  const [px, py, pz] = pos;
  const [tx, ty, tz] = target;
  useEffect(() => {
    camera.position.set(px, py, pz);
    camera.lookAt(tx, ty, tz);
    camera.updateMatrixWorld();
  }, [camera, px, py, pz, tx, ty, tz]);
  camera.position.set(px, py, pz);
  camera.lookAt(tx, ty, tz);
  return null;
};

const SceneWorld: React.FC<{ frame: number }> = ({ frame }) => {
  const inCoexist = frame >= SCENE4_BEATS.coexistStart;
  const pcScore = 4 + (frame >= SCENE4_BEATS.pcScore ? 1 : 0);
  const tabScore = 3;

  let flashSide: 'none' | 'pc' | 'tab' = 'none';
  let flashStrength = 0;
  if (frame >= SCENE4_BEATS.pcScore && frame < SCENE4_BEATS.pcScore + 24) {
    flashSide = 'pc';
    flashStrength = interpolate(
      frame,
      [SCENE4_BEATS.pcScore, SCENE4_BEATS.pcScore + 5, SCENE4_BEATS.pcScore + 24],
      [0, 1, 0],
      clamp
    );
  }

  const doneRounds = frame >= SCENE4_BEATS.pcScore ? 5 : 4;
  const subLabel =
    frame >= SCENE4_BEATS.finalScoreIn
      ? 'SKOR AKHIR • 5 - 3'
      : frame >= SCENE4_BEATS.pcScore
      ? 'RONDE 5 • PC HEMAT'
      : 'RONDE 5 • BIAYA TOTAL';

  const scaleDeploy =
    interpolate(frame, [SCENE4_BEATS.scaleIn, SCENE4_BEATS.scaleIn + 22], [0, 1], {
      ...clamp,
      easing: Easing.out(Easing.back(1.1)),
    }) *
    interpolate(
      frame,
      [SCENE4_BEATS.coexistStart - 8, SCENE4_BEATS.coexistStart + 18],
      [1, 0],
      clamp
    );

  const spreadT =
    interpolate(frame, [SCENE4_BEATS.scaleIn, SCENE4_BEATS.scaleIn + 22], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.cubic),
    }) *
    interpolate(
      frame,
      [SCENE4_BEATS.coexistStart - 6, SCENE4_BEATS.coexistStart + 24],
      [1, 0],
      clamp
    );

  const coexistT = interpolate(
    frame,
    [SCENE4_BEATS.coexistStart, SCENE4_BEATS.coexistSettle],
    [0, 1],
    { ...clamp, easing: Easing.inOut(Easing.cubic) }
  );

  const pcOffsetX = spreadT * -0.08 + coexistT * 0.16;
  const tabOffsetX = spreadT * 0.08 + coexistT * -0.18;

  const year =
    frame >= SCENE4_BEATS.year4
      ? 4
      : frame >= SCENE4_BEATS.year3
      ? 3
      : frame >= SCENE4_BEATS.year2
      ? 2
      : 1;

  const flipBeats = [SCENE4_BEATS.year2, SCENE4_BEATS.year3, SCENE4_BEATS.year4];
  let yearFlipPulse = 0;
  for (const fb of flipBeats) {
    if (frame >= fb && frame < fb + 12) {
      yearFlipPulse = interpolate(frame, [fb, fb + 4, fb + 12], [0, 1, 0], clamp);
    }
  }

  const drop2 = interpolate(frame, [SCENE4_BEATS.year2, SCENE4_BEATS.year2 + 16], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.bounce),
  });
  const drop3 = interpolate(frame, [SCENE4_BEATS.year3, SCENE4_BEATS.year3 + 16], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.bounce),
  });
  const drop4 = interpolate(frame, [SCENE4_BEATS.year4, SCENE4_BEATS.year4 + 16], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.bounce),
  });
  const tabletDrops =
    (frame >= SCENE4_BEATS.year2 ? 1 : 0) +
    (frame >= SCENE4_BEATS.year3 ? 1 : 0) +
    (frame >= SCENE4_BEATS.year4 ? 1 : 0);

  const pcDrop1 = interpolate(frame, [SCENE4_BEATS.pcPart1, SCENE4_BEATS.pcPart1 + 14], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const pcDrop2 = interpolate(frame, [SCENE4_BEATS.pcPart2, SCENE4_BEATS.pcPart2 + 14], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const pcDrops =
    (frame >= SCENE4_BEATS.pcPart1 ? 1 : 0) + (frame >= SCENE4_BEATS.pcPart2 ? 1 : 0);

  const pcWeight = 1.6 + pcDrop1 * 0.14 + pcDrop2 * 0.14;
  const tabWeight = 0.65 + drop2 * 0.78 + drop3 * 0.78 + drop4 * 0.78;
  const tiltAngle = clampTilt((pcWeight - tabWeight) * 0.19);

  const queueVisible =
    interpolate(frame, [SCENE4_BEATS.queueIn, SCENE4_BEATS.queueIn + 18], [0, 1], {
      ...clamp,
      easing: Easing.out(Easing.cubic),
    }) *
    interpolate(
      frame,
      [SCENE4_BEATS.finalScoreIn, SCENE4_BEATS.finalScoreIn + 22],
      [1, 0],
      clamp
    );

  const pcBadgeLift = inCoexist
    ? interpolate(frame, [SCENE4_BEATS.coexistStart + 14, SCENE4_BEATS.coexistStart + 30], [0, 1], clamp)
    : interpolate(frame, [SCENE4_BEATS.pcStableStart, SCENE4_BEATS.pcStableStart + 14], [0, 1], clamp) *
      interpolate(frame, [SCENE4_BEATS.finalScoreIn, SCENE4_BEATS.finalScoreIn + 14], [1, 0], clamp);

  const pcBadgeText: [string, string] = inCoexist
    ? ['TRANSAKSI RAMAI', 'PILIH PC KASIR']
    : ['PER BAGIAN', 'LEBIH HEMAT'];

  const tabBadgeLift = inCoexist
    ? interpolate(frame, [SCENE4_BEATS.coexistStart + 14, SCENE4_BEATS.coexistStart + 30], [0, 1], clamp)
    : interpolate(frame, [SCENE4_BEATS.tabletLightStart, SCENE4_BEATS.tabletLightStart + 12], [0, 1], clamp) *
      interpolate(frame, [SCENE4_BEATS.pcStableStart - 4, SCENE4_BEATS.pcStableStart + 10], [1, 0], clamp);

  const tabBadgeText: [string, string] = inCoexist
    ? ['OUTLET RINGKAS', 'PILIH TABLET POS']
    : year >= 2
    ? [`GANTI UNIT x${year}`, 'BIAYA MENUMPUK']
    : ['AWAL MURAH', 'RINGAN DI DEPAN'];

  const rigPhase: 'cost' | 'coexist' = inCoexist ? 'coexist' : 'cost';

  return (
    <>
      <color attach="background" args={[PALETTE.concreteLight]} />
      <hemisphereLight args={['#F4F7FA', '#94A3B8', 1.25]} />
      <directionalLight
        position={[3.4, 5.8, 4.4]}
        intensity={1.65}
        color="#FFFFFF"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-3.5}
        shadow-camera-right={3.5}
        shadow-camera-top={3.5}
        shadow-camera-bottom={-1}
        shadow-camera-near={1}
        shadow-camera-far={16}
        shadow-bias={-0.0005}
      />
      <directionalLight position={[-0.6, 2.4, 6.2]} intensity={0.62} color="#E2E8F0" />
      <directionalLight position={[-3.2, 3.0, -2.5]} intensity={0.58} color="#CBD5E1" />

      <CameraDriver frame={frame} />
      <DeskArena3D />
      <BackgroundQueue3D visible={queueVisible} frame={frame} />
      <CostScale3D
        deploy={scaleDeploy}
        tiltAngle={tiltAngle}
        year={year}
        tabletDrops={tabletDrops}
        pcDrops={pcDrops}
        yearFlipPulse={yearFlipPulse}
        leftDropProgress={[pcDrop1, pcDrop2]}
        rightDropProgress={[drop2, drop3, drop4]}
      />
      <PcKasirScene4Rig3D
        offsetX={pcOffsetX}
        phase={rigPhase}
        badgeText={pcBadgeText}
        badgeLift={pcBadgeLift}
      />
      <TabletPosScene4Rig3D
        offsetX={tabOffsetX}
        phase={rigPhase}
        badgeText={tabBadgeText}
        badgeLift={tabBadgeLift}
        accentBadge={!inCoexist && year >= 2}
      />
      <VsScoreboardScene2Gantry3D
        pcScore={pcScore}
        tabScore={tabScore}
        activeRound={5}
        doneRounds={doneRounds}
        subLabel={subLabel}
        flashSide={flashSide}
        flashStrength={flashStrength}
      />
    </>
  );
};

function clampTilt(val: number): number {
  return Math.max(-0.24, Math.min(0.22, val));
}

export const Scene4Round5Conclusion: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pcScore = 4 + (frame >= SCENE4_BEATS.pcScore ? 1 : 0);
  const tabScore = 3;
  const showFinalHud = frame >= SCENE4_BEATS.finalScoreIn;
  const inCoexist = frame >= SCENE4_BEATS.coexistStart;

  const finalPop = spring({
    frame: Math.max(0, frame - SCENE4_BEATS.finalScoreIn),
    fps,
    config: { damping: 16, stiffness: 180, mass: 0.8 },
    durationInFrames: 20,
  });

  const coexistPill = interpolate(
    frame,
    [SCENE4_BEATS.coexistSettle - 10, SCENE4_BEATS.coexistSettle + 8],
    [0, 1],
    clamp
  );

  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.concreteLight }}>
      <Audio src={staticFile(PC_VS_TAB_S4_VO_PATH)} volume={1} />

      <SfxCue frame={SCENE4_BEATS.r5Start} sfx="transition-swipe" volume={0.22} />
      <SfxCue frame={SCENE4_BEATS.scaleIn} sfx="pop-in" volume={0.25} />
      <SfxCue frame={SCENE4_BEATS.year2} sfx="pop-drop" volume={0.26} />
      <SfxCue frame={SCENE4_BEATS.year3} sfx="pop-drop" volume={0.26} />
      <SfxCue frame={SCENE4_BEATS.year4} sfx="impact-soft" volume={0.28} />
      <SfxCue frame={SCENE4_BEATS.pcPart1} sfx="click-soft" volume={0.22} />
      <SfxCue frame={SCENE4_BEATS.pcPart2} sfx="click-soft" volume={0.22} />
      <SfxCue frame={SCENE4_BEATS.pcScore} sfx="confirm-chime" volume={0.32} />
      <SfxCue frame={SCENE4_BEATS.finalScoreIn} sfx="confirm-glass" volume={0.3} />
      <SfxCue frame={SCENE4_BEATS.coexistStart} sfx="transition-whoosh-soft" volume={0.24} />
      <SfxCue frame={SCENE4_BEATS.coexistSettle} sfx="confirm-chime" volume={0.28} />

      <ThreeCanvas
        width={PC_VS_TAB_WIDTH}
        height={PC_VS_TAB_HEIGHT}
        shadows="percentage"
        camera={{
          fov: SCENE4_START_STATE.fov,
          near: 0.1,
          far: 40,
          position: SCENE4_START_STATE.cameraPos,
        }}
        style={{ width: '100%', height: '100%' }}
      >
        <SceneWorld frame={frame} />
      </ThreeCanvas>

      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 490,
          background:
            'linear-gradient(to top, rgba(22, 29, 40, 0.82) 0%, rgba(22, 29, 40, 0.56) 52%, rgba(22, 29, 40, 0) 100%)',
          pointerEvents: 'none',
        }}
      />

      <div
        style={{
          position: 'absolute',
          top: 226,
          left: 72,
          right: 72,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          pointerEvents: 'none',
        }}
      >
        {!showFinalHud ? (
          <>
            <div
              style={{
                fontFamily: FONTS.body,
                fontSize: 22,
                fontWeight: 700,
                letterSpacing: 3.2,
                color: PALETTE.slateMid,
                marginBottom: 8,
              }}
            >
              {`MOHEF TECH • SKOR ${pcScore} - ${tabScore}`}
            </div>
            <div
              style={{
                fontFamily: FONTS.display,
                fontSize: 92,
                fontWeight: 700,
                lineHeight: 0.96,
                letterSpacing: 1.5,
                color: PALETTE.slateDeep,
              }}
            >
              {'RONDE 5 '}
              <span style={{ color: PALETTE.accent }}>BIAYA TOTAL</span>
            </div>
            <div
              style={{
                marginTop: 12,
                width: 84,
                height: 5,
                backgroundColor: PALETTE.accent,
              }}
            />
          </>
        ) : (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              transform: `scale(${0.92 + 0.08 * finalPop})`,
              opacity: Math.min(1, finalPop * 1.4),
            }}
          >
            <div
              style={{
                fontFamily: FONTS.body,
                fontSize: 22,
                fontWeight: 700,
                letterSpacing: 3.4,
                color: PALETTE.slateMid,
                marginBottom: 10,
              }}
            >
              MOHEF TECH • SKOR AKHIR
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 28,
                padding: '16px 36px',
                backgroundColor: PALETTE.slateDeep,
                border: `3px solid ${PALETTE.aluminum}`,
                boxShadow: '0 14px 32px rgba(27, 36, 50, 0.22)',
              }}
            >
              <div style={{ textAlign: 'center' }}>
                <div
                  style={{
                    fontFamily: FONTS.body,
                    fontSize: 18,
                    fontWeight: 700,
                    letterSpacing: 2,
                    color: PALETTE.aluminumLight,
                  }}
                >
                  PC KASIR
                </div>
                <div
                  style={{
                    fontFamily: FONTS.num,
                    fontSize: 84,
                    fontWeight: 700,
                    lineHeight: 0.95,
                    color: PALETTE.white,
                  }}
                >
                  5
                </div>
              </div>

              <div
                style={{
                  fontFamily: FONTS.display,
                  fontSize: 54,
                  fontWeight: 700,
                  color: PALETTE.accentBright,
                }}
              >
                —
              </div>

              <div style={{ textAlign: 'center' }}>
                <div
                  style={{
                    fontFamily: FONTS.body,
                    fontSize: 18,
                    fontWeight: 700,
                    letterSpacing: 2,
                    color: PALETTE.aluminumLight,
                  }}
                >
                  TABLET POS
                </div>
                <div
                  style={{
                    fontFamily: FONTS.num,
                    fontSize: 84,
                    fontWeight: 700,
                    lineHeight: 0.95,
                    color: PALETTE.white,
                  }}
                >
                  3
                </div>
              </div>
            </div>

            {inCoexist && coexistPill > 0.02 && (
              <div
                style={{
                  marginTop: 14,
                  padding: '8px 22px',
                  backgroundColor: PALETTE.accent,
                  color: PALETTE.white,
                  fontFamily: FONTS.body,
                  fontSize: 22,
                  fontWeight: 700,
                  letterSpacing: 2.2,
                  opacity: coexistPill,
                }}
              >
                PILIH YANG COCOK SAMA RITME USAHAMU
              </div>
            )}
          </div>
        )}
      </div>

      <BottomSubtitleBar
        words={SCENE4_WORDS}
        stylePreset={SUBTITLE_PRESET}
        fontSize={40}
        bottomOffset={316}
        maxWordsPerLine={6}
      />
    </AbsoluteFill>
  );
};
