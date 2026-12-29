import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { Cable, ClipboardList, Wifi } from 'lucide-react';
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
import { CctvEndCardFull } from '../09-cctv/components/CctvEndCardFull';
import { CctvQuestionPollCard, PollOptionSpec } from '../09-cctv/components/CctvQuestionPollCard';
import { drawCashierNvrScreen } from '../09-cctv/components/cctvScreens';
import { ForegroundPhone3D } from '../09-cctv/components/ForegroundPhone3D';
import { HomeNightWorld3D } from '../09-cctv/components/HomeNightWorld3D';
import { ShopLightState, ShopWorld3D } from '../09-cctv/components/ShopWorld3D';
import { CctvMonitorDeskExtras3D } from './components/CctvMonitorDeskExtras3D';
import { DetailedCctvUnit3D } from './components/DetailedCctvUnit3D';
import { HouseLivingRoomNight3D } from './components/HouseLivingRoomNight3D';
import { RenderQualityRig } from './components/RenderQualityRig';
import { drawScene4DualPhoneScreen } from './components/Scene4ScreenCanvases';
import { ShopCableAndInternetSystem3D } from './components/ShopCableAndInternetSystem3D';
import { ShopInteriorEnhancements3D } from './components/ShopInteriorEnhancements3D';
import {
  CCTV_CMP_S4_BEATS,
  CCTV_CMP_S4_DURATION,
  CCTV_CMP_S5_BEATS as B,
  CCTV_CMP_S5_DURATION,
  CCTV_CMP_S5_PHRASES,
  CCTV_CMP_S5_VO,
  CCTV_PALETTE as P,
  CCTV_SUB_PRESET,
  S3_WIRED_OPT_POS,
  S3_WIRELESS_OPT_POS,
  Vec3,
} from './timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

interface CameraPose {
  pos: Vec3;
  target: Vec3;
  fov: number;
}

const S4_END_OFFSET = CCTV_CMP_S4_DURATION - 1 - CCTV_CMP_S4_BEATS.shoot3Swap;
const S4_END_DRIFT = Math.sin(S4_END_OFFSET * 0.03) * 0.012;

const PHONE_START: CameraPose = {
  pos: [S4_END_DRIFT, 1.32, 1.38],
  target: [S4_END_DRIFT * 0.4, 1.18, -2.4],
  fov: 50,
};

const PHONE_PULL_END: CameraPose = {
  pos: [0.08, 1.48, 1.98],
  target: [0.0, 1.24, -2.4],
  fov: 53,
};

const SHOP_START: CameraPose = {
  pos: [1.56, 1.88, -0.42],
  target: [-0.92, 1.88, -4.55],
  fov: 59,
};

const SHOP_ARRIVE: CameraPose = {
  pos: [0.88, 2.06, -0.45],
  target: [-1.28, 2.02, -4.65],
  fov: 58,
};

const SHOP_HOLD_END: CameraPose = {
  pos: [0.78, 2.07, -0.52],
  target: [-1.32, 2.03, -4.68],
  fov: 57.6,
};

const HOUSE_START: CameraPose = {
  pos: [0.92, 1.82, 0.76],
  target: [-0.22, 1.38, -4.15],
  fov: 60,
};

const HOUSE_ARRIVE: CameraPose = {
  pos: [-0.88, 1.68, 0.68],
  target: [0.18, 1.54, -4.25],
  fov: 60,
};

const HOUSE_HOLD_END: CameraPose = {
  pos: [-0.94, 1.67, 0.65],
  target: [0.22, 1.55, -4.25],
  fov: 59.8,
};

const HOUSE_END: CameraPose = {
  pos: [-0.74, 1.68, 0.72],
  target: [0.14, 1.54, -4.25],
  fov: 60.2,
};

const SHOP_POS_CURVE = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(...SHOP_START.pos),
    new THREE.Vector3(1.34, 1.96, -0.44),
    new THREE.Vector3(1.08, 2.03, -0.45),
    new THREE.Vector3(...SHOP_ARRIVE.pos),
  ],
  false,
  'centripetal'
);

const SHOP_TARGET_CURVE = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(...SHOP_START.target),
    new THREE.Vector3(-1.08, 1.95, -4.6),
    new THREE.Vector3(-1.2, 2.0, -4.64),
    new THREE.Vector3(...SHOP_ARRIVE.target),
  ],
  false,
  'centripetal'
);

const HOUSE_POS_CURVE = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(...HOUSE_START.pos),
    new THREE.Vector3(0.32, 1.78, 0.78),
    new THREE.Vector3(-0.36, 1.72, 0.74),
    new THREE.Vector3(...HOUSE_ARRIVE.pos),
  ],
  false,
  'centripetal'
);

const HOUSE_TARGET_CURVE = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(...HOUSE_START.target),
    new THREE.Vector3(-0.04, 1.46, -4.2),
    new THREE.Vector3(0.1, 1.51, -4.24),
    new THREE.Vector3(...HOUSE_ARRIVE.target),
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

function sampleMainCamera(frame: number): CameraPose {
  if (frame < B.shopSwap) {
    const t = interpolate(frame, [0, B.shopSwap], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.cubic),
    });
    return lerpPose(PHONE_START, PHONE_PULL_END, t);
  }

  if (frame < B.houseSwap) {
    if (frame <= B.shopArrive) {
      const u = interpolate(frame, [B.shopSwap, B.shopArrive], [0, 1], {
        ...clamp,
        easing: Easing.out(Easing.cubic),
      });
      const p = SHOP_POS_CURVE.getPoint(u);
      const t = SHOP_TARGET_CURVE.getPoint(u);
      return {
        pos: [p.x, p.y, p.z],
        target: [t.x, t.y, t.z],
        fov: interpolate(u, [0, 1], [SHOP_START.fov, SHOP_ARRIVE.fov]),
      };
    }
    const holdT = interpolate(frame, [B.shopArrive, B.houseSwap - 1], [0, 1], {
      ...clamp,
      easing: Easing.out(Easing.sin),
    });
    return lerpPose(SHOP_ARRIVE, SHOP_HOLD_END, holdT);
  }

  if (frame <= B.houseArrive) {
    const u = interpolate(frame, [B.houseSwap, B.houseArrive], [0, 1], {
      ...clamp,
      easing: Easing.out(Easing.cubic),
    });
    const p = HOUSE_POS_CURVE.getPoint(u);
    const t = HOUSE_TARGET_CURVE.getPoint(u);
    return {
      pos: [p.x, p.y, p.z],
      target: [t.x, t.y, t.z],
      fov: interpolate(u, [0, 1], [HOUSE_START.fov, HOUSE_ARRIVE.fov]),
    };
  }

  if (frame <= B.cardIn) {
    const holdT = interpolate(frame, [B.houseArrive, B.cardIn], [0, 1], {
      ...clamp,
      easing: Easing.out(Easing.sin),
    });
    return lerpPose(HOUSE_ARRIVE, HOUSE_HOLD_END, holdT);
  }

  const endT = interpolate(frame, [B.cardIn, CCTV_CMP_S5_DURATION - 1], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.sin),
  });
  return lerpPose(HOUSE_HOLD_END, HOUSE_END, endT);
}

function computeCameraQuaternion(pos: Vec3, target: Vec3): THREE.Quaternion {
  const m = new THREE.Matrix4();
  m.lookAt(new THREE.Vector3(...pos), new THREE.Vector3(...target), new THREE.Vector3(0, 1, 0));
  return new THREE.Quaternion().setFromRotationMatrix(m);
}

const POLL_OPTIONS: PollOptionSpec[] = [
  {
    label: 'Pakai kabel',
    enterFrame: B.optWired,
    accent: 'cyan',
    icon: <Cable size={27} color={P.cyanBright} strokeWidth={2.5} />,
  },
  {
    label: 'Tanpa kabel',
    enterFrame: B.optWireless,
    accent: 'emerald',
    icon: <Wifi size={27} color={P.emeraldBright} strokeWidth={2.5} />,
  },
  {
    label: 'Belum ada',
    enterFrame: B.optNone,
    accent: 'orange',
    icon: <ClipboardList size={27} color={P.orangeBright} strokeWidth={2.5} />,
  },
];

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

  const pose = sampleMainCamera(frame);
  const isPhoneShot = frame < B.shopSwap;
  const isShopShot = frame >= B.shopSwap && frame < B.houseSwap;
  const isHouseShot = frame >= B.houseSwap;

  const phoneCanvasTex = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 768;
    canvas.height = 1536;
    const ctx = canvas.getContext('2d')!;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 6;
    return { canvas, ctx, tex };
  }, []);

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
      phoneCanvasTex.tex.dispose();
      monitorCanvasTex.tex.dispose();
    };
  }, [phoneCanvasTex, monitorCanvasTex]);

  useMemo(() => {
    if (isPhoneShot) {
      drawScene4DualPhoneScreen(
        phoneCanvasTex.ctx,
        phoneCanvasTex.canvas.width,
        phoneCanvasTex.canvas.height,
        frame + S4_END_OFFSET,
        1,
        0
      );
      phoneCanvasTex.tex.needsUpdate = true;
    } else if (isShopShot) {
      drawCashierNvrScreen(
        monitorCanvasTex.ctx,
        monitorCanvasTex.canvas.width,
        monitorCanvasTex.canvas.height,
        frame + 120,
        1
      );
      monitorCanvasTex.tex.needsUpdate = true;
    }
  }, [frame, isPhoneShot, isShopShot, phoneCanvasTex, monitorCanvasTex]);

  const dx = pose.target[0] - pose.pos[0];
  const dy = pose.target[1] - pose.pos[1];
  const dz = pose.target[2] - pose.pos[2];
  const focusDistance = isPhoneShot ? 0.34 : Math.hypot(dx, dy, dz);
  const focusRange = isPhoneShot ? 0.35 : isShopShot ? 2.4 : 2.8;
  const dofBlur = isPhoneShot ? 0.0022 : 0.0015;

  const shopLights: ShopLightState = {
    interiorRear: 0.44,
    interiorMid: 0.5,
    interiorFront: 0.46,
    frontCanopy: 0.34,
    frontSign: 0.42,
  };

  const pullT = interpolate(frame, [0, B.shopSwap], [0, 1], {
    ...clamp,
    easing: Easing.in(Easing.cubic),
  });
  const camQuat = isPhoneShot ? computeCameraQuaternion(pose.pos, pose.target) : undefined;
  const localShopFrame = Math.max(0, frame - B.shopSwap);

  return (
    <>
      <CameraDriver pose={pose} />
      <RenderQualityRig
        focusDistance={focusDistance}
        focusRange={focusRange}
        dofBlur={dofBlur}
        bloomStrength={isPhoneShot ? 0.18 : 0.21}
        exposure={isPhoneShot ? 1.04 : 1.06}
        fps={fps}
      />

      {isPhoneShot && (
        <>
          <HomeNightWorld3D />
          <group position={pose.pos} quaternion={camQuat}>
            <ForegroundPhone3D
              frame={frame}
              screenTexture={phoneCanvasTex.tex}
              tapFrame={-100}
              tapTarget={[0.014, 0.022]}
              enterRange={[-1, 0]}
              lowerRange={null}
              enableShift={false}
              swayFrameOffset={CCTV_CMP_S4_DURATION}
              poseOffset={{
                pos: [-0.005, -0.004 - pullT * 0.042, -0.016 - pullT * 0.075],
                rot: [0.02 + pullT * 0.14, 0.14, -0.012],
              }}
            />
          </group>
        </>
      )}

      {isShopShot && (
        <ShopWorld3D
          doorOpen={0}
          nightProgress={1}
          lights={shopLights}
          doorClosed
          showSideAndBackDetail
          posTexture={monitorCanvasTex.tex}
        >
          <ShopInteriorEnhancements3D volumetricStrength={0.62} />
          <CctvMonitorDeskExtras3D isFrozen={false} frame={localShopFrame} />

          <ShopCableAndInternetSystem3D
            frame={localShopFrame}
            wiredPos={S3_WIRED_OPT_POS}
            wirelessPos={S3_WIRELESS_OPT_POS}
            signalStrength01={1}
            cableHighlight01={0.28}
            showDistanceGuide={0}
            cameraPos={pose.pos}
          />

          <DetailedCctvUnit3D
            variant="wired"
            mountPos={S3_WIRED_OPT_POS}
            baseTarget={[0.15, 0.9, -1.55]}
            frame={frame}
            sweepAngleRad={0.07}
            sweepSpeed={0.032}
            sweepPhase={0.2}
            beamOpacity={0.1}
            coneLength={4.2}
            coneRadius={1.45}
            zoneLightIntensity={1.1}
          />

          <DetailedCctvUnit3D
            variant="wireless"
            mountPos={S3_WIRELESS_OPT_POS}
            baseTarget={[0.1, 0.95, 0.35]}
            wallZ={S3_WIRELESS_OPT_POS[2] - 0.08}
            frame={frame}
            sweepAngleRad={0.07}
            sweepSpeed={0.03}
            sweepPhase={2.4}
            beamOpacity={0.1}
            coneLength={4.2}
            coneRadius={1.45}
            zoneLightIntensity={1.1}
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
            zoneLightIntensity={1.5}
            floorY={-0.04}
            floorClampX={[-2.6, 2.6]}
            floorClampZ={[0.6, 7.5]}
          />
        </ShopWorld3D>
      )}

      {isHouseShot && (
        <HouseLivingRoomNight3D frame={frame} showDefaultCctv={false}>
          <DetailedCctvUnit3D
            variant="wireless"
            mountPos={[1.62, 2.74, -5.04]}
            baseTarget={[-0.38, 0.72, -2.45]}
            wallZ={-5.12}
            ceilingY={3.15}
            frame={frame}
            sweepAngleRad={0.11}
            sweepSpeed={0.036}
            sweepPhase={0.4}
            beamOpacity={0.078}
            coneLength={4.2}
            coneRadius={1.38}
            zoneLightIntensity={0.95}
          />
        </HouseLivingRoomNight3D>
      )}
    </>
  );
};

const TransitionCurtain: React.FC = () => {
  const frame = useCurrentFrame();

  let opacity = 0;
  if (frame >= B.shopFadeStart && frame <= B.shopFadeEnd) {
    opacity =
      frame <= B.shopSwap
        ? interpolate(frame, [B.shopFadeStart, B.shopSwap], [0, 1], {
            ...clamp,
            easing: Easing.in(Easing.quad),
          })
        : interpolate(frame, [B.shopSwap, B.shopFadeEnd], [1, 0], {
            ...clamp,
            easing: Easing.out(Easing.quad),
          });
  } else if (frame >= B.houseFadeStart && frame <= B.houseFadeEnd) {
    opacity =
      frame <= B.houseSwap
        ? interpolate(frame, [B.houseFadeStart, B.houseSwap], [0, 1], {
            ...clamp,
            easing: Easing.in(Easing.quad),
          })
        : interpolate(frame, [B.houseSwap, B.houseFadeEnd], [1, 0], {
            ...clamp,
            easing: Easing.out(Easing.quad),
          });
  }

  if (opacity <= 0.005) return null;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#060D1C',
        opacity,
        pointerEvents: 'none',
      }}
    />
  );
};

export const Scene5KabelVsTanpaKabel: React.FC = () => {
  const { width, height } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: P.navyDeep, overflow: 'hidden' }}>
      <Audio src={staticFile(CCTV_CMP_S5_VO)} volume={1} />

      <SfxCue frame={B.shopSwap} sfx="transition-whoosh-soft" volume={0.09} />
      <SfxCue frame={B.houseSwap} sfx="transition-whoosh-soft" volume={0.08} />
      <SfxCue frame={B.cardIn} sfx="pop-in" volume={0.1} />
      <SfxCue frame={B.optWired} sfx="tick-soft" volume={0.09} />
      <SfxCue frame={B.optWireless} sfx="tick-soft" volume={0.09} />
      <SfxCue frame={B.optNone} sfx="tick-soft" volume={0.09} />
      <SfxCue frame={B.commentCue} sfx="click-soft" volume={0.09} />
      <SfxCue frame={B.cardOut} sfx="transition-swipe" volume={0.09} />
      <SfxCue frame={B.endCardStart} sfx="transition-whoosh-soft" volume={0.11} />
      <SfxCue frame={B.endCardSettled} sfx="confirm-chime" volume={0.11} />

      <ThreeCanvas
        width={width}
        height={height}
        shadows="percentage"
        camera={{
          fov: PHONE_START.fov,
          near: 0.05,
          far: 120,
          position: PHONE_START.pos,
        }}
        style={{ width: '100%', height: '100%' }}
      >
        <SceneWorld />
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

      <CctvQuestionPollCard
        question="CCTV di tokomu atau rumahmu pakai kabel, tanpa kabel, atau belum ada?"
        questionFontSize={43}
        cardIn={B.cardIn}
        cardOut={B.cardOut}
        commentCue={B.commentCue}
        options={POLL_OPTIONS}
        safeTop={330}
        safeBottom={430}
        optionPadding="20px 26px"
        optionGap={16}
      />

      <CctvEndCardFull
        startFrame={B.endCardStart}
        settledFrame={B.endCardSettled}
      />

      {CCTV_CMP_S5_PHRASES.map((phraseWords, idx) => (
        <BottomSubtitleBar
          key={idx}
          words={phraseWords}
          stylePreset={CCTV_SUB_PRESET}
          fontSize={40}
          bottomOffset={280}
          maxWordsPerLine={6}
        />
      ))}
    </AbsoluteFill>
  );
};
