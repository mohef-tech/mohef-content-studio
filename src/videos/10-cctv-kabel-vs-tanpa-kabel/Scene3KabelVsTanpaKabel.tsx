import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { ThreeCanvas } from '@remotion/three';
import { useFrame, useThree } from '@react-three/fiber';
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
import { SceneEndHeadline, SceneHeadlineSpec } from '../09-cctv/components/SceneEndHeadline';
import { ShopLightState, ShopWorld3D } from '../09-cctv/components/ShopWorld3D';
import { CctvMonitorDeskExtras3D } from './components/CctvMonitorDeskExtras3D';
import {
  drawCctvMonitorHud,
  MONITOR_FEED_RECTS,
} from './components/CctvMonitorOverlayCanvas';
import { DetailedCctvUnit3D } from './components/DetailedCctvUnit3D';
import { HouseLivingRoomNight3D } from './components/HouseLivingRoomNight3D';
import { RenderQualityRig } from './components/RenderQualityRig';
import { ShopCableAndInternetSystem3D } from './components/ShopCableAndInternetSystem3D';
import { ShopInteriorEnhancements3D } from './components/ShopInteriorEnhancements3D';
import { ShopPerson3D } from './components/ShopPerson3D';
import {
  CCTV_CMP_S2_BEATS,
  CCTV_CMP_S2_DURATION,
  CCTV_CMP_S3_BEATS as B,
  CCTV_CMP_S3_DURATION,
  CCTV_CMP_S3_PHRASES,
  CCTV_CMP_S3_VO,
  CCTV_PALETTE as P,
  CCTV_SUB_PRESET,
  HERO_WIRED_POS,
  HERO_WIRELESS_POS,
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

const MONITOR_CENTER: Vec3 = [-1.801, 1.268, -3.684];

const MONITOR_START: CameraPose = {
  pos: [-1.655, 1.348, -2.59],
  target: [-1.804, 1.268, -3.684],
  fov: 44.2,
};

const MONITOR_HOLD: CameraPose = {
  pos: [-1.662, 1.346, -2.615],
  target: [-1.804, 1.268, -3.684],
  fov: 44.0,
};

const MONITOR_PORTAL: CameraPose = {
  pos: [-1.778, 1.276, -3.515],
  target: MONITOR_CENTER,
  fov: 42.5,
};

const SHOP_EMERGE: CameraPose = {
  pos: [-1.45, 1.58, -4.1],
  target: [-0.88, 2.24, -5.85],
  fov: 50.0,
};

const SHOOT1_ARRIVE: CameraPose = {
  pos: [0.76, 2.04, -0.1],
  target: [-0.66, 2.14, -5.05],
  fov: 66.0,
};

const SHOOT1_HOLD_END: CameraPose = {
  pos: [0.72, 2.05, -0.18],
  target: [-0.7, 2.15, -5.02],
  fov: 65.5,
};

const SHOOT2_WORK: CameraPose = {
  pos: [0.48, 2.12, -1.18],
  target: [-1.32, 2.16, -4.55],
  fov: 60.0,
};

const SHOOT2_MONITOR_ARRIVE: CameraPose = {
  pos: [-1.632, 1.352, -2.56],
  target: MONITOR_CENTER,
  fov: 44.5,
};

const SHOOT2_MONITOR_END: CameraPose = {
  pos: [-1.648, 1.348, -2.582],
  target: MONITOR_CENTER,
  fov: 44.2,
};

const HOUSE_START: CameraPose = {
  pos: [1.1, 1.58, 0.42],
  target: [-0.22, 1.48, -3.95],
  fov: 60.0,
};

const HOUSE_SETTLE: CameraPose = {
  pos: [-0.72, 1.58, 0.62],
  target: [0.32, 1.72, -4.45],
  fov: 60.0,
};

const HOUSE_END: CameraPose = {
  pos: [-0.76, 1.58, 0.58],
  target: [0.34, 1.72, -4.45],
  fov: 59.8,
};

const EMERGE_POS_CURVE = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(...SHOP_EMERGE.pos),
    new THREE.Vector3(-0.85, 1.76, -3.15),
    new THREE.Vector3(0.15, 1.94, -1.55),
    new THREE.Vector3(...SHOOT1_ARRIVE.pos),
  ],
  false,
  'centripetal'
);

const EMERGE_TARGET_CURVE = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(...SHOP_EMERGE.target),
    new THREE.Vector3(-0.78, 2.2, -5.55),
    new THREE.Vector3(-0.7, 2.16, -5.25),
    new THREE.Vector3(...SHOOT1_ARRIVE.target),
  ],
  false,
  'centripetal'
);

const MONITOR_DESCENT_POS = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(...SHOOT2_WORK.pos),
    new THREE.Vector3(-0.48, 1.82, -1.78),
    new THREE.Vector3(-1.26, 1.48, -2.26),
    new THREE.Vector3(...SHOOT2_MONITOR_ARRIVE.pos),
  ],
  false,
  'centripetal'
);

const MONITOR_DESCENT_TARGET = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(...SHOOT2_WORK.target),
    new THREE.Vector3(-1.55, 1.72, -4.18),
    new THREE.Vector3(-1.74, 1.38, -3.82),
    new THREE.Vector3(...SHOOT2_MONITOR_ARRIVE.target),
  ],
  false,
  'centripetal'
);

const HOUSE_POS_CURVE = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(...HOUSE_START.pos),
    new THREE.Vector3(0.45, 1.58, 0.55),
    new THREE.Vector3(-0.22, 1.58, 0.62),
    new THREE.Vector3(...HOUSE_SETTLE.pos),
  ],
  false,
  'centripetal'
);

function lerpVec3(a: Vec3, b: Vec3, t: number): Vec3 {
  return [
    interpolate(t, [0, 1], [a[0], b[0]]),
    interpolate(t, [0, 1], [a[1], b[1]]),
    interpolate(t, [0, 1], [a[2], b[2]]),
  ];
}

function lerpPose(a: CameraPose, b: CameraPose, t: number): CameraPose {
  return {
    pos: lerpVec3(a.pos, b.pos, t),
    target: lerpVec3(a.target, b.target, t),
    fov: interpolate(t, [0, 1], [a.fov, b.fov]),
  };
}

function sampleMainCamera(frame: number): CameraPose {
  if (frame <= B.monitorHoldEnd) {
    const t = interpolate(frame, [0, B.monitorHoldEnd], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.sin),
    });
    return lerpPose(MONITOR_START, MONITOR_HOLD, t);
  }

  if (frame <= B.portalEnter) {
    const t = interpolate(frame, [B.monitorHoldEnd, B.portalEnter], [0, 1], {
      ...clamp,
      easing: Easing.in(Easing.cubic),
    });
    return lerpPose(MONITOR_HOLD, MONITOR_PORTAL, t);
  }

  if (frame <= B.shoot1Arrive) {
    const u = interpolate(frame, [B.portalEnter, B.shoot1Arrive], [0, 1], {
      ...clamp,
      easing: Easing.out(Easing.cubic),
    });
    const p = EMERGE_POS_CURVE.getPoint(u);
    const t = EMERGE_TARGET_CURVE.getPoint(u);
    return {
      pos: [p.x, p.y, p.z],
      target: [t.x, t.y, t.z],
      fov: interpolate(u, [0, 1], [SHOP_EMERGE.fov, SHOOT1_ARRIVE.fov]),
    };
  }

  if (frame <= B.shoot1HoldEnd) {
    const t = interpolate(frame, [B.shoot1Arrive, B.shoot1HoldEnd], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.sin),
    });
    return lerpPose(SHOOT1_ARRIVE, SHOOT1_HOLD_END, t);
  }

  if (frame <= 200) {
    const t = interpolate(frame, [B.shoot1HoldEnd, 200], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.cubic),
    });
    return lerpPose(SHOOT1_HOLD_END, SHOOT2_WORK, t);
  }

  if (frame <= B.monitorGlideStart) {
    return SHOOT2_WORK;
  }

  if (frame <= B.monitorArrive) {
    const u = interpolate(frame, [B.monitorGlideStart, B.monitorArrive], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.cubic),
    });
    const p = MONITOR_DESCENT_POS.getPoint(u);
    const t = MONITOR_DESCENT_TARGET.getPoint(u);
    return {
      pos: [p.x, p.y, p.z],
      target: [t.x, t.y, t.z],
      fov: interpolate(u, [0, 1], [SHOOT2_WORK.fov, SHOOT2_MONITOR_ARRIVE.fov]),
    };
  }

  if (frame < B.houseSwap) {
    const t = interpolate(frame, [B.monitorArrive, B.monitorHoldEnd2], [0, 1], {
      ...clamp,
      easing: Easing.out(Easing.sin),
    });
    return lerpPose(SHOOT2_MONITOR_ARRIVE, SHOOT2_MONITOR_END, t);
  }

  if (frame <= B.houseArrive) {
    const u = interpolate(frame, [B.houseSwap, B.houseArrive], [0, 1], {
      ...clamp,
      easing: Easing.out(Easing.cubic),
    });
    const p = HOUSE_POS_CURVE.getPoint(u);
    const target = lerpVec3(HOUSE_START.target, HOUSE_SETTLE.target, u);
    return {
      pos: [p.x, p.y, p.z],
      target,
      fov: interpolate(u, [0, 1], [HOUSE_START.fov, HOUSE_SETTLE.fov]),
    };
  }

  const endT = interpolate(frame, [B.houseArrive, CCTV_CMP_S3_DURATION - 1], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.sin),
  });
  return lerpPose(HOUSE_SETTLE, HOUSE_END, endT);
}

const END_HEADLINE_SPEC: SceneHeadlineSpec = {
  top: 210,
  startFrame: B.headlineStart,
  secondFrame: B.headlineSecond,
  line1Text: 'Ditata dulu,',
  line1Size: 74,
  line1LetterSpacing: -1.4,
  line1Color: P.white,
  line1Shadow: '0 6px 28px rgba(4, 9, 21, 0.9)',
  line2Text: 'baru dipasang',
  line2Size: 84,
  line2LineHeight: 1.06,
  line2LetterSpacing: -1.8,
  line2Color: P.orangeBright,
  line2Shadow:
    '0 8px 32px rgba(4, 9, 21, 0.92), 0 0 22px rgba(249, 115, 22, 0.3)',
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
  const { gl, scene } = useThree();

  const pose = sampleMainCamera(frame);
  const isHouseShot = frame >= B.houseSwap;
  const isRecoveredMonitor = frame >= B.signalStrong;

  const repoWiredT = interpolate(frame, [B.repositionStart, B.repositionEnd - 4], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const repoWirelessT = interpolate(frame, [B.repositionStart + 4, B.repositionEnd], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });

  const wiredPos = lerpVec3(HERO_WIRED_POS, S3_WIRED_OPT_POS, repoWiredT);
  const wirelessPos = lerpVec3(HERO_WIRELESS_POS, S3_WIRELESS_OPT_POS, repoWirelessT);
  const wiredTarget = lerpVec3([-0.65, 0.82, -2.55], [0.15, 0.9, -1.55], repoWiredT);
  const wirelessTarget = lerpVec3([0.62, 0.85, -2.55], [0.1, 0.95, 0.35], repoWirelessT);

  const signalStrength01 = interpolate(frame, [B.signalStrong - 6, B.signalStrong + 18], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const cableHighlight01 =
    interpolate(frame, [B.portalClear + 4, B.portalClear + 22], [0, 1], clamp) *
    interpolate(frame, [B.monitorGlideStart, B.monitorGlideStart + 18], [1, 0], clamp);
  const showDistanceGuide =
    interpolate(frame, [B.shoot1Arrive - 8, B.shoot1Arrive + 12], [0, 1], clamp) *
    interpolate(frame, [B.monitorGlideStart - 4, B.monitorGlideStart + 16], [1, 0], clamp);

  const screenMeshRef = useRef<THREE.Mesh>(null);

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

  const hudCanvasTex = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1600;
    canvas.height = 1000;
    const ctx = canvas.getContext('2d')!;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    return { canvas, ctx, tex };
  }, []);

  const { leftRT, rightRT, leftCam, rightCam } = useMemo(() => {
    const supportsFloat =
      gl.capabilities.isWebGL2 &&
      (gl.extensions.has('EXT_color_buffer_float') ||
        gl.extensions.has('EXT_color_buffer_half_float'));
    const rtType = supportsFloat ? THREE.HalfFloatType : THREE.UnsignedByteType;
    const rtW = 762;
    const rtH = 774;

    const lrt = new THREE.WebGLRenderTarget(rtW, rtH, {
      type: rtType,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
    });
    const rrt = new THREE.WebGLRenderTarget(rtW, rtH, {
      type: rtType,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
    });

    const aspect = rtW / rtH;
    const lc = new THREE.PerspectiveCamera(54, aspect, 0.1, 80);
    const rc = new THREE.PerspectiveCamera(54, aspect, 0.1, 80);

    return { leftRT: lrt, rightRT: rrt, leftCam: lc, rightCam: rc };
  }, [gl]);

  const screenMaterial = useMemo(() => {
    const W = 1600;
    const H = 1000;
    const L = MONITOR_FEED_RECTS.left;
    const R = MONITOR_FEED_RECTS.right;

    return new THREE.ShaderMaterial({
      uniforms: {
        uLeftTex: { value: leftRT.texture },
        uRightTex: { value: rightRT.texture },
        uHudTex: { value: hudCanvasTex.tex },
        uLeftRect: {
          value: new THREE.Vector4(L.x / W, 1 - (L.y + L.h) / H, L.w / W, L.h / H),
        },
        uRightRect: {
          value: new THREE.Vector4(R.x / W, 1 - (R.y + R.h) / H, R.w / W, R.h / H),
        },
        uTime: { value: 0 },
        uRightFrozen: { value: 1 },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D uLeftTex;
        uniform sampler2D uRightTex;
        uniform sampler2D uHudTex;
        uniform vec4 uLeftRect;
        uniform vec4 uRightRect;
        uniform float uTime;
        uniform float uRightFrozen;
        varying vec2 vUv;

        vec3 sampleFeed(sampler2D tex, vec2 uv) {
          vec3 col = texture2D(tex, clamp(uv, 0.002, 0.998)).rgb;
          col = col / (1.0 + col * 0.28);
          return col * 0.92;
        }

        void main() {
          vec3 col = vec3(0.02, 0.04, 0.08);

          if (
            vUv.x >= uLeftRect.x &&
            vUv.x <= uLeftRect.x + uLeftRect.z &&
            vUv.y >= uLeftRect.y &&
            vUv.y <= uLeftRect.y + uLeftRect.w
          ) {
            vec2 fUv = (vUv - uLeftRect.xy) / uLeftRect.zw;
            col = sampleFeed(uLeftTex, fUv);
            float scan = 0.97 + 0.03 * sin(fUv.y * 260.0 + uTime * 8.0);
            col *= scan;
          }

          if (
            vUv.x >= uRightRect.x &&
            vUv.x <= uRightRect.x + uRightRect.z &&
            vUv.y >= uRightRect.y &&
            vUv.y <= uRightRect.y + uRightRect.w
          ) {
            vec2 fUv = (vUv - uRightRect.xy) / uRightRect.zw;
            col = sampleFeed(uRightTex, fUv);
            if (uRightFrozen > 0.5) {
              float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
              col = mix(col, vec3(luma) * vec3(0.92, 0.96, 1.04), 0.28);
            } else {
              float scan = 0.97 + 0.03 * sin(fUv.y * 260.0 + uTime * 8.0);
              col *= scan;
            }
          }

          vec4 hud = texture2D(uHudTex, vUv);
          vec3 hudLin = hud.rgb * 0.88;
          col = mix(col, hudLin, hud.a);

          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
  }, [leftRT.texture, rightRT.texture, hudCanvasTex.tex]);

  useEffect(() => {
    return () => {
      blankPosTex.dispose();
      hudCanvasTex.tex.dispose();
      leftRT.dispose();
      rightRT.dispose();
      screenMaterial.dispose();
    };
  }, [blankPosTex, hudCanvasTex, leftRT, rightRT, screenMaterial]);

  useMemo(() => {
    if (isHouseShot) return;

    if (!isRecoveredMonitor) {
      drawCctvMonitorHud(
        hudCanvasTex.ctx,
        hudCanvasTex.canvas.width,
        hudCanvasTex.canvas.height,
        CCTV_CMP_S2_DURATION - 1,
        CCTV_CMP_S2_DURATION - 1,
        CCTV_CMP_S2_BEATS.freezeFrame
      );
      leftCam.fov = 52;
      leftCam.position.set(0.32, 2.38, -2.58);
      leftCam.lookAt(-0.04, 1.18, 0.55);
      leftCam.updateProjectionMatrix();
      leftCam.updateMatrixWorld();

      rightCam.fov = 52;
      rightCam.position.set(0.32, 2.38, -2.58);
      rightCam.lookAt(-0.04, 1.18, 0.55);
      rightCam.updateProjectionMatrix();
      rightCam.updateMatrixWorld();
    } else {
      const recoveredSim = frame - B.signalStrong;
      drawCctvMonitorHud(
        hudCanvasTex.ctx,
        hudCanvasTex.canvas.width,
        hudCanvasTex.canvas.height,
        recoveredSim + 20,
        recoveredSim,
        recoveredSim,
        {
          mode: 's3-recovered',
          clockOffsetSec: 18,
          totalFrames: B.houseSwap - B.signalStrong + 22,
          leftCamTag: 'Kasir & Rak',
          rightCamTag: 'Pintu Depan',
        }
      );

      leftCam.fov = 56;
      leftCam.position.set(
        S3_WIRED_OPT_POS[0] + 0.08,
        S3_WIRED_OPT_POS[1] - 0.12,
        S3_WIRED_OPT_POS[2] + 0.18
      );
      leftCam.lookAt(0.15, 0.9, -1.55);
      leftCam.updateProjectionMatrix();
      leftCam.updateMatrixWorld();

      rightCam.fov = 56;
      rightCam.position.set(
        S3_WIRELESS_OPT_POS[0],
        S3_WIRELESS_OPT_POS[1] - 0.12,
        S3_WIRELESS_OPT_POS[2] + 0.12
      );
      rightCam.lookAt(0.1, 0.95, 0.35);
      rightCam.updateProjectionMatrix();
      rightCam.updateMatrixWorld();
    }

    hudCanvasTex.tex.needsUpdate = true;
    screenMaterial.uniforms.uTime.value = frame / 30;
    screenMaterial.uniforms.uRightFrozen.value = isRecoveredMonitor ? 0 : 1;
  }, [frame, isHouseShot, isRecoveredMonitor, hudCanvasTex, leftCam, rightCam, screenMaterial]);

  useFrame(() => {
    if (isHouseShot) return;
    const screen = screenMeshRef.current;
    if (!screen) return;

    const prevTarget = gl.getRenderTarget();
    const prevAutoClear = gl.autoClear;
    gl.autoClear = true;
    screen.visible = false;

    gl.setRenderTarget(leftRT);
    gl.clear();
    gl.render(scene, leftCam);

    gl.setRenderTarget(rightRT);
    gl.clear();
    gl.render(scene, rightCam);

    screen.visible = true;
    gl.setRenderTarget(prevTarget);
    gl.autoClear = prevAutoClear;
  }, -1);

  const dx = pose.target[0] - pose.pos[0];
  const dy = pose.target[1] - pose.pos[1];
  const dz = pose.target[2] - pose.pos[2];
  const focusDistance = Math.hypot(dx, dy, dz);

  const isMonitorClose = frame <= B.portalEnter || (frame >= B.monitorArrive - 12 && !isHouseShot);
  const dofBlur = isMonitorClose ? 0.0014 : isHouseShot ? 0.0016 : 0.0015;
  const focusRange = isMonitorClose ? 0.9 : isHouseShot ? 3.2 : 2.6;

  const shopLights: ShopLightState = {
    interiorRear: 0.72,
    interiorMid: 0.78,
    interiorFront: 0.74,
    frontCanopy: 0.85,
    frontSign: 0.45,
  };

  const localPersonFrame = frame >= 220 ? 72 + (frame - 220) : 0;

  return (
    <>
      <CameraDriver pose={pose} />
      <RenderQualityRig
        focusDistance={focusDistance}
        focusRange={focusRange}
        dofBlur={dofBlur}
        bloomStrength={isHouseShot ? 0.2 : 0.19}
        exposure={1.06}
        fps={fps}
      />

      {isHouseShot ? (
        <HouseLivingRoomNight3D frame={frame} />
      ) : (
        <ShopWorld3D
          doorOpen={0}
          nightProgress={1}
          lights={shopLights}
          doorClosed
          showSideAndBackDetail
          posTexture={blankPosTex}
        >
          <ShopInteriorEnhancements3D volumetricStrength={0.85} />

          <CctvMonitorDeskExtras3D isFrozen={!isRecoveredMonitor} frame={frame} />

          <group position={[-1.58, 0, -3.7]}>
            <group position={[-0.22, 0.94, 0.02]} rotation={[0, 0.16, 0]}>
              <group position={[0, 0.34, -0.02]} rotation={[-0.08, 0, 0]}>
                <mesh ref={screenMeshRef} position={[0, 0, 0.0155]} material={screenMaterial}>
                  <planeGeometry args={[0.445, 0.275]} />
                </mesh>
              </group>
            </group>
          </group>

          <pointLight
            position={[0.15, 2.75, 1.55]}
            intensity={2.1}
            distance={6.8}
            decay={1.55}
            color="#FFE3BD"
          />

          {frame >= 220 && <ShopPerson3D frame={localPersonFrame} enterFrame={72} />}

          <ShopCableAndInternetSystem3D
            frame={frame}
            wiredPos={wiredPos}
            wirelessPos={wirelessPos}
            signalStrength01={signalStrength01}
            cableHighlight01={cableHighlight01}
            showDistanceGuide={showDistanceGuide}
            cameraPos={pose.pos}
          />

          <DetailedCctvUnit3D
            variant="wired"
            mountPos={wiredPos}
            baseTarget={wiredTarget}
            frame={frame}
            sweepAngleRad={0.05}
            sweepSpeed={0.026}
            sweepPhase={0.2}
            beamOpacity={0.09}
            coneLength={3.9}
            coneRadius={1.38}
            zoneLightIntensity={0.95}
          />

          <DetailedCctvUnit3D
            variant="wireless"
            mountPos={wirelessPos}
            baseTarget={wirelessTarget}
            wallZ={wirelessPos[2] - 0.08}
            frame={frame}
            sweepAngleRad={0.05}
            sweepSpeed={0.026}
            sweepPhase={2.4}
            beamOpacity={0.09}
            coneLength={3.9}
            coneRadius={1.38}
            zoneLightIntensity={0.95}
          />
        </ShopWorld3D>
      )}
    </>
  );
};

const ScreenPortalOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < B.portalEnter - 4 || frame > B.portalClear + 4) return null;

  const opacity =
    frame <= B.portalEnter
      ? interpolate(frame, [B.portalEnter - 4, B.portalEnter], [0, 0.55], {
          ...clamp,
          easing: Easing.in(Easing.quad),
        })
      : interpolate(frame, [B.portalEnter, B.portalClear + 4], [0.55, 0], {
          ...clamp,
          easing: Easing.out(Easing.cubic),
        });

  const scale = interpolate(frame, [B.portalEnter - 4, B.portalClear + 4], [0.92, 1.35], clamp);

  return (
    <AbsoluteFill
      style={{
        background:
          'radial-gradient(circle at center, rgba(34, 211, 238, 0.42) 0%, rgba(11, 22, 44, 0.72) 55%, rgba(4, 9, 21, 0.92) 100%)',
        opacity,
        scale: `${scale}`,
        pointerEvents: 'none',
      }}
    />
  );
};

const TransitionCurtain: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < B.houseFadeStart || frame > B.houseFadeEnd) return null;

  const opacity =
    frame <= B.houseSwap
      ? interpolate(frame, [B.houseFadeStart, B.houseSwap], [0, 1], {
          ...clamp,
          easing: Easing.in(Easing.quad),
        })
      : interpolate(frame, [B.houseSwap, B.houseFadeEnd], [1, 0], {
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

export const Scene3KabelVsTanpaKabel: React.FC = () => {
  const { width, height } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: P.navyDeep, overflow: 'hidden' }}>
      <Audio src={staticFile(CCTV_CMP_S3_VO)} volume={1} />

      <SfxCue frame={B.portalEnter - 2} sfx="transition-whoosh-soft" volume={0.09} />
      <SfxCue frame={B.shoot1Arrive + 4} sfx="data-reveal" volume={0.08} />
      <SfxCue frame={B.repositionStart + 4} sfx="tick-soft" volume={0.08} />
      <SfxCue frame={B.signalStrong + 2} sfx="toggle-on" volume={0.1} />
      <SfxCue frame={B.monitorGlideStart + 4} sfx="transition-whoosh-soft" volume={0.08} />
      <SfxCue frame={B.monitorArrive} sfx="confirm-glass" volume={0.09} />
      <SfxCue frame={B.houseSwap} sfx="transition-whoosh-soft" volume={0.09} />
      <SfxCue frame={B.headlineSecond} sfx="confirm-chime" volume={0.11} />

      <ThreeCanvas
        width={width}
        height={height}
        shadows="percentage"
        camera={{
          fov: MONITOR_START.fov,
          near: 0.05,
          far: 120,
          position: MONITOR_START.pos,
        }}
        style={{ width: '100%', height: '100%' }}
      >
        <SceneWorld />
      </ThreeCanvas>

      <ScreenPortalOverlay />
      <TransitionCurtain />

      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 0,
          height: 400,
          background:
            'linear-gradient(to bottom, rgba(4, 9, 21, 0.56) 0%, rgba(11, 22, 44, 0.16) 58%, rgba(11, 22, 44, 0) 100%)',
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

      {CCTV_CMP_S3_PHRASES.map((phraseWords, idx) => (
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
