import React, { useEffect, useMemo } from 'react';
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
import { CctvCameraUnit3D } from './components/CctvCameraUnit3D';
import { CctvEndCardFull } from './components/CctvEndCardFull';
import { CctvQuestionPollCard } from './components/CctvQuestionPollCard';
import { drawPhoneCctvAppScreen } from './components/cctvScreens';
import { ForegroundPhone3D } from './components/ForegroundPhone3D';
import { HomeNightWorld3D } from './components/HomeNightWorld3D';
import { ShopLightState, ShopWorld3D } from './components/ShopWorld3D';
import {
  CCTV_PALETTE as P,
  CCTV_S4_BEATS,
  CCTV_S4_DURATION,
  CCTV_S5_BEATS as B,
  CCTV_S5_DURATION,
  CCTV_S5_VO,
  CCTV_S5_WORDS,
  CCTV_SUB_PRESET,
  Vec3,
} from './timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

interface CameraPose {
  pos: Vec3;
  target: Vec3;
  fov: number;
}

const HOME_START_POSE: CameraPose = {
  pos: [0, 1.32, 1.38],
  target: [0, 1.18, -2.4],
  fov: 50,
};

const HOME_PULL_POSE: CameraPose = {
  pos: [0.06, 1.46, 1.92],
  target: [0, 1.18, -2.4],
  fov: 52,
};

const FRONT_CLOSE_POSE: CameraPose = {
  pos: [0.95, 2.62, 2.85],
  target: [0.0, 2.72, 0.15],
  fov: 48,
};

const FRONT_HERO_POSE: CameraPose = {
  pos: [-1.25, 2.12, 10.6],
  target: [0.0, 2.25, -0.2],
  fov: 52,
};

const FRONT_POLL_DRIFT_POSE: CameraPose = {
  pos: [0.55, 2.06, 10.95],
  target: [0.0, 2.25, -0.2],
  fov: 52,
};

const FRONT_BRIDGE_POSE: CameraPose = {
  pos: [0.22, 2.04, 10.1],
  target: [0.0, 2.32, 0.0],
  fov: 51,
};

const FRONT_PULL_POS_CURVE = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(...FRONT_CLOSE_POSE.pos),
    new THREE.Vector3(0.42, 2.42, 5.4),
    new THREE.Vector3(-0.55, 2.22, 8.2),
    new THREE.Vector3(...FRONT_HERO_POSE.pos),
  ],
  false,
  'centripetal'
);

const FRONT_PULL_TARGET_CURVE = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(...FRONT_CLOSE_POSE.target),
    new THREE.Vector3(0.0, 2.55, 0.05),
    new THREE.Vector3(0.0, 2.36, -0.1),
    new THREE.Vector3(...FRONT_HERO_POSE.target),
  ],
  false,
  'centripetal'
);

function lerpPose(a: CameraPose, b: CameraPose, t: number): CameraPose {
  return {
    pos: [
      interpolate(t, [0, 1], [a.pos[0], b.pos[0]]),
      interpolate(t, [0, 1], [a.pos[1], b.pos[1]]),
      interpolate(t, [0, 1], [a.pos[2], b.pos[2]]),
    ],
    target: [
      interpolate(t, [0, 1], [a.target[0], b.target[0]]),
      interpolate(t, [0, 1], [a.target[1], b.target[1]]),
      interpolate(t, [0, 1], [a.target[2], b.target[2]]),
    ],
    fov: interpolate(t, [0, 1], [a.fov, b.fov]),
  };
}

const S4_END_DRIFT =
  Math.sin((CCTV_S4_DURATION - CCTV_S4_BEATS.shoot3Swap) * 0.03) * 0.012;

const HOME_BRIDGED_START_POSE: CameraPose = {
  pos: [S4_END_DRIFT, 1.32, 1.38],
  target: [S4_END_DRIFT * 0.4, 1.18, -2.4],
  fov: 50,
};

function sampleHomeCamera(frame: number, bridgeFromPrev: boolean): CameraPose {
  const t = interpolate(frame, [0, B.shootSwap], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  return lerpPose(bridgeFromPrev ? HOME_BRIDGED_START_POSE : HOME_START_POSE, HOME_PULL_POSE, t);
}

function sampleShopCamera(frame: number): CameraPose {
  if (frame <= B.frontSettle) {
    const u = interpolate(frame, [B.shootSwap, B.frontSettle], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.cubic),
    });
    const p = FRONT_PULL_POS_CURVE.getPoint(u);
    const t = FRONT_PULL_TARGET_CURVE.getPoint(u);
    return {
      pos: [p.x, p.y, p.z],
      target: [t.x, t.y, t.z],
      fov: interpolate(u, [0, 1], [FRONT_CLOSE_POSE.fov, FRONT_HERO_POSE.fov]),
    };
  }

  if (frame <= B.frontHoldEnd) {
    return FRONT_HERO_POSE;
  }

  if (frame <= B.cardOut) {
    const t = interpolate(frame, [B.frontHoldEnd, B.cardOut], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.sin),
    });
    return lerpPose(FRONT_HERO_POSE, FRONT_POLL_DRIFT_POSE, t);
  }

  if (frame <= B.shopBridgeEnd) {
    const t = interpolate(frame, [B.cardOut, B.shopBridgeEnd], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.cubic),
    });
    return lerpPose(FRONT_POLL_DRIFT_POSE, FRONT_BRIDGE_POSE, t);
  }

  const endDrift = interpolate(frame, [B.shopBridgeEnd, CCTV_S5_DURATION - 1], [0, 1], clamp);
  return {
    pos: [
      FRONT_BRIDGE_POSE.pos[0] - endDrift * 0.14,
      FRONT_BRIDGE_POSE.pos[1],
      FRONT_BRIDGE_POSE.pos[2] + endDrift * 0.15,
    ],
    target: FRONT_BRIDGE_POSE.target,
    fov: FRONT_BRIDGE_POSE.fov,
  };
}

function computeCameraQuaternion(pos: Vec3, target: Vec3): THREE.Quaternion {
  const m = new THREE.Matrix4();
  m.lookAt(new THREE.Vector3(...pos), new THREE.Vector3(...target), new THREE.Vector3(0, 1, 0));
  return new THREE.Quaternion().setFromRotationMatrix(m);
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
  const isHomeShot = frame < B.shootSwap;

  const phoneCanvasTex = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 768;
    canvas.height = 1536;
    const ctx = canvas.getContext('2d')!;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return { canvas, ctx, tex };
  }, []);

  useEffect(() => {
    return () => {
      phoneCanvasTex.tex.dispose();
    };
  }, [phoneCanvasTex]);

  useMemo(() => {
    if (isHomeShot) {
      drawPhoneCctvAppScreen(
        phoneCanvasTex.ctx,
        phoneCanvasTex.canvas.width,
        phoneCanvasTex.canvas.height,
        frame + (bridgeFromPrev ? CCTV_S4_DURATION : 480),
        1
      );
      phoneCanvasTex.tex.needsUpdate = true;
    }
  }, [bridgeFromPrev, frame, isHomeShot, phoneCanvasTex]);

  if (isHomeShot) {
    const homePose = sampleHomeCamera(frame, bridgeFromPrev);
    const camQuat = computeCameraQuaternion(homePose.pos, homePose.target);
    const pullT = interpolate(frame, [0, B.shootSwap], [0, 1], {
      ...clamp,
      easing: Easing.in(Easing.cubic),
    });

    return (
      <>
        <CameraDriver pose={homePose} />
        <HomeNightWorld3D />
        <group position={homePose.pos} quaternion={camQuat}>
          <ForegroundPhone3D
            frame={frame}
            screenTexture={phoneCanvasTex.tex}
            tapFrame={-100}
            enterRange={[-1, 0]}
            lowerRange={null}
            enableShift={false}
            swayFrameOffset={bridgeFromPrev ? CCTV_S4_DURATION : 0}
            poseOffset={{
              pos: [-0.005, -0.011 - pullT * 0.04, -0.008 - pullT * 0.08],
              rot: [0.02 + pullT * 0.14, 0.14, -0.012],
            }}
          />
        </group>
      </>
    );
  }

  const shopPose = sampleShopCamera(frame);
  const lights: ShopLightState = {
    interiorRear: 0.72,
    interiorMid: 0.82,
    interiorFront: 0.78,
    frontCanopy: 0.44,
    frontSign: 0.48,
  };

  return (
    <>
      <CameraDriver pose={shopPose} />
      <ShopWorld3D
        doorOpen={0}
        nightProgress={1}
        lights={lights}
        doorClosed
        showSideAndBackDetail
      >
        <CctvCameraUnit3D
          mountPos={[-2.28, 3.28, -5.86]}
          baseTarget={[-1.18, 0.62, -3.28]}
          wallOffset={[0, 0.26, 0]}
          frame={frame}
          activateFrame={0}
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
          activateFrame={0}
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
          activateFrame={0}
          coneLength={6.5}
          coneRadius={2.95}
          sweepAngleRad={0.22}
          sweepSpeed={0.056}
          sweepPhase={2.6}
          floorGlowRadius={2.45}
          zoneLightIntensity={2.25}
          floorY={-0.04}
          floorClampX={[-2.6, 2.6]}
          floorClampZ={[0.6, 7.5]}
        />

        <CctvCameraUnit3D
          mountPos={[2.28, 3.28, -5.86]}
          baseTarget={[0.92, 0.56, -4.95]}
          wallOffset={[0, 0.26, 0]}
          frame={frame}
          activateFrame={0}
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

const TransitionCurtain: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < B.fadeStart || frame > B.fadeEnd) return null;

  const opacity =
    frame <= B.shootSwap
      ? interpolate(frame, [B.fadeStart, B.shootSwap], [0, 1], {
          ...clamp,
          easing: Easing.in(Easing.quad),
        })
      : interpolate(frame, [B.shootSwap, B.fadeEnd], [1, 0], {
          ...clamp,
          easing: Easing.out(Easing.quad),
        });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#070E1B',
        opacity,
        pointerEvents: 'none',
      }}
    />
  );
};

export const Scene5ClosingCtaView: React.FC<{ bridgeFromPrev?: boolean }> = ({
  bridgeFromPrev = false,
}) => {
  const { width, height } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: P.navyDeep, overflow: 'hidden' }}>
      <Audio src={staticFile(CCTV_S5_VO)} volume={1} />

      <SfxCue frame={B.shootSwap} sfx="transition-whoosh-soft" volume={0.11} />
      <SfxCue frame={B.cardIn} sfx="pop-in" volume={0.11} />
      <SfxCue frame={B.optYes} sfx="tick-soft" volume={0.1} />
      <SfxCue frame={B.optNo} sfx="tick-soft" volume={0.1} />
      <SfxCue frame={B.commentCue} sfx="click-soft" volume={0.1} />
      <SfxCue frame={B.cardOut} sfx="transition-swipe" volume={0.1} />
      <SfxCue frame={B.endCardStart} sfx="transition-whoosh-soft" volume={0.12} />
      <SfxCue frame={B.endCardSettled} sfx="confirm-chime" volume={0.12} />

      <ThreeCanvas
        width={width}
        height={height}
        shadows="percentage"
        camera={{
          fov: HOME_START_POSE.fov,
          near: 0.05,
          far: 120,
          position: bridgeFromPrev ? HOME_BRIDGED_START_POSE.pos : HOME_START_POSE.pos,
        }}
        style={{ width: '100%', height: '100%' }}
      >
        <SceneWorld bridgeFromPrev={bridgeFromPrev} />
      </ThreeCanvas>

      <TransitionCurtain />

      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 460,
          background:
            'linear-gradient(to top, rgba(4, 9, 21, 0.84) 0%, rgba(11, 22, 44, 0.4) 54%, rgba(11, 22, 44, 0) 100%)',
          pointerEvents: 'none',
        }}
      />

      <CctvQuestionPollCard />
      <CctvEndCardFull />

      <BottomSubtitleBar
        words={CCTV_S5_WORDS}
        stylePreset={CCTV_SUB_PRESET}
        fontSize={40}
        bottomOffset={300}
        maxWordsPerLine={5}
      />
    </AbsoluteFill>
  );
};

export const Scene5ClosingCta: React.FC = () => <Scene5ClosingCtaView />;
