import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { WifiOff } from 'lucide-react';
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
import { MosqueInterior3D } from './components/MosqueInterior3D';
import { MosquePovPressHand3D } from './components/MosquePovPressHand3D';
import { MosqueRenderRig } from './components/MosqueRenderRig';
import {
  drawMosqueScene4TvCanvas,
  makeRouterLabelTexture,
} from './components/MosqueScene4Screens';
import { TV_CANVAS_H, TV_CANVAS_W } from './components/MosqueTvScreenCanvas';
import {
  MASJID_FONTS as F,
  MASJID_PALETTE as P,
  MASJID_S4_BEATS as B,
  MASJID_S4_PHRASES,
  MASJID_S4_VO,
  MASJID_SUB_PRESET,
  MOSQUE_S3_END_CAMERA,
  MOSQUE_S4_END_CAMERA,
  MOSQUE_TV_CENTER,
  Vec3,
} from './timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const ROUTER_WORLD_POS: Vec3 = [
  MOSQUE_TV_CENTER[0] + 1.12,
  MOSQUE_TV_CENTER[1] - 0.44,
  MOSQUE_TV_CENTER[2] - 0.018,
];

const ROUTER_BTN_LOCAL: Vec3 = [0.082, 0.0, 0.084];
const ROUTER_BTN_WORLD: Vec3 = [
  ROUTER_WORLD_POS[0] + ROUTER_BTN_LOCAL[0],
  ROUTER_WORLD_POS[1] + ROUTER_BTN_LOCAL[1],
  ROUTER_WORLD_POS[2] + ROUTER_BTN_LOCAL[2] + 0.008,
];

interface CameraPose {
  pos: Vec3;
  target: Vec3;
  fov: number;
}

const SHOOT1_START_CAM: CameraPose = {
  pos: MOSQUE_S3_END_CAMERA.pos,
  target: MOSQUE_S3_END_CAMERA.target,
  fov: MOSQUE_S3_END_CAMERA.fov,
};

const ROUTER_CLOSE_CAM: CameraPose = {
  pos: [2.52, 1.68, -4.4],
  target: [2.5, 1.59, -5.24],
  fov: 44,
};

const SHOOT2_TV_CAM: CameraPose = {
  pos: [1.35, 1.95, -0.82],
  target: [1.35, 1.95, -5.3],
  fov: 48,
};

const SHOOT3_END_CAM: CameraPose = {
  pos: MOSQUE_S4_END_CAMERA.pos,
  target: MOSQUE_S4_END_CAMERA.target,
  fov: MOSQUE_S4_END_CAMERA.fov,
};

function lerpVec3(a: Vec3, b: Vec3, t: number): Vec3 {
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ];
}

function lerpPose(a: CameraPose, b: CameraPose, t: number): CameraPose {
  return {
    pos: lerpVec3(a.pos, b.pos, t),
    target: lerpVec3(a.target, b.target, t),
    fov: a.fov + (b.fov - a.fov) * t,
  };
}

function sampleCamera(frame: number): CameraPose {
  if (frame <= B.startHoldEnd) {
    return SHOOT1_START_CAM;
  }
  if (frame <= B.routerArriveFrame) {
    const t = interpolate(frame, [B.startHoldEnd, B.routerArriveFrame], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.cubic),
    });
    return lerpPose(SHOOT1_START_CAM, ROUTER_CLOSE_CAM, t);
  }
  if (frame <= B.shoot1End) {
    return ROUTER_CLOSE_CAM;
  }
  if (frame <= B.tvReturnArrive) {
    const t = interpolate(frame, [B.shoot1End, B.tvReturnArrive], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.cubic),
    });
    return lerpPose(ROUTER_CLOSE_CAM, SHOOT2_TV_CAM, t);
  }
  if (frame <= B.shoot3PushStart) {
    return SHOOT2_TV_CAM;
  }
  if (frame <= B.shoot3Settle) {
    const t = interpolate(frame, [B.shoot3PushStart, B.shoot3Settle], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.sin),
    });
    return lerpPose(SHOOT2_TV_CAM, SHOOT3_END_CAM, t);
  }
  return SHOOT3_END_CAM;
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

const RouterControlsOverlay3D: React.FC<{
  frame: number;
  pressFrame: number;
}> = ({ frame, pressFrame }) => {
  const offProgress = interpolate(frame, [pressFrame, pressFrame + 6], [0, 1], clamp);
  const buttonPress = interpolate(
    frame,
    [pressFrame - 4, pressFrame, pressFrame + 6, pressFrame + 10],
    [0, 1, 1, 0.35],
    { ...clamp, easing: Easing.inOut(Easing.quad) }
  );
  const buttonSink = buttonPress * 0.0042;
  const isOff = frame >= pressFrame;

  const onLabelTex = useMemo(() => {
    const tex = new THREE.CanvasTexture(makeRouterLabelTexture(false));
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);
  const offLabelTex = useMemo(() => {
    const tex = new THREE.CanvasTexture(makeRouterLabelTexture(true));
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  useEffect(() => {
    return () => {
      onLabelTex.dispose();
      offLabelTex.dispose();
    };
  }, [onLabelTex, offLabelTex]);

  const ledOnAlpha = 1 - offProgress;

  return (
    <group position={ROUTER_WORLD_POS}>
      {/* Clean silkscreen label plate above router front status strip */}
      <mesh position={[0, 0.0185, 0.0815]}>
        <planeGeometry args={[0.19, 0.018]} />
        <meshBasicMaterial map={isOff ? offLabelTex : onLabelTex} />
      </mesh>

      {/* Dark matte LED caps that smoothly darken every indicator light to off */}
      {[-0.055, 0.015, 0.055].map((lx, idx) => (
        <group key={idx} position={[lx, 0, 0.0852]}>
          <mesh>
            <sphereGeometry args={[0.0086, 12, 12]} />
            <meshStandardMaterial
              color="#0F172A"
              roughness={0.48}
              metalness={0.18}
              transparent
              opacity={offProgress}
            />
          </mesh>
          {ledOnAlpha > 0.02 && (
            <mesh position={[0, 0, 0.002]}>
              <circleGeometry args={[0.0125, 16]} />
              <meshBasicMaterial
                color={idx === 0 ? '#E2E8F0' : idx === 1 ? '#10B981' : '#22D3EE'}
                transparent
                opacity={ledOnAlpha * 0.24}
                depthWrite={false}
              />
            </mesh>
          )}
        </group>
      ))}

      {/* Physical tactile round power button on right side of router face */}
      <group position={ROUTER_BTN_LOCAL}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.0118, 0.0126, 0.006, 20]} />
          <meshStandardMaterial color="#0F172A" roughness={0.38} metalness={0.42} />
        </mesh>
        <mesh
          position={[0, 0, 0.0042 - buttonSink]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <cylinderGeometry args={[0.0086, 0.009, 0.0068, 20]} />
          <meshStandardMaterial
            color={isOff ? '#1E293B' : '#334155'}
            roughness={0.34}
            metalness={0.35}
          />
        </mesh>
        <mesh position={[0, 0, 0.008 - buttonSink]}>
          <ringGeometry args={[0.0042, 0.0066, 24]} />
          <meshBasicMaterial
            color={isOff ? '#475569' : '#34D399'}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
};

const RouterInternetOffBadge: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame < B.pressFrame || frame > B.shoot1End + 8) return null;

  const pop = spring({
    frame: frame - B.pressFrame,
    fps,
    config: { damping: 16, stiffness: 200 },
  });
  const fadeOut = interpolate(frame, [B.shoot1End - 2, B.shoot1End + 8], [1, 0], clamp);
  const pulseDot = 0.5 + 0.5 * Math.sin((frame - B.pressFrame) * 0.24);

  return (
    <div
      style={{
        position: 'absolute',
        top: 520,
        left: '50%',
        transform: `translate(-50%, ${(1 - pop) * 18}px) scale(${0.86 + 0.14 * pop})`,
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        padding: '18px 34px',
        borderRadius: 999,
        backgroundColor: 'rgba(11, 22, 44, 0.94)',
        border: '3px solid #EF4444',
        boxShadow:
          '0 14px 36px rgba(11, 22, 44, 0.34), 0 0 0 5px rgba(239, 68, 68, 0.18)',
        opacity:
          interpolate(frame, [B.pressFrame, B.pressFrame + 6], [0, 1], clamp) * fadeOut,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          width: 48,
          height: 48,
          borderRadius: 999,
          backgroundColor: 'rgba(239, 68, 68, 0.2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <WifiOff size={28} color="#FCA5A5" strokeWidth={2.6} />
      </div>
      <span
        style={{
          fontFamily: F.heading,
          fontWeight: 800,
          fontSize: 34,
          letterSpacing: -0.4,
          color: P.white,
          whiteSpace: 'nowrap',
        }}
      >
        Internet Mati
      </span>
      <div
        style={{
          width: 13,
          height: 13,
          borderRadius: 999,
          backgroundColor: '#EF4444',
          opacity: pulseDot,
        }}
      />
    </div>
  );
};

const Shoot2StatusNote: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame < B.statusTextIn - 2 || frame > B.statusTextOut + 12) return null;

  const pop = spring({
    frame: frame - B.statusTextIn,
    fps,
    config: { damping: 18, stiffness: 180 },
  });
  const fadeOut = interpolate(
    frame,
    [B.statusTextOut, B.statusTextOut + 10],
    [1, 0],
    clamp
  );

  return (
    <div
      style={{
        position: 'absolute',
        top: 520,
        left: '50%',
        transform: `translate(-50%, ${(1 - pop) * 14}px) scale(${0.92 + 0.08 * pop})`,
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '14px 28px',
        borderRadius: 999,
        backgroundColor: 'rgba(11, 22, 44, 0.9)',
        border: '2.5px solid #10B981',
        boxShadow: '0 10px 26px rgba(11, 22, 44, 0.24)',
        opacity:
          interpolate(frame, [B.statusTextIn, B.statusTextIn + 8], [0, 1], clamp) *
          fadeOut,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          width: 11,
          height: 11,
          borderRadius: 999,
          backgroundColor: '#34D399',
        }}
      />
      <span
        style={{
          fontFamily: F.heading,
          fontWeight: 700,
          fontSize: 30,
          letterSpacing: -0.3,
          color: P.white,
          whiteSpace: 'nowrap',
        }}
      >
        Internet mati, jadwal tetap jalan
      </span>
    </div>
  );
};

const SceneWorld: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pose = sampleCamera(frame);

  const tvScreen = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = TV_CANVAS_W;
    canvas.height = TV_CANVAS_H;
    const ctx = canvas.getContext('2d')!;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    return { canvas, ctx, tex };
  }, []);

  useEffect(() => {
    return () => {
      tvScreen.tex.dispose();
    };
  }, [tvScreen]);

  useMemo(() => {
    drawMosqueScene4TvCanvas(tvScreen.ctx, tvScreen.canvas.width, tvScreen.canvas.height, {
      frame,
      fps,
      iqomahStartFrame: B.iqomahStartFrame,
    });
    tvScreen.tex.needsUpdate = true;
  }, [frame, fps, tvScreen]);

  const handVisible = frame >= B.handEnterStart && frame <= B.handExitEnd;
  const enterT = interpolate(frame, [B.handEnterStart, B.handTouchFrame], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const exitT = interpolate(frame, [B.handExitStart, B.handExitEnd], [0, 1], {
    ...clamp,
    easing: Easing.in(Easing.cubic),
  });
  const handOffsetDist = (1 - enterT) * 0.24 + exitT * 0.26;
  const pressDepth = interpolate(
    frame,
    [B.handTouchFrame, B.pressFrame, B.handExitStart],
    [0, 0.0055, 0],
    { ...clamp, easing: Easing.inOut(Easing.quad) }
  );

  const handWorldPos: Vec3 = [
    ROUTER_BTN_WORLD[0] + handOffsetDist * 0.42,
    ROUTER_BTN_WORLD[1] - handOffsetDist * 0.64,
    ROUTER_BTN_WORLD[2] + handOffsetDist * 0.85,
  ];

  return (
    <>
      <CameraDriver pose={pose} />
      <MosqueRenderRig exposure={1.04} fps={fps} />
      <MosqueInterior3D
        frame={frame}
        internetOff={frame >= B.pressFrame}
        tvTexture={tvScreen.tex}
      />
      <RouterControlsOverlay3D frame={frame} pressFrame={B.pressFrame} />

      {handVisible && (
        <group position={handWorldPos}>
          <MosquePovPressHand3D pressDepth={pressDepth} />
        </group>
      )}
    </>
  );
};

export const Scene4JadwalSholatMasjid: React.FC = () => {
  const { width, height } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: P.ivoryWall, overflow: 'hidden' }}>
      <Audio src={staticFile(MASJID_S4_VO)} volume={1} />

      <SfxCue frame={B.startHoldEnd + 2} sfx="transition-whoosh-soft" volume={0.07} />
      <SfxCue frame={B.pressFrame} sfx="click-soft" volume={0.18} />
      <SfxCue frame={B.pressFrame + 2} sfx="toggle-off" volume={0.15} />
      <SfxCue frame={B.shoot1End + 2} sfx="transition-whoosh-soft" volume={0.07} />
      <SfxCue frame={B.iqomahStartFrame} sfx="confirm-glass" volume={0.13} />
      <SfxCue frame={B.iqomahStartFrame + 30} sfx="tick-soft" volume={0.07} />
      <SfxCue frame={B.iqomahStartFrame + 60} sfx="tick-soft" volume={0.07} />
      <SfxCue frame={B.iqomahStartFrame + 90} sfx="tick-soft" volume={0.07} />
      <SfxCue frame={B.iqomahStartFrame + 120} sfx="tick-soft" volume={0.07} />

      <ThreeCanvas
        width={width}
        height={height}
        shadows="percentage"
        camera={{
          fov: SHOOT1_START_CAM.fov,
          near: 0.05,
          far: 80,
          position: SHOOT1_START_CAM.pos,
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
          bottom: 0,
          height: 360,
          background:
            'linear-gradient(to top, rgba(11, 22, 44, 0.34) 0%, rgba(11, 22, 44, 0.1) 52%, rgba(11, 22, 44, 0) 100%)',
          pointerEvents: 'none',
        }}
      />

      <RouterInternetOffBadge />
      <Shoot2StatusNote />

      {MASJID_S4_PHRASES.map((phraseWords, idx) => (
        <BottomSubtitleBar
          key={idx}
          words={phraseWords}
          stylePreset={MASJID_SUB_PRESET}
          fontSize={40}
          bottomOffset={280}
          maxWordsPerLine={6}
        />
      ))}
    </AbsoluteFill>
  );
};
