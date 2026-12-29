import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { ThreeCanvas } from '@remotion/three';
import { useFrame, useThree } from '@react-three/fiber';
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
import { ForegroundPhone3D } from '../09-cctv/components/ForegroundPhone3D';
import { HomeNightWorld3D } from '../09-cctv/components/HomeNightWorld3D';
import { SceneEndHeadline, SceneHeadlineSpec } from '../09-cctv/components/SceneEndHeadline';
import { ShopLightState, ShopWorld3D } from '../09-cctv/components/ShopWorld3D';
import { CctvMonitorDeskExtras3D } from './components/CctvMonitorDeskExtras3D';
import { DetailedCctvUnit3D } from './components/DetailedCctvUnit3D';
import { HouseLivingRoomNight3D } from './components/HouseLivingRoomNight3D';
import { RenderQualityRig } from './components/RenderQualityRig';
import {
  drawScene4DualPhoneScreen,
  drawScene4ShopMonitorHud,
  S4_MONITOR_FEED_RECT,
} from './components/Scene4ScreenCanvases';
import { ShopCableAndInternetSystem3D } from './components/ShopCableAndInternetSystem3D';
import { ShopInteriorEnhancements3D } from './components/ShopInteriorEnhancements3D';
import { ShopPerson3D } from './components/ShopPerson3D';
import {
  CCTV_CMP_S4_BEATS as B,
  CCTV_CMP_S4_DURATION,
  CCTV_CMP_S4_PHRASES,
  CCTV_CMP_S4_VO,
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

const MONITOR_CENTER: Vec3 = [-1.801, 1.268, -3.684];

// Shoot 1 poses: continues seamlessly from exact Scene 3 end (HOUSE_END)
// -> glides to wireless CCTV in living room corner -> reveals living room & front door
const S1_START_FROM_S3: CameraPose = {
  pos: [-0.76, 1.58, 0.58],
  target: [0.34, 1.72, -4.45],
  fov: 59.8,
};

const S1_CCTV_ARRIVE: CameraPose = {
  pos: [0.95, 2.38, -2.85],
  target: [2.01, 2.72, -1.58],
  fov: 45.0,
};

const S1_CCTV_HOLD_END: CameraPose = {
  pos: [0.92, 2.37, -2.82],
  target: [2.01, 2.72, -1.58],
  fov: 44.8,
};

const S1_ROOM_ARRIVE: CameraPose = {
  pos: [1.28, 1.98, 0.92],
  target: [-0.32, 1.15, -4.25],
  fov: 60.0,
};

const S1_ROOM_END: CameraPose = {
  pos: [1.24, 1.97, 0.95],
  target: [-0.34, 1.15, -4.25],
  fov: 59.8,
};

// Shoot 2 poses: wired CCTV above cashier -> smooth glide down to monitor perekam
const S2_START: CameraPose = {
  pos: [-0.92, 2.02, -2.18],
  target: [-2.12, 2.68, -5.85],
  fov: 54.0,
};

const S2_CCTV_ARRIVE: CameraPose = {
  pos: [-1.72, 2.64, -4.42],
  target: [-2.36, 3.01, -6.02],
  fov: 44.0,
};

const S2_CCTV_HOLD_END: CameraPose = {
  pos: [-1.76, 2.63, -4.38],
  target: [-2.36, 3.01, -6.02],
  fov: 43.8,
};

const S2_MONITOR_ARRIVE: CameraPose = {
  pos: [-1.648, 1.348, -2.56],
  target: MONITOR_CENTER,
  fov: 44.2,
};

const S2_MONITOR_END: CameraPose = {
  pos: [-1.658, 1.346, -2.59],
  target: MONITOR_CENTER,
  fov: 44.0,
};

const S1_PUSH_POS = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(...S1_START_FROM_S3.pos),
    new THREE.Vector3(-0.35, 1.85, -0.95),
    new THREE.Vector3(0.32, 2.18, -2.35),
    new THREE.Vector3(...S1_CCTV_ARRIVE.pos),
  ],
  false,
  'centripetal'
);

const S1_PUSH_TARGET = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(...S1_START_FROM_S3.target),
    new THREE.Vector3(1.25, 2.15, -3.55),
    new THREE.Vector3(1.75, 2.48, -2.45),
    new THREE.Vector3(...S1_CCTV_ARRIVE.target),
  ],
  false,
  'centripetal'
);

const S1_ORBIT_POS = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(...S1_CCTV_HOLD_END.pos),
    new THREE.Vector3(1.18, 2.22, -1.25),
    new THREE.Vector3(1.32, 2.08, 0.15),
    new THREE.Vector3(...S1_ROOM_ARRIVE.pos),
  ],
  false,
  'centripetal'
);

const S1_ORBIT_TARGET = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(...S1_CCTV_HOLD_END.target),
    new THREE.Vector3(1.15, 1.92, -2.85),
    new THREE.Vector3(0.25, 1.42, -3.75),
    new THREE.Vector3(...S1_ROOM_ARRIVE.target),
  ],
  false,
  'centripetal'
);

const S2_PUSH_POS = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(...S2_START.pos),
    new THREE.Vector3(-1.28, 2.32, -3.15),
    new THREE.Vector3(-1.56, 2.54, -3.95),
    new THREE.Vector3(...S2_CCTV_ARRIVE.pos),
  ],
  false,
  'centripetal'
);

const S2_PUSH_TARGET = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(...S2_START.target),
    new THREE.Vector3(-2.24, 2.86, -5.94),
    new THREE.Vector3(-2.33, 2.97, -6.0),
    new THREE.Vector3(...S2_CCTV_ARRIVE.target),
  ],
  false,
  'centripetal'
);

const S2_GLIDE_POS = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(...S2_CCTV_HOLD_END.pos),
    new THREE.Vector3(-1.78, 2.08, -3.28),
    new THREE.Vector3(-1.66, 1.56, -2.72),
    new THREE.Vector3(...S2_MONITOR_ARRIVE.pos),
  ],
  false,
  'centripetal'
);

const S2_GLIDE_TARGET = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(...S2_CCTV_HOLD_END.target),
    new THREE.Vector3(-2.12, 2.05, -4.65),
    new THREE.Vector3(-1.86, 1.42, -3.92),
    new THREE.Vector3(...S2_MONITOR_ARRIVE.target),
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
  // Shoot 1: Living room wireless CCTV (continuing from Scene 3) -> living room & front door
  if (frame < B.shoot2Swap) {
    if (frame <= B.s1CctvArrive) {
      const u = interpolate(frame, [0, B.s1CctvArrive], [0, 1], {
        ...clamp,
        easing: Easing.inOut(Easing.cubic),
      });
      const p = S1_PUSH_POS.getPoint(u);
      const t = S1_PUSH_TARGET.getPoint(u);
      return {
        pos: [p.x, p.y, p.z],
        target: [t.x, t.y, t.z],
        fov: interpolate(u, [0, 1], [S1_START_FROM_S3.fov, S1_CCTV_ARRIVE.fov]),
      };
    }

    if (frame <= B.s1CctvHoldEnd) {
      const t = interpolate(frame, [B.s1CctvArrive, B.s1CctvHoldEnd], [0, 1], {
        ...clamp,
        easing: Easing.inOut(Easing.sin),
      });
      return lerpPose(S1_CCTV_ARRIVE, S1_CCTV_HOLD_END, t);
    }

    if (frame <= B.s1RoomReveal) {
      const u = interpolate(frame, [B.s1CctvHoldEnd, B.s1RoomReveal], [0, 1], {
        ...clamp,
        easing: Easing.inOut(Easing.cubic),
      });
      const p = S1_ORBIT_POS.getPoint(u);
      const t = S1_ORBIT_TARGET.getPoint(u);
      return {
        pos: [p.x, p.y, p.z],
        target: [t.x, t.y, t.z],
        fov: interpolate(u, [0, 1], [S1_CCTV_HOLD_END.fov, S1_ROOM_ARRIVE.fov]),
      };
    }

    const holdT = interpolate(frame, [B.s1RoomReveal, B.shoot2Swap - 1], [0, 1], {
      ...clamp,
      easing: Easing.out(Easing.sin),
    });
    return lerpPose(S1_ROOM_ARRIVE, S1_ROOM_END, holdT);
  }

  // Shoot 2: Shop wired CCTV -> NVR monitor perekam
  if (frame < B.shoot3Swap) {
    if (frame <= B.s2CctvArrive) {
      const u = interpolate(frame, [B.shoot2Swap, B.s2CctvArrive], [0, 1], {
        ...clamp,
        easing: Easing.inOut(Easing.cubic),
      });
      const p = S2_PUSH_POS.getPoint(u);
      const t = S2_PUSH_TARGET.getPoint(u);
      return {
        pos: [p.x, p.y, p.z],
        target: [t.x, t.y, t.z],
        fov: interpolate(u, [0, 1], [S2_START.fov, S2_CCTV_ARRIVE.fov]),
      };
    }

    if (frame <= B.s2CctvHoldEnd) {
      const t = interpolate(frame, [B.s2CctvArrive, B.s2CctvHoldEnd], [0, 1], {
        ...clamp,
        easing: Easing.inOut(Easing.sin),
      });
      return lerpPose(S2_CCTV_ARRIVE, S2_CCTV_HOLD_END, t);
    }

    if (frame <= B.s2MonitorArrive) {
      const u = interpolate(frame, [B.s2CctvHoldEnd, B.s2MonitorArrive], [0, 1], {
        ...clamp,
        easing: Easing.inOut(Easing.cubic),
      });
      const p = S2_GLIDE_POS.getPoint(u);
      const t = S2_GLIDE_TARGET.getPoint(u);
      return {
        pos: [p.x, p.y, p.z],
        target: [t.x, t.y, t.z],
        fov: interpolate(u, [0, 1], [S2_CCTV_HOLD_END.fov, S2_MONITOR_ARRIVE.fov]),
      };
    }

    const holdT = interpolate(frame, [B.s2MonitorArrive, B.shoot3Swap - 1], [0, 1], {
      ...clamp,
      easing: Easing.out(Easing.sin),
    });
    return lerpPose(S2_MONITOR_ARRIVE, S2_MONITOR_END, holdT);
  }

  // Shoot 3: Calm night living room POV holding phone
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

const END_HEADLINE_SPEC: SceneHeadlineSpec = {
  top: 185,
  startFrame: B.headlineStart,
  secondFrame: B.headlineSecond,
  line1Text: 'Satu genggaman,',
  line1Size: 70,
  line1LetterSpacing: -1.4,
  line1Color: P.white,
  line1Shadow: '0 6px 28px rgba(4, 9, 21, 0.9)',
  line2Text: 'dua tempat terpantau',
  line2Size: 74,
  line2LineHeight: 1.06,
  line2LetterSpacing: -1.6,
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
  const isShoot1 = frame < B.shoot2Swap;
  const isShoot2 = frame >= B.shoot2Swap && frame < B.shoot3Swap;
  const isShoot3 = frame >= B.shoot3Swap;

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

  const phoneCanvasTex = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 768;
    canvas.height = 1536;
    const ctx = canvas.getContext('2d')!;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return { canvas, ctx, tex };
  }, []);

  const { feedRT, feedCam } = useMemo(() => {
    const supportsFloat =
      gl.capabilities.isWebGL2 &&
      (gl.extensions.has('EXT_color_buffer_float') ||
        gl.extensions.has('EXT_color_buffer_half_float'));
    const rtType = supportsFloat ? THREE.HalfFloatType : THREE.UnsignedByteType;
    const rtW = 1240;
    const rtH = 624;

    const rt = new THREE.WebGLRenderTarget(rtW, rtH, {
      type: rtType,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
    });
    const cam = new THREE.PerspectiveCamera(54, rtW / rtH, 0.1, 80);
    return { feedRT: rt, feedCam: cam };
  }, [gl]);

  const screenMaterial = useMemo(() => {
    const W = 1600;
    const H = 1000;
    const R = S4_MONITOR_FEED_RECT;

    return new THREE.ShaderMaterial({
      uniforms: {
        uFeedTex: { value: feedRT.texture },
        uHudTex: { value: hudCanvasTex.tex },
        uFeedRect: {
          value: new THREE.Vector4(R.x / W, 1 - (R.y + R.h) / H, R.w / W, R.h / H),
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
        uniform sampler2D uFeedTex;
        uniform sampler2D uHudTex;
        uniform vec4 uFeedRect;
        uniform float uTime;
        varying vec2 vUv;

        void main() {
          vec3 col = vec3(0.02, 0.04, 0.08);

          if (
            vUv.x >= uFeedRect.x &&
            vUv.x <= uFeedRect.x + uFeedRect.z &&
            vUv.y >= uFeedRect.y &&
            vUv.y <= uFeedRect.y + uFeedRect.w
          ) {
            vec2 fUv = (vUv - uFeedRect.xy) / uFeedRect.zw;
            col = texture2D(uFeedTex, clamp(fUv, 0.002, 0.998)).rgb;
            col = col / (1.0 + col * 0.24);
            col *= 0.94;
            float scan = 0.98 + 0.02 * sin(fUv.y * 280.0 + uTime * 8.0);
            col *= scan;
          }

          vec4 hud = texture2D(uHudTex, vUv);
          vec3 hudLin = hud.rgb * 0.9;
          col = mix(col, hudLin, hud.a);

          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
  }, [feedRT.texture, hudCanvasTex.tex]);

  useEffect(() => {
    return () => {
      blankPosTex.dispose();
      hudCanvasTex.tex.dispose();
      phoneCanvasTex.tex.dispose();
      feedRT.dispose();
      screenMaterial.dispose();
    };
  }, [blankPosTex, hudCanvasTex, phoneCanvasTex, feedRT, screenMaterial]);

  const expandT = spring({
    frame: Math.max(0, frame - B.phoneExpandStart),
    fps,
    config: { damping: 18, stiffness: 150 },
  });

  const tapHighlight = interpolate(
    frame,
    [B.phoneTap - 2, B.phoneTap + 2, B.phoneTap + 16],
    [0, 1, 0],
    clamp
  );

  useMemo(() => {
    if (isShoot2) {
      const localS2Frame = frame - B.shoot2Swap;
      drawScene4ShopMonitorHud(
        hudCanvasTex.ctx,
        hudCanvasTex.canvas.width,
        hudCanvasTex.canvas.height,
        localS2Frame,
        B.shoot3Swap - B.shoot2Swap
      );
      hudCanvasTex.tex.needsUpdate = true;

      const panOffset = Math.sin(localS2Frame * 0.028) * 0.14;
      feedCam.position.set(
        S3_WIRED_OPT_POS[0] + 0.16,
        S3_WIRED_OPT_POS[1] - 0.18,
        S3_WIRED_OPT_POS[2] + 0.24
      );
      feedCam.lookAt(-0.22 + panOffset, 1.06, -1.18);
      feedCam.updateProjectionMatrix();
      feedCam.updateMatrixWorld();

      screenMaterial.uniforms.uTime.value = localS2Frame / 30;
    }

    if (isShoot3) {
      drawScene4DualPhoneScreen(
        phoneCanvasTex.ctx,
        phoneCanvasTex.canvas.width,
        phoneCanvasTex.canvas.height,
        frame - B.shoot3Swap,
        frame >= B.phoneExpandStart ? expandT : 0,
        tapHighlight
      );
      phoneCanvasTex.tex.needsUpdate = true;
    }
  }, [
    expandT,
    feedCam,
    frame,
    hudCanvasTex,
    isShoot2,
    isShoot3,
    phoneCanvasTex,
    screenMaterial,
    tapHighlight,
  ]);

  useFrame(() => {
    if (!isShoot2) return;
    const screen = screenMeshRef.current;
    if (!screen) return;

    const prevTarget = gl.getRenderTarget();
    const prevAutoClear = gl.autoClear;
    gl.autoClear = true;
    screen.visible = false;

    gl.setRenderTarget(feedRT);
    gl.clear();
    gl.render(scene, feedCam);

    screen.visible = true;
    gl.setRenderTarget(prevTarget);
    gl.autoClear = prevAutoClear;
  }, -1);

  const dx = pose.target[0] - pose.pos[0];
  const dy = pose.target[1] - pose.pos[1];
  const dz = pose.target[2] - pose.pos[2];
  const focusDistance = isShoot3 ? 0.34 : Math.hypot(dx, dy, dz);

  const isMonitorClose = isShoot2 && frame >= B.s2MonitorArrive - 12;
  const dofBlur = isShoot3 ? 0.0022 : isMonitorClose ? 0.0014 : isShoot1 ? 0.0016 : 0.0015;
  const focusRange = isShoot3 ? 0.35 : isMonitorClose ? 0.92 : isShoot1 ? 2.4 : 1.8;

  const shopLights: ShopLightState = {
    interiorRear: 0.72,
    interiorMid: 0.78,
    interiorFront: 0.74,
    frontCanopy: 0.85,
    frontSign: 0.45,
  };

  const localS2Frame = Math.max(0, frame - B.shoot2Swap);
  const camQuat = isShoot3 ? computeCameraQuaternion(pose.pos, pose.target) : undefined;

  return (
    <>
      <CameraDriver pose={pose} />
      <RenderQualityRig
        focusDistance={focusDistance}
        focusRange={focusRange}
        dofBlur={dofBlur}
        bloomStrength={isShoot3 ? 0.18 : 0.19}
        exposure={isShoot3 ? 1.04 : 1.06}
        fps={fps}
      />

      {isShoot1 && (
        <HouseLivingRoomNight3D frame={frame} showDefaultCctv={false}>
          {/* Wireless CCTV mounted cleanly in upper-right living room corner above TV (no wall cable) */}
          <group rotation={[0, -Math.PI / 2, 0]}>
            <DetailedCctvUnit3D
              variant="wireless"
              mountPos={[-1.55, 2.74, -2.02]}
              baseTarget={[-3.95, 0.92, 0.15]}
              wallZ={-2.13}
              ceilingY={3.15}
              frame={frame}
              sweepAngleRad={0.11}
              sweepSpeed={0.036}
              sweepPhase={0.4}
              beamOpacity={0.068}
              coneLength={4.9}
              coneRadius={1.8}
              zoneLightIntensity={0.95}
            />
          </group>
        </HouseLivingRoomNight3D>
      )}

      {isShoot2 && (
        <ShopWorld3D
          doorOpen={0}
          nightProgress={1}
          lights={shopLights}
          doorClosed
          showSideAndBackDetail
          posTexture={blankPosTex}
        >
          <ShopInteriorEnhancements3D volumetricStrength={0.85} />
          <CctvMonitorDeskExtras3D isFrozen={false} frame={localS2Frame} />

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

          <ShopPerson3D frame={localS2Frame + 65} enterFrame={10} />

          <ShopCableAndInternetSystem3D
            frame={localS2Frame}
            wiredPos={S3_WIRED_OPT_POS}
            wirelessPos={S3_WIRELESS_OPT_POS}
            signalStrength01={1}
            cableHighlight01={0.85}
            showDistanceGuide={0}
            cameraPos={pose.pos}
          />

          <DetailedCctvUnit3D
            variant="wired"
            mountPos={S3_WIRED_OPT_POS}
            baseTarget={[0.15, 0.9, -1.55]}
            frame={localS2Frame}
            sweepAngleRad={0.05}
            sweepSpeed={0.028}
            sweepPhase={0.2}
            beamOpacity={0.085}
            coneLength={3.9}
            coneRadius={1.38}
            zoneLightIntensity={0.95}
          />

          <DetailedCctvUnit3D
            variant="wireless"
            mountPos={S3_WIRELESS_OPT_POS}
            baseTarget={[0.1, 0.95, 0.35]}
            wallZ={S3_WIRELESS_OPT_POS[2] - 0.08}
            frame={localS2Frame}
            sweepAngleRad={0.05}
            sweepSpeed={0.026}
            sweepPhase={2.4}
            beamOpacity={0.085}
            coneLength={3.9}
            coneRadius={1.38}
            zoneLightIntensity={0.95}
          />
        </ShopWorld3D>
      )}

      {isShoot3 && (
        <>
          <HomeNightWorld3D />
          <group position={pose.pos} quaternion={camQuat}>
            <ForegroundPhone3D
              frame={frame}
              screenTexture={phoneCanvasTex.tex}
              tapFrame={B.phoneTap}
              tapTarget={[0.014, 0.022]}
              enterRange={[B.shoot3Swap, B.phoneEnterEnd]}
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

  let opacity = 0;
  if (frame >= B.shoot2FadeStart && frame <= B.shoot2FadeEnd) {
    opacity =
      frame <= B.shoot2Swap
        ? interpolate(frame, [B.shoot2FadeStart, B.shoot2Swap], [0, 1], {
            ...clamp,
            easing: Easing.in(Easing.quad),
          })
        : interpolate(frame, [B.shoot2Swap, B.shoot2FadeEnd], [1, 0], {
            ...clamp,
            easing: Easing.out(Easing.quad),
          });
  } else if (frame >= B.shoot3FadeStart && frame <= B.shoot3FadeEnd) {
    opacity =
      frame <= B.shoot3Swap
        ? interpolate(frame, [B.shoot3FadeStart, B.shoot3Swap], [0, 1], {
            ...clamp,
            easing: Easing.in(Easing.quad),
          })
        : interpolate(frame, [B.shoot3Swap, B.shoot3FadeEnd], [1, 0], {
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

export const Scene4KabelVsTanpaKabel: React.FC = () => {
  const { width, height } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: P.navyDeep, overflow: 'hidden' }}>
      <Audio src={staticFile(CCTV_CMP_S4_VO)} volume={1} />

      <SfxCue frame={B.s1CctvArrive} sfx="tick-soft" volume={0.08} />
      <SfxCue frame={B.s1CctvHoldEnd + 4} sfx="transition-whoosh-soft" volume={0.07} />
      <SfxCue frame={B.shoot2Swap} sfx="transition-whoosh-soft" volume={0.08} />
      <SfxCue frame={B.s2CctvArrive} sfx="tick-soft" volume={0.08} />
      <SfxCue frame={B.s2CctvHoldEnd} sfx="transition-whoosh-soft" volume={0.08} />
      <SfxCue frame={B.s2MonitorArrive - 2} sfx="confirm-glass" volume={0.09} />
      <SfxCue frame={B.shoot3Swap} sfx="transition-whoosh-soft" volume={0.08} />
      <SfxCue frame={B.phoneTap} sfx="click-soft" volume={0.14} />
      <SfxCue frame={B.phoneExpandStart + 2} sfx="transition-maximize" volume={0.11} />
      <SfxCue frame={B.headlineSecond} sfx="confirm-chime" volume={0.11} />

      <ThreeCanvas
        width={width}
        height={height}
        shadows="percentage"
        camera={{
          fov: S1_START_FROM_S3.fov,
          near: 0.05,
          far: 120,
          position: S1_START_FROM_S3.pos,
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
          top: 0,
          height: 400,
          background:
            'linear-gradient(to bottom, rgba(4, 9, 21, 0.58) 0%, rgba(11, 22, 44, 0.18) 58%, rgba(11, 22, 44, 0) 100%)',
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

      {CCTV_CMP_S4_PHRASES.map((phraseWords, idx) => (
        <BottomSubtitleBar
          key={idx}
          words={phraseWords}
          stylePreset={CCTV_SUB_PRESET}
          fontSize={40}
          bottomOffset={280}
          maxWordsPerLine={5}
        />
      ))}

      {CCTV_CMP_S4_DURATION < 0 && null}
    </AbsoluteFill>
  );
};
