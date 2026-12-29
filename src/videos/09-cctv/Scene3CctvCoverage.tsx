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
import { CctvCameraUnit3D } from './components/CctvCameraUnit3D';
import { CCTV_HEADLINE_SPECS, SceneEndHeadline } from './components/SceneEndHeadline';
import { ShopLightState, ShopWorld3D } from './components/ShopWorld3D';
import {
  CCTV_PALETTE as P,
  CCTV_S2_DURATION,
  CCTV_S2_END_CAMERA,
  CCTV_S3_BEATS as B,
  CCTV_S3_DURATION,
  CCTV_S3_END_CAMERA,
  CCTV_S3_VO,
  CCTV_S3_WORDS,
  CCTV_SUB_PRESET,
  Vec3,
} from './timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

interface CameraWaypoint {
  frame: number;
  pos: Vec3;
  target: Vec3;
  fov: number;
}

const CAMERA_WAYPOINTS: CameraWaypoint[] = [
  { frame: 0, pos: CCTV_S2_END_CAMERA.pos, target: CCTV_S2_END_CAMERA.target, fov: CCTV_S2_END_CAMERA.fov },
  { frame: 10, pos: [-0.62, 2.25, -12.35], target: [0.48, 1.95, -6.15], fov: 50 },
  { frame: 36, pos: [-0.22, 2.22, -8.35], target: [0.18, 1.82, -4.6], fov: 51 },
  { frame: 52, pos: [0.05, 2.22, -6.2], target: [-0.35, 1.64, -3.5], fov: 52 },
  { frame: 74, pos: [0.68, 2.22, -3.95], target: [-1.18, 1.52, -3.95], fov: 53 },
  { frame: 104, pos: [0.95, 2.18, -2.65], target: [-1.6, 1.52, -4.28], fov: 54 },
  { frame: 130, pos: [0.96, 2.18, -2.52], target: [-1.62, 1.5, -4.2], fov: 54 },
  { frame: 164, pos: [0.94, 2.17, -2.58], target: [-1.6, 1.46, -4.12], fov: 54.5 },
  { frame: 184, pos: [0.84, 2.1, -4.08], target: [-1.42, 1.46, -1.92], fov: 57 },
  { frame: 220, pos: [0.76, 2.09, -3.96], target: [-1.36, 1.46, -1.86], fov: 57.5 },
  { frame: 228, pos: [0.28, 2.06, -1.65], target: [-0.25, 1.82, 0.4], fov: 59 },
  { frame: 236, pos: [0.3, 2.12, 0.65], target: [-1.45, 1.82, 1.4], fov: 62 },
  { frame: 244, pos: [1.55, 2.38, 3.95], target: [-0.55, 1.52, 1.35], fov: 66 },
  { frame: 250, pos: [1.92, 2.52, 6.85], target: [-0.05, 1.25, 1.35], fov: 68 },
  { frame: 286, pos: [1.74, 2.45, 6.45], target: [0.0, 1.3, 1.35], fov: 67 },
  { frame: 296, pos: [0.22, 2.08, 1.15], target: [0.35, 1.65, -3.5], fov: 62 },
  { frame: 306, pos: [-0.45, 2.12, -1.55], target: [1.28, 1.56, -5.45], fov: 59 },
  { frame: 316, pos: [-0.64, 2.14, -2.18], target: [1.44, 1.54, -5.85], fov: 58 },
  { frame: 346, pos: [-0.56, 2.22, -2.05], target: [1.22, 1.48, -5.65], fov: 60 },
  { frame: 384, pos: [-0.16, 2.78, -1.06], target: [0.04, 1.24, -4.65], fov: 70 },
  { frame: 426, pos: [0.0, 3.18, -0.18], target: [0.0, 1.15, -4.4], fov: 80 },
  { frame: CCTV_S3_DURATION, pos: CCTV_S3_END_CAMERA.pos, target: CCTV_S3_END_CAMERA.target, fov: CCTV_S3_END_CAMERA.fov },
];

const POS_CURVE = new THREE.CatmullRomCurve3(
  CAMERA_WAYPOINTS.map((w) => new THREE.Vector3(...w.pos)),
  false,
  'centripetal',
  0.4
);

const TARGET_CURVE = new THREE.CatmullRomCurve3(
  CAMERA_WAYPOINTS.map((w) => new THREE.Vector3(...w.target)),
  false,
  'centripetal',
  0.4
);

const MONOTONE_U_SLOPES: number[] = (() => {
  const n = CAMERA_WAYPOINTS.length;
  const xs = CAMERA_WAYPOINTS.map((w) => w.frame);
  const ys = CAMERA_WAYPOINTS.map((_, i) => i / (n - 1));
  const d: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    d.push((ys[i + 1] - ys[i]) / Math.max(1e-5, xs[i + 1] - xs[i]));
  }
  const m = new Array<number>(n).fill(0);
  m[0] = 0;
  m[n - 1] = 0;
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) {
      m[i] = 0;
    } else {
      const w1 = 2 * (xs[i + 1] - xs[i]) + (xs[i] - xs[i - 1]);
      const w2 = (xs[i + 1] - xs[i]) + 2 * (xs[i] - xs[i - 1]);
      m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]);
    }
  }
  return m;
})();

interface CameraPose {
  pos: Vec3;
  target: Vec3;
  fov: number;
}

function sampleCamera(frame: number): CameraPose {
  const n = CAMERA_WAYPOINTS.length;
  if (frame <= CAMERA_WAYPOINTS[0].frame) {
    return {
      pos: CAMERA_WAYPOINTS[0].pos,
      target: CAMERA_WAYPOINTS[0].target,
      fov: CAMERA_WAYPOINTS[0].fov,
    };
  }
  const last = CAMERA_WAYPOINTS[n - 1];
  if (frame >= last.frame) {
    return { pos: last.pos, target: last.target, fov: last.fov };
  }

  let seg = 0;
  for (let i = 0; i < n - 1; i++) {
    if (frame >= CAMERA_WAYPOINTS[i].frame && frame <= CAMERA_WAYPOINTS[i + 1].frame) {
      seg = i;
      break;
    }
  }

  const a = CAMERA_WAYPOINTS[seg];
  const b = CAMERA_WAYPOINTS[seg + 1];
  const h = Math.max(1e-5, b.frame - a.frame);
  const s = (frame - a.frame) / h;
  const s2 = s * s;
  const s3 = s2 * s;
  const y0 = seg / (n - 1);
  const y1 = (seg + 1) / (n - 1);
  const m0 = MONOTONE_U_SLOPES[seg];
  const m1 = MONOTONE_U_SLOPES[seg + 1];
  const uRaw =
    (2 * s3 - 3 * s2 + 1) * y0 +
    (s3 - 2 * s2 + s) * h * m0 +
    (-2 * s3 + 3 * s2) * y1 +
    (s3 - s2) * h * m1;
  const u = Math.max(0, Math.min(1, uRaw));
  const p = POS_CURVE.getPoint(u);
  const t = TARGET_CURVE.getPoint(u);
  const fovT = (u - y0) / Math.max(1e-5, y1 - y0);
  const fov = interpolate(fovT, [0, 1], [a.fov, b.fov], clamp);

  return {
    pos: [p.x, p.y, p.z],
    target: [t.x, t.y, t.z],
    fov,
  };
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

const SceneWorld: React.FC<{ bridgeFromPrev?: boolean }> = ({
  bridgeFromPrev = false,
}) => {
  const frame = useCurrentFrame();
  const pose = sampleCamera(frame);
  const markerFrame = bridgeFromPrev ? frame + CCTV_S2_DURATION : frame;

  const backWallFadeOut = interpolate(frame, [B.wallEnterStart, B.wallCross - 4], [1, 0], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const backWallFadeIn = interpolate(frame, [B.wallCross + 4, B.wallEnterEnd], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const backWallOpacity = frame < B.wallCross ? backWallFadeOut : backWallFadeIn;

  const blindSpotFade = interpolate(frame, [0, 26], [1, 0], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

  const wallPulse =
    interpolate(frame, [B.wallEnterStart + 4, B.wallCross], [0, 1], clamp) *
    interpolate(frame, [B.wallCross, B.wallEnterEnd + 8], [1, 0], clamp);

  const cam1Boost = interpolate(frame, [B.camKasirOn, B.camKasirOn + 24], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const cam2Boost = interpolate(frame, [B.camRakOn, B.camRakOn + 24], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const cam3Boost = interpolate(frame, [B.camFrontDoorOn, B.camFrontDoorOn + 24], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const cam4Boost = interpolate(frame, [B.camBackDoorOn, B.camBackDoorOn + 24], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const fullMonitored = interpolate(frame, [B.fullLightStart, B.fullLightEnd], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });

  const lights: ShopLightState = {
    interiorRear: Math.min(0.76, cam1Boost * 0.14 + cam4Boost * 0.28 + fullMonitored * 0.34),
    interiorMid: Math.min(0.82, cam1Boost * 0.24 + cam2Boost * 0.18 + fullMonitored * 0.4),
    interiorFront: Math.min(0.8, cam2Boost * 0.26 + cam3Boost * 0.12 + fullMonitored * 0.42),
    frontCanopy: Math.min(0.32, cam3Boost * 0.14 + fullMonitored * 0.18),
    frontSign: 0.14 + cam3Boost * 0.1 + fullMonitored * 0.16,
  };

  return (
    <>
      <CameraDriver pose={pose} />
      <ShopWorld3D
        doorOpen={0}
        nightProgress={1}
        lights={lights}
        doorClosed
        showSideAndBackDetail
        backWallOpacity={backWallOpacity}
      >
        {blindSpotFade > 0.01 && (
          <>
            <DashedZoneFrame3D
              position={[1.55, 1.15, -6.47]}
              rotation={[0, Math.PI, 0]}
              width={1.36}
              height={2.42}
              opacity={blindSpotFade}
              frame={markerFrame}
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
              opacity={blindSpotFade * 0.88}
              frame={markerFrame}
              accentColor={P.orange}
              spotRadius={1.3}
              lightIntensity={0}
            />
            <DashedReticle3D
              position={[2.46, 3.16, -6.43]}
              rotation={[0, Math.PI, 0]}
              radius={0.28}
              opacity={blindSpotFade}
              frame={markerFrame}
              accentColor={P.cyanBright}
            />
          </>
        )}

        {wallPulse > 0.01 && (
          <pointLight
            position={[0.05, 2.25, -5.85]}
            intensity={2.4 * wallPulse}
            distance={8.5}
            decay={1.6}
            color={P.cyanBright}
          />
        )}

        {fullMonitored > 0.02 && (
          <pointLight
            position={[0, 2.85, -3.1]}
            intensity={2.6 * fullMonitored}
            distance={11}
            decay={1.45}
            color="#DDF8FF"
          />
        )}

        <CctvCameraUnit3D
          mountPos={[-2.28, 3.28, -5.86]}
          baseTarget={[-1.18, 0.62, -3.28]}
          wallOffset={[0, 0.26, 0]}
          frame={frame}
          activateFrame={B.camKasirOn}
          coneLength={4.55}
          coneRadius={2.2}
          sweepAngleRad={0.17}
          sweepSpeed={0.058}
          sweepPhase={0}
          floorGlowRadius={2.05}
          zoneLightIntensity={1.9}
        />

        <CctvCameraUnit3D
          mountPos={[2.38, 3.28, -0.45]}
          baseTarget={[-1.15, 0.68, -2.55]}
          wallOffset={[0, 0.26, 0]}
          frame={frame}
          activateFrame={B.camRakOn}
          coneLength={5.25}
          coneRadius={2.35}
          sweepAngleRad={0.16}
          sweepSpeed={0.052}
          sweepPhase={1.4}
          floorGlowRadius={2.15}
          zoneLightIntensity={1.85}
        />

        <CctvCameraUnit3D
          mountPos={[0.0, 3.28, 0.28]}
          baseTarget={[0.0, -0.12, 3.8]}
          wallOffset={[0, 0.195, 0]}
          frame={frame}
          activateFrame={B.camFrontDoorOn}
          coneLength={6.5}
          coneRadius={2.95}
          sweepAngleRad={0.22}
          sweepSpeed={0.056}
          sweepPhase={2.6}
          floorGlowRadius={2.45}
          zoneLightIntensity={2.15}
          floorY={-0.04}
          floorClampX={[-2.6, 2.6]}
          floorClampZ={[0.6, 7.5]}
        />

        <CctvCameraUnit3D
          mountPos={[2.28, 3.28, -5.86]}
          baseTarget={[0.92, 0.56, -4.95]}
          wallOffset={[0, 0.26, 0]}
          frame={frame}
          activateFrame={B.camBackDoorOn}
          coneLength={4.35}
          coneRadius={2.25}
          sweepAngleRad={0.15}
          sweepSpeed={0.054}
          sweepPhase={3.8}
          floorGlowRadius={2.05}
          zoneLightIntensity={1.95}
        />
      </ShopWorld3D>
    </>
  );
};

const Scene3BottomScrim: React.FC<{ bridgeFromPrev: boolean }> = ({ bridgeFromPrev }) => {
  const frame = useCurrentFrame();
  const t = bridgeFromPrev ? interpolate(frame, [0, 18], [0, 1], clamp) : 1;
  const a0 = interpolate(t, [0, 1], [0.86, 0.82]);
  const a1 = interpolate(t, [0, 1], [0.45, 0.38]);

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        height: 460,
        background: `linear-gradient(to top, rgba(4, 9, 21, ${a0.toFixed(3)}) 0%, rgba(11, 22, 44, ${a1.toFixed(3)}) 54%, rgba(11, 22, 44, 0) 100%)`,
        pointerEvents: 'none',
      }}
    />
  );
};

export const Scene3CctvCoverageView: React.FC<{ bridgeFromPrev?: boolean }> = ({
  bridgeFromPrev = false,
}) => {
  const { width, height } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: P.navyDeep, overflow: 'hidden' }}>
      <Audio src={staticFile(CCTV_S3_VO)} volume={1} />

      <SfxCue frame={B.wallEnterStart + 4} sfx="transition-whoosh-soft" volume={0.14} />
      <SfxCue frame={B.camKasirOn} sfx="toggle-on" volume={0.14} />
      <SfxCue frame={B.camRakOn} sfx="toggle-on" volume={0.13} />
      <SfxCue frame={B.camFrontDoorOn} sfx="toggle-on" volume={0.13} />
      <SfxCue frame={B.camBackDoorOn} sfx="toggle-on" volume={0.14} />
      <SfxCue frame={B.fullLightStart + 10} sfx="data-reveal" volume={0.12} />
      <SfxCue frame={B.headlineSecond} sfx="confirm-chime" volume={0.15} />

      <ThreeCanvas
        width={width}
        height={height}
        shadows="percentage"
        camera={{
          fov: CCTV_S2_END_CAMERA.fov,
          near: 0.05,
          far: 120,
          position: CCTV_S2_END_CAMERA.pos,
        }}
        style={{ width: '100%', height: '100%' }}
      >
        <SceneWorld bridgeFromPrev={bridgeFromPrev} />
      </ThreeCanvas>

      <Scene3BottomScrim bridgeFromPrev={bridgeFromPrev} />

      <SceneEndHeadline spec={CCTV_HEADLINE_SPECS.s3} />

      <BottomSubtitleBar
        words={CCTV_S3_WORDS}
        stylePreset={CCTV_SUB_PRESET}
        fontSize={40}
        bottomOffset={300}
        maxWordsPerLine={5}
      />
    </AbsoluteFill>
  );
};

export const Scene3CctvCoverage: React.FC = () => <Scene3CctvCoverageView />;
