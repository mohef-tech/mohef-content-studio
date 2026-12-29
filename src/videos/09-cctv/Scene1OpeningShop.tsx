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
import { ForegroundPhone3D } from './components/ForegroundPhone3D';
import { CCTV_HEADLINE_SPECS, SceneEndHeadline } from './components/SceneEndHeadline';
import { ShopWorld3D } from './components/ShopWorld3D';
import {
  CCTV_PALETTE as P,
  CCTV_S1_BEATS as B,
  CCTV_S1_END_CAMERA,
  CCTV_S1_VO,
  CCTV_S1_WORDS,
  CCTV_SUB_PRESET,
  Vec3,
} from './timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const FINAL_PITCH = Math.atan2(
  CCTV_S1_END_CAMERA.target[1] - CCTV_S1_END_CAMERA.pos[1],
  CCTV_S1_END_CAMERA.pos[2] - CCTV_S1_END_CAMERA.target[2]
);

const WALK_CURVE = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(0.22, 1.58, -2.44),
    new THREE.Vector3(0.0, 1.6, -1.2),
    new THREE.Vector3(-0.04, 1.62, 0.5),
    new THREE.Vector3(-0.32, 1.66, 4.05),
    new THREE.Vector3(-1.48, 1.82, 7.6),
    new THREE.Vector3(-0.88, 1.94, 10.25),
    new THREE.Vector3(
      CCTV_S1_END_CAMERA.pos[0],
      CCTV_S1_END_CAMERA.pos[1],
      CCTV_S1_END_CAMERA.pos[2]
    ),
  ],
  false,
  'centripetal'
);

interface CameraPose {
  pos: Vec3;
  target: Vec3;
  fov: number;
}

function poseFromAngles(pos: Vec3, yaw: number, pitch: number, fov: number): CameraPose {
  const cp = Math.cos(pitch);
  const dx = Math.sin(yaw) * cp;
  const dy = Math.sin(pitch);
  const dz = Math.cos(yaw) * cp;
  return {
    pos,
    target: [pos[0] + dx * 11.5, pos[1] + dy * 11.5, pos[2] + dz * 11.5],
    fov,
  };
}

function sampleCamera(frame: number): CameraPose {
  if (frame <= B.angleASettle) {
    const t = interpolate(frame, [0, B.angleASettle], [0, 1], {
      ...clamp,
      easing: Easing.out(Easing.cubic),
    });
    return poseFromAngles(
      [
        interpolate(t, [0, 1], [-0.88, -0.74]),
        1.56,
        interpolate(t, [0, 1], [-3.52, -3.34]),
      ],
      interpolate(t, [0, 1], [0.34, 0.3]),
      interpolate(t, [0, 1], [-0.03, -0.024]),
      50
    );
  }

  if (frame <= B.angleBStart) {
    const t = interpolate(frame, [B.angleASettle, B.angleBStart], [0, 1], clamp);
    return poseFromAngles(
      [
        interpolate(t, [0, 1], [-0.74, -0.68]),
        1.56,
        interpolate(t, [0, 1], [-3.34, -3.26]),
      ],
      interpolate(t, [0, 1], [0.3, 0.28]),
      -0.024,
      50
    );
  }

  if (frame <= B.angleBSettle) {
    const t = interpolate(frame, [B.angleBStart, B.angleBSettle], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.cubic),
    });
    return poseFromAngles(
      [
        interpolate(t, [0, 1], [-0.68, 0.28]),
        interpolate(t, [0, 1], [1.56, 1.58]),
        interpolate(t, [0, 1], [-3.26, -2.56]),
      ],
      interpolate(t, [0, 1], [0.28, -0.1]),
      interpolate(t, [0, 1], [-0.024, -0.02]),
      interpolate(t, [0, 1], [50, 51])
    );
  }

  if (frame <= 184) {
    const t = interpolate(frame, [B.angleBSettle, 184], [0, 1], clamp);
    return poseFromAngles(
      [
        interpolate(t, [0, 1], [0.28, 0.22]),
        1.58,
        interpolate(t, [0, 1], [-2.56, -2.44]),
      ],
      interpolate(t, [0, 1], [-0.1, -0.07]),
      -0.02,
      51
    );
  }

  if (frame < B.finalLock) {
    const u = interpolate(frame, [184, B.finalLock], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.sin),
    });
    const pt = WALK_CURVE.getPoint(u);

    const bobFadeIn = interpolate(frame, [196, 212], [0, 1], clamp);
    const bobFadeOut = interpolate(frame, [286, 314], [1, 0], clamp);
    const bob = Math.sin((frame - 196) * 0.42) * 0.018 * bobFadeIn * bobFadeOut;

    const alignT = interpolate(u, [0, 0.16], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.quad),
    });
    const turnT = interpolate(u, [0.44, 0.98], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.cubic),
    });
    const yaw = interpolate(alignT, [0, 1], [-0.07, 0.0]) + turnT * Math.PI;

    const pitchT = interpolate(u, [0.68, 1.0], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.cubic),
    });
    const pitch = interpolate(pitchT, [0, 1], [-0.02, FINAL_PITCH]);
    const fov = interpolate(u, [0, 0.25], [51, CCTV_S1_END_CAMERA.fov], clamp);

    return poseFromAngles([pt.x, pt.y + bob, pt.z], yaw, pitch, fov);
  }

  return {
    pos: CCTV_S1_END_CAMERA.pos,
    target: CCTV_S1_END_CAMERA.target,
    fov: CCTV_S1_END_CAMERA.fov,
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

const SceneWorld: React.FC<{ showSideAndBackDetail?: boolean }> = ({
  showSideAndBackDetail = false,
}) => {
  const frame = useCurrentFrame();
  const pose = sampleCamera(frame);
  const camQuat = computeCameraQuaternion(pose.pos, pose.target);

  const openT = interpolate(frame, [B.doorOpenStart, B.doorOpenEnd], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const closeT = interpolate(frame, [B.doorCloseStart, B.doorCloseEnd], [1, 0], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const doorOpen = openT * closeT;

  return (
    <>
      <CameraDriver pose={pose} />
      <ShopWorld3D doorOpen={doorOpen} showSideAndBackDetail={showSideAndBackDetail} />
      <group position={pose.pos} quaternion={camQuat}>
        <ForegroundPhone3D frame={frame} />
      </group>
    </>
  );
};

export const Scene1OpeningShopView: React.FC<{ bridgeToNext?: boolean }> = ({
  bridgeToNext = false,
}) => {
  const { width, height } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: P.skyHorizon, overflow: 'hidden' }}>
      <Audio src={staticFile(CCTV_S1_VO)} volume={1} />

      <SfxCue frame={B.thumbTap} sfx="click-soft" volume={0.16} />
      <SfxCue frame={B.akunFocus} sfx="tick-soft" volume={0.14} />
      <SfxCue frame={B.dataFocus} sfx="tick-soft" volume={0.14} />
      <SfxCue frame={B.sistemFocus} sfx="confirm-glass" volume={0.12} />
      <SfxCue frame={B.phoneLowerStart + 4} sfx="transition-whoosh-soft" volume={0.14} />
      <SfxCue frame={B.doorOpenStart + 4} sfx="transition-swipe" volume={0.1} />
      <SfxCue frame={B.headlineSecond} sfx="impact-soft" volume={0.18} />

      <ThreeCanvas
        width={width}
        height={height}
        shadows="percentage"
        camera={{ fov: 50, near: 0.05, far: 120, position: [-0.88, 1.56, -3.52] }}
        style={{ width: '100%', height: '100%' }}
      >
        <SceneWorld showSideAndBackDetail={bridgeToNext} />
      </ThreeCanvas>

      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 460,
          background:
            'linear-gradient(to top, rgba(11, 22, 44, 0.78) 0%, rgba(11, 22, 44, 0.42) 52%, rgba(11, 22, 44, 0) 100%)',
          pointerEvents: 'none',
        }}
      />

      <SceneEndHeadline spec={CCTV_HEADLINE_SPECS.s1} />

      <BottomSubtitleBar
        words={CCTV_S1_WORDS}
        stylePreset={CCTV_SUB_PRESET}
        fontSize={40}
        bottomOffset={300}
        maxWordsPerLine={5}
      />
    </AbsoluteFill>
  );
};

export const Scene1OpeningShop: React.FC = () => <Scene1OpeningShopView />;
