import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { ThreeCanvas } from '@remotion/three';
import { createPortal, useFrame, useThree } from '@react-three/fiber';
import { ShieldCheck, VideoOff } from 'lucide-react';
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
import { ForegroundPhone3D } from '../09-cctv/components/ForegroundPhone3D';
import { HomeNightWorld3D } from '../09-cctv/components/HomeNightWorld3D';
import { ShopLightState, ShopWorld3D } from '../09-cctv/components/ShopWorld3D';
import { CctvMonitorDeskExtras3D } from '../10-cctv-kabel-vs-tanpa-kabel/components/CctvMonitorDeskExtras3D';
import { DetailedCctvUnit3D } from '../10-cctv-kabel-vs-tanpa-kabel/components/DetailedCctvUnit3D';
import { HouseLivingRoomNight3D } from '../10-cctv-kabel-vs-tanpa-kabel/components/HouseLivingRoomNight3D';
import { RenderQualityRig } from '../10-cctv-kabel-vs-tanpa-kabel/components/RenderQualityRig';
import { ShopInteriorEnhancements3D } from '../10-cctv-kabel-vs-tanpa-kabel/components/ShopInteriorEnhancements3D';
import { ShopPerson3D } from '../10-cctv-kabel-vs-tanpa-kabel/components/ShopPerson3D';
import { BackupPowerAndCables3D } from './components/BackupPowerAndCables3D';
import { RecorderDissection3D } from './components/RecorderDissection3D';
import {
  drawScene4MonitorScreen,
  drawScene4PhoneScreen,
  PLAYBACK_H,
  PLAYBACK_W,
  S4_HOUSE_FEED_RECT,
  S4_PHONE_FEED_RECT,
  S4_SHOP_FEED_RECT,
} from './components/RecordingPlaybackScreen';
import {
  CCTV_HILANG_S4_BEATS,
  CCTV_HILANG_S4_DURATION,
  CCTV_HILANG_S5_BEATS as B,
  CCTV_HILANG_S5_DURATION,
  CCTV_HILANG_S5_PHRASES,
  CCTV_HILANG_S5_VO,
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

const S4_END_OFFSET = CCTV_HILANG_S4_DURATION - 1 - CCTV_HILANG_S4_BEATS.shoot3Swap;
const S4_END_DRIFT = Math.sin(S4_END_OFFSET * 0.03) * 0.012;
const S4_PLAY_FRAME_OFFSET = CCTV_HILANG_S4_DURATION - 1 - CCTV_HILANG_S4_BEATS.scrubEnd;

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
  pos: [1.52, 1.92, -0.45],
  target: [-1.05, 1.65, -4.35],
  fov: 59,
};

const SHOP_ARRIVE: CameraPose = {
  pos: [0.68, 1.96, -0.68],
  target: [-1.34, 1.52, -4.28],
  fov: 57,
};

const SHOP_HOLD_END: CameraPose = {
  pos: [0.58, 1.95, -0.74],
  target: [-1.36, 1.5, -4.26],
  fov: 56.6,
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

const curve = (points: Vec3[]) =>
  new THREE.CatmullRomCurve3(
    points.map((p) => new THREE.Vector3(...p)),
    false,
    'centripetal'
  );

const SHOP_POS_CURVE = curve([
  SHOP_START.pos,
  [1.24, 1.94, -0.52],
  [0.94, 1.96, -0.62],
  SHOP_ARRIVE.pos,
]);

const SHOP_TARGET_CURVE = curve([
  SHOP_START.target,
  [-1.16, 1.6, -4.32],
  [-1.26, 1.55, -4.3],
  SHOP_ARRIVE.target,
]);

const HOUSE_POS_CURVE = curve([
  HOUSE_START.pos,
  [0.32, 1.78, 0.78],
  [-0.36, 1.72, 0.74],
  HOUSE_ARRIVE.pos,
]);

const HOUSE_TARGET_CURVE = curve([
  HOUSE_START.target,
  [-0.04, 1.46, -4.2],
  [0.1, 1.51, -4.24],
  HOUSE_ARRIVE.target,
]);

function lerpPose(a: CameraPose, b: CameraPose, t: number): CameraPose {
  const l = (x: number, y: number) => x + (y - x) * t;
  return {
    pos: [l(a.pos[0], b.pos[0]), l(a.pos[1], b.pos[1]), l(a.pos[2], b.pos[2])],
    target: [
      l(a.target[0], b.target[0]),
      l(a.target[1], b.target[1]),
      l(a.target[2], b.target[2]),
    ],
    fov: l(a.fov, b.fov),
  };
}

function curvePose(
  posCurve: THREE.CatmullRomCurve3,
  targetCurve: THREE.CatmullRomCurve3,
  u: number,
  fovA: number,
  fovB: number
): CameraPose {
  const p = posCurve.getPoint(u);
  const t = targetCurve.getPoint(u);
  return { pos: [p.x, p.y, p.z], target: [t.x, t.y, t.z], fov: fovA + (fovB - fovA) * u };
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
      return curvePose(SHOP_POS_CURVE, SHOP_TARGET_CURVE, u, SHOP_START.fov, SHOP_ARRIVE.fov);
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
    return curvePose(HOUSE_POS_CURVE, HOUSE_TARGET_CURVE, u, HOUSE_START.fov, HOUSE_ARRIVE.fov);
  }

  if (frame <= B.cardIn) {
    const holdT = interpolate(frame, [B.houseArrive, B.cardIn], [0, 1], {
      ...clamp,
      easing: Easing.out(Easing.sin),
    });
    return lerpPose(HOUSE_ARRIVE, HOUSE_HOLD_END, holdT);
  }

  const endT = interpolate(frame, [B.cardIn, CCTV_HILANG_S5_DURATION - 1], [0, 1], {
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
    label: 'Pernah',
    enterFrame: B.optYes,
    accent: 'orange',
    icon: <VideoOff size={27} color={P.orangeBright} strokeWidth={2.5} />,
  },
  {
    label: 'Belum pernah',
    enterFrame: B.optNo,
    accent: 'emerald',
    icon: <ShieldCheck size={27} color={P.emeraldBright} strokeWidth={2.5} />,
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

const HouseFeedWorld: React.FC<{ frame: number }> = ({ frame }) => (
  <HouseLivingRoomNight3D frame={frame} showDefaultCctv={false} enableReflector={false} />
);

const NightShopFeedWorld: React.FC<{
  feedSimFrame: number;
  blankPosTex: THREE.CanvasTexture;
}> = ({ feedSimFrame, blankPosTex }) => {
  const nightLights: ShopLightState = {
    interiorRear: 0.16,
    interiorMid: 0.2,
    interiorFront: 0.24,
    frontCanopy: 0.86,
    frontSign: 0.44,
  };

  return (
    <ShopWorld3D
      doorOpen={0}
      nightProgress={1}
      lights={nightLights}
      doorClosed
      showSideAndBackDetail
      posTexture={blankPosTex}
    >
      <pointLight
        position={[0.15, 2.75, 1.55]}
        intensity={2.2}
        distance={7.2}
        decay={1.55}
        color="#FFE3BD"
      />
      <ShopPerson3D frame={feedSimFrame} enterFrame={72} />
    </ShopWorld3D>
  );
};

const SceneWorld: React.FC<{ bridgeFromPrev?: boolean }> = ({
  bridgeFromPrev = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { gl, scene } = useThree();

  const pose = sampleMainCamera(frame);
  const isPhoneShot = frame < B.shopSwap;
  const isShopShot = frame >= B.shopSwap && frame < B.houseSwap;
  const isHouseShot = frame >= B.houseSwap;

  const screenMeshRef = useRef<THREE.Mesh>(null);
  const houseFeedScene = useMemo(() => new THREE.Scene(), []);
  const nightShopFeedScene = useMemo(() => new THREE.Scene(), []);

  const blankPosTex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 16;
    c.height = 16;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#070F20';
    ctx.fillRect(0, 0, 16, 16);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  const monitorHud = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = PLAYBACK_W;
    canvas.height = PLAYBACK_H;
    const ctx = canvas.getContext('2d')!;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 6;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    return { canvas, ctx, tex };
  }, []);

  const phoneHud = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 768;
    canvas.height = 1536;
    const ctx = canvas.getContext('2d')!;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 6;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    return { canvas, ctx, tex };
  }, []);

  const { shopFeedRT, shopFeedCam, houseFeedRT, houseFeedCam, phoneFeedRT, phoneFeedCam } =
    useMemo(() => {
      const supportsFloat =
        gl.capabilities.isWebGL2 &&
        (gl.extensions.has('EXT_color_buffer_float') ||
          gl.extensions.has('EXT_color_buffer_half_float'));
      const rtType = supportsFloat ? THREE.HalfFloatType : THREE.UnsignedByteType;

      const sRT = new THREE.WebGLRenderTarget(S4_SHOP_FEED_RECT.w, S4_SHOP_FEED_RECT.h, {
        type: rtType,
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
      });
      const sCam = new THREE.PerspectiveCamera(
        56,
        S4_SHOP_FEED_RECT.w / S4_SHOP_FEED_RECT.h,
        0.1,
        80
      );
      sCam.position.set(-0.68, 2.48, -5.58);
      sCam.lookAt(0.18, 1.02, -1.55);
      sCam.updateMatrixWorld();

      const hRT = new THREE.WebGLRenderTarget(S4_HOUSE_FEED_RECT.w, S4_HOUSE_FEED_RECT.h, {
        type: rtType,
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
      });
      const hCam = new THREE.PerspectiveCamera(
        60,
        S4_HOUSE_FEED_RECT.w / S4_HOUSE_FEED_RECT.h,
        0.1,
        60
      );
      hCam.position.set(1.72, 2.52, -4.74);
      hCam.lookAt(-0.35, 0.85, -2.35);
      hCam.updateMatrixWorld();

      const pRT = new THREE.WebGLRenderTarget(S4_PHONE_FEED_RECT.w, S4_PHONE_FEED_RECT.h, {
        type: rtType,
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
      });
      const pCam = new THREE.PerspectiveCamera(
        52,
        S4_PHONE_FEED_RECT.w / S4_PHONE_FEED_RECT.h,
        0.1,
        80
      );
      pCam.position.set(0.32, 2.38, -2.58);
      pCam.lookAt(-0.04, 1.18, 0.55);
      pCam.updateMatrixWorld();

      return {
        shopFeedRT: sRT,
        shopFeedCam: sCam,
        houseFeedRT: hRT,
        houseFeedCam: hCam,
        phoneFeedRT: pRT,
        phoneFeedCam: pCam,
      };
    }, [gl]);

  const monitorMaterial = useMemo(() => {
    const SF = S4_SHOP_FEED_RECT;
    const HF = S4_HOUSE_FEED_RECT;
    return new THREE.ShaderMaterial({
      uniforms: {
        uShopTex: { value: shopFeedRT.texture },
        uHouseTex: { value: houseFeedRT.texture },
        uHudTex: { value: monitorHud.tex },
        uShopRect: {
          value: new THREE.Vector4(
            SF.x / PLAYBACK_W,
            1 - (SF.y + SF.h) / PLAYBACK_H,
            SF.w / PLAYBACK_W,
            SF.h / PLAYBACK_H
          ),
        },
        uHouseRect: {
          value: new THREE.Vector4(
            HF.x / PLAYBACK_W,
            1 - (HF.y + HF.h) / PLAYBACK_H,
            HF.w / PLAYBACK_W,
            HF.h / PLAYBACK_H
          ),
        },
        uTime: { value: 0 },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D uShopTex;
        uniform sampler2D uHouseTex;
        uniform sampler2D uHudTex;
        uniform vec4 uShopRect;
        uniform vec4 uHouseRect;
        uniform float uTime;
        varying vec2 vUv;

        void main() {
          vec3 col = vec3(0.02, 0.04, 0.08);

          if (
            vUv.x >= uShopRect.x && vUv.x <= uShopRect.x + uShopRect.z &&
            vUv.y >= uShopRect.y && vUv.y <= uShopRect.y + uShopRect.w
          ) {
            vec2 fUv = (vUv - uShopRect.xy) / uShopRect.zw;
            vec3 feed = texture2D(uShopTex, clamp(fUv, 0.002, 0.998)).rgb;
            feed = feed / (1.0 + feed * 0.34);
            feed *= 0.94;
            feed *= 0.98 + 0.02 * sin(fUv.y * 220.0 + uTime * 6.0);
            col = feed;
          } else if (
            vUv.x >= uHouseRect.x && vUv.x <= uHouseRect.x + uHouseRect.z &&
            vUv.y >= uHouseRect.y && vUv.y <= uHouseRect.y + uHouseRect.w
          ) {
            vec2 fUv = (vUv - uHouseRect.xy) / uHouseRect.zw;
            vec3 feed = texture2D(uHouseTex, clamp(fUv, 0.002, 0.998)).rgb;
            feed = feed / (1.0 + feed * 0.34);
            feed *= 0.94;
            feed *= 0.98 + 0.02 * sin(fUv.y * 220.0 + uTime * 6.0);
            col = feed;
          }

          vec4 hudCol = texture2D(uHudTex, vUv);
          col = mix(col, hudCol.rgb * 0.88, hudCol.a);

          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
  }, [shopFeedRT.texture, houseFeedRT.texture, monitorHud.tex]);

  const phoneMaterial = useMemo(() => {
    const PF = S4_PHONE_FEED_RECT;
    const W = 768;
    const H = 1536;
    return new THREE.ShaderMaterial({
      uniforms: {
        uFeedTex: { value: phoneFeedRT.texture },
        uHudTex: { value: phoneHud.tex },
        uFeedRect: {
          value: new THREE.Vector4(
            PF.x / W,
            1 - (PF.y + PF.h) / H,
            PF.w / W,
            PF.h / H
          ),
        },
        uShowFeed: { value: 1 },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D uFeedTex;
        uniform sampler2D uHudTex;
        uniform vec4 uFeedRect;
        uniform float uShowFeed;
        varying vec2 vUv;

        void main() {
          vec3 col = vec3(0.02, 0.04, 0.08);

          if (
            uShowFeed > 0.5 &&
            vUv.x >= uFeedRect.x && vUv.x <= uFeedRect.x + uFeedRect.z &&
            vUv.y >= uFeedRect.y && vUv.y <= uFeedRect.y + uFeedRect.w
          ) {
            vec2 fUv = (vUv - uFeedRect.xy) / uFeedRect.zw;
            vec3 feed = texture2D(uFeedTex, clamp(fUv, 0.002, 0.998)).rgb;
            feed = feed / (1.0 + feed * 0.34);
            feed *= 0.95;
            col = feed;
          }

          vec4 hudCol = texture2D(uHudTex, vUv);
          col = mix(col, hudCol.rgb * 0.88, hudCol.a);

          float sheen = smoothstep(0.55, 0.0, abs(vUv.x - vUv.y * 0.6 - 0.18)) * 0.014;
          col += vec3(sheen);

          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
  }, [phoneFeedRT.texture, phoneHud.tex]);

  useEffect(() => {
    return () => {
      blankPosTex.dispose();
      monitorHud.tex.dispose();
      phoneHud.tex.dispose();
      shopFeedRT.dispose();
      houseFeedRT.dispose();
      phoneFeedRT.dispose();
      monitorMaterial.dispose();
      phoneMaterial.dispose();
    };
  }, [
    blankPosTex,
    monitorHud,
    phoneHud,
    shopFeedRT,
    houseFeedRT,
    phoneFeedRT,
    monitorMaterial,
    phoneMaterial,
  ]);

  const feedSimFrame = 168 + (S4_PLAY_FRAME_OFFSET + frame) * 0.85;
  const phonePlaybackMin = 21 * 60 + 47 + (6 + (S4_PLAY_FRAME_OFFSET + frame) / 30) / 60;

  useMemo(() => {
    if (isPhoneShot) {
      drawScene4PhoneScreen(phoneHud.ctx, phoneHud.canvas.width, phoneHud.canvas.height, {
        frame: frame + CCTV_HILANG_S4_DURATION,
        open01: 1,
        tapHighlight01: 0,
        scrub01: 1,
        isScrubbing: false,
        isPlaying: true,
        playbackMin: phonePlaybackMin,
      });
      phoneHud.tex.needsUpdate = true;
    } else if (isShopShot) {
      drawScene4MonitorScreen(monitorHud.ctx, monitorHud.canvas.width, monitorHud.canvas.height, {
        frame: frame + 180,
        arranged01: 1,
      });
      monitorHud.tex.needsUpdate = true;
      monitorMaterial.uniforms.uTime.value = frame / 30;
    }
  }, [isPhoneShot, isShopShot, frame, phoneHud, monitorHud, monitorMaterial, phonePlaybackMin]);

  useFrame(() => {
    const prevTarget = gl.getRenderTarget();
    const prevAutoClear = gl.autoClear;
    gl.autoClear = true;

    if (isPhoneShot) {
      if (scene.environment && nightShopFeedScene.environment !== scene.environment) {
        nightShopFeedScene.environment = scene.environment;
        nightShopFeedScene.environmentIntensity = 0.45;
      }
      gl.setRenderTarget(phoneFeedRT);
      gl.clear();
      gl.render(nightShopFeedScene, phoneFeedCam);
    } else if (isShopShot) {
      const screen = screenMeshRef.current;
      if (screen) {
        screen.visible = false;
        gl.setRenderTarget(shopFeedRT);
        gl.clear();
        gl.render(scene, shopFeedCam);
        screen.visible = true;
      }

      if (scene.environment && houseFeedScene.environment !== scene.environment) {
        houseFeedScene.environment = scene.environment;
        houseFeedScene.environmentIntensity = 0.48;
      }
      gl.setRenderTarget(houseFeedRT);
      gl.clear();
      gl.render(houseFeedScene, houseFeedCam);
    }

    gl.setRenderTarget(prevTarget);
    gl.autoClear = prevAutoClear;
  }, -1);

  const dx = pose.target[0] - pose.pos[0];
  const dy = pose.target[1] - pose.pos[1];
  const dz = pose.target[2] - pose.pos[2];
  const focusDistance = isPhoneShot ? 0.34 : Math.hypot(dx, dy, dz);
  const focusRange = isPhoneShot ? 0.35 : isShopShot ? 2.4 : 2.8;
  const dofBlur = isPhoneShot ? 0.002 : 0.0014;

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
        bloomStrength={isPhoneShot ? 0.17 : 0.2}
        exposure={isPhoneShot ? 1.03 : 1.04}
        fps={fps}
      />

      {isPhoneShot &&
        createPortal(
          <NightShopFeedWorld feedSimFrame={feedSimFrame} blankPosTex={blankPosTex} />,
          nightShopFeedScene
        )}

      {isShopShot && createPortal(<HouseFeedWorld frame={frame} />, houseFeedScene)}

      {isPhoneShot && (
        <>
          <HomeNightWorld3D />
          <group position={pose.pos} quaternion={camQuat}>
            <ForegroundPhone3D
              frame={frame + CCTV_HILANG_S4_DURATION}
              screenMaterial={phoneMaterial}
              tapFrame={-100}
              tapTarget={[0.011, 0.0145]}
              enterRange={[-1, 0]}
              lowerRange={null}
              enableShift={false}
              swayFrameOffset={bridgeFromPrev ? 0 : CCTV_HILANG_S4_DURATION}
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
          posTexture={blankPosTex}
        >
          <ShopInteriorEnhancements3D volumetricStrength={0.62} />
          <CctvMonitorDeskExtras3D isFrozen={false} frame={localShopFrame} showRecorder={false} />

          <RecorderDissection3D
            frame={localShopFrame + 240}
            lidOpen01={0}
            newBlockIn01={0}
            push01={0}
            power01={1}
            unplug01={0}
            fanAngle={(localShopFrame + 240) * 0.34}
            highlightBay01={0.7}
            storageMode="organized"
            arranged01={1}
            hidePowerCord
            checkPulse01={0.28}
          />

          <BackupPowerAndCables3D checkPulse01={0.28} />

          <group position={[-1.58, 0, -3.7]}>
            <group position={[-0.22, 0.94, 0.02]} rotation={[0, 0.16, 0]}>
              <group position={[0, 0.34, -0.02]} rotation={[-0.08, 0, 0]}>
                <mesh ref={screenMeshRef} position={[0, 0, 0.0155]} material={monitorMaterial}>
                  <planeGeometry args={[0.445, 0.275]} />
                </mesh>
              </group>
            </group>
          </group>

          <DetailedCctvUnit3D
            variant="wired"
            mountPos={HERO_WIRED_POS}
            baseTarget={[-0.65, 0.82, -2.55]}
            frame={frame}
            sweepAngleRad={0.07}
            sweepSpeed={0.032}
            sweepPhase={0.2}
            beamOpacity={0.095}
            coneLength={4.2}
            coneRadius={1.45}
            zoneLightIntensity={1.05}
          />

          <DetailedCctvUnit3D
            variant="wireless"
            mountPos={HERO_WIRELESS_POS}
            baseTarget={[0.62, 0.85, -2.55]}
            frame={frame}
            sweepAngleRad={0.07}
            sweepSpeed={0.03}
            sweepPhase={2.4}
            beamOpacity={0.095}
            coneLength={4.2}
            coneRadius={1.45}
            zoneLightIntensity={1.05}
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
            zoneLightIntensity={1.45}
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

const S4TopScrimFade: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame >= 18) return null;
  const opacity = interpolate(frame, [0, 18], [1, 0], clamp);
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
        height: 380,
        opacity,
        background:
          'linear-gradient(to bottom, rgba(4, 9, 21, 0.5) 0%, rgba(11, 22, 44, 0.14) 58%, rgba(11, 22, 44, 0) 100%)',
        pointerEvents: 'none',
      }}
    />
  );
};

export const Scene5RekamanHilangView: React.FC<{ bridgeFromPrev?: boolean }> = ({
  bridgeFromPrev = false,
}) => {
  const { width, height } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: P.navyDeep, overflow: 'hidden' }}>
      <Audio src={staticFile(CCTV_HILANG_S5_VO)} volume={1} />

      <SfxCue frame={B.shopSwap} sfx="transition-whoosh-soft" volume={0.08} />
      <SfxCue frame={B.houseSwap} sfx="transition-whoosh-soft" volume={0.08} />
      <SfxCue frame={B.cardIn} sfx="pop-in" volume={0.09} />
      <SfxCue frame={B.optYes} sfx="tick-soft" volume={0.08} />
      <SfxCue frame={B.optNo} sfx="tick-soft" volume={0.08} />
      <SfxCue frame={B.commentCue} sfx="click-soft" volume={0.09} />
      <SfxCue frame={B.cardOut} sfx="transition-swipe" volume={0.08} />
      <SfxCue frame={B.endCardStart} sfx="transition-whoosh-soft" volume={0.1} />
      <SfxCue frame={B.endCardSettled} sfx="confirm-chime" volume={0.1} />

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
        <SceneWorld bridgeFromPrev={bridgeFromPrev} />
      </ThreeCanvas>

      <TransitionCurtain />

      {bridgeFromPrev && <S4TopScrimFade />}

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
        question="Pernah rekaman CCTV-mu hilang pas lagi dibutuhkan?"
        questionFontSize={45}
        cardIn={B.cardIn}
        cardOut={B.cardOut}
        commentCue={B.commentCue}
        options={POLL_OPTIONS}
        safeTop={350}
        safeBottom={440}
        optionPadding="24px 28px"
        optionGap={20}
      />

      <CctvEndCardFull startFrame={B.endCardStart} settledFrame={B.endCardSettled} />

      {CCTV_HILANG_S5_PHRASES.map((phraseWords, idx) => (
        <BottomSubtitleBar
          key={idx}
          words={phraseWords}
          stylePreset={CCTV_SUB_PRESET}
          fontSize={40}
          bottomOffset={280}
          maxWordsPerLine={phraseWords.length === 8 ? 4 : 6}
        />
      ))}

      {CCTV_HILANG_S5_DURATION < 0 && null}
    </AbsoluteFill>
  );
};

export const Scene5RekamanHilang: React.FC = () => <Scene5RekamanHilangView />;
