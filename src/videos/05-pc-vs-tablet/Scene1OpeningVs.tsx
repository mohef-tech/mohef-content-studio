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
  PC_VS_TAB_S1_DURATION,
  PC_VS_TAB_VO_PATH,
  PC_VS_TAB_WIDTH,
  SCENE1_BEATS,
  SCENE1_END_STATE,
  SCENE1_WORDS,
  SUBTITLE_PRESET,
  Vec3,
} from './constants';
import {
  DeskArena3D,
  PcKasirRig3D,
  TabletPosRig3D,
  VsScoreboardGantry3D,
} from './HardwareModels';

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
    { f: 0, pos: [0, 2.18, 6.98], target: [0, 1.32, 0] },
    { f: 44, pos: [0.5, 1.84, 4.95], target: [0.56, 1.12, 0.04] },
    { f: 78, pos: [0.52, 1.84, 4.88], target: [0.58, 1.12, 0.04] },
    { f: 118, pos: [0.02, 2.02, 6.22], target: [0, 1.44, -0.05] },
    { f: 158, pos: [0, 2.0, 6.14], target: [0, 1.42, -0.05] },
    { f: 192, pos: [-0.54, 1.86, 5.02], target: [-0.62, 1.18, -0.04] },
    { f: 224, pos: [-0.56, 1.86, 4.94], target: [-0.64, 1.18, -0.04] },
    { f: 274, pos: [0, 2.12, 6.86], target: [0, 1.32, -0.04] },
    {
      f: PC_VS_TAB_S1_DURATION,
      pos: SCENE1_END_STATE.cameraPos,
      target: SCENE1_END_STATE.target,
    },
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

const SceneWorld: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const vsScale = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 210, mass: 0.75 },
    durationInFrames: 16,
  });

  const tabletBadgeIn = interpolate(
    frame,
    [SCENE1_BEATS.tabletBadge, SCENE1_BEATS.tabletBadge + 12],
    [0, 1],
    { ...clamp, easing: Easing.out(Easing.cubic) }
  );
  const tabletBadgeOut = interpolate(frame, [88, 102], [1, 0], clamp);
  const tabletBadgeLift = tabletBadgeIn * tabletBadgeOut;

  const tabletHighlight = frame >= 10 && frame <= 92;
  const tabletTiltPulse = interpolate(frame, [16, 46, 86], [0, 1, 0], clamp);

  const qIn = interpolate(
    frame,
    [SCENE1_BEATS.questionIn, SCENE1_BEATS.questionPeak],
    [0, 1],
    { ...clamp, easing: Easing.out(Easing.cubic) }
  );
  const qOut = interpolate(frame, [160, 178], [1, 0], {
    ...clamp,
    easing: Easing.in(Easing.cubic),
  });
  const questionProgress = qIn * qOut;

  const pcActive = frame >= SCENE1_BEATS.pcFocus;
  const pcBadgeIn = interpolate(
    frame,
    [SCENE1_BEATS.pcBadge, SCENE1_BEATS.pcBadge + 12],
    [0, 1],
    { ...clamp, easing: Easing.out(Easing.cubic) }
  );
  const pcBadgeOut = interpolate(frame, [232, 246], [1, 0], clamp);
  const pcBadgeLift = pcBadgeIn * pcBadgeOut;
  const receiptOut = interpolate(frame, [186, 226], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

  let litRounds = 0;
  for (let i = 0; i < 5; i++) {
    if (frame >= SCENE1_BEATS.pipStart + i * SCENE1_BEATS.pipStep) litRounds = i + 1;
  }
  const subLabel = litRounds > 0 ? '5 RONDE • SIAP MULAI' : 'RONDE 0 / 5';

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
      <PcKasirRig3D active={pcActive} receiptOut={receiptOut} badgeLift={pcBadgeLift} />
      <TabletPosRig3D
        highlight={tabletHighlight}
        badgeLift={tabletBadgeLift}
        tiltPulse={tabletTiltPulse}
      />
      <VsScoreboardGantry3D
        vsScale={0.82 + 0.18 * vsScale}
        questionProgress={questionProgress}
        litRounds={litRounds}
        subLabel={subLabel}
        frame={frame}
      />
    </>
  );
};

export const Scene1OpeningVs: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleIn = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 190 },
    durationInFrames: 18,
  });

  const roundStripIn = interpolate(frame, [252, 266], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.concreteLight }}>
      <Audio src={staticFile(PC_VS_TAB_VO_PATH)} volume={1} />

      <SfxCue frame={2} sfx="impact-soft" volume={0.22} />
      <SfxCue frame={SCENE1_BEATS.tabletBadge} sfx="click-soft" volume={0.26} />
      <SfxCue frame={SCENE1_BEATS.questionIn} sfx="pop-in" volume={0.24} />
      <SfxCue frame={SCENE1_BEATS.pcFocus} sfx="transition-whoosh-soft" volume={0.24} />
      <SfxCue frame={SCENE1_BEATS.pcBadge} sfx="confirm-glass" volume={0.2} />
      {[0, 1, 2, 3, 4].map((i) => (
        <SfxCue
          key={i}
          frame={SCENE1_BEATS.pipStart + i * SCENE1_BEATS.pipStep}
          sfx="tick-soft"
          volume={0.24}
        />
      ))}

      <ThreeCanvas
        width={PC_VS_TAB_WIDTH}
        height={PC_VS_TAB_HEIGHT}
        shadows="percentage"
        camera={{ fov: SCENE1_END_STATE.fov, near: 0.1, far: 40, position: [0, 2.18, 6.98] }}
        style={{ width: '100%', height: '100%' }}
      >
        <SceneWorld frame={frame} fps={fps} />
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
          opacity: 0.92 + 0.08 * titleIn,
          transform: `translate3d(0, ${(1 - titleIn) * 10}px, 0)`,
        }}
      >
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
          MOHEF TECH • ADU 5 RONDE
        </div>
        <div
          style={{
            fontFamily: FONTS.display,
            fontSize: 98,
            fontWeight: 700,
            lineHeight: 0.96,
            letterSpacing: 1.5,
            color: PALETTE.slateDeep,
          }}
        >
          PC KASIR{' '}
          <span style={{ color: PALETTE.accent }}>vs</span>{' '}
          TABLET POS
        </div>
        <div
          style={{
            marginTop: 12,
            width: 84,
            height: 5,
            backgroundColor: PALETTE.accent,
          }}
        />
        {roundStripIn > 0.01 && (
          <div
            style={{
              marginTop: 18,
              padding: '8px 20px',
              backgroundColor: PALETTE.slateDeep,
              color: PALETTE.white,
              fontFamily: FONTS.body,
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: 2.2,
              opacity: roundStripIn,
              transform: `translate3d(0, ${(1 - roundStripIn) * 10}px, 0)`,
            }}
          >
            SKOR 0 - 0 • MASUK RONDE 1
          </div>
        )}
      </div>

      <BottomSubtitleBar
        words={SCENE1_WORDS}
        stylePreset={SUBTITLE_PRESET}
        fontSize={40}
        bottomOffset={316}
        maxWordsPerLine={6}
      />
    </AbsoluteFill>
  );
};
