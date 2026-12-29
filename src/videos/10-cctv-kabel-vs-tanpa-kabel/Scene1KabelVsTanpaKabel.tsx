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
import { CctvCameraUnit3D } from '../09-cctv/components/CctvCameraUnit3D';
import { drawCashierNvrScreen } from '../09-cctv/components/cctvScreens';
import { SceneEndHeadline, SceneHeadlineSpec } from '../09-cctv/components/SceneEndHeadline';
import { ShopLightState, ShopWorld3D } from '../09-cctv/components/ShopWorld3D';
import { DetailedCctvUnit3D } from './components/DetailedCctvUnit3D';
import { RenderQualityRig } from './components/RenderQualityRig';
import { ShopInteriorEnhancements3D } from './components/ShopInteriorEnhancements3D';
import {
  CCTV_CMP_S1_BEATS as B,
  CCTV_CMP_S1_DURATION,
  CCTV_CMP_S1_PHRASES,
  CCTV_CMP_S1_VO,
  CCTV_PALETTE as P,
  CCTV_SUB_PRESET,
  HERO_WIRED_POS,
  HERO_WIRELESS_POS,
  Vec3,
} from './timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

interface CameraPose {
  pos: Vec3;
  target: Vec3;
  fov: number;
}

const ESTABLISH_START: CameraPose = {
  pos: [0.36, 1.68, -0.96],
  target: [-0.08, 1.88, -5.95],
  fov: 56,
};

const ESTABLISH_END: CameraPose = {
  pos: [0.26, 1.71, -1.12],
  target: [-0.14, 1.98, -5.98],
  fov: 55.5,
};

const WIRED_ARRIVE: CameraPose = {
  pos: [-0.54, 2.48, -4.34],
  target: [-1.01, 3.04, -6.06],
  fov: 43.5,
};

const WIRED_HOLD_END: CameraPose = {
  pos: [-0.6, 2.51, -4.38],
  target: [-1.02, 3.07, -6.06],
  fov: 43,
};

const WIRELESS_ARRIVE: CameraPose = {
  pos: [0.54, 2.48, -4.34],
  target: [0.94, 3.03, -6.06],
  fov: 43.5,
};

const WIRELESS_HOLD_END: CameraPose = {
  pos: [0.6, 2.51, -4.38],
  target: [0.94, 3.05, -6.06],
  fov: 43,
};

const COMPARE_ARRIVE: CameraPose = {
  pos: [0.0, 2.02, -0.9],
  target: [0.0, 2.4, -6.06],
  fov: 56.5,
};

const COMPARE_END: CameraPose = {
  pos: [0.0, 2.0, -0.82],
  target: [0.0, 2.42, -6.06],
  fov: 57,
};

const PUSH_POS_CURVE = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(...ESTABLISH_END.pos),
    new THREE.Vector3(-0.08, 1.96, -2.35),
    new THREE.Vector3(-0.42, 2.32, -3.55),
    new THREE.Vector3(...WIRED_ARRIVE.pos),
  ],
  false,
  'centripetal'
);

const PUSH_TARGET_CURVE = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(...ESTABLISH_END.target),
    new THREE.Vector3(-0.56, 2.44, -6.02),
    new THREE.Vector3(-0.88, 2.86, -6.05),
    new THREE.Vector3(...WIRED_ARRIVE.target),
  ],
  false,
  'centripetal'
);

const GLIDE_POS_CURVE = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(...WIRED_HOLD_END.pos),
    new THREE.Vector3(-0.24, 2.4, -3.98),
    new THREE.Vector3(0.22, 2.4, -3.98),
    new THREE.Vector3(...WIRELESS_ARRIVE.pos),
  ],
  false,
  'centripetal'
);

const GLIDE_TARGET_CURVE = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(...WIRED_HOLD_END.target),
    new THREE.Vector3(-0.32, 3.01, -6.07),
    new THREE.Vector3(0.32, 3.01, -6.07),
    new THREE.Vector3(...WIRELESS_ARRIVE.target),
  ],
  false,
  'centripetal'
);

const PULL_POS_CURVE = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(...WIRELESS_HOLD_END.pos),
    new THREE.Vector3(0.36, 2.28, -3.05),
    new THREE.Vector3(0.14, 2.1, -1.78),
    new THREE.Vector3(...COMPARE_ARRIVE.pos),
  ],
  false,
  'centripetal'
);

const PULL_TARGET_CURVE = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(...WIRELESS_HOLD_END.target),
    new THREE.Vector3(0.56, 2.78, -6.06),
    new THREE.Vector3(0.2, 2.54, -6.06),
    new THREE.Vector3(...COMPARE_ARRIVE.target),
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

function sampleCamera(frame: number): CameraPose {
  if (frame <= B.establishHoldEnd) {
    const t = interpolate(frame, [0, B.establishHoldEnd], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.sin),
    });
    return lerpPose(ESTABLISH_START, ESTABLISH_END, t);
  }

  if (frame <= B.wiredArrive) {
    const u = interpolate(frame, [B.establishHoldEnd, B.wiredArrive], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.cubic),
    });
    const p = PUSH_POS_CURVE.getPoint(u);
    const t = PUSH_TARGET_CURVE.getPoint(u);
    return {
      pos: [p.x, p.y, p.z],
      target: [t.x, t.y, t.z],
      fov: interpolate(u, [0, 1], [ESTABLISH_END.fov, WIRED_ARRIVE.fov]),
    };
  }

  if (frame <= B.wiredHoldEnd) {
    const t = interpolate(frame, [B.wiredArrive, B.wiredHoldEnd], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.sin),
    });
    return lerpPose(WIRED_ARRIVE, WIRED_HOLD_END, t);
  }

  if (frame <= B.wirelessArrive) {
    const u = interpolate(frame, [B.wiredHoldEnd, B.wirelessArrive], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.cubic),
    });
    const p = GLIDE_POS_CURVE.getPoint(u);
    const t = GLIDE_TARGET_CURVE.getPoint(u);
    const midLift = Math.sin(u * Math.PI) * 1.4;
    return {
      pos: [p.x, p.y, p.z],
      target: [t.x, t.y, t.z],
      fov:
        interpolate(u, [0, 1], [WIRED_HOLD_END.fov, WIRELESS_ARRIVE.fov]) +
        midLift,
    };
  }

  if (frame <= B.wirelessHoldEnd) {
    const t = interpolate(frame, [B.wirelessArrive, B.wirelessHoldEnd], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.sin),
    });
    return lerpPose(WIRELESS_ARRIVE, WIRELESS_HOLD_END, t);
  }

  if (frame <= B.compareArrive) {
    const u = interpolate(frame, [B.wirelessHoldEnd, B.compareArrive], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.cubic),
    });
    const p = PULL_POS_CURVE.getPoint(u);
    const t = PULL_TARGET_CURVE.getPoint(u);
    return {
      pos: [p.x, p.y, p.z],
      target: [t.x, t.y, t.z],
      fov: interpolate(u, [0, 1], [WIRELESS_HOLD_END.fov, COMPARE_ARRIVE.fov]),
    };
  }

  const endT = interpolate(
    frame,
    [B.compareArrive, CCTV_CMP_S1_DURATION - 1],
    [0, 1],
    {
      ...clamp,
      easing: Easing.out(Easing.sin),
    }
  );
  return lerpPose(COMPARE_ARRIVE, COMPARE_END, endT);
}

const END_HEADLINE_SPEC: SceneHeadlineSpec = {
  top: 215,
  startFrame: B.headlineStart,
  secondFrame: B.headlineSecond,
  line1Text: 'Pakai kabel',
  line1Size: 74,
  line1LetterSpacing: -1.4,
  line1Color: P.white,
  line1Shadow: '0 6px 28px rgba(4, 9, 21, 0.9)',
  line2Text: 'atau tanpa kabel?',
  line2Size: 80,
  line2LineHeight: 1.06,
  line2LetterSpacing: -1.6,
  line2Color: P.orangeBright,
  line2Shadow:
    '0 8px 32px rgba(4, 9, 21, 0.92), 0 0 22px rgba(249, 115, 22, 0.28)',
  barWidth: 148,
  barStartColor: P.cyanBright,
};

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
  const { fps } = useVideoConfig();
  const pose = sampleCamera(frame);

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

  useEffect(() => {
    return () => {
      monitorCanvasTex.tex.dispose();
    };
  }, [monitorCanvasTex]);

  useMemo(() => {
    drawCashierNvrScreen(
      monitorCanvasTex.ctx,
      monitorCanvasTex.canvas.width,
      monitorCanvasTex.canvas.height,
      frame,
      0.55
    );
    monitorCanvasTex.tex.needsUpdate = true;
  }, [frame, monitorCanvasTex]);

  const dx = pose.target[0] - pose.pos[0];
  const dy = pose.target[1] - pose.pos[1];
  const dz = pose.target[2] - pose.pos[2];
  const focusDistance = Math.hypot(dx, dy, dz);

  const closeUpFactor =
    interpolate(frame, [B.wiredArrive - 36, B.wiredArrive], [0, 1], clamp) *
    interpolate(frame, [B.wirelessHoldEnd, B.compareArrive - 10], [1, 0], clamp);

  const dofBlur = interpolate(closeUpFactor, [0, 1], [0.001, 0.0022], clamp);
  const focusRange = interpolate(closeUpFactor, [0, 1], [2.4, 0.95], clamp);
  const cctvBeamOpacity = interpolate(closeUpFactor, [0, 1], [0.135, 0.068], clamp);
  const lampVolumetric = interpolate(closeUpFactor, [0, 1], [1.0, 0.65], clamp);

  const lights: ShopLightState = {
    interiorRear: 0.72,
    interiorMid: 0.78,
    interiorFront: 0.74,
    frontCanopy: 0.36,
    frontSign: 0.42,
  };

  return (
    <>
      <CameraDriver pose={pose} />
      <RenderQualityRig
        focusDistance={focusDistance}
        focusRange={focusRange}
        dofBlur={dofBlur}
        bloomStrength={0.22}
        exposure={1.06}
        fps={fps}
      />

      <ShopWorld3D
        doorOpen={0}
        nightProgress={1}
        lights={lights}
        doorClosed
        showSideAndBackDetail
        posTexture={monitorCanvasTex.tex}
      >
        <ShopInteriorEnhancements3D volumetricStrength={lampVolumetric} />

        <DetailedCctvUnit3D
          variant="wired"
          mountPos={HERO_WIRED_POS}
          baseTarget={[-0.65, 0.82, -2.55]}
          frame={frame}
          sweepAngleRad={0.05}
          sweepSpeed={0.026}
          sweepPhase={0.2}
          beamOpacity={cctvBeamOpacity}
          coneLength={3.9}
          coneRadius={1.38}
          zoneLightIntensity={1.15}
        />

        <DetailedCctvUnit3D
          variant="wireless"
          mountPos={HERO_WIRELESS_POS}
          baseTarget={[0.62, 0.85, -2.55]}
          frame={frame}
          sweepAngleRad={0.05}
          sweepSpeed={0.026}
          sweepPhase={2.4}
          beamOpacity={cctvBeamOpacity}
          coneLength={3.9}
          coneRadius={1.38}
          zoneLightIntensity={1.15}
        />

        <CctvCameraUnit3D
          mountPos={[0.0, 3.28, 0.28]}
          baseTarget={[0.0, -0.12, 3.8]}
          wallOffset={[0, 0.195, 0]}
          frame={frame}
          activateFrame={0}
          coneLength={6.2}
          coneRadius={2.6}
          sweepAngleRad={0.14}
          sweepSpeed={0.04}
          sweepPhase={1.5}
          floorGlowRadius={2.2}
          zoneLightIntensity={1.6}
          floorY={-0.04}
          floorClampX={[-2.6, 2.6]}
          floorClampZ={[0.6, 7.5]}
        />
      </ShopWorld3D>
    </>
  );
};

export const Scene1KabelVsTanpaKabel: React.FC = () => {
  const { width, height } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: P.navyDeep, overflow: 'hidden' }}>
      <Audio src={staticFile(CCTV_CMP_S1_VO)} volume={1} />

      <SfxCue frame={B.establishHoldEnd + 4} sfx="transition-whoosh-soft" volume={0.09} />
      <SfxCue frame={B.wiredArrive + 2} sfx="tick-soft" volume={0.11} />
      <SfxCue frame={B.wiredHoldEnd + 2} sfx="transition-whoosh-soft" volume={0.09} />
      <SfxCue frame={B.wirelessArrive + 2} sfx="tick-soft" volume={0.11} />
      <SfxCue frame={B.wirelessHoldEnd + 2} sfx="transition-whoosh-soft" volume={0.09} />
      <SfxCue frame={B.headlineSecond} sfx="confirm-chime" volume={0.12} />

      <ThreeCanvas
        width={width}
        height={height}
        shadows="percentage"
        camera={{
          fov: ESTABLISH_START.fov,
          near: 0.05,
          far: 120,
          position: ESTABLISH_START.pos,
        }}
        style={{ width: '100%', height: '100%' }}
      >
        <SceneWorld />
      </ThreeCanvas>

      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 0,
          height: 420,
          background:
            'linear-gradient(to bottom, rgba(4, 9, 21, 0.56) 0%, rgba(11, 22, 44, 0.18) 58%, rgba(11, 22, 44, 0) 100%)',
          pointerEvents: 'none',
        }}
      />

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

      <SceneEndHeadline spec={END_HEADLINE_SPEC} />

      {CCTV_CMP_S1_PHRASES.map((phraseWords, idx) => (
        <BottomSubtitleBar
          key={idx}
          words={phraseWords}
          stylePreset={CCTV_SUB_PRESET}
          fontSize={40}
          bottomOffset={300}
          maxWordsPerLine={6}
        />
      ))}
    </AbsoluteFill>
  );
};
