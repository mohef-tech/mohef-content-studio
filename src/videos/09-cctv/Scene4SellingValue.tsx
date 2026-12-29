import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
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
import { CctvCameraUnit3D } from './components/CctvCameraUnit3D';
import { drawCashierNvrScreen, drawPhoneCctvAppScreen } from './components/cctvScreens';
import { FloorplanOverlay3D } from './components/FloorplanOverlay3D';
import { ForegroundPhone3D } from './components/ForegroundPhone3D';
import { HomeNightWorld3D } from './components/HomeNightWorld3D';
import { CCTV_HEADLINE_SPECS, SceneEndHeadline } from './components/SceneEndHeadline';
import { ShopLightState, ShopWorld3D } from './components/ShopWorld3D';
import { makePosMonitorTexture } from './textures';
import {
  CCTV_PALETTE as P,
  CCTV_S3_BEATS,
  CCTV_S3_DURATION,
  CCTV_S3_END_CAMERA,
  CCTV_S4_BEATS as B,
  CCTV_S4_VO,
  CCTV_S4_WORDS,
  CCTV_SUB_PRESET,
  Vec3,
} from './timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

interface CameraPose {
  pos: Vec3;
  target: Vec3;
  fov: number;
}

const OVERHEAD_POSE: CameraPose = {
  pos: [0.0, 9.25, -1.45],
  target: [0.0, 0.1, -3.1],
  fov: 58,
};

const MONITOR_POSE: CameraPose = {
  pos: [-1.614, 1.374, -2.524],
  target: [-1.801, 1.28, -3.685],
  fov: 46,
};

const DESCENT_POS_CURVE = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(...OVERHEAD_POSE.pos),
    new THREE.Vector3(-0.35, 4.4, -1.75),
    new THREE.Vector3(-0.98, 2.05, -2.15),
    new THREE.Vector3(...MONITOR_POSE.pos),
  ],
  false,
  'centripetal'
);

const DESCENT_TARGET_CURVE = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(...OVERHEAD_POSE.target),
    new THREE.Vector3(-0.85, 1.15, -3.25),
    new THREE.Vector3(-1.45, 1.24, -3.55),
    new THREE.Vector3(...MONITOR_POSE.target),
  ],
  false,
  'centripetal'
);

function sampleShopCamera(frame: number): CameraPose {
  if (frame <= B.denahRiseEnd) {
    const t = interpolate(frame, [0, B.denahRiseEnd], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.cubic),
    });
    return {
      pos: [
        interpolate(t, [0, 1], [CCTV_S3_END_CAMERA.pos[0], OVERHEAD_POSE.pos[0]]),
        interpolate(t, [0, 1], [CCTV_S3_END_CAMERA.pos[1], OVERHEAD_POSE.pos[1]]),
        interpolate(t, [0, 1], [CCTV_S3_END_CAMERA.pos[2], OVERHEAD_POSE.pos[2]]),
      ],
      target: [
        interpolate(t, [0, 1], [CCTV_S3_END_CAMERA.target[0], OVERHEAD_POSE.target[0]]),
        interpolate(t, [0, 1], [CCTV_S3_END_CAMERA.target[1], OVERHEAD_POSE.target[1]]),
        interpolate(t, [0, 1], [CCTV_S3_END_CAMERA.target[2], OVERHEAD_POSE.target[2]]),
      ],
      fov: interpolate(t, [0, 1], [CCTV_S3_END_CAMERA.fov, OVERHEAD_POSE.fov]),
    };
  }

  if (frame <= B.denahHoldEnd) {
    return OVERHEAD_POSE;
  }

  if (frame <= B.monitorArrive) {
    const u = interpolate(frame, [B.denahHoldEnd, B.monitorArrive], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.cubic),
    });
    const p = DESCENT_POS_CURVE.getPoint(u);
    const t = DESCENT_TARGET_CURVE.getPoint(u);
    return {
      pos: [p.x, p.y, p.z],
      target: [t.x, t.y, t.z],
      fov: interpolate(u, [0, 1], [OVERHEAD_POSE.fov, MONITOR_POSE.fov]),
    };
  }

  return MONITOR_POSE;
}

function sampleHomeCamera(frame: number): CameraPose {
  const drift = Math.sin((frame - B.shoot3Swap) * 0.03) * 0.012;
  return {
    pos: [drift, 1.32, 1.38],
    target: [drift * 0.4, 1.18, -2.4],
    fov: 50,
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
  const { fps } = useVideoConfig();
  const isHomeShot = frame >= B.shoot3Swap;

  const posFallbackTex = useMemo(
    () => (bridgeFromPrev ? makePosMonitorTexture() : null),
    [bridgeFromPrev]
  );

  const monitorCanvasTex = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 640;
    const ctx = canvas.getContext('2d')!;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return { canvas, ctx, tex };
  }, []);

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
      posFallbackTex?.dispose();
      monitorCanvasTex.tex.dispose();
      phoneCanvasTex.tex.dispose();
    };
  }, [monitorCanvasTex, phoneCanvasTex, posFallbackTex]);

  const scrubT = interpolate(frame, [B.scrubStart, B.scrubEnd], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });

  useMemo(() => {
    if (!isHomeShot) {
      drawCashierNvrScreen(
        monitorCanvasTex.ctx,
        monitorCanvasTex.canvas.width,
        monitorCanvasTex.canvas.height,
        frame,
        scrubT
      );
      if (posFallbackTex && frame < 30) {
        const posAlpha = interpolate(frame, [6, 26], [1, 0], clamp);
        if (posAlpha > 0.01) {
          const ctx = monitorCanvasTex.ctx;
          ctx.save();
          ctx.globalAlpha = posAlpha;
          ctx.drawImage(
            posFallbackTex.image as CanvasImageSource,
            0,
            0,
            monitorCanvasTex.canvas.width,
            monitorCanvasTex.canvas.height
          );
          ctx.restore();
        }
      }
      monitorCanvasTex.tex.needsUpdate = true;
    }
  }, [frame, isHomeShot, monitorCanvasTex, posFallbackTex, scrubT]);

  const expandT = spring({
    frame: Math.max(0, frame - B.phoneExpandStart),
    fps,
    config: { damping: 18, stiffness: 150 },
  });

  useMemo(() => {
    if (isHomeShot) {
      drawPhoneCctvAppScreen(
        phoneCanvasTex.ctx,
        phoneCanvasTex.canvas.width,
        phoneCanvasTex.canvas.height,
        frame,
        frame >= B.phoneExpandStart ? expandT : 0
      );
      phoneCanvasTex.tex.needsUpdate = true;
    }
  }, [expandT, frame, isHomeShot, phoneCanvasTex]);

  if (isHomeShot) {
    const homePose = sampleHomeCamera(frame);
    const camQuat = computeCameraQuaternion(homePose.pos, homePose.target);

    return (
      <>
        <CameraDriver pose={homePose} />
        <HomeNightWorld3D />
        <group position={homePose.pos} quaternion={camQuat}>
          <ForegroundPhone3D
            frame={frame}
            screenTexture={phoneCanvasTex.tex}
            tapFrame={B.phoneTap}
            tapTarget={[0.0175, 0.028]}
            enterRange={[B.phoneEnterStart, B.phoneEnterStart + 20]}
            lowerRange={null}
            enableShift={false}
            poseOffset={{ pos: [-0.005, -0.011, -0.008], rot: [0.02, 0.14, -0.012] }}
          />
        </group>
      </>
    );
  }

  const shopPose = sampleShopCamera(frame);

  const ceilingOut = interpolate(frame, [16, 46], [1, 0], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const ceilingBackIn = interpolate(frame, [B.denahHoldEnd + 10, B.monitorArrive - 6], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const ceilingOpacity = frame < B.denahHoldEnd ? ceilingOut : ceilingBackIn;

  const lightBlend = bridgeFromPrev ? interpolate(frame, [0, 30], [0, 1], clamp) : 1;
  const lights: ShopLightState = {
    interiorRear: interpolate(lightBlend, [0, 1], [0.76, 0.72]),
    interiorMid: 0.82,
    interiorFront: interpolate(lightBlend, [0, 1], [0.8, 0.78]),
    frontCanopy: 0.32,
    frontSign: interpolate(lightBlend, [0, 1], [0.4, 0.38]),
  };

  const s3GlowFade = bridgeFromPrev
    ? interpolate(frame, [16, 64], [1, 0], {
        ...clamp,
        easing: Easing.inOut(Easing.cubic),
      })
    : 0;
  const cctvFrame = bridgeFromPrev ? frame + CCTV_S3_DURATION : frame;

  return (
    <>
      <CameraDriver pose={shopPose} />
      <ShopWorld3D
        doorOpen={0}
        nightProgress={1}
        lights={lights}
        doorClosed
        showSideAndBackDetail
        ceilingOpacity={ceilingOpacity}
        posTexture={monitorCanvasTex.tex}
      >
        <FloorplanOverlay3D
          frame={frame}
          fadeInRange={[38, 72]}
          fadeOutRange={[B.denahHoldEnd, B.denahHoldEnd + 18]}
        />

        {s3GlowFade > 0.01 && (
          <pointLight
            position={[0, 2.85, -3.1]}
            intensity={2.6 * s3GlowFade}
            distance={11}
            decay={1.45}
            color="#DDF8FF"
          />
        )}

        <CctvCameraUnit3D
          mountPos={[-2.28, 3.28, -5.86]}
          baseTarget={[-1.18, 0.62, -3.28]}
          wallOffset={[0, 0.26, 0]}
          frame={cctvFrame}
          activateFrame={bridgeFromPrev ? CCTV_S3_BEATS.camKasirOn : 0}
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
          frame={cctvFrame}
          activateFrame={bridgeFromPrev ? CCTV_S3_BEATS.camRakOn : 0}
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
          frame={cctvFrame}
          activateFrame={bridgeFromPrev ? CCTV_S3_BEATS.camFrontDoorOn : 0}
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
          frame={cctvFrame}
          activateFrame={bridgeFromPrev ? CCTV_S3_BEATS.camBackDoorOn : 0}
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
  if (frame < B.shoot3FadeStart || frame > B.shoot3FadeEnd) return null;

  const opacity =
    frame <= B.shoot3Swap
      ? interpolate(frame, [B.shoot3FadeStart, B.shoot3Swap], [0, 1], {
          ...clamp,
          easing: Easing.in(Easing.quad),
        })
      : interpolate(frame, [B.shoot3Swap, B.shoot3FadeEnd], [1, 0], {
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

const Scene4BottomScrim: React.FC<{ bridgeFromPrev: boolean }> = ({ bridgeFromPrev }) => {
  const frame = useCurrentFrame();
  const t = bridgeFromPrev ? interpolate(frame, [0, 20], [0, 1], clamp) : 1;
  const a0 = interpolate(t, [0, 1], [0.82, 0.84]);
  const a1 = interpolate(t, [0, 1], [0.38, 0.4]);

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

export const Scene4SellingValueView: React.FC<{ bridgeFromPrev?: boolean }> = ({
  bridgeFromPrev = false,
}) => {
  const { width, height } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: P.navyDeep, overflow: 'hidden' }}>
      <Audio src={staticFile(CCTV_S4_VO)} volume={1} />

      <SfxCue frame={40} sfx="data-reveal" volume={0.12} />
      <SfxCue frame={B.denahHoldEnd + 4} sfx="transition-whoosh-soft" volume={0.12} />
      <SfxCue frame={B.scrubStart} sfx="transition-scroll" volume={0.14} />
      <SfxCue frame={B.scrubEnd} sfx="tick-soft" volume={0.12} />
      <SfxCue frame={B.shoot3Swap} sfx="transition-whoosh-soft" volume={0.12} />
      <SfxCue frame={B.phoneTap} sfx="click-soft" volume={0.16} />
      <SfxCue frame={B.phoneExpandStart + 4} sfx="transition-maximize" volume={0.13} />
      <SfxCue frame={B.headlineSecond} sfx="confirm-chime" volume={0.14} />

      <ThreeCanvas
        width={width}
        height={height}
        shadows="percentage"
        camera={{
          fov: CCTV_S3_END_CAMERA.fov,
          near: 0.05,
          far: 120,
          position: CCTV_S3_END_CAMERA.pos,
        }}
        style={{ width: '100%', height: '100%' }}
      >
        <SceneWorld bridgeFromPrev={bridgeFromPrev} />
      </ThreeCanvas>

      <TransitionCurtain />

      <Scene4BottomScrim bridgeFromPrev={bridgeFromPrev} />

      <SceneEndHeadline spec={CCTV_HEADLINE_SPECS.s4} />

      <BottomSubtitleBar
        words={CCTV_S4_WORDS}
        stylePreset={CCTV_SUB_PRESET}
        fontSize={40}
        bottomOffset={300}
        maxWordsPerLine={5}
      />
    </AbsoluteFill>
  );
};

export const Scene4SellingValue: React.FC = () => <Scene4SellingValueView />;
