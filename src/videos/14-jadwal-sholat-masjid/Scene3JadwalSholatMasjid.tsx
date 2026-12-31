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
import {
  makeRoundedBodyGeo,
  makeRoundedPlaneGeo,
} from '../09-cctv/components/ForegroundPhone3D';
import { PhoneHand3D } from '../09-cctv/components/PhoneHand3D';
import { MosqueInterior3D } from './components/MosqueInterior3D';
import { MosqueRenderRig } from './components/MosqueRenderRig';
import { drawMosqueScene2TvCanvas } from './components/MosqueScene2Screens';
import {
  drawMosqueScene3PhoneCanvas,
  drawMosqueScene3TvCanvas,
  PHONE_CANVAS_H,
  PHONE_CANVAS_W,
} from './components/MosqueScene3Screens';
import { TV_CANVAS_H, TV_CANVAS_W } from './components/MosqueTvScreenCanvas';
import {
  MASJID_PALETTE as P,
  MASJID_S2_BEATS,
  MASJID_S2_DURATION,
  MASJID_S3_BEATS as B,
  MASJID_S3_PHRASES,
  MASJID_S3_VO,
  MASJID_SUB_PRESET,
  MOSQUE_S2_END_CAMERA,
  MOSQUE_S2_END_PHONE_POSE,
  MOSQUE_S3_END_CAMERA,
  Vec3,
} from './timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const SLEEVE_COLOR = '#16263F';
const KIRIM_TAP_TARGET: [number, number] = [0.0048, -0.0318];

interface CameraPose {
  pos: Vec3;
  target: Vec3;
  fov: number;
}

const SHOOT1_CAM: CameraPose = {
  pos: MOSQUE_S2_END_CAMERA.pos,
  target: MOSQUE_S2_END_CAMERA.target,
  fov: MOSQUE_S2_END_CAMERA.fov,
};

const SHOOT2_CAM: CameraPose = {
  pos: [1.35, 1.95, -0.62],
  target: [1.35, 1.95, -5.3],
  fov: 48,
};

const SHOOT3_END_CAM: CameraPose = {
  pos: MOSQUE_S3_END_CAMERA.pos,
  target: MOSQUE_S3_END_CAMERA.target,
  fov: MOSQUE_S3_END_CAMERA.fov,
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
  if (frame <= B.shoot1End) {
    return SHOOT1_CAM;
  }
  if (frame <= B.shoot2Arrive) {
    const t = interpolate(frame, [B.shoot1End, B.shoot2Arrive], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.cubic),
    });
    return lerpPose(SHOOT1_CAM, SHOOT2_CAM, t);
  }
  if (frame <= B.shoot2End) {
    return SHOOT2_CAM;
  }
  if (frame <= B.shoot3Settle) {
    const t = interpolate(frame, [B.shoot2End, B.shoot3Settle], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.cubic),
    });
    return lerpPose(SHOOT2_CAM, SHOOT3_END_CAM, t);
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

const Scene3PovHandPhone3D: React.FC<{
  frame: number;
  phoneTexture: THREE.Texture;
  tapFrame: number;
}> = ({ frame, phoneTexture, tapFrame }) => {
  const bodyGeo = useMemo(() => makeRoundedBodyGeo(0.084, 0.168, 0.0085, 0.011), []);
  const bezelGeo = useMemo(() => makeRoundedPlaneGeo(0.081, 0.164, 0.0095), []);
  const screenGeo = useMemo(() => makeRoundedPlaneGeo(0.0765, 0.159, 0.0082), []);

  useEffect(() => {
    return () => {
      bodyGeo.dispose();
      bezelGeo.dispose();
      screenGeo.dispose();
    };
  }, [bodyGeo, bezelGeo, screenGeo]);

  return (
    <group>
      <group>
        <mesh geometry={bodyGeo} castShadow receiveShadow>
          <meshStandardMaterial color="#1E2532" roughness={0.32} metalness={0.74} />
        </mesh>
        <mesh position={[0.0435, 0.022, 0]}>
          <boxGeometry args={[0.0022, 0.019, 0.0032]} />
          <meshStandardMaterial color="#64748B" roughness={0.3} metalness={0.82} />
        </mesh>
        <mesh position={[-0.0435, 0.032, 0]}>
          <boxGeometry args={[0.0022, 0.014, 0.0032]} />
          <meshStandardMaterial color="#64748B" roughness={0.3} metalness={0.82} />
        </mesh>
        <mesh position={[-0.0435, 0.012, 0]}>
          <boxGeometry args={[0.0022, 0.014, 0.0032]} />
          <meshStandardMaterial color="#64748B" roughness={0.3} metalness={0.82} />
        </mesh>
        <mesh geometry={bezelGeo} position={[0, 0, 0.0061]}>
          <meshStandardMaterial color="#090C12" roughness={0.22} metalness={0.2} />
        </mesh>
        <mesh geometry={screenGeo} position={[0, 0, 0.0065]}>
          <meshBasicMaterial map={phoneTexture} toneMapped={false} />
        </mesh>
        <mesh position={[0, 0.0755, 0.0068]}>
          <boxGeometry args={[0.016, 0.0038, 0.0004]} />
          <meshStandardMaterial color="#020617" roughness={0.15} />
        </mesh>
        <mesh position={[-0.0412, 0.002, 0.00625]}>
          <planeGeometry args={[0.0055, 0.068]} />
          <meshBasicMaterial color="#050811" transparent opacity={0.26} depthWrite={false} />
        </mesh>
        <mesh position={[0.0408, 0.01, 0.00625]}>
          <planeGeometry args={[0.0048, 0.036]} />
          <meshBasicMaterial color="#050811" transparent opacity={0.24} depthWrite={false} />
        </mesh>
      </group>

      <PhoneHand3D
        frame={frame}
        tapFrame={tapFrame}
        tapTarget={KIRIM_TAP_TARGET}
        restThumbTip={[0.0452, 0.02, 0.0105]}
        sleeveColor={SLEEVE_COLOR}
      />
    </group>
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

  const phoneScreen = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = PHONE_CANVAS_W;
    canvas.height = PHONE_CANVAS_H;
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
      phoneScreen.tex.dispose();
    };
  }, [tvScreen, phoneScreen]);

  useMemo(() => {
    const { ctx, canvas, tex } = tvScreen;
    if (frame < 18) {
      drawMosqueScene2TvCanvas(ctx, canvas.width, canvas.height, {
        frame: frame + MASJID_S2_DURATION,
        fps,
        menuPressedFrame: MASJID_S2_BEATS.tvQrFrame,
      });
      if (frame > 0) {
        const blend = interpolate(frame, [0, 18], [0, 1], {
          ...clamp,
          easing: Easing.inOut(Easing.sin),
        });
        ctx.save();
        ctx.globalAlpha = blend;
        drawMosqueScene3TvCanvas(ctx, canvas.width, canvas.height, {
          frame,
          fps,
          updateFrame: B.tvUpdateFrame,
          imsakHighlightFrame: B.imsakHighlightFrame,
          hijriahHighlightFrame: B.hijriahHighlightFrame,
          tickerHighlightFrame: B.tickerHighlightFrame,
        });
        ctx.restore();
      }
    } else {
      drawMosqueScene3TvCanvas(ctx, canvas.width, canvas.height, {
        frame,
        fps,
        updateFrame: B.tvUpdateFrame,
        imsakHighlightFrame: B.imsakHighlightFrame,
        hijriahHighlightFrame: B.hijriahHighlightFrame,
        tickerHighlightFrame: B.tickerHighlightFrame,
      });
    }
    tex.needsUpdate = true;
  }, [frame, fps, tvScreen]);

  const phoneVisible = frame <= B.shoot2Arrive + 4;

  useMemo(() => {
    if (!phoneVisible) return;
    drawMosqueScene3PhoneCanvas(
      phoneScreen.ctx,
      phoneScreen.canvas.width,
      phoneScreen.canvas.height,
      {
        frame,
        pressFrame: B.kirimPressFrame,
      }
    );
    phoneScreen.tex.needsUpdate = true;
  }, [frame, phoneVisible, phoneScreen]);

  const exitT = interpolate(frame, [B.shoot1End, B.shoot2Arrive - 2], [0, 1], {
    ...clamp,
    easing: Easing.in(Easing.cubic),
  });

  const phonePos: Vec3 = [
    MOSQUE_S2_END_PHONE_POSE.pos[0],
    MOSQUE_S2_END_PHONE_POSE.pos[1] - exitT * 0.28,
    MOSQUE_S2_END_PHONE_POSE.pos[2] + exitT * 0.08,
  ];
  const phoneRot: Vec3 = [
    MOSQUE_S2_END_PHONE_POSE.rot[0] - exitT * 0.22,
    MOSQUE_S2_END_PHONE_POSE.rot[1],
    MOSQUE_S2_END_PHONE_POSE.rot[2],
  ];
  const phoneScale = 0.93;

  return (
    <>
      <CameraDriver pose={pose} />
      <MosqueRenderRig exposure={1.04} fps={fps} />
      <MosqueInterior3D frame={frame} internetOff={true} tvTexture={tvScreen.tex} />

      {phoneVisible && (
        <group
          position={phonePos}
          rotation={phoneRot}
          scale={[phoneScale, phoneScale, phoneScale]}
        >
          <Scene3PovHandPhone3D
            frame={frame}
            phoneTexture={phoneScreen.tex}
            tapFrame={B.kirimPressFrame}
          />
        </group>
      )}
    </>
  );
};

export const Scene3JadwalSholatMasjid: React.FC = () => {
  const { width, height } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: P.ivoryWall, overflow: 'hidden' }}>
      <Audio src={staticFile(MASJID_S3_VO)} volume={1} />

      <SfxCue frame={B.kirimPressFrame} sfx="click" volume={0.16} />
      <SfxCue frame={B.kirimPressFrame + 3} sfx="confirm-chime" volume={0.12} />
      <SfxCue frame={B.shoot1End + 2} sfx="transition-whoosh-soft" volume={0.07} />
      <SfxCue frame={B.tvUpdateFrame} sfx="confirm-glass" volume={0.14} />
      <SfxCue frame={B.imsakHighlightFrame} sfx="tick-soft" volume={0.08} />
      <SfxCue frame={B.hijriahHighlightFrame} sfx="tick-soft" volume={0.08} />
      <SfxCue frame={B.tickerHighlightFrame} sfx="tick-soft" volume={0.08} />

      <ThreeCanvas
        width={width}
        height={height}
        shadows="percentage"
        camera={{
          fov: SHOOT1_CAM.fov,
          near: 0.05,
          far: 80,
          position: SHOOT1_CAM.pos,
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

      {MASJID_S3_PHRASES.map((phraseWords, idx) => (
        <BottomSubtitleBar
          key={idx}
          words={phraseWords}
          stylePreset={MASJID_SUB_PRESET}
          fontSize={40}
          bottomOffset={280}
          maxWordsPerLine={7}
        />
      ))}
    </AbsoluteFill>
  );
};
