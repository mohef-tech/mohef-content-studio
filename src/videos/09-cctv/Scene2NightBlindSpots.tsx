import React, { useEffect } from 'react';
import * as THREE from 'three';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { BottomSubtitleBar, SfxCue } from '../../lib/motion-craft';
import { DashedReticle3D, DashedZoneFrame3D } from './components/BlindSpotMarker3D';
import { CCTV_HEADLINE_SPECS, SceneEndHeadline } from './components/SceneEndHeadline';
import { ShopLightState, ShopWorld3D } from './components/ShopWorld3D';
import {
  CCTV_PALETTE as P,
  CCTV_S1_END_CAMERA,
  CCTV_S2_BEATS as B,
  CCTV_S2_END_CAMERA,
  CCTV_S2_VO,
  CCTV_S2_WORDS,
  CCTV_SUB_PRESET,
  Vec3,
} from './timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const ORBIT_POS_CURVE = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(...CCTV_S1_END_CAMERA.pos),
    new THREE.Vector3(0.28, 1.995, 11.2),
    new THREE.Vector3(1.85, 2.06, 8.6),
    new THREE.Vector3(4.35, 2.12, 3.5),
    new THREE.Vector3(5.38, 1.88, -3.7),
    new THREE.Vector3(4.75, 1.88, -8.55),
    new THREE.Vector3(2.35, 1.94, -11.1),
    new THREE.Vector3(1.15, 2.02, -11.65),
    new THREE.Vector3(0.28, 2.1, -12.0),
    new THREE.Vector3(-0.28, 2.18, -12.3),
    new THREE.Vector3(-0.56, 2.23, -12.52),
    new THREE.Vector3(...CCTV_S2_END_CAMERA.pos),
  ],
  false,
  'centripetal'
);

const ORBIT_TARGET_CURVE = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(...CCTV_S1_END_CAMERA.target),
    new THREE.Vector3(0.0, 2.84, -0.18),
    new THREE.Vector3(-0.35, 2.25, -1.3),
    new THREE.Vector3(-1.45, 1.32, -3.65),
    new THREE.Vector3(-1.55, 1.38, -4.2),
    new THREE.Vector3(1.45, 1.3, -6.35),
    new THREE.Vector3(1.35, 1.46, -6.35),
    new THREE.Vector3(1.32, 1.84, -6.35),
    new THREE.Vector3(0.98, 1.96, -6.3),
    new THREE.Vector3(0.72, 1.98, -6.25),
    new THREE.Vector3(0.58, 1.96, -6.22),
    new THREE.Vector3(...CCTV_S2_END_CAMERA.target),
  ],
  false,
  'centripetal'
);

interface CameraPose {
  pos: Vec3;
  target: Vec3;
  fov: number;
}

function sampleCamera(frame: number): CameraPose {
  if (frame <= 16) {
    return {
      pos: CCTV_S1_END_CAMERA.pos,
      target: CCTV_S1_END_CAMERA.target,
      fov: CCTV_S1_END_CAMERA.fov,
    };
  }

  const u = interpolate(frame, [16, 456], [0, 1], clamp);
  const p = ORBIT_POS_CURVE.getPoint(u);
  const t = ORBIT_TARGET_CURVE.getPoint(u);
  const fov = interpolate(frame, [280, 450], [CCTV_S1_END_CAMERA.fov, CCTV_S2_END_CAMERA.fov], {
    ...clamp,
    easing: Easing.inOut(Easing.sin),
  });

  return {
    pos: [p.x, p.y, p.z],
    target: [t.x, t.y, t.z],
    fov,
  };
}

function stepOff(frame: number, triggerFrame: number, minVal = 0): number {
  return interpolate(frame, [triggerFrame, triggerFrame + 5], [1, minVal], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
}

const CameraDriver: React.FC<{ pose: CameraPose }> = ({ pose }) => {
  const { camera } = useThree();
  const [px, py, pz] = pose.pos;
  const [tx, ty, tz] = pose.target;

  useEffect(() => {
    camera.position.set(px, py, pz);
    camera.lookAt(tx, ty, tz);
    if (camera instanceof THREE.PerspectiveCamera && camera.fov !== pose.fov) {
      camera.fov = pose.fov;
      camera.updateProjectionMatrix();
    }
    camera.updateMatrixWorld();
  }, [camera, px, py, pz, tx, ty, tz, pose.fov]);

  camera.position.set(px, py, pz);
  camera.lookAt(tx, ty, tz);
  if (camera instanceof THREE.PerspectiveCamera && camera.fov !== pose.fov) {
    camera.fov = pose.fov;
    camera.updateProjectionMatrix();
  }
  return null;
};

const SceneWorld: React.FC = () => {
  const frame = useCurrentFrame();
  const pose = sampleCamera(frame);

  const nightProgress = interpolate(frame, [6, B.nightFull], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });

  const lights: ShopLightState = {
    interiorRear: stepOff(frame, B.lightRearOff, 0),
    interiorMid: stepOff(frame, B.lightMidOff, 0),
    interiorFront: stepOff(frame, B.lightFrontOff, 0),
    frontCanopy: stepOff(frame, B.lightCanopyOff, 0),
    frontSign: stepOff(frame, B.lightCanopyOff + 2, 0.14),
  };

  const doorClosed = frame >= B.signFlip;

  const cashierMarkerOpacity =
    interpolate(frame, [B.cashierMarkerIn, B.cashierMarkerIn + 14], [0, 1], clamp) *
    interpolate(frame, [218, 240], [1, 0], clamp);

  const shelfMarkerOpacity =
    interpolate(frame, [B.shelfMarkerIn, B.shelfMarkerIn + 14], [0, 1], clamp) *
    interpolate(frame, [224, 246], [1, 0], clamp);

  const backDoorMarkerOpacity = interpolate(
    frame,
    [B.backDoorMarkerIn, B.backDoorMarkerIn + 18],
    [0, 1],
    clamp
  );

  const noCctvOpacity = interpolate(
    frame,
    [B.noCctvMarkerIn, B.noCctvMarkerIn + 18],
    [0, 1],
    clamp
  );

  return (
    <>
      <CameraDriver pose={pose} />
      <ShopWorld3D
        doorOpen={0}
        nightProgress={nightProgress}
        lights={lights}
        doorClosed={doorClosed}
        showSideAndBackDetail
      >
        <DashedZoneFrame3D
          position={[-1.58, 0.98, -3.7]}
          rotation={[-Math.PI / 2, 0, 0]}
          width={2.05}
          height={1.1}
          opacity={cashierMarkerOpacity}
          frame={frame}
          accentColor={P.orangeBright}
          spotRadius={1.35}
          lightIntensity={0.85}
          lightOffset={[0, 0, 0.65]}
        />

        <DashedZoneFrame3D
          position={[-2.16, 1.3, -2.18]}
          rotation={[0, Math.PI / 2, 0]}
          width={1.42}
          height={1.95}
          opacity={shelfMarkerOpacity}
          frame={frame}
          accentColor={P.orangeBright}
          spotRadius={1.15}
          lightIntensity={0.62}
          lightOffset={[0, 0, 0.45]}
        />

        <DashedZoneFrame3D
          position={[-1.58, 1.32, -5.62]}
          rotation={[0, 0, 0]}
          width={1.45}
          height={1.95}
          opacity={shelfMarkerOpacity}
          frame={frame}
          accentColor={P.orangeBright}
          spotRadius={1.15}
          lightIntensity={0.62}
          lightOffset={[0, 0, 0.45]}
        />

        <DashedZoneFrame3D
          position={[1.55, 1.15, -6.47]}
          rotation={[0, Math.PI, 0]}
          width={1.36}
          height={2.42}
          opacity={backDoorMarkerOpacity}
          frame={frame}
          accentColor={P.orangeBright}
          spotRadius={1.45}
          lightIntensity={0.9}
          lightOffset={[0, 0.1, 0.7]}
        />

        <DashedZoneFrame3D
          position={[1.55, -0.02, -7.12]}
          rotation={[-Math.PI / 2, 0, 0]}
          width={1.68}
          height={1.12}
          opacity={backDoorMarkerOpacity * 0.88}
          frame={frame}
          accentColor={P.orange}
          spotRadius={1.3}
          lightIntensity={0}
        />

        <DashedReticle3D
          position={[2.46, 3.16, -6.43]}
          rotation={[0, Math.PI, 0]}
          radius={0.28}
          opacity={noCctvOpacity}
          frame={frame}
          accentColor={P.cyanBright}
        />
      </ShopWorld3D>
    </>
  );
};

const Scene2BottomScrim: React.FC<{ bridgeFromPrev: boolean }> = ({ bridgeFromPrev }) => {
  const frame = useCurrentFrame();

  if (!bridgeFromPrev) {
    return (
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 460,
          background:
            'linear-gradient(to top, rgba(4, 9, 21, 0.86) 0%, rgba(11, 22, 44, 0.45) 54%, rgba(11, 22, 44, 0) 100%)',
          pointerEvents: 'none',
        }}
      />
    );
  }

  const t = interpolate(frame, [6, B.nightFull], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const r = Math.round(interpolate(t, [0, 1], [11, 4]));
  const g = Math.round(interpolate(t, [0, 1], [22, 9]));
  const b = Math.round(interpolate(t, [0, 1], [44, 21]));
  const a0 = interpolate(t, [0, 1], [0.78, 0.86]);
  const a1 = interpolate(t, [0, 1], [0.42, 0.45]);
  const midStop = interpolate(t, [0, 1], [52, 54]);

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        height: 460,
        background: `linear-gradient(to top, rgba(${r}, ${g}, ${b}, ${a0.toFixed(3)}) 0%, rgba(11, 22, 44, ${a1.toFixed(3)}) ${midStop.toFixed(1)}%, rgba(11, 22, 44, 0) 100%)`,
        pointerEvents: 'none',
      }}
    />
  );
};

export const Scene2NightBlindSpotsView: React.FC<{ bridgeFromPrev?: boolean }> = ({
  bridgeFromPrev = false,
}) => {
  const { width, height } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: P.navyDeep, overflow: 'hidden' }}>
      <Audio src={staticFile(CCTV_S2_VO)} volume={1} />

      <SfxCue frame={B.signFlip} sfx="click-soft" volume={0.12} />
      <SfxCue frame={B.lightRearOff} sfx="toggle-off" volume={0.13} />
      <SfxCue frame={B.lightMidOff} sfx="toggle-off" volume={0.12} />
      <SfxCue frame={B.lightFrontOff} sfx="toggle-off" volume={0.12} />
      <SfxCue frame={B.lightCanopyOff} sfx="toggle-off" volume={0.13} />
      <SfxCue frame={B.cashierMarkerIn + 2} sfx="tick-soft" volume={0.1} />
      <SfxCue frame={B.shelfMarkerIn + 2} sfx="tick-soft" volume={0.1} />
      <SfxCue frame={B.backDoorMarkerIn + 2} sfx="impact-soft" volume={0.12} />
      <SfxCue frame={B.noCctvMarkerIn + 2} sfx="data-reveal" volume={0.1} />
      <SfxCue frame={B.headlineSecond} sfx="impact-soft" volume={0.15} />

      <ThreeCanvas
        width={width}
        height={height}
        shadows="percentage"
        camera={{
          fov: CCTV_S1_END_CAMERA.fov,
          near: 0.05,
          far: 120,
          position: CCTV_S1_END_CAMERA.pos,
        }}
        style={{ width: '100%', height: '100%' }}
      >
        <SceneWorld />
      </ThreeCanvas>

      <Scene2BottomScrim bridgeFromPrev={bridgeFromPrev} />

      <SceneEndHeadline spec={CCTV_HEADLINE_SPECS.s2} />

      <BottomSubtitleBar
        words={CCTV_S2_WORDS}
        stylePreset={CCTV_SUB_PRESET}
        fontSize={40}
        bottomOffset={300}
        maxWordsPerLine={5}
      />
    </AbsoluteFill>
  );
};

export const Scene2NightBlindSpots: React.FC = () => <Scene2NightBlindSpotsView />;
