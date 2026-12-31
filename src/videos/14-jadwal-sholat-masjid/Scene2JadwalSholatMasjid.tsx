import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { ThreeCanvas } from '@remotion/three';
import { useFrame, useThree } from '@react-three/fiber';
import { CheckCircle2 } from 'lucide-react';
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
import { PovHandPhone3D, PovHandRemote3D } from './components/MosquePovProps3D';
import { MosqueRenderRig } from './components/MosqueRenderRig';
import {
  drawMosquePhoneCanvas,
  drawMosquePhoneScannerOverlay,
  drawMosqueScene2TvCanvas,
  PHONE_CANVAS_H,
  PHONE_CANVAS_W,
} from './components/MosqueScene2Screens';
import { TV_CANVAS_H, TV_CANVAS_W } from './components/MosqueTvScreenCanvas';
import {
  MASJID_FONTS as F,
  MASJID_PALETTE as P,
  MASJID_S2_BEATS as B,
  MASJID_S2_PHRASES,
  MASJID_S2_VO,
  MASJID_SUB_PRESET,
  MOSQUE_S1_END_CAMERA,
  MOSQUE_S2_END_CAMERA,
  MOSQUE_S2_END_PHONE_POSE,
  Vec3,
} from './timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const S2_SCAN_PAN_START = 116;
const S2_SCAN_PAN_END = 150;
const S2_FORM_OPEN_FRAME = 186;

const QR_WORLD_TARGET: Vec3 = [0.978, 1.958, -5.284];
const SCAN_AIM_START: Vec3 = [2.05, 1.84, -5.284];

interface CameraPose {
  pos: Vec3;
  target: Vec3;
  fov: number;
}

const SHOOT1_CAM: CameraPose = {
  pos: MOSQUE_S1_END_CAMERA.pos,
  target: MOSQUE_S1_END_CAMERA.target,
  fov: MOSQUE_S1_END_CAMERA.fov,
};

const SHOOT2_CAM: CameraPose = {
  pos: [1.32, 1.82, -0.45],
  target: [1.32, 1.18, -5.3],
  fov: 48,
};

const SHOOT3_CAM: CameraPose = {
  pos: MOSQUE_S2_END_CAMERA.pos,
  target: MOSQUE_S2_END_CAMERA.target,
  fov: MOSQUE_S2_END_CAMERA.fov,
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
  if (frame <= B.shoot2Settle) {
    const t = interpolate(frame, [B.shoot1End, B.shoot2Settle], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.cubic),
    });
    return lerpPose(SHOOT1_CAM, SHOOT2_CAM, t);
  }
  if (frame <= B.shoot2End) {
    return SHOOT2_CAM;
  }
  if (frame <= B.phoneCenterSettle) {
    const t = interpolate(frame, [B.shoot2End, B.phoneCenterSettle], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.cubic),
    });
    return lerpPose(SHOOT2_CAM, SHOOT3_CAM, t);
  }
  return SHOOT3_CAM;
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

const NoAppBadgeOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame < B.noAppBadgeFrame - 2) return null;

  const pop = spring({
    frame: frame - B.noAppBadgeFrame,
    fps,
    config: { damping: 16, stiffness: 190 },
  });

  return (
    <div
      style={{
        position: 'absolute',
        top: 146,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '14px 28px',
          borderRadius: 999,
          backgroundColor: 'rgba(11, 22, 44, 0.92)',
          border: '2.5px solid #34D399',
          boxShadow: '0 10px 26px rgba(11, 22, 44, 0.22)',
          opacity: interpolate(
            frame,
            [B.noAppBadgeFrame, B.noAppBadgeFrame + 8],
            [0, 1],
            clamp
          ),
          scale: `${0.88 + 0.12 * pop}`,
          translate: `0px ${(1 - pop) * 14}px`,
        }}
      >
        <CheckCircle2 size={26} color="#34D399" strokeWidth={2.5} />
        <span
          style={{
            fontFamily: F.heading,
            fontWeight: 700,
            fontSize: 28,
            letterSpacing: -0.3,
            color: P.white,
          }}
        >
          Tanpa pasang aplikasi tambahan
        </span>
      </div>
    </div>
  );
};

const SceneWorld: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { gl, scene } = useThree();
  const pose = sampleCamera(frame);
  const phoneGroupRef = useRef<THREE.Group>(null);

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

  const scannerOverlay = useMemo(() => {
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

  const { phoneFeedRT, phoneFeedCam } = useMemo(() => {
    const supportsFloat =
      gl.capabilities.isWebGL2 &&
      (gl.extensions.has('EXT_color_buffer_float') ||
        gl.extensions.has('EXT_color_buffer_half_float'));
    const rt = new THREE.WebGLRenderTarget(PHONE_CANVAS_W, PHONE_CANVAS_H, {
      type: supportsFloat ? THREE.HalfFloatType : THREE.UnsignedByteType,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
    });
    const cam = new THREE.PerspectiveCamera(
      33,
      PHONE_CANVAS_W / PHONE_CANVAS_H,
      0.1,
      80
    );
    return { phoneFeedRT: rt, phoneFeedCam: cam };
  }, [gl]);

  useEffect(() => {
    return () => {
      tvScreen.tex.dispose();
      phoneScreen.tex.dispose();
      scannerOverlay.tex.dispose();
      phoneFeedRT.dispose();
    };
  }, [tvScreen, phoneScreen, scannerOverlay, phoneFeedRT]);

  useMemo(() => {
    drawMosqueScene2TvCanvas(tvScreen.ctx, tvScreen.canvas.width, tvScreen.canvas.height, {
      frame,
      fps,
      menuPressedFrame: B.tvQrFrame,
    });
    tvScreen.tex.needsUpdate = true;
  }, [frame, fps, tvScreen]);

  const scannerMode = frame > B.shoot1End && frame < S2_FORM_OPEN_FRAME;

  useMemo(() => {
    if (scannerMode) {
      drawMosquePhoneScannerOverlay(
        scannerOverlay.ctx,
        scannerOverlay.canvas.width,
        scannerOverlay.canvas.height,
        {
          frame,
          scanLockedFrame: B.qrLockedFrame,
        }
      );
      scannerOverlay.tex.needsUpdate = true;
    } else {
      drawMosquePhoneCanvas(
        phoneScreen.ctx,
        phoneScreen.canvas.width,
        phoneScreen.canvas.height,
        {
          frame,
          fps,
          scanLockedFrame: B.qrLockedFrame,
          formOpenFrame: S2_FORM_OPEN_FRAME,
          field1Frame: B.field1Frame,
          field2Frame: B.field2Frame,
          field3Frame: B.field3Frame,
          field4Frame: B.field4Frame,
        }
      );
      phoneScreen.tex.needsUpdate = true;
    }
  }, [frame, fps, scannerMode, scannerOverlay, phoneScreen]);

  // Remote animation (Shoot 1)
  const remoteVisible = frame >= 4 && frame <= B.shoot1End + 6;
  const remoteEnter = interpolate(frame, [4, B.remoteEnterEnd], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const remoteExit = interpolate(frame, [B.shoot1End - 10, B.shoot1End + 4], [0, 1], {
    ...clamp,
    easing: Easing.in(Easing.cubic),
  });
  const thumbPress =
    frame <= B.menuPressFrame
      ? interpolate(frame, [B.menuPressFrame - 6, B.menuPressFrame], [0, 1], {
          ...clamp,
          easing: Easing.inOut(Easing.quad),
        })
      : interpolate(frame, [B.menuPressFrame + 2, B.menuPressFrame + 12], [1, 0], {
          ...clamp,
          easing: Easing.out(Easing.quad),
        });
  const irGlow =
    frame >= B.menuPressFrame && frame <= B.menuPressFrame + 7 ? 1 : 0;

  const remoteY =
    1.855 -
    (1 - remoteEnter) * 0.22 -
    remoteExit * 0.24 -
    thumbPress * 0.002;
  const remotePos: Vec3 = [1.38, remoteY, -1.16];
  const remoteRot: Vec3 = [-0.68, -0.08, 0.12];

  // Smartphone animation (Shoot 2 live viewfinder pan -> Shoot 3 form)
  const phoneVisible = frame >= B.shoot1End + 2;
  const phoneEnter = interpolate(
    frame,
    [B.shoot1End + 2, B.shoot2Settle],
    [0, 1],
    { ...clamp, easing: Easing.out(Easing.cubic) }
  );
  const scanPanT = interpolate(
    frame,
    [S2_SCAN_PAN_START, S2_SCAN_PAN_END],
    [0, 1],
    { ...clamp, easing: Easing.inOut(Easing.sin) }
  );

  const shoot2PhoneStart: Vec3 = [1.338, 1.732 - (1 - phoneEnter) * 0.22, -0.755];
  const shoot2PhoneEnd: Vec3 = [1.318, 1.744, -0.755];
  const shoot2PhonePos = lerpVec3(shoot2PhoneStart, shoot2PhoneEnd, scanPanT);

  const shoot2RotStart: Vec3 = [-0.18, -0.14, 0.04];
  const shoot2RotEnd: Vec3 = [-0.08, 0.08, 0.01];
  const shoot2PhoneRot = lerpVec3(shoot2RotStart, shoot2RotEnd, scanPanT);

  const centerT = interpolate(
    frame,
    [B.shoot2End, B.phoneCenterSettle],
    [0, 1],
    { ...clamp, easing: Easing.inOut(Easing.cubic) }
  );

  const phonePos = lerpVec3(shoot2PhonePos, MOSQUE_S2_END_PHONE_POSE.pos, centerT);
  const phoneRot = lerpVec3(shoot2PhoneRot, MOSQUE_S2_END_PHONE_POSE.rot, centerT);
  const phoneScale = interpolate(centerT, [0, 1], [1, 0.93]);

  const scanAim = lerpVec3(SCAN_AIM_START, QR_WORLD_TARGET, scanPanT);

  useFrame(() => {
    if (!scannerMode) return;
    const phoneGroup = phoneGroupRef.current;
    const prevTarget = gl.getRenderTarget();
    const prevAutoClear = gl.autoClear;

    if (phoneGroup) phoneGroup.visible = false;
    phoneFeedCam.position.set(phonePos[0], phonePos[1] + 0.02, phonePos[2] - 0.012);
    phoneFeedCam.lookAt(scanAim[0], scanAim[1], scanAim[2]);
    phoneFeedCam.updateMatrixWorld();

    gl.autoClear = true;
    gl.setRenderTarget(phoneFeedRT);
    gl.clear();
    gl.render(scene, phoneFeedCam);

    if (phoneGroup) phoneGroup.visible = true;
    gl.setRenderTarget(prevTarget);
    gl.autoClear = prevAutoClear;
  }, -1);

  return (
    <>
      <CameraDriver pose={pose} />
      <MosqueRenderRig exposure={1.04} fps={fps} />
      <MosqueInterior3D frame={frame} internetOff={true} tvTexture={tvScreen.tex} />

      <group position={remotePos} rotation={remoteRot}>
        <PovHandRemote3D
          visible={remoteVisible}
          thumbPress={thumbPress}
          irGlow={irGlow}
        />
      </group>

      {phoneVisible && (
        <group
          ref={phoneGroupRef}
          position={phonePos}
          rotation={phoneRot}
          scale={[phoneScale, phoneScale, phoneScale]}
        >
          <PovHandPhone3D
            frame={frame}
            phoneTexture={phoneScreen.tex}
            liveFeedTexture={phoneFeedRT.texture}
            scannerOverlayTexture={scannerOverlay.tex}
            scannerMode={scannerMode}
            showHand={true}
          />
        </group>
      )}
    </>
  );
};

export const Scene2JadwalSholatMasjid: React.FC = () => {
  const { width, height } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: P.ivoryWall, overflow: 'hidden' }}>
      <Audio src={staticFile(MASJID_S2_VO)} volume={1} />

      <SfxCue frame={12} sfx="transition-whoosh-soft" volume={0.06} />
      <SfxCue frame={B.menuPressFrame} sfx="click" volume={0.16} />
      <SfxCue frame={B.tvQrFrame} sfx="confirm-chime" volume={0.12} />
      <SfxCue frame={B.shoot1End} sfx="transition-whoosh-soft" volume={0.07} />
      <SfxCue frame={B.qrLockedFrame} sfx="confirm-chime" volume={0.14} />
      <SfxCue frame={S2_FORM_OPEN_FRAME} sfx="pop-in" volume={0.1} />
      <SfxCue frame={B.shoot2End} sfx="transition-whoosh-soft" volume={0.07} />
      <SfxCue frame={B.field1Frame} sfx="typing-soft" volume={0.07} />
      <SfxCue frame={B.field2Frame} sfx="typing-soft" volume={0.07} />
      <SfxCue frame={B.field3Frame + 8} sfx="click-soft" volume={0.13} />
      <SfxCue frame={B.field4Frame} sfx="typing-soft" volume={0.07} />
      <SfxCue frame={B.noAppBadgeFrame} sfx="pop-in" volume={0.1} />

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

      <NoAppBadgeOverlay />

      {MASJID_S2_PHRASES.map((phraseWords, idx) => (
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
