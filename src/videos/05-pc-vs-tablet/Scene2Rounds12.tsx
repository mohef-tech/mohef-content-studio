import React, { useEffect } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import { BottomSubtitleBar, SfxCue } from '../../lib/motion-craft';
import {
  FONTS,
  PALETTE,
  PC_VS_TAB_HEIGHT,
  PC_VS_TAB_WIDTH,
  SCENE1_END_STATE,
  SUBTITLE_PRESET,
  Vec3,
} from './constants';
import { DeskArena3D } from './HardwareModels';
import {
  PcKasirScene2Rig3D,
  QueueLane3D,
  TabletPosScene2Rig3D,
  VsScoreboardScene2Gantry3D,
} from './Scene2Models';
import {
  PC_VS_TAB_S2_DURATION,
  PC_VS_TAB_S2_VO_PATH,
  SCENE2_BEATS,
  SCENE2_END_STATE,
  SCENE2_WORDS,
} from './scene2Constants';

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
    { f: 0, pos: SCENE1_END_STATE.cameraPos, target: SCENE1_END_STATE.target },
    { f: 56, pos: [0, 2.02, 6.24], target: [0, 1.32, -0.04] },
    { f: 112, pos: [-0.56, 1.98, 5.42], target: [-0.72, 1.04, 0.42] },
    { f: 176, pos: [-0.62, 1.82, 4.65], target: [-0.74, 1.08, 0.22] },
    { f: 242, pos: [-0.58, 1.88, 4.92], target: [-0.7, 1.12, 0.14] },
    { f: 274, pos: [-0.14, 2.02, 6.18], target: [-0.08, 1.36, -0.04] },
    { f: 314, pos: [0.58, 1.88, 4.92], target: [0.64, 1.04, 0.28] },
    { f: 356, pos: [0.58, 1.86, 4.78], target: [0.64, 1.04, 0.26] },
    { f: 388, pos: [0, 2.04, 6.4], target: [0, 1.36, -0.04] },
    { f: 454, pos: [0, 2.02, 6.28], target: [0, 1.36, -0.04] },
    { f: 492, pos: [-0.56, 1.56, 2.52], target: [-0.66, 1.24, -0.08] },
    { f: 520, pos: [-0.54, 1.56, 2.48], target: [-0.66, 1.24, -0.08] },
    { f: 540, pos: [0.16, 1.92, 5.38], target: [0.18, 1.22, 0.2] },
    { f: 576, pos: [0.76, 1.72, 4.22], target: [0.84, 0.88, 0.94] },
    { f: 604, pos: [0.78, 1.74, 4.28], target: [0.84, 0.9, 0.94] },
    { f: 632, pos: SCENE2_END_STATE.cameraPos, target: SCENE2_END_STATE.target },
    { f: PC_VS_TAB_S2_DURATION, pos: SCENE2_END_STATE.cameraPos, target: SCENE2_END_STATE.target },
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
  const inRound2 = frame >= SCENE2_BEATS.r2Start;

  const pcScore =
    (frame >= SCENE2_BEATS.r1PcScore ? 1 : 0) + (frame >= SCENE2_BEATS.r2PcScore ? 1 : 0);
  const tabScore =
    (frame >= SCENE2_BEATS.r1TabScore ? 1 : 0) + (frame >= SCENE2_BEATS.r2TabScore ? 1 : 0);

  let flashSide: 'none' | 'pc' | 'tab' = 'none';
  let flashStrength = 0;
  const flashes: { f: number; side: 'pc' | 'tab' }[] = [
    { f: SCENE2_BEATS.r1PcScore, side: 'pc' },
    { f: SCENE2_BEATS.r1TabScore, side: 'tab' },
    { f: SCENE2_BEATS.r2PcScore, side: 'pc' },
    { f: SCENE2_BEATS.r2TabScore, side: 'tab' },
  ];
  for (const fl of flashes) {
    if (frame >= fl.f && frame < fl.f + 22) {
      flashSide = fl.side;
      flashStrength = interpolate(frame, [fl.f, fl.f + 4, fl.f + 22], [0, 1, 0], clamp);
    }
  }

  const activeRound = inRound2 ? 2 : 1;
  const doneRounds =
    frame >= SCENE2_BEATS.r2TabScore ? 2 : frame >= SCENE2_BEATS.r1TabScore ? 1 : 0;
  const subLabel =
    frame >= SCENE2_BEATS.closingHold
      ? 'RONDE 2 SELESAI • SERI'
      : inRound2
      ? 'RONDE 2 • LAYAR'
      : 'RONDE 1 • KECEPATAN';

  const queueVisible =
    interpolate(frame, [SCENE2_BEATS.r1QueueIn, SCENE2_BEATS.r1QueueIn + 14], [0, 1], {
      ...clamp,
      easing: Easing.out(Easing.cubic),
    }) * interpolate(frame, [268, 288], [1, 0], clamp);

  const queueAdvance = interpolate(
    frame,
    [SCENE2_BEATS.r1ScanStart, SCENE2_BEATS.r1PcScore - 4],
    [0, 3.4],
    { ...clamp, easing: Easing.inOut(Easing.quad) }
  );

  let scanCount = 0;
  let scanFlash = 0;
  for (let i = 0; i < 6; i++) {
    const sf = SCENE2_BEATS.r1ScanStart + i * SCENE2_BEATS.r1ScanStep;
    if (frame >= sf) scanCount = i + 1;
    if (frame >= sf && frame < sf + 6) {
      scanFlash = Math.max(scanFlash, interpolate(frame, [sf, sf + 2, sf + 6], [0, 1, 0], clamp));
    }
  }
  const scanSecs =
    scanCount === 0
      ? 0
      : Math.min(3, Math.ceil((frame - SCENE2_BEATS.r1ScanStart + 1) / 26));

  const pcMode: 'idle' | 'speed' | 'report' = inRound2 ? 'report' : 'speed';
  const reportStage = Math.round(
    interpolate(frame, [SCENE2_BEATS.r2PcReportIn, SCENE2_BEATS.r2PcReportIn + 30], [0, 5], clamp)
  );
  const typingActive = frame >= SCENE2_BEATS.r1KeyboardStart && frame <= SCENE2_BEATS.r1PcScore;
  const receiptOut = interpolate(
    frame,
    [SCENE2_BEATS.r1ReceiptStart, SCENE2_BEATS.r1PcScore],
    [0, 1],
    { ...clamp, easing: Easing.out(Easing.cubic) }
  );
  const pcBadgeLift =
    interpolate(frame, [SCENE2_BEATS.r1PcFocus + 8, SCENE2_BEATS.r1PcFocus + 22], [0, 1], {
      ...clamp,
      easing: Easing.out(Easing.cubic),
    }) * interpolate(frame, [SCENE2_BEATS.r1PcBadgeOut, SCENE2_BEATS.r1PcBadgeOut + 12], [1, 0], clamp);

  const wideFrameProgress =
    interpolate(frame, [SCENE2_BEATS.r2PcReportIn, SCENE2_BEATS.r2PcReportIn + 14], [0, 1], {
      ...clamp,
      easing: Easing.out(Easing.cubic),
    }) * interpolate(frame, [532, 546], [1, 0], clamp);

  const narrowProgress =
    interpolate(frame, [SCENE2_BEATS.r1TabNarrowIn, SCENE2_BEATS.r1TabNarrowIn + 16], [0, 1], {
      ...clamp,
      easing: Easing.out(Easing.cubic),
    }) * interpolate(frame, [388, 404], [1, 0], clamp);

  const calmCustomerVisible =
    interpolate(frame, [SCENE2_BEATS.r1TabFocus, SCENE2_BEATS.r1TabFocus + 16], [0, 1], {
      ...clamp,
      easing: Easing.out(Easing.cubic),
    }) * interpolate(frame, [388, 404], [1, 0], clamp);

  const tabStep =
    frame >= SCENE2_BEATS.r1TabTap2 ? 2 : frame >= SCENE2_BEATS.r1TabTap1 ? 1 : 0;
  let tapPulse = 0;
  for (const tf of [SCENE2_BEATS.r1TabTap1, SCENE2_BEATS.r1TabTap2]) {
    if (frame >= tf && frame < tf + 14) {
      tapPulse = interpolate(frame, [tf, tf + 14], [0, 1], clamp);
    }
  }

  const cafeTableVisible = interpolate(frame, [524, 546], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const liftProgress = interpolate(
    frame,
    [SCENE2_BEATS.r2TabLiftStart, SCENE2_BEATS.r2TabLand],
    [0, 1],
    { ...clamp, easing: Easing.inOut(Easing.cubic) }
  );

  const tabBadge1 =
    interpolate(frame, [SCENE2_BEATS.r1TabNarrowIn + 8, SCENE2_BEATS.r1TabNarrowIn + 20], [0, 1], {
      ...clamp,
      easing: Easing.out(Easing.cubic),
    }) * interpolate(frame, [382, 396], [1, 0], clamp);
  const tabBadge2 =
    interpolate(frame, [SCENE2_BEATS.r2TabLand - 6, SCENE2_BEATS.r2TabLand + 6], [0, 1], {
      ...clamp,
      easing: Easing.out(Easing.cubic),
    }) * interpolate(frame, [608, 622], [1, 0], clamp);
  const tabBadgeLift = inRound2 ? tabBadge2 : tabBadge1;
  const tabBadgeText: [string, string] = inRound2
    ? ['PORTABEL', 'MEJA PELANGGAN']
    : ['SANTAI', 'HEMAT TEMPAT'];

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
      <QueueLane3D visible={queueVisible} advance={queueAdvance} frame={frame} />
      <PcKasirScene2Rig3D
        mode={pcMode}
        scanCount={scanCount}
        scanSecs={scanSecs}
        scanFlash={scanFlash}
        reportStage={reportStage}
        typingActive={typingActive}
        receiptOut={receiptOut}
        badgeLift={pcBadgeLift}
        wideFrameProgress={wideFrameProgress}
        frame={frame}
      />
      <TabletPosScene2Rig3D
        mode={inRound2 ? 'portable' : 'calm'}
        tabStep={tabStep}
        tapPulse={tapPulse}
        narrowProgress={narrowProgress}
        liftProgress={liftProgress}
        calmCustomerVisible={calmCustomerVisible}
        cafeTableVisible={cafeTableVisible}
        badgeText={tabBadgeText}
        badgeLift={tabBadgeLift}
        frame={frame}
      />
      <VsScoreboardScene2Gantry3D
        pcScore={pcScore}
        tabScore={tabScore}
        activeRound={activeRound}
        doneRounds={doneRounds}
        subLabel={subLabel}
        flashSide={flashSide}
        flashStrength={flashStrength}
      />
    </>
  );
};

export const Scene2Rounds12: React.FC = () => {
  const frame = useCurrentFrame();
  const inRound2 = frame >= SCENE2_BEATS.r2Start;

  const pcScore =
    (frame >= SCENE2_BEATS.r1PcScore ? 1 : 0) + (frame >= SCENE2_BEATS.r2PcScore ? 1 : 0);
  const tabScore =
    (frame >= SCENE2_BEATS.r1TabScore ? 1 : 0) + (frame >= SCENE2_BEATS.r2TabScore ? 1 : 0);

  const closingPill = interpolate(frame, [SCENE2_BEATS.closingHold, SCENE2_BEATS.closingHold + 14], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const midRoundPill =
    interpolate(frame, [SCENE2_BEATS.r1BoardHold, SCENE2_BEATS.r1BoardHold + 10], [0, 1], clamp) *
    interpolate(frame, [SCENE2_BEATS.r2Start - 4, SCENE2_BEATS.r2Start + 8], [1, 0], clamp);

  const headerOpacity =
    frame < 380
      ? 1
      : frame < SCENE2_BEATS.r2Start
      ? interpolate(frame, [388, 400], [1, 0.35], clamp)
      : interpolate(frame, [SCENE2_BEATS.r2Start, SCENE2_BEATS.r2Start + 12], [0.35, 1], clamp);

  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.concreteLight }}>
      <Audio src={staticFile(PC_VS_TAB_S2_VO_PATH)} volume={1} />

      <SfxCue frame={SCENE2_BEATS.r1Start} sfx="transition-swipe" volume={0.22} />
      <SfxCue frame={SCENE2_BEATS.r1KeyboardStart} sfx="typing-loop" volume={0.22} durationInFrames={95} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <SfxCue
          key={i}
          frame={SCENE2_BEATS.r1ScanStart + i * SCENE2_BEATS.r1ScanStep}
          sfx={i % 2 === 0 ? 'o1' : 'o2'}
          volume={0.26}
          durationInFrames={16}
        />
      ))}
      <SfxCue frame={SCENE2_BEATS.r1PcScore} sfx="confirm-chime" volume={0.32} />
      <SfxCue frame={SCENE2_BEATS.r1TabFocus} sfx="transition-whoosh-soft" volume={0.22} />
      <SfxCue frame={SCENE2_BEATS.r1TabTap1} sfx="click-soft" volume={0.26} />
      <SfxCue frame={SCENE2_BEATS.r1TabTap2} sfx="click-soft" volume={0.26} />
      <SfxCue frame={SCENE2_BEATS.r1TabScore} sfx="confirm-glass" volume={0.3} />
      <SfxCue frame={SCENE2_BEATS.r2Start} sfx="transition-swipe" volume={0.24} />
      <SfxCue frame={SCENE2_BEATS.r2PcReportIn} sfx="data-reveal" volume={0.26} />
      <SfxCue frame={SCENE2_BEATS.r2PcScore} sfx="confirm-chime" volume={0.32} />
      <SfxCue frame={SCENE2_BEATS.r2TabLiftStart} sfx="transition-whoosh-soft" volume={0.24} />
      <SfxCue frame={SCENE2_BEATS.r2TabScore} sfx="confirm-glass" volume={0.32} />

      <ThreeCanvas
        width={PC_VS_TAB_WIDTH}
        height={PC_VS_TAB_HEIGHT}
        shadows="percentage"
        camera={{
          fov: SCENE1_END_STATE.fov,
          near: 0.1,
          far: 40,
          position: SCENE1_END_STATE.cameraPos,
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
          opacity: headerOpacity,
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
          {inRound2 ? 'RONDE 2 ' : 'RONDE 1 '}
          <span style={{ color: PALETTE.accent }}>
            {inRound2 ? 'LAYAR' : 'KECEPATAN'}
          </span>
        </div>
        <div
          style={{
            marginTop: 12,
            width: 84,
            height: 5,
            backgroundColor: PALETTE.accent,
          }}
        />
        {(midRoundPill > 0.01 || closingPill > 0.01) && (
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
              opacity: Math.max(midRoundPill, closingPill),
            }}
          >
            {inRound2 ? 'SKOR 2 - 2 • LANJUT RONDE 3' : 'SKOR 1 - 1 • MASUK RONDE 2'}
          </div>
        )}
      </div>

      <BottomSubtitleBar
        words={SCENE2_WORDS}
        stylePreset={SUBTITLE_PRESET}
        fontSize={40}
        bottomOffset={316}
        maxWordsPerLine={6}
      />
    </AbsoluteFill>
  );
};
