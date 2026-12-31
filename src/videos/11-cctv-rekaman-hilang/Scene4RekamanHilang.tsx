import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { ThreeCanvas } from '@remotion/three';
import { createPortal, useFrame, useThree } from '@react-three/fiber';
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
import { ForegroundPhone3D } from '../09-cctv/components/ForegroundPhone3D';
import { HomeNightWorld3D } from '../09-cctv/components/HomeNightWorld3D';
import { ThumbScrubGesture } from '../09-cctv/components/PhoneHand3D';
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
  drawScene3PlaybackScreen,
  drawScene4MonitorScreen,
  drawScene4PhoneScreen,
  PLAYBACK_FEED_RECT,
  PLAYBACK_H,
  PLAYBACK_W,
  S4_HOUSE_FEED_RECT,
  S4_PHONE_FEED_RECT,
  S4_SHOP_FEED_RECT,
} from './components/RecordingPlaybackScreen';
import {
  CCTV_HILANG_S3_BEATS,
  CCTV_HILANG_S3_DURATION,
  CCTV_HILANG_S4_BEATS as B,
  CCTV_HILANG_S4_DURATION,
  CCTV_HILANG_S4_PHRASES,
  CCTV_HILANG_S4_VO,
  CCTV_PALETTE as P,
  CCTV_SUB_PRESET,
  HERO_WIRED_POS,
  HERO_WIRELESS_POS,
  MONITOR_CENTER,
  Vec3,
} from './timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

interface CameraPose {
  pos: Vec3;
  target: Vec3;
  fov: number;
}

const S1_MACRO_START: CameraPose = {
  pos: [-1.2, 1.32, -3.08],
  target: [-1.45, 0.99, -3.84],
  fov: 45.2,
};

const S3_END_POSE: CameraPose = {
  pos: [-1.628, 1.348, -2.58],
  target: MONITOR_CENTER,
  fov: 43.8,
};

const S1_MACRO_SETTLE: CameraPose = {
  pos: [-1.18, 1.3, -3.14],
  target: [-1.45, 0.99, -3.84],
  fov: 45.0,
};

const S1_WIDE_ARRIVE: CameraPose = {
  pos: [-1.2, 1.49, -2.3],
  target: [-1.64, 1.13, -3.75],
  fov: 52.0,
};

const S1_WIDE_HOLD: CameraPose = {
  pos: [-1.18, 1.48, -2.28],
  target: [-1.63, 1.12, -3.75],
  fov: 51.8,
};

const S2_ARRIVE: CameraPose = {
  pos: [-1.08, 1.28, -2.42],
  target: [-1.34, 1.03, -3.84],
  fov: 50.0,
};

const S2_HOLD_END: CameraPose = {
  pos: [-1.06, 1.25, -2.56],
  target: [-1.31, 1.02, -3.85],
  fov: 48.2,
};

const curve = (points: Vec3[]) =>
  new THREE.CatmullRomCurve3(
    points.map((p) => new THREE.Vector3(...p)),
    false,
    'centripetal'
  );

const S1_PULL_POS = curve([
  S1_MACRO_SETTLE.pos,
  [-1.18, 1.38, -2.76],
  [-1.19, 1.44, -2.48],
  S1_WIDE_ARRIVE.pos,
]);

const S1_PULL_TARGET = curve([
  S1_MACRO_SETTLE.target,
  [-1.53, 1.06, -3.8],
  [-1.6, 1.1, -3.77],
  S1_WIDE_ARRIVE.target,
]);

const S1_TO_S2_POS = curve([
  S1_WIDE_HOLD.pos,
  [-1.12, 1.37, -2.34],
  S2_ARRIVE.pos,
]);

const S1_TO_S2_TARGET = curve([
  S1_WIDE_HOLD.target,
  [-1.48, 1.07, -3.8],
  S2_ARRIVE.target,
]);

const S3_TO_S4_POS = curve([
  S3_END_POSE.pos,
  [-1.46, 1.335, -2.84],
  [-1.29, 1.312, -3.04],
  S1_MACRO_SETTLE.pos,
]);

const S3_TO_S4_TARGET = curve([
  S3_END_POSE.target,
  [-1.66, 1.15, -3.76],
  [-1.53, 1.04, -3.82],
  S1_MACRO_SETTLE.target,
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

const holdEase = { ...clamp, easing: Easing.inOut(Easing.sin) };
const moveEase = { ...clamp, easing: Easing.inOut(Easing.cubic) };

function sampleCamera(frame: number, bridgeFromPrev = false): CameraPose {
  if (frame >= B.shoot3Swap) {
    const drift = Math.sin((frame - B.shoot3Swap) * 0.03) * 0.012;
    return {
      pos: [drift, 1.32, 1.38],
      target: [drift * 0.4, 1.18, -2.4],
      fov: 50,
    };
  }

  let pose: CameraPose;
  if (bridgeFromPrev && frame <= 34) {
    const u = interpolate(frame, [0, 34], [0, 1], moveEase);
    pose = curvePose(S3_TO_S4_POS, S3_TO_S4_TARGET, u, S3_END_POSE.fov, S1_MACRO_SETTLE.fov);
  } else if (bridgeFromPrev && frame <= B.s1PullStart) {
    pose = S1_MACRO_SETTLE;
  } else if (frame <= B.s1PullStart) {
    pose = lerpPose(
      S1_MACRO_START,
      S1_MACRO_SETTLE,
      interpolate(frame, [0, B.s1PullStart], [0, 1], holdEase)
    );
  } else if (frame <= B.s1PullArrive) {
    const u = interpolate(frame, [B.s1PullStart, B.s1PullArrive], [0, 1], moveEase);
    pose = curvePose(S1_PULL_POS, S1_PULL_TARGET, u, S1_MACRO_SETTLE.fov, S1_WIDE_ARRIVE.fov);
  } else if (frame <= B.s1HoldEnd) {
    pose = lerpPose(
      S1_WIDE_ARRIVE,
      S1_WIDE_HOLD,
      interpolate(frame, [B.s1PullArrive, B.s1HoldEnd], [0, 1], holdEase)
    );
  } else if (frame <= B.s2Arrive) {
    const u = interpolate(frame, [B.s1HoldEnd, B.s2Arrive], [0, 1], moveEase);
    pose = curvePose(S1_TO_S2_POS, S1_TO_S2_TARGET, u, S1_WIDE_HOLD.fov, S2_ARRIVE.fov);
  } else {
    pose = lerpPose(
      S2_ARRIVE,
      S2_HOLD_END,
      interpolate(frame, [B.s2Arrive, B.s2HoldEnd], [0, 1], holdEase)
    );
  }

  const baseSway = bridgeFromPrev && frame < 34 ? interpolate(frame, [0, 34], [0.0015, 0.001], clamp) : 0.001;
  const swayAmp = interpolate(frame, [0, B.s1PullArrive, B.s2Arrive], [baseSway, 0.0015, 0.0011], clamp);
  return {
    ...pose,
    pos: [
      pose.pos[0] + Math.sin(frame * 0.071) * swayAmp,
      pose.pos[1] + Math.sin(frame * 0.093 + 1.3) * swayAmp * 0.7,
      pose.pos[2],
    ],
  };
}

function computeCameraQuaternion(pos: Vec3, target: Vec3): THREE.Quaternion {
  const m = new THREE.Matrix4();
  m.lookAt(new THREE.Vector3(...pos), new THREE.Vector3(...target), new THREE.Vector3(0, 1, 0));
  return new THREE.Quaternion().setFromRotationMatrix(m);
}

const PHONE_TAP_TARGET: [number, number] = [0.011, 0.0145];
const PHONE_SCRUB_GESTURE: ThumbScrubGesture = {
  startFrame: B.scrubStart,
  endFrame: B.scrubEnd,
  from: [0.0249, -0.0364],
  to: [0.0035, -0.0364],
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

  const pose = sampleCamera(frame, bridgeFromPrev);
  const isHomeShot = frame >= B.shoot3Swap;
  const s3BridgeActive = bridgeFromPrev && !isHomeShot && frame < 36;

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
    tex.anisotropy = 8;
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
    tex.anisotropy = 8;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    return { canvas, ctx, tex };
  }, []);

  const s3BridgeHud = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = PLAYBACK_W;
    canvas.height = PLAYBACK_H;
    const ctx = canvas.getContext('2d')!;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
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
    const PF3 = PLAYBACK_FEED_RECT;
    return new THREE.ShaderMaterial({
      uniforms: {
        uShopTex: { value: shopFeedRT.texture },
        uHouseTex: { value: houseFeedRT.texture },
        uHudTex: { value: monitorHud.tex },
        uS3FeedTex: { value: phoneFeedRT.texture },
        uS3HudTex: { value: s3BridgeHud.tex },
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
        uS3FeedRect: {
          value: new THREE.Vector4(
            PF3.x / PLAYBACK_W,
            1 - (PF3.y + PF3.h) / PLAYBACK_H,
            PF3.w / PLAYBACK_W,
            PF3.h / PLAYBACK_H
          ),
        },
        uTime: { value: 0 },
        uBridgeS3Alpha: { value: 0 },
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
        uniform sampler2D uS3FeedTex;
        uniform sampler2D uS3HudTex;
        uniform vec4 uShopRect;
        uniform vec4 uHouseRect;
        uniform vec4 uS3FeedRect;
        uniform float uTime;
        uniform float uBridgeS3Alpha;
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

          if (uBridgeS3Alpha > 0.005) {
            vec3 s3Col = vec3(0.02, 0.04, 0.08);
            if (
              vUv.x >= uS3FeedRect.x && vUv.x <= uS3FeedRect.x + uS3FeedRect.z &&
              vUv.y >= uS3FeedRect.y && vUv.y <= uS3FeedRect.y + uS3FeedRect.w
            ) {
              vec2 s3Uv = (vUv - uS3FeedRect.xy) / uS3FeedRect.zw;
              vec3 s3Feed = texture2D(uS3FeedTex, clamp(s3Uv, 0.002, 0.998)).rgb;
              s3Feed = s3Feed / (1.0 + s3Feed * 0.42);
              s3Feed *= 0.92;
              s3Feed *= 0.97 + 0.03 * sin(s3Uv.y * 260.0 + uTime * 8.0);
              s3Col = s3Feed;
            }
            vec4 s3HudCol = texture2D(uS3HudTex, vUv);
            s3Col = mix(s3Col, s3HudCol.rgb * 0.88, s3HudCol.a);
            col = mix(col, s3Col, uBridgeS3Alpha);
          }

          float sheen = smoothstep(0.55, 0.0, abs(vUv.x - vUv.y * 0.6 - 0.18)) * 0.015;
          col += vec3(sheen);

          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
  }, [shopFeedRT.texture, houseFeedRT.texture, monitorHud.tex, phoneFeedRT.texture, s3BridgeHud.tex]);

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
        uShowFeed: { value: 0 },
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
      s3BridgeHud.tex.dispose();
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
    s3BridgeHud,
    shopFeedRT,
    houseFeedRT,
    phoneFeedRT,
    monitorMaterial,
    phoneMaterial,
  ]);

  const arranged01 = interpolate(frame, [B.arrangeStart, B.arrangeEnd], [0, 1], moveEase);
  const lidOpen01 = interpolate(frame, [B.lidCloseStart, B.lidCloseEnd], [1, 0], moveEase);
  const checkPulse01 = interpolate(
    frame,
    [B.checkPulseStart, B.checkPulsePeak, B.checkPulseEnd],
    [0, 1, 0.28],
    clamp
  );

  // Shoot 3 phone state
  const open01 = interpolate(frame, [B.phoneTap, B.phoneOpenDone], [0, 1], moveEase);
  const tapHighlight01 = interpolate(
    frame,
    [B.phoneTap - 3, B.phoneTap + 1, B.phoneTap + 10],
    [0, 1, 0],
    clamp
  );
  const scrub01 = interpolate(frame, [B.scrubStart, B.scrubEnd], [0, 1], moveEase);
  const isScrubbing = frame >= B.scrubStart && frame < B.scrubEnd;
  const isPlaying = frame >= B.playStart;

  const SCRUB_FROM_MIN = 23 * 60 + 30;
  const SCRUB_TO_MIN = 21 * 60 + 47 + 6 / 60;
  const playbackMin =
    frame < B.scrubStart
      ? SCRUB_FROM_MIN
      : frame < B.scrubEnd
      ? SCRUB_FROM_MIN + (SCRUB_TO_MIN - SCRUB_FROM_MIN) * scrub01
      : SCRUB_TO_MIN + ((frame - B.scrubEnd) / 30) * (1 / 60);

  const feedSimFrame = s3BridgeActive
    ? 175 + Math.max(0, CCTV_HILANG_S3_DURATION - 1 - CCTV_HILANG_S3_BEATS.footageReveal + frame) * 0.7
    : frame < B.scrubStart
    ? 248
    : frame < B.scrubEnd
    ? interpolate(scrub01, [0, 1], [248, 168])
    : 168 + (frame - B.scrubEnd) * 0.85;

  const s3BridgeAlpha = s3BridgeActive
    ? interpolate(frame, [26, 34], [1, 0], moveEase)
    : 0;

  useMemo(() => {
    if (!isHomeShot) {
      drawScene4MonitorScreen(monitorHud.ctx, monitorHud.canvas.width, monitorHud.canvas.height, {
        frame,
        arranged01,
      });
      monitorHud.tex.needsUpdate = true;
      monitorMaterial.uniforms.uTime.value = frame / 30;
      monitorMaterial.uniforms.uBridgeS3Alpha.value = s3BridgeAlpha;
      if (s3BridgeAlpha > 0.005) {
        drawScene3PlaybackScreen(s3BridgeHud.ctx, s3BridgeHud.canvas.width, s3BridgeHud.canvas.height, {
          frame: CCTV_HILANG_S3_DURATION - 1 + frame,
          mode: 'clock-fix',
          dateFix01: 1,
          footageReveal01: 1,
          cursorX: 0,
          cursorY: 0,
          cursorOpacity: 0,
          cursorPressed: false,
        });
        s3BridgeHud.tex.needsUpdate = true;
      }
    } else {
      drawScene4PhoneScreen(phoneHud.ctx, phoneHud.canvas.width, phoneHud.canvas.height, {
        frame,
        open01,
        tapHighlight01,
        scrub01,
        isScrubbing,
        isPlaying,
        playbackMin,
      });
      phoneHud.tex.needsUpdate = true;
      phoneMaterial.uniforms.uShowFeed.value = open01 >= 0.45 ? 1 : 0;
    }
  }, [
    isHomeShot,
    frame,
    arranged01,
    monitorHud,
    monitorMaterial,
    s3BridgeHud,
    s3BridgeAlpha,
    phoneHud,
    phoneMaterial,
    open01,
    tapHighlight01,
    scrub01,
    isScrubbing,
    isPlaying,
    playbackMin,
  ]);

  useFrame(() => {
    const prevTarget = gl.getRenderTarget();
    const prevAutoClear = gl.autoClear;
    gl.autoClear = true;

    if (!isHomeShot) {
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

      if (s3BridgeAlpha > 0.005) {
        if (scene.environment && nightShopFeedScene.environment !== scene.environment) {
          nightShopFeedScene.environment = scene.environment;
          nightShopFeedScene.environmentIntensity = 0.45;
        }
        gl.setRenderTarget(phoneFeedRT);
        gl.clear();
        gl.render(nightShopFeedScene, phoneFeedCam);
      }
    } else if (open01 >= 0.4) {
      if (scene.environment && nightShopFeedScene.environment !== scene.environment) {
        nightShopFeedScene.environment = scene.environment;
        nightShopFeedScene.environmentIntensity = 0.45;
      }
      gl.setRenderTarget(phoneFeedRT);
      gl.clear();
      gl.render(nightShopFeedScene, phoneFeedCam);
    }

    gl.setRenderTarget(prevTarget);
    gl.autoClear = prevAutoClear;
  }, -1);

  const dx = pose.target[0] - pose.pos[0];
  const dy = pose.target[1] - pose.pos[1];
  const dz = pose.target[2] - pose.pos[2];
  const focusDistance = isHomeShot ? 0.34 : Math.hypot(dx, dy, dz);

  const bridgeBlend = bridgeFromPrev ? interpolate(frame, [0, 28], [0, 1], clamp) : 1;
  const isMacroRecorder = !isHomeShot && frame < B.s1PullStart;
  const targetDofBlur = isHomeShot ? 0.002 : isMacroRecorder ? 0.0014 : 0.0012;
  const targetFocusRange = isHomeShot ? 0.35 : isMacroRecorder ? 0.72 : 1.25;
  const dofBlur = isHomeShot ? targetDofBlur : interpolate(bridgeBlend, [0, 1], [0.0012, targetDofBlur]);
  const focusRange = isHomeShot ? targetFocusRange : interpolate(bridgeBlend, [0, 1], [1.25, targetFocusRange]);

  const lights: ShopLightState = {
    interiorRear: interpolate(bridgeBlend, [0, 1], [0.58, 0.62]),
    interiorMid: interpolate(bridgeBlend, [0, 1], [0.62, 0.66]),
    interiorFront: interpolate(bridgeBlend, [0, 1], [0.5, 0.56]),
    frontCanopy: interpolate(bridgeBlend, [0, 1], [0.18, 0.2]),
    frontSign: 0.3,
  };

  const baseInspect = interpolate(bridgeBlend, [0, 1], [0.1116, 0.58]);
  const inspectLight =
    baseInspect * interpolate(frame, [B.lidCloseStart, B.lidCloseEnd], [1, 0.45], clamp);

  const camQuat = isHomeShot ? computeCameraQuaternion(pose.pos, pose.target) : undefined;

  return (
    <>
      <CameraDriver pose={pose} />
      <RenderQualityRig
        focusDistance={focusDistance}
        focusRange={focusRange}
        dofBlur={dofBlur}
        bloomStrength={isHomeShot ? 0.17 : interpolate(bridgeBlend, [0, 1], [0.17, 0.18])}
        exposure={isHomeShot ? 1.03 : interpolate(bridgeBlend, [0, 1], [0.98, 1.0])}
        fps={fps}
      />

      {!isHomeShot && createPortal(<HouseFeedWorld frame={frame} />, houseFeedScene)}

      {(isHomeShot || s3BridgeActive) &&
        createPortal(
          <NightShopFeedWorld feedSimFrame={feedSimFrame} blankPosTex={blankPosTex} />,
          nightShopFeedScene
        )}

      {!isHomeShot ? (
        <ShopWorld3D
          doorOpen={0}
          nightProgress={0.14}
          lights={lights}
          showSideAndBackDetail
          posTexture={blankPosTex}
        >
          <ShopInteriorEnhancements3D
            volumetricStrength={interpolate(bridgeBlend, [0, 1], [0.55, 0.62])}
          />

          <CctvMonitorDeskExtras3D isFrozen={false} frame={frame} showRecorder={false} />

          <RecorderDissection3D
            frame={frame}
            lidOpen01={lidOpen01}
            newBlockIn01={0}
            push01={0}
            power01={1}
            unplug01={0}
            fanAngle={frame * 0.34}
            highlightBay01={0.7}
            storageMode="organized"
            arranged01={arranged01}
            hidePowerCord
            checkPulse01={checkPulse01}
          />

          <BackupPowerAndCables3D checkPulse01={checkPulse01} />

          <pointLight
            position={[-1.32, 1.32, -3.55]}
            intensity={inspectLight}
            distance={1.3}
            decay={2}
            color="#FFF5E6"
          />

          <group position={[-1.58, 0, -3.7]}>
            <group position={[-0.22, 0.94, 0.02]} rotation={[0, 0.16, 0]}>
              <group position={[0, 0.34, -0.02]} rotation={[-0.08, 0, 0]}>
                <mesh ref={screenMeshRef} position={[0, 0, 0.0155]} material={monitorMaterial}>
                  <planeGeometry args={[0.445, 0.275]} />
                </mesh>
              </group>
            </group>
          </group>

          <pointLight
            position={[-1.74, 1.3, -3.42]}
            intensity={0.34}
            distance={1.15}
            decay={2}
            color="#A5E4FF"
          />

          <DetailedCctvUnit3D
            variant="wired"
            mountPos={HERO_WIRED_POS}
            baseTarget={[-0.65, 0.82, -2.55]}
            frame={frame}
            sweepAngleRad={0.05}
            sweepSpeed={0.026}
            sweepPhase={0.2}
            beamOpacity={0.055}
            coneLength={3.9}
            coneRadius={1.38}
            zoneLightIntensity={0.7}
          />

          <DetailedCctvUnit3D
            variant="wireless"
            mountPos={HERO_WIRELESS_POS}
            baseTarget={[0.62, 0.85, -2.55]}
            frame={frame}
            sweepAngleRad={0.05}
            sweepSpeed={0.026}
            sweepPhase={2.4}
            beamOpacity={0.055}
            coneLength={3.9}
            coneRadius={1.38}
            zoneLightIntensity={0.7}
          />
        </ShopWorld3D>
      ) : (
        <>
          <HomeNightWorld3D />
          <group position={pose.pos} quaternion={camQuat}>
            <ForegroundPhone3D
              frame={frame}
              screenMaterial={phoneMaterial}
              tapFrame={B.phoneTap}
              tapTarget={PHONE_TAP_TARGET}
              scrubGesture={PHONE_SCRUB_GESTURE}
              enterRange={[B.shoot3Swap + 1, B.phoneEnterEnd]}
              lowerRange={null}
              enableShift={false}
              poseOffset={{ pos: [-0.005, -0.004, -0.016], rot: [0.02, 0.14, -0.012] }}
            />
          </group>
        </>
      )}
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
        backgroundColor: '#060D1C',
        opacity,
        pointerEvents: 'none',
      }}
    />
  );
};

export const Scene4RekamanHilangView: React.FC<{ bridgeFromPrev?: boolean }> = ({
  bridgeFromPrev = false,
}) => {
  const { width, height } = useVideoConfig();
  const initialCam = bridgeFromPrev ? S3_END_POSE : S1_MACRO_START;

  return (
    <AbsoluteFill style={{ backgroundColor: P.navyDeep, overflow: 'hidden' }}>
      <Audio src={staticFile(CCTV_HILANG_S4_VO)} volume={1} />

      <SfxCue frame={B.arrangeStart} sfx="pop-in" volume={0.07} />
      <SfxCue frame={B.s1PullStart + 4} sfx="transition-whoosh-soft" volume={0.07} />
      <SfxCue frame={B.lidCloseStart + 6} sfx="click-soft" volume={0.08} />
      <SfxCue frame={B.s1HoldEnd + 4} sfx="transition-whoosh-soft" volume={0.07} />
      <SfxCue frame={B.checkPulsePeak} sfx="confirm-glass" volume={0.08} />
      <SfxCue frame={B.shoot3Swap} sfx="transition-whoosh-soft" volume={0.07} />
      <SfxCue frame={B.phoneTap} sfx="click-soft" volume={0.11} />
      <SfxCue frame={B.scrubStart} sfx="tick-soft" volume={0.07} />
      <SfxCue frame={B.playStart} sfx="confirm-chime" volume={0.09} />

      <ThreeCanvas
        width={width}
        height={height}
        shadows="percentage"
        camera={{
          fov: initialCam.fov,
          near: 0.05,
          far: 120,
          position: initialCam.pos,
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
          top: 0,
          height: 380,
          background:
            'linear-gradient(to bottom, rgba(4, 9, 21, 0.5) 0%, rgba(11, 22, 44, 0.14) 58%, rgba(11, 22, 44, 0) 100%)',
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

      {CCTV_HILANG_S4_PHRASES.map((phraseWords, idx) => (
        <BottomSubtitleBar
          key={idx}
          words={phraseWords}
          stylePreset={CCTV_SUB_PRESET}
          fontSize={40}
          bottomOffset={300}
          maxWordsPerLine={phraseWords.length === 8 ? 4 : 6}
        />
      ))}

      {CCTV_HILANG_S4_DURATION < 0 && null}
    </AbsoluteFill>
  );
};

export const Scene4RekamanHilang: React.FC = () => <Scene4RekamanHilangView />;
