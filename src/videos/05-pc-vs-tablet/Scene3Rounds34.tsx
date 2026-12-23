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
  SUBTITLE_PRESET,
  Vec3,
} from './constants';
import { DeskArena3D } from './HardwareModels';
import { VsScoreboardScene2Gantry3D } from './Scene2Models';
import { SCENE2_END_STATE } from './scene2Constants';
import { PcKasirScene3Rig3D, TabletPosScene3Rig3D } from './Scene3Models';
import {
  PC_VS_TAB_S3_DURATION,
  PC_VS_TAB_S3_VO_PATH,
  SCENE3_BEATS,
  SCENE3_END_STATE,
  SCENE3_WORDS,
} from './scene3Constants';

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
    { f: 0, pos: SCENE2_END_STATE.cameraPos, target: SCENE2_END_STATE.target },
    { f: 52, pos: [0, 2.02, 6.22], target: [0, 1.32, -0.04] },
    { f: 112, pos: [-0.56, 1.72, 4.18], target: [-0.66, 1.06, -0.02] },
    { f: 156, pos: [-0.52, 1.66, 3.92], target: [-0.64, 1.06, 0.04] },
    { f: 184, pos: [0.58, 1.66, 3.74], target: [0.68, 1.04, 0.14] },
    { f: 238, pos: [0.62, 1.64, 3.68], target: [0.7, 1.04, 0.16] },
    { f: 266, pos: [0, 2.04, 6.4], target: [0, 1.36, -0.04] },
    { f: 318, pos: [0, 2.0, 6.18], target: [0, 1.34, -0.04] },
    { f: 350, pos: [0.62, 1.46, 1.52], target: [-0.94, 1.14, -0.06] },
    { f: 404, pos: [0.54, 1.44, 1.66], target: [-0.92, 1.16, -0.06] },
    { f: 418, pos: [0.36, 1.62, 2.62], target: [-0.12, 1.2, 0.02] },
    { f: 438, pos: [0.58, 1.58, 3.04], target: [0.66, 1.14, 0.04] },
    { f: 486, pos: [0.64, 1.64, 3.42], target: [0.7, 1.14, 0.08] },
    { f: 520, pos: SCENE3_END_STATE.cameraPos, target: SCENE3_END_STATE.target },
    { f: PC_VS_TAB_S3_DURATION, pos: SCENE3_END_STATE.cameraPos, target: SCENE3_END_STATE.target },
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
  const inRound4 = frame >= SCENE3_BEATS.r4Start;

  const pcScore =
    2 + (frame >= SCENE3_BEATS.r3PcScore ? 1 : 0) + (frame >= SCENE3_BEATS.r4PcScore ? 1 : 0);
  const tabScore = 2 + (frame >= SCENE3_BEATS.r4TabScore ? 1 : 0);

  let flashSide: 'none' | 'pc' | 'tab' = 'none';
  let flashStrength = 0;
  const flashes: { f: number; side: 'pc' | 'tab' }[] = [
    { f: SCENE3_BEATS.r3PcScore, side: 'pc' },
    { f: SCENE3_BEATS.r4PcScore, side: 'pc' },
    { f: SCENE3_BEATS.r4TabScore, side: 'tab' },
  ];
  for (const fl of flashes) {
    if (frame >= fl.f && frame < fl.f + 22) {
      flashSide = fl.side;
      flashStrength = interpolate(frame, [fl.f, fl.f + 4, fl.f + 22], [0, 1, 0], clamp);
    }
  }

  const activeRound = inRound4 ? 4 : 3;
  const doneRounds =
    frame >= SCENE3_BEATS.r4TabScore ? 4 : frame >= SCENE3_BEATS.r3TabHold ? 3 : 2;
  const subLabel =
    frame >= SCENE3_BEATS.closingHold
      ? 'RONDE 4 SELESAI • 4 - 3'
      : inRound4
      ? 'RONDE 4 • AWET'
      : frame >= SCENE3_BEATS.r3TabFlickerStart && frame < SCENE3_BEATS.r4Start
      ? 'TABLET: KONEKSI PUTUS'
      : 'RONDE 3 • PRINTER & LACI';

  const cablePulse = interpolate(
    frame,
    [SCENE3_BEATS.r3PcCablePulse, SCENE3_BEATS.r3PcCablePulse + 16],
    [0, 1],
    clamp
  );
  const receiptOut = interpolate(
    frame,
    [SCENE3_BEATS.r3PcReceiptStart, SCENE3_BEATS.r3PcReceiptStart + 24],
    [0, 1],
    { ...clamp, easing: Easing.out(Easing.cubic) }
  );
  const drawerOpen =
    interpolate(frame, [SCENE3_BEATS.r3PcDrawerOpen, SCENE3_BEATS.r3PcDrawerOpen + 18], [0, 1], {
      ...clamp,
      easing: Easing.out(Easing.back(1.2)),
    }) * interpolate(frame, [260, 276], [1, 0], clamp);

  const panelOpen =
    interpolate(frame, [SCENE3_BEATS.r4PcPanelOpen, SCENE3_BEATS.r4PcPanelOpen + 14], [0, 1], {
      ...clamp,
      easing: Easing.out(Easing.cubic),
    }) * interpolate(frame, [SCENE3_BEATS.r4PcPowerOn, SCENE3_BEATS.r4PcPowerOn + 12], [1, 0], clamp);

  const faultyOut = interpolate(
    frame,
    [SCENE3_BEATS.r4PcPartOut, SCENE3_BEATS.r4PcPartOut + 16],
    [0, 1],
    { ...clamp, easing: Easing.inOut(Easing.cubic) }
  );
  const newPartIn = interpolate(
    frame,
    [SCENE3_BEATS.r4PcPartIn, SCENE3_BEATS.r4PcPartIn + 16],
    [0, 1],
    { ...clamp, easing: Easing.out(Easing.cubic) }
  );
  const powerOk = inRound4 ? frame >= SCENE3_BEATS.r4PcPowerOn : true;

  const pcBadgeLift = inRound4
    ? interpolate(frame, [SCENE3_BEATS.r4PcPowerOn - 4, SCENE3_BEATS.r4PcPowerOn + 8], [0, 1], clamp) *
      interpolate(frame, [416, 428], [1, 0], clamp)
    : interpolate(frame, [SCENE3_BEATS.r3PcDrawerOpen, SCENE3_BEATS.r3PcDrawerOpen + 12], [0, 1], clamp) *
      interpolate(frame, [164, 176], [1, 0], clamp);
  const pcBadgeText: [string, string] = inRound4
    ? ['SERVIS SATUAN', 'UPGRADE MUDAH']
    : ['LANGSUNG', 'USB • RJ11 STABIL'];

  const adapterVisible =
    interpolate(frame, [SCENE3_BEATS.r3TabAdapterIn, SCENE3_BEATS.r3TabAdapterIn + 14], [0, 1], {
      ...clamp,
      easing: Easing.out(Easing.cubic),
    }) * interpolate(frame, [260, 276], [1, 0], clamp);

  const disconnected =
    !inRound4 &&
    frame >= SCENE3_BEATS.r3TabFlickerStart &&
    Math.floor((frame - SCENE3_BEATS.r3TabFlickerStart) / 9) % 2 === 0;

  const crackActive = inRound4 && frame >= SCENE3_BEATS.r4TabCrack;
  const oldTabOut = interpolate(
    frame,
    [SCENE3_BEATS.r4TabSwapStart, SCENE3_BEATS.r4TabSwapStart + 18],
    [0, 1],
    { ...clamp, easing: Easing.inOut(Easing.cubic) }
  );
  const newTabIn = interpolate(
    frame,
    [SCENE3_BEATS.r4TabSwapStart + 4, SCENE3_BEATS.r4TabSwapStart + 24],
    [0, 1],
    { ...clamp, easing: Easing.out(Easing.cubic) }
  );
  const costTagLift =
    interpolate(frame, [SCENE3_BEATS.r4TabCostTag, SCENE3_BEATS.r4TabCostTag + 12], [0, 1], {
      ...clamp,
      easing: Easing.out(Easing.back(1.2)),
    }) * interpolate(frame, [504, 518], [1, 0], clamp);

  const tabBadgeLift = inRound4
    ? 0
    : interpolate(frame, [SCENE3_BEATS.r3TabAdapterIn + 10, SCENE3_BEATS.r3TabAdapterIn + 22], [0, 1], clamp) *
      interpolate(frame, [252, 266], [1, 0], clamp);
  const tabBadgeText: [string, string] = ['ADAPTOR', 'PUTUS-NYAMBUNG'];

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
      <PcKasirScene3Rig3D
        mode={inRound4 ? 'service' : 'ports'}
        cablePulse={cablePulse}
        receiptOut={receiptOut}
        drawerOpen={drawerOpen}
        panelOpen={panelOpen}
        faultyOut={faultyOut}
        newPartIn={newPartIn}
        powerOk={powerOk}
        badgeText={pcBadgeText}
        badgeLift={pcBadgeLift}
        frame={frame}
      />
      <TabletPosScene3Rig3D
        mode={inRound4 ? 'durability' : 'adapter'}
        adapterVisible={adapterVisible}
        disconnected={disconnected}
        crackActive={crackActive}
        oldTabOut={oldTabOut}
        newTabIn={newTabIn}
        costTagLift={costTagLift}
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

export const Scene3Rounds34: React.FC = () => {
  const frame = useCurrentFrame();
  const inRound4 = frame >= SCENE3_BEATS.r4Start;

  const pcScore =
    2 + (frame >= SCENE3_BEATS.r3PcScore ? 1 : 0) + (frame >= SCENE3_BEATS.r4PcScore ? 1 : 0);
  const tabScore = 2 + (frame >= SCENE3_BEATS.r4TabScore ? 1 : 0);

  const midRoundPill =
    interpolate(frame, [SCENE3_BEATS.r3TabHold, SCENE3_BEATS.r3TabHold + 10], [0, 1], clamp) *
    interpolate(frame, [SCENE3_BEATS.r4Start - 4, SCENE3_BEATS.r4Start + 8], [1, 0], clamp);
  const closingPill = interpolate(
    frame,
    [SCENE3_BEATS.closingHold, SCENE3_BEATS.closingHold + 14],
    [0, 1],
    { ...clamp, easing: Easing.out(Easing.cubic) }
  );

  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.concreteLight }}>
      <Audio src={staticFile(PC_VS_TAB_S3_VO_PATH)} volume={1} />

      <SfxCue frame={SCENE3_BEATS.r3Start} sfx="transition-swipe" volume={0.22} />
      <SfxCue frame={SCENE3_BEATS.r3PcCablePulse} sfx="toggle-on" volume={0.24} />
      <SfxCue frame={SCENE3_BEATS.r3PcReceiptStart} sfx="k1" volume={0.26} />
      <SfxCue frame={SCENE3_BEATS.r3PcDrawerOpen} sfx="pop-drop" volume={0.28} />
      <SfxCue frame={SCENE3_BEATS.r3PcScore} sfx="confirm-chime" volume={0.32} />
      <SfxCue frame={SCENE3_BEATS.r3TabFocus} sfx="transition-whoosh-soft" volume={0.22} />
      <SfxCue frame={SCENE3_BEATS.r3TabFlickerStart} sfx="transition-glitch" volume={0.24} durationInFrames={24} />
      <SfxCue frame={SCENE3_BEATS.r4Start} sfx="transition-swipe" volume={0.24} />
      <SfxCue frame={SCENE3_BEATS.r4PcPanelOpen} sfx="click-soft" volume={0.26} />
      <SfxCue frame={SCENE3_BEATS.r4PcPartIn} sfx="click" volume={0.28} />
      <SfxCue frame={SCENE3_BEATS.r4PcPowerOn} sfx="toggle-on" volume={0.26} />
      <SfxCue frame={SCENE3_BEATS.r4PcScore} sfx="confirm-chime" volume={0.32} />
      <SfxCue frame={SCENE3_BEATS.r4TabCrack} sfx="impact-soft" volume={0.32} />
      <SfxCue frame={SCENE3_BEATS.r4TabSwapStart} sfx="pop-in" volume={0.26} />
      <SfxCue frame={SCENE3_BEATS.r4TabScore} sfx="confirm-glass" volume={0.3} />

      <ThreeCanvas
        width={PC_VS_TAB_WIDTH}
        height={PC_VS_TAB_HEIGHT}
        shadows="percentage"
        camera={{
          fov: SCENE2_END_STATE.fov,
          near: 0.1,
          far: 40,
          position: SCENE2_END_STATE.cameraPos,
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
          {inRound4 ? 'RONDE 4 ' : 'RONDE 3 '}
          <span style={{ color: PALETTE.accent }}>
            {inRound4 ? 'AWET' : 'PRINTER & LACI'}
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
            {inRound4 ? 'SKOR 4 - 3 • LANJUT RONDE 5' : 'SKOR 3 - 2 • MASUK RONDE 4'}
          </div>
        )}
      </div>

      <BottomSubtitleBar
        words={SCENE3_WORDS}
        stylePreset={SUBTITLE_PRESET}
        fontSize={40}
        bottomOffset={316}
        maxWordsPerLine={6}
      />
    </AbsoluteFill>
  );
};
