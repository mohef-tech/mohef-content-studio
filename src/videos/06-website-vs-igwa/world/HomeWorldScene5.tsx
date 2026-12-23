import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { spring } from 'remotion';
import type { AdminEffortBubble } from '../scene5Timeline';
import type { CamPose, V3 } from './camera';
import { CozyPerson, FigurePose } from './LowPolyFigures';
import {
  createArchedFrame,
  createArchedPanel,
  createCurvedTube,
  createFloorGradientTexture,
  createLightBeamTexture,
  createSmoothLathe,
  createWallGradientTexture,
} from './lowPolyGeo';
import { SHOP_PALETTE as P } from './palette';
import { AdminEffortScreen3D } from './ScreensScene5';
import {
  CeramicVessel,
  RoundedLeafPlant,
  RoundedMesh,
  SoftFloorShadow,
  SoftMat,
} from './ShopFurniture';
import { Label3D, PhoneProp } from './ShopLife';
import { canvasTexture, roundRectPath } from './ShopShell';

const FONT = '"Avenir Next", "Helvetica Neue", Arial, sans-serif';
const pop = (age: number, damping = 12) =>
  age <= 0 ? 0 : spring({ frame: age, fps: 30, config: { damping, stiffness: 190, mass: 0.72 } });

export const ROOM_SPACING = 7.2;

export interface AdminActorState {
  pos: V3;
  rotY: number;
  pose: FigurePose;
  phoneGlow: number;
  expression: 'neutral' | 'panic' | 'smile';
  screen: {
    origin: V3;
    pos: V3;
    scale: number;
    tether: number;
    scroll: number;
    unread: number;
    pulse: number;
  };
  label: { text: string; pos: V3; show: number };
}

export interface Scene5WorldState {
  frame: number;
  cam: CamPose;
  panX: number;
  nightT: number;
  carryOfficial: { pos: V3; rotY: number; pose: FigurePose; phoneGlow: number } | null;
  admin: AdminActorState | null;
  adminBubbles: AdminEffortBubble[];
  ecosystem: {
    show: boolean;
    homesT: number;
    orderPulse: number;
    roofT: number;
    webSignT: number;
    doorSignT: number;
    doorOpenT: number;
    label24hShow: number;
    labelHouseShow: number;
    pcPose: FigurePose;
    hpPose: FigurePose;
  };
}

const CameraDriver: React.FC<{ cam: CamPose }> = ({ cam }) => {
  const { camera } = useThree();
  const apply = () => {
    camera.position.set(...cam.pos);
    camera.lookAt(...cam.target);
    camera.zoom = cam.zoom;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  };
  useEffect(apply);
  apply();
  return null;
};

const SpinningWallClock: React.FC<{ position: V3; frame: number; rotationY?: number }> = ({
  position,
  frame,
  rotationY = Math.PI / 2,
}) => {
  const minuteAngle = -frame * 0.44;
  const hourAngle = -frame * 0.055;
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={1.42}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.24, 0.24, 0.055, 24]} />
        <SoftMat color={P.oakDark} roughness={0.62} />
      </mesh>
      <mesh position={[0, 0, 0.03]}>
        <circleGeometry args={[0.195, 24]} />
        <SoftMat color={P.creamLight} roughness={0.45} />
      </mesh>
      <mesh position={[0, 0, 0.033]}>
        <ringGeometry args={[0.16, 0.18, 24]} />
        <meshBasicMaterial color={P.accent} />
      </mesh>
      <group position={[0, 0, 0.038]} rotation={[0, 0, hourAngle]}>
        <mesh position={[0, 0.045, 0]}>
          <boxGeometry args={[0.022, 0.095, 0.012]} />
          <SoftMat color={P.slatePine} />
        </mesh>
      </group>
      <group position={[0, 0, 0.044]} rotation={[0, 0, minuteAngle]}>
        <mesh position={[0, 0.068, 0]}>
          <boxGeometry args={[0.016, 0.145, 0.012]} />
          <SoftMat color={P.accent} />
        </mesh>
      </group>
      <mesh position={[0, 0, 0.05]}>
        <sphereGeometry args={[0.022, 10, 10]} />
        <SoftMat color={P.slatePine} />
      </mesh>
    </group>
  );
};

const WallFrameArt: React.FC<{
  position: V3;
  size?: [number, number];
  artColor?: string;
  frameColor?: string;
  rotationY?: number;
}> = ({
  position,
  size = [0.46, 0.56],
  artColor = P.accentSoft,
  frameColor = P.oakMid,
  rotationY = Math.PI / 2,
}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    <RoundedMesh size={[size[0], size[1], 0.045]} radius={0.018} color={frameColor} />
    <RoundedMesh size={[size[0] * 0.78, size[1] * 0.8, 0.02]} radius={0.01} position={[0, 0, 0.022]} color={P.creamLight} castShadow={false} />
    <RoundedMesh size={[size[0] * 0.42, size[1] * 0.38, 0.015]} radius={0.05} position={[0, 0.03, 0.032]} color={artColor} castShadow={false} />
  </group>
);

const WallShelfBooks: React.FC<{ position: V3; rotationY?: number }> = ({ position, rotationY = 0 }) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    <RoundedMesh size={[0.26, 0.045, 0.92]} radius={0.018} color={P.oakMid} />
    <RoundedMesh size={[0.16, 0.19, 0.05]} radius={0.012} position={[0.01, 0.12, -0.26]} color={P.sageMid} />
    <RoundedMesh size={[0.16, 0.22, 0.05]} radius={0.012} position={[0.01, 0.135, -0.2]} color={P.accentSoft} />
    <RoundedMesh size={[0.16, 0.17, 0.05]} radius={0.012} position={[0.01, 0.11, -0.14]} color={P.slatePine} />
    <RoundedLeafPlant position={[0, 0.025, 0.2]} scale={0.38} potColor={P.creamLight} trailing />
  </group>
);

const DuskArchWindow: React.FC<{ position?: V3 }> = ({ position = [-0.82, 1.25, -1.78] }) => {
  const { frame, glass } = useMemo(
    () => ({
      frame: createArchedFrame(1.36, 1.56, 0.11, 0.14),
      glass: createArchedPanel(1.2, 1.42, 0.04, 0.01),
    }),
    []
  );
  useEffect(
    () => () => {
      frame.dispose();
      glass.dispose();
    },
    [frame, glass]
  );

  return (
    <group position={position}>
      <mesh geometry={glass} position={[0, 0.06, -0.02]}>
        <SoftMat color="#253436" emissive="#3A5052" emissiveIntensity={0.36} roughness={0.3} />
      </mesh>
      <group position={[0.16, 0.92, 0.015]}>
        <mesh>
          <circleGeometry args={[0.14, 18]} />
          <meshBasicMaterial color={P.sunGlow} />
        </mesh>
        <mesh position={[0.055, 0.03, 0.004]}>
          <circleGeometry args={[0.125, 18]} />
          <meshBasicMaterial color="#253436" />
        </mesh>
      </group>
      <mesh geometry={frame} position={[0, 0, 0.02]} castShadow receiveShadow>
        <SoftMat color={P.oakMid} roughness={0.68} />
      </mesh>
      <RoundedMesh size={[0.28, 1.46, 0.1]} radius={0.045} position={[-0.76, 0.72, 0.08]} color={P.oakLight} />
      <RoundedMesh size={[0.28, 1.46, 0.1]} radius={0.045} position={[0.76, 0.72, 0.08]} color={P.oakLight} />
      <RoundedMesh size={[1.76, 0.09, 0.22]} radius={0.04} position={[0, 0.02, 0.08]} color={P.oakLight} />
      <RoundedLeafPlant position={[0.38, 0.07, 0.1]} scale={0.44} potColor={P.accent} />
    </group>
  );
};

const WideDayWindow: React.FC<{ position?: V3 }> = ({ position = [0.32, 1.98, -1.78] }) => {
  const beam = useMemo(() => createLightBeamTexture(), []);
  useEffect(() => () => beam.dispose(), [beam]);

  return (
    <group position={position}>
      <RoundedMesh size={[2.22, 1.38, 0.05]} radius={0.02} position={[0, 0, -0.02]} color={P.creamLight} castShadow={false} />
      <mesh position={[0, 0, 0.01]}>
        <planeGeometry args={[2.06, 1.22]} />
        <SoftMat color={P.creamLight} emissive={P.sunGlow} emissiveIntensity={0.85} roughness={0.22} />
      </mesh>
      <RoundedMesh size={[2.32, 0.09, 0.14]} radius={0.03} position={[0, 0.68, 0.02]} color={P.slatePine} />
      <RoundedMesh size={[2.38, 0.09, 0.2]} radius={0.03} position={[0, -0.68, 0.05]} color={P.oakLight} />
      {[-1.11, -0.37, 0.37, 1.11].map((mx, i) => (
        <RoundedMesh key={i} size={[0.075, 1.36, 0.12]} radius={0.025} position={[mx, 0, 0.03]} color={P.slatePine} />
      ))}
      <RoundedMesh size={[2.2, 0.05, 0.09]} radius={0.015} position={[0, 0.16, 0.03]} color={P.slatePine} />
      <RoundedLeafPlant position={[-0.78, -0.63, 0.08]} scale={0.42} potColor={P.sageMid} />
      <mesh position={[0.1, -0.82, 1.28]} rotation={[0.98, 0.05, -0.08]}>
        <planeGeometry args={[1.85, 2.9]} />
        <meshBasicMaterial
          map={beam}
          color="#FFE6B8"
          transparent
          opacity={0.22}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
};

const DeskLamp: React.FC<{ position: V3 }> = ({ position }) => {
  const shade = useMemo(
    () =>
      createSmoothLathe(
        [
          [0.045, 0.18],
          [0.095, 0.12],
          [0.145, 0.0],
          [0.132, -0.008],
          [0.085, 0.11],
          [0.04, 0.16],
        ],
        18
      ),
    []
  );
  useEffect(() => () => shade.dispose(), [shade]);

  return (
    <group position={position}>
      <mesh position={[0, 0.02, 0]} castShadow>
        <cylinderGeometry args={[0.11, 0.12, 0.04, 16]} />
        <SoftMat color={P.slatePine} />
      </mesh>
      <mesh position={[-0.02, 0.2, -0.02]} rotation={[0.12, 0, -0.12]} castShadow>
        <cylinderGeometry args={[0.016, 0.02, 0.36, 10]} />
        <SoftMat color={P.oakDark} />
      </mesh>
      <group position={[0.03, 0.34, 0.04]} rotation={[0.25, 0, -0.2]}>
        <mesh geometry={shade} castShadow>
          <SoftMat color={P.creamLight} emissive={P.lampWarm} emissiveIntensity={0.85} roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.03, 0]}>
          <sphereGeometry args={[0.042, 12, 10]} />
          <SoftMat color={P.creamLight} emissive={P.lampWarm} emissiveIntensity={2.0} />
        </mesh>
        <pointLight position={[0.12, -0.06, 0.18]} color="#FFD085" intensity={3.0} distance={4.8} decay={1.6} />
      </group>
    </group>
  );
};

const CarryOfficialRoom: React.FC<{
  actor: { pos: V3; rotY: number; pose: FigurePose; phoneGlow: number };
}> = ({ actor }) => {
  const { floorTex, backTex, leftTex } = useMemo(
    () => ({
      floorTex: createFloorGradientTexture(),
      backTex: createWallGradientTexture('#DCE7E0', '#C8DCD1', '#B0C6B9', 0.52),
      leftTex: createWallGradientTexture('#DCE7E0', '#C8DCD1', '#B0C6B9', 0.4),
    }),
    []
  );
  useEffect(
    () => () => {
      floorTex.dispose();
      backTex.dispose();
      leftTex.dispose();
    },
    [floorTex, backTex, leftTex]
  );

  const w = 4.0;
  const d = 3.2;
  const slabH = 0.2;
  const wallH = 3.0;
  const wallY = slabH + wallH / 2;

  return (
    <group>
      <SoftFloorShadow position={[0.15, 0, -0.1]} scaleX={w + 1.8} scaleZ={d + 1.8} opacity={0.36} />
      <RoundedMesh size={[w + 0.3, slabH, d + 0.3]} radius={0.06} position={[0, slabH / 2, -0.25]} color={P.slatePine} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, slabH + 0.004, -0.25]} receiveShadow>
        <planeGeometry args={[w, d]} />
        <meshStandardMaterial map={floorTex} color="#F3ECE0" roughness={0.84} />
      </mesh>
      <mesh position={[0, wallY, -1.93]} receiveShadow castShadow>
        <boxGeometry args={[w + 0.32, wallH, 0.16]} />
        <meshStandardMaterial map={backTex} roughness={0.88} />
      </mesh>
      <mesh position={[-2.08, wallY, -0.25]} receiveShadow castShadow>
        <boxGeometry args={[0.16, wallH, d]} />
        <meshStandardMaterial map={leftTex} roughness={0.88} />
      </mesh>
      <RoundedMesh size={[w, 1.0, 0.03]} radius={0.01} position={[0, slabH + 0.52, -1.84]} color={P.sageMid} castShadow={false} />
      <RoundedMesh size={[0.03, 1.0, d]} radius={0.01} position={[-1.99, slabH + 0.52, -0.25]} color={P.sageMid} castShadow={false} />
      <RoundedMesh size={[w + 0.44, 0.16, 0.36]} radius={0.06} position={[0, slabH + wallH + 0.06, -1.93]} color={P.slatePine} />
      <RoundedMesh size={[0.36, 0.16, d + 0.2]} radius={0.06} position={[-2.08, slabH + wallH + 0.06, -0.15]} color={P.slatePine} />
      <WideDayWindow />
      <WallFrameArt position={[-1.96, 2.08, 0.42]} size={[0.46, 0.58]} artColor={P.accent} frameColor={P.slatePine} />
      <RoundedMesh size={[1.64, 0.08, 0.78]} radius={0.035} position={[-0.46, 0.84, -0.34]} rotation={[0, 0.22, 0]} color={P.creamLight} />
      <RoundedLeafPlant position={[-1.58, slabH, 0.92]} scale={1.04} potColor={P.creamLight} trailing />
      <CozyPerson
        position={actor.pos}
        rotationY={actor.rotY}
        shirtColor={P.sageMid}
        pantsColor={P.slatePine}
        hairColor={P.slatePine}
        variant="customer"
        pose={actor.pose}
        expression="smile"
        leftHand={<PhoneProp glow={actor.phoneGlow} />}
        hideTote
      />
    </group>
  );
};

const AdminRoomShell: React.FC<{ frame: number }> = ({ frame }) => {
  const { floorTex, backTex, leftTex } = useMemo(
    () => ({
      floorTex: createFloorGradientTexture(),
      backTex: createWallGradientTexture('#DDD0BC', '#CCC0AC', '#B8A891', 0.52),
      leftTex: createWallGradientTexture('#DDD0BC', '#CCC0AC', '#B8A891', 0.4),
    }),
    []
  );
  useEffect(
    () => () => {
      floorTex.dispose();
      backTex.dispose();
      leftTex.dispose();
    },
    [floorTex, backTex, leftTex]
  );

  const w = 4.0;
  const d = 3.2;
  const slabH = 0.2;
  const wallH = 3.0;
  const wallY = slabH + wallH / 2;

  return (
    <group>
      <SoftFloorShadow position={[0.15, 0, -0.1]} scaleX={w + 1.8} scaleZ={d + 1.8} opacity={0.36} />
      <RoundedMesh size={[w + 0.3, slabH, d + 0.3]} radius={0.06} position={[0, slabH / 2, -0.25]} color={P.oakMid} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, slabH + 0.004, -0.25]} receiveShadow>
        <planeGeometry args={[w, d]} />
        <meshStandardMaterial map={floorTex} roughness={0.84} />
      </mesh>
      <RoundedMesh size={[2.7, 0.024, 1.95]} radius={0.04} position={[-0.2, slabH + 0.014, -0.05]} color={P.creamWarm} castShadow={false} />
      <RoundedMesh size={[2.46, 0.028, 1.72]} radius={0.03} position={[-0.2, slabH + 0.016, -0.05]} color={P.creamLight} castShadow={false} />

      <mesh position={[0, wallY, -1.93]} receiveShadow castShadow>
        <boxGeometry args={[w + 0.32, wallH, 0.16]} />
        <meshStandardMaterial map={backTex} roughness={0.88} />
      </mesh>
      <mesh position={[-2.08, wallY, -0.25]} receiveShadow castShadow>
        <boxGeometry args={[0.16, wallH, d]} />
        <meshStandardMaterial map={leftTex} roughness={0.88} />
      </mesh>
      {[0.62, 0.92, 1.22, 1.52].map((sx) => (
        <RoundedMesh
          key={sx}
          size={[0.08, 2.86, 0.04]}
          radius={0.015}
          position={[sx, wallY, -1.83]}
          color={P.oakMid}
          castShadow={false}
        />
      ))}
      <RoundedMesh size={[w + 0.44, 0.16, 0.36]} radius={0.06} position={[0, slabH + wallH + 0.06, -1.93]} color={P.oakDark} />
      <RoundedMesh size={[0.36, 0.16, d + 0.2]} radius={0.06} position={[-2.08, slabH + wallH + 0.06, -0.15]} color={P.oakDark} />
      <RoundedMesh size={[w, 0.14, 0.04]} radius={0.02} position={[0, slabH + 0.07, -1.83]} color={P.oakMid} castShadow={false} />
      <RoundedMesh size={[0.04, 0.14, d]} radius={0.02} position={[-1.98, slabH + 0.07, -0.25]} color={P.oakMid} castShadow={false} />

      <mesh position={[-2.02, wallY + 0.08, 1.38]} castShadow>
        <cylinderGeometry args={[0.13, 0.13, wallH + 0.15, 18]} />
        <SoftMat color={P.slatePine} />
      </mesh>
      <mesh position={[2.04, wallY + 0.08, -1.87]} castShadow>
        <cylinderGeometry args={[0.13, 0.13, wallH + 0.15, 18]} />
        <SoftMat color={P.slatePine} />
      </mesh>

      <DuskArchWindow />
      <WallFrameArt position={[0.25, 2.02, -1.82]} size={[0.56, 0.7]} artColor={P.sageMid} rotationY={0} />
      <SpinningWallClock position={[-1.96, 2.38, -0.45]} frame={frame} />
      <WallShelfBooks position={[-1.86, 1.56, 0.2]} />
      <WallFrameArt position={[-1.96, 2.1, 0.88]} size={[0.44, 0.54]} artColor={P.accentSoft} />

      <group position={[-0.68, 0.2, -1.04]} rotation={[0, 0.26, 0]}>
        <SoftFloorShadow position={[0, 0, 0]} scaleX={0.85} scaleZ={0.85} opacity={0.3} />
        <mesh position={[0, 0.04, 0]} castShadow>
          <cylinderGeometry args={[0.24, 0.26, 0.05, 16]} />
          <SoftMat color={P.slatePine} />
        </mesh>
        <mesh position={[0, 0.2, 0]} castShadow>
          <cylinderGeometry args={[0.042, 0.042, 0.32, 12]} />
          <SoftMat color={P.oakDark} />
        </mesh>
        <RoundedMesh size={[0.56, 0.11, 0.54]} radius={0.048} position={[0, 0.38, 0]} color={P.sageMid} />
        <RoundedMesh size={[0.52, 0.46, 0.11]} radius={0.048} position={[0, 0.65, -0.22]} rotation={[-0.08, 0, 0]} color={P.sageDeep} />
      </group>

      <group position={[-0.46, 0.2, -0.34]} rotation={[0, 0.22, 0]}>
        <SoftFloorShadow position={[0, 0, 0]} scaleX={1.95} scaleZ={1.05} opacity={0.32} />
        {[
          [-0.68, 0.31, -0.28],
          [0.68, 0.31, -0.28],
          [-0.68, 0.31, 0.28],
          [0.68, 0.31, 0.28],
        ].map(([lx, ly, lz], i) => (
          <mesh key={i} position={[lx, ly, lz]} castShadow>
            <cylinderGeometry args={[0.036, 0.026, 0.62, 10]} />
            <SoftMat color={P.oakDark} />
          </mesh>
        ))}
        <RoundedMesh size={[1.64, 0.08, 0.78]} radius={0.035} position={[0, 0.64, 0]} color={P.oakLight} />
        <DeskLamp position={[-0.6, 0.68, -0.18]} />
        <RoundedMesh size={[0.42, 0.028, 0.3]} radius={0.01} position={[-0.06, 0.694, 0.04]} rotation={[0, -0.14, 0]} color={P.creamLight} />
        <RoundedMesh size={[0.26, 0.045, 0.2]} radius={0.008} position={[0.42, 0.702, -0.05]} rotation={[0, 0.24, 0]} color={P.creamLight} />
        <RoundedMesh size={[0.26, 0.045, 0.2]} radius={0.008} position={[0.45, 0.742, -0.02]} rotation={[0, -0.3, 0]} color={P.creamWarm} />
        <RoundedMesh size={[0.24, 0.032, 0.18]} radius={0.008} position={[0.4, 0.78, -0.04]} rotation={[0, 0.12, 0]} color={P.accentSoft} />
        <CeramicVessel position={[-0.36, 0.68, 0.16]} height={0.11} radius={0.048} bodyColor={P.slatePine} lidColor={P.creamLight} kind="jar" />
      </group>

      <RoundedLeafPlant position={[-1.58, slabH, 0.92]} scale={1.04} potColor={P.creamLight} trailing />
    </group>
  );
};

const AdminPingBubble: React.FC<{
  text: string;
  urgent?: boolean;
  pos: V3;
  scale: number;
  camQuat: THREE.Quaternion;
}> = ({ text, urgent = false, pos, scale, camQuat }) => {
  const { tex, cw, ch } = useMemo(() => {
    const fontPx = 38;
    const m = document.createElement('canvas').getContext('2d')!;
    m.font = `800 ${fontPx}px ${FONT}`;
    const tw = m.measureText(text).width;
    const w = Math.ceil(tw + 96);
    const h = 98;
    const t = canvasTexture(w, h, (ctx) => {
      ctx.fillStyle = urgent ? P.accent : P.creamLight;
      roundRectPath(ctx, 4, 4, w - 8, 74, 37);
      ctx.fill();
      ctx.strokeStyle = urgent ? P.creamLight : P.accent;
      ctx.lineWidth = 4;
      ctx.stroke();

      ctx.fillStyle = urgent ? P.creamLight : P.accent;
      ctx.beginPath();
      ctx.arc(38, 41, 13, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = urgent ? P.creamLight : P.slatePine;
      ctx.font = `800 ${fontPx}px ${FONT}`;
      ctx.textBaseline = 'middle';
      ctx.fillText(text, 64, 42);
    });
    return { tex: t, cw: w, ch: h };
  }, [text, urgent]);

  useEffect(() => () => tex.dispose(), [tex]);

  return (
    <group position={pos} quaternion={camQuat} scale={scale}>
      <mesh renderOrder={18}>
        <planeGeometry args={[cw * 0.002, ch * 0.002]} />
        <meshBasicMaterial map={tex} transparent depthTest={false} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
};

const MiniHomeLeftPC: React.FC<{
  pose: FigurePose;
  scale: number;
  nightT: number;
}> = ({ pose, scale, nightT }) => {
  const screenTex = useMemo(
    () =>
      canvasTexture(360, 220, (ctx) => {
        ctx.fillStyle = '#FBF8F2';
        ctx.fillRect(0, 0, 360, 220);
        ctx.fillStyle = P.slatePine;
        ctx.fillRect(0, 0, 360, 44);
        ctx.fillStyle = P.creamLight;
        ctx.font = `800 20px ${FONT}`;
        ctx.textBaseline = 'middle';
        ctx.fillText('tokokamu.id', 22, 23);
        ctx.fillStyle = P.accent;
        roundRectPath(ctx, 22, 64, 150, 128, 16);
        ctx.fill();
        ctx.fillStyle = P.sageLight;
        roundRectPath(ctx, 188, 64, 150, 60, 14);
        ctx.fill();
        ctx.fillStyle = P.oakLight;
        roundRectPath(ctx, 188, 134, 150, 58, 14);
        ctx.fill();
      }),
    []
  );
  useEffect(() => () => screenTex.dispose(), [screenTex]);

  if (scale <= 0.01) return null;

  return (
    <group position={[-2.25, 0, 2.25]} scale={scale}>
      <SoftFloorShadow position={[0, 0, 0]} scaleX={2.6} scaleZ={2.2} opacity={0.3} />
      <RoundedMesh size={[2.1, 0.14, 1.7]} radius={0.05} position={[0, 0.07, 0]} color={P.oakMid} />
      <RoundedMesh size={[1.9, 0.02, 1.5]} radius={0.03} position={[0, 0.15, 0]} color={P.creamLight} castShadow={false} />
      <RoundedMesh size={[2.1, 1.7, 0.12]} radius={0.04} position={[0, 0.96, -0.82]} color="#D9E4DD" />
      <RoundedMesh size={[1.98, 0.56, 0.03]} radius={0.01} position={[0, 0.44, -0.75]} color={P.sageMid} castShadow={false} />
      <RoundedMesh size={[0.12, 1.7, 1.66]} radius={0.04} position={[-1.02, 0.96, 0]} color="#D9E4DD" />
      <WallFrameArt position={[0.42, 1.24, -0.74]} size={[0.42, 0.5]} artColor={P.accentSoft} frameColor={P.slatePine} rotationY={0} />
      <RoundedMesh size={[0.68, 0.58, 0.05]} radius={0.02} position={[-0.38, 1.22, -0.74]} color={P.slatePine} />
      <mesh position={[-0.38, 1.22, -0.71]}>
        <planeGeometry args={[0.56, 0.46]} />
        <SoftMat
          color={nightT > 0.5 ? '#263638' : P.creamLight}
          emissive={nightT > 0.5 ? '#354A4C' : P.sunGlow}
          emissiveIntensity={nightT > 0.5 ? 0.3 : 0.7}
        />
      </mesh>
      <RoundedMesh size={[1.05, 0.06, 0.54]} radius={0.025} position={[-0.2, 0.64, -0.22]} color={P.creamLight} />
      {[-0.64, 0.24].map((lx) => (
        <RoundedMesh key={lx} size={[0.05, 0.48, 0.44]} radius={0.02} position={[lx, 0.39, -0.22]} color={P.slatePine} />
      ))}
      <group position={[-0.08, 0.67, -0.3]} rotation={[0, -0.25, 0]}>
        <RoundedMesh size={[0.48, 0.32, 0.03]} radius={0.015} position={[0, 0.22, 0]} color={P.slatePine} />
        <mesh position={[0, 0.22, 0.018]}>
          <planeGeometry args={[0.42, 0.26]} />
          <meshBasicMaterial map={screenTex} toneMapped={false} />
        </mesh>
        <RoundedMesh size={[0.06, 0.1, 0.04]} radius={0.01} position={[0, 0.05, -0.02]} color={P.slatePine} />
      </group>
      <pointLight position={[0, 1.45, 0.2]} color="#FFD699" intensity={0.9 + nightT * 1.4} distance={3.5} decay={1.8} />
      <RoundedLeafPlant position={[0.68, 0.14, -0.45]} scale={0.62} potColor={P.accent} />
      <CozyPerson
        position={[-0.14, 0.14, 0.28]}
        rotationY={Math.PI - 0.18}
        shirtColor={P.sageMid}
        pantsColor={P.slatePine}
        hairColor={P.slatePine}
        variant="customer"
        pose={pose}
        expression="smile"
        hideTote
      />
    </group>
  );
};

const MiniHomeRightPhone: React.FC<{
  pose: FigurePose;
  scale: number;
  nightT: number;
}> = ({ pose, scale, nightT }) => {
  if (scale <= 0.01) return null;

  return (
    <group position={[2.25, 0, 2.15]} scale={scale}>
      <SoftFloorShadow position={[0, 0, 0]} scaleX={2.5} scaleZ={2.1} opacity={0.3} />
      <RoundedMesh size={[2.0, 0.14, 1.65]} radius={0.05} position={[0, 0.07, 0]} color={P.oakMid} />
      <RoundedMesh size={[1.82, 0.02, 1.45]} radius={0.03} position={[0, 0.15, 0]} color={P.creamWarm} castShadow={false} />
      <RoundedMesh size={[2.0, 1.7, 0.12]} radius={0.04} position={[0, 0.96, -0.8]} color="#E6DAC7" />
      <RoundedMesh size={[0.12, 1.7, 1.6]} radius={0.04} position={[0.96, 0.96, 0]} color="#E6DAC7" />
      {[-0.65, -0.42, -0.19].map((sx) => (
        <RoundedMesh key={sx} size={[0.06, 1.56, 0.03]} radius={0.012} position={[sx, 0.96, -0.73]} color={P.oakMid} castShadow={false} />
      ))}
      <WallShelfBooks position={[0.38, 1.24, -0.64]} rotationY={Math.PI / 2} />
      <WallFrameArt position={[0.88, 1.24, -0.12]} size={[0.42, 0.5]} artColor={P.sageMid} rotationY={-Math.PI / 2} />

      <RoundedMesh size={[0.92, 0.24, 0.72]} radius={0.07} position={[0.12, 0.3, -0.18]} color={P.oakLight} />
      <RoundedMesh size={[0.92, 0.44, 0.18]} radius={0.06} position={[0.12, 0.58, -0.46]} color={P.oakMid} />
      <RoundedMesh size={[0.18, 0.34, 0.7]} radius={0.05} position={[0.52, 0.42, -0.18]} color={P.oakDark} />
      <RoundedMesh size={[0.18, 0.34, 0.7]} radius={0.05} position={[-0.28, 0.42, -0.18]} color={P.oakDark} />
      <pointLight position={[-0.2, 1.4, 0.25]} color="#FFD699" intensity={0.9 + nightT * 1.4} distance={3.5} decay={1.8} />
      <RoundedLeafPlant position={[-0.64, 0.14, -0.42]} scale={0.58} potColor={P.sageMid} />
      <CozyPerson
        position={[0.12, 0.16, 0.06]}
        rotationY={-0.38}
        shirtColor={P.accentSoft}
        pantsColor={P.slatePine}
        hairColor={P.oakDark}
        variant="customer"
        pose={pose}
        expression="smile"
        leftHand={<PhoneProp glow={0.95} />}
        hideTote
      />
    </group>
  );
};

const OrderArcs: React.FC<{ visible: boolean; pulse: number }> = ({ visible, pulse }) => {
  const { leftGeo, rightGeo, leftCurve, rightCurve } = useMemo(() => {
    const lc = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.1, 1.12, 1.8),
      new THREE.Vector3(-1.35, 1.95, 1.05),
      new THREE.Vector3(-0.65, 1.55, 0.45),
    ]);
    const rc = new THREE.CatmullRomCurve3([
      new THREE.Vector3(2.1, 1.12, 1.75),
      new THREE.Vector3(1.35, 1.95, 1.0),
      new THREE.Vector3(0.65, 1.55, 0.45),
    ]);
    return {
      leftGeo: createCurvedTube(
        [
          [-2.1, 1.12, 1.8],
          [-1.35, 1.95, 1.05],
          [-0.65, 1.55, 0.45],
        ],
        0.028,
        24,
        8
      ),
      rightGeo: createCurvedTube(
        [
          [2.1, 1.12, 1.75],
          [1.35, 1.95, 1.0],
          [0.65, 1.55, 0.45],
        ],
        0.028,
        24,
        8
      ),
      leftCurve: lc,
      rightCurve: rc,
    };
  }, []);

  useEffect(
    () => () => {
      leftGeo.dispose();
      rightGeo.dispose();
    },
    [leftGeo, rightGeo]
  );

  if (!visible) return null;

  return (
    <group>
      <mesh geometry={leftGeo}>
        <meshBasicMaterial color={P.sunGlow} transparent opacity={0.55} depthWrite={false} />
      </mesh>
      <mesh geometry={rightGeo}>
        <meshBasicMaterial color={P.sunGlow} transparent opacity={0.55} depthWrite={false} />
      </mesh>
      {[0, 0.5].map((off) => {
        const t1 = (pulse + off) % 1;
        const t2 = (pulse + off + 0.25) % 1;
        const p1 = leftCurve.getPoint(t1);
        const p2 = rightCurve.getPoint(t2);
        return (
          <React.Fragment key={off}>
            <mesh position={[p1.x, p1.y, p1.z]}>
              <sphereGeometry args={[0.085, 12, 10]} />
              <meshBasicMaterial color={P.accent} />
            </mesh>
            <mesh position={[p2.x, p2.y, p2.z]}>
              <sphereGeometry args={[0.085, 12, 10]} />
              <meshBasicMaterial color={P.sageLight} />
            </mesh>
          </React.Fragment>
        );
      })}
    </group>
  );
};

const DoorBadge3D: React.FC<{
  kind: 'instagram' | 'whatsapp';
  position: V3;
  show: number;
}> = ({ kind, position, show }) => {
  const isIg = kind === 'instagram';
  const tex = useMemo(
    () =>
      canvasTexture(340, 112, (ctx) => {
        ctx.fillStyle = isIg ? P.accent : P.sageDeep;
        roundRectPath(ctx, 4, 4, 332, 104, 28);
        ctx.fill();
        ctx.strokeStyle = P.creamLight;
        ctx.lineWidth = 6;
        ctx.stroke();

        if (isIg) {
          ctx.strokeStyle = P.creamLight;
          ctx.lineWidth = 6;
          roundRectPath(ctx, 28, 32, 48, 48, 13);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(52, 56, 11, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = P.creamLight;
          ctx.beginPath();
          ctx.arc(65, 43, 4, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = P.creamLight;
          ctx.beginPath();
          ctx.arc(52, 54, 24, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(34, 68);
          ctx.lineTo(28, 82);
          ctx.lineTo(46, 74);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = P.sageDeep;
          ctx.font = `800 20px ${FONT}`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('WA', 52, 55);
          ctx.textAlign = 'left';
        }

        ctx.fillStyle = P.creamLight;
        ctx.font = `800 36px ${FONT}`;
        ctx.textBaseline = 'middle';
        ctx.fillText(isIg ? 'Instagram' : 'WhatsApp', 94, 57);
      }),
    [isIg]
  );
  useEffect(() => () => tex.dispose(), [tex]);

  if (show <= 0.01) return null;

  return (
    <group position={[position[0], position[1] + (1 - show) * -0.15, position[2]]} scale={0.4 + 0.6 * show}>
      <RoundedMesh size={[1.16, 0.4, 0.07]} radius={0.025} color={P.slatePine} />
      <mesh position={[0, 0, 0.04]}>
        <planeGeometry args={[1.08, 0.35]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
    </group>
  );
};

const WebsiteRoofSign3D: React.FC<{
  position: V3;
  show: number;
  is24hMode: boolean;
}> = ({ position, show, is24hMode }) => {
  const texWeb = useMemo(
    () =>
      canvasTexture(560, 150, (ctx) => {
        ctx.fillStyle = P.slatePine;
        roundRectPath(ctx, 6, 6, 548, 138, 34);
        ctx.fill();
        ctx.strokeStyle = P.oakLight;
        ctx.lineWidth = 7;
        ctx.stroke();

        ctx.fillStyle = '#388E5C';
        ctx.beginPath();
        ctx.arc(76, 75, 34, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = P.creamLight;
        ctx.font = `800 30px ${FONT}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('www', 76, 76);
        ctx.textAlign = 'left';

        ctx.fillStyle = P.creamLight;
        ctx.font = `800 46px ${FONT}`;
        ctx.fillText('tokokamu.id', 132, 62);
        ctx.fillStyle = P.sunGlow;
        ctx.font = `700 22px ${FONT}`;
        ctx.fillText('WEBSITE RESMI · RUMAH USAHA', 132, 108);
      }),
    []
  );
  const tex24h = useMemo(
    () =>
      canvasTexture(560, 150, (ctx) => {
        ctx.fillStyle = P.slatePine;
        roundRectPath(ctx, 6, 6, 548, 138, 34);
        ctx.fill();
        ctx.strokeStyle = P.sunGlow;
        ctx.lineWidth = 7;
        ctx.stroke();

        ctx.fillStyle = P.accent;
        roundRectPath(ctx, 28, 36, 108, 78, 22);
        ctx.fill();
        ctx.fillStyle = P.creamLight;
        ctx.font = `800 34px ${FONT}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('24H', 82, 76);
        ctx.textAlign = 'left';

        ctx.fillStyle = P.creamLight;
        ctx.font = `800 33px ${FONT}`;
        ctx.fillText('TOKO ONLINE 24 JAM', 156, 62);
        ctx.fillStyle = P.sunGlow;
        ctx.font = `700 22px ${FONT}`;
        ctx.fillText('AKTIF TERUS TANPA LIBUR', 156, 106);
      }),
    []
  );
  useEffect(
    () => () => {
      texWeb.dispose();
      tex24h.dispose();
    },
    [texWeb, tex24h]
  );

  const sc = is24hMode ? 1 : 0.4 + 0.6 * show;
  if (sc <= 0.01) return null;

  return (
    <group position={position} scale={sc}>
      <RoundedMesh size={[2.24, 0.62, 0.1]} radius={0.035} color={P.oakDark} />
      <mesh position={[0, 0, 0.056]}>
        <planeGeometry args={[2.12, 0.56]} />
        <meshBasicMaterial map={is24hMode ? tex24h : texWeb} toneMapped={false} />
      </mesh>
    </group>
  );
};

const ShopHouseDiorama: React.FC<{
  nightT: number;
  roofT: number;
  webSignT: number;
  doorSignT: number;
  doorOpenT: number;
}> = ({ nightT, roofT, webSignT, doorSignT, doorOpenT }) => {
  const { pavingTex } = useMemo(
    () => ({
      pavingTex: canvasTexture(512, 512, (ctx) => {
        ctx.fillStyle = '#E4D8C3';
        ctx.fillRect(0, 0, 512, 512);
        for (let gx = 0; gx < 4; gx++) {
          for (let gy = 0; gy < 4; gy++) {
            ctx.fillStyle = (gx + gy) % 2 === 0 ? 'rgba(255,250,240,0.35)' : 'rgba(180,156,124,0.16)';
            roundRectPath(ctx, gx * 128 + 5, gy * 128 + 5, 118, 118, 16);
            ctx.fill();
          }
        }
      }),
    }),
    []
  );
  useEffect(() => () => pavingTex.dispose(), [pavingTex]);
  pavingTex.wrapS = pavingTex.wrapT = THREE.RepeatWrapping;
  pavingTex.repeat.set(6, 5);

  const winEmissive = 0.6 + nightT * 0.95;
  const openAngle = doorOpenT * 0.72;
  const is24hMode = roofT < 0.35;

  return (
    <group position={[0, 0, -0.45]}>
      <SoftFloorShadow position={[0.1, 0, 0.1]} scaleX={5.8} scaleZ={4.4} opacity={0.36} />
      <RoundedMesh size={[4.5, 0.22, 3.1]} radius={0.07} position={[0, 0.11, 0]} color={P.oakMid} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.224, 0]} receiveShadow>
        <planeGeometry args={[4.2, 2.8]} />
        <meshStandardMaterial map={pavingTex} roughness={0.85} />
      </mesh>

      <RoundedMesh size={[3.9, 2.45, 2.3]} radius={0.08} position={[0, 1.44, -0.1]} color={P.creamLight} />
      <RoundedMesh size={[3.96, 0.62, 2.36]} radius={0.05} position={[0, 0.54, -0.1]} color={P.sageMid} castShadow={false} />
      <RoundedMesh size={[4.02, 0.08, 2.42]} radius={0.03} position={[0, 0.88, -0.1]} color={P.oakLight} castShadow={false} />

      {[-1.96, 1.96].map((px) =>
        [-1.25, 1.05].map((pz) => (
          <mesh key={`${px}_${pz}`} position={[px, 1.48, pz]} castShadow>
            <cylinderGeometry args={[0.11, 0.11, 2.52, 16]} />
            <SoftMat color={P.slatePine} />
          </mesh>
        ))
      )}

      <mesh position={[0, 1.95, 1.06]}>
        <planeGeometry args={[3.4, 0.82]} />
        <SoftMat color={P.creamLight} emissive={P.lampWarm} emissiveIntensity={winEmissive} roughness={0.2} />
      </mesh>
      <RoundedMesh size={[3.52, 0.08, 0.08]} radius={0.02} position={[0, 2.38, 1.08]} color={P.slatePine} />
      <RoundedMesh size={[3.52, 0.08, 0.08]} radius={0.02} position={[0, 1.52, 1.08]} color={P.oakDark} />
      {[-1.12, 0, 1.12].map((mx) => (
        <RoundedMesh key={mx} size={[0.07, 0.88, 0.07]} radius={0.02} position={[mx, 1.95, 1.08]} color={P.slatePine} />
      ))}

      {[-1, 1].map((side) => (
        <group key={side} position={[side * 1.96, 1.65, -0.1]} rotation={[0, side * Math.PI / 2, 0]}>
          <mesh position={[0, 0, 0.02]}>
            <planeGeometry args={[1.15, 0.92]} />
            <SoftMat color={P.creamLight} emissive={P.lampWarm} emissiveIntensity={winEmissive} roughness={0.2} />
          </mesh>
          <RoundedMesh size={[1.26, 0.08, 0.08]} radius={0.02} position={[0, 0.48, 0.04]} color={P.slatePine} />
          <RoundedMesh size={[1.26, 0.08, 0.08]} radius={0.02} position={[0, -0.48, 0.04]} color={P.oakLight} />
        </group>
      ))}

      <pointLight position={[0, 1.6, 2.1]} color="#FFD18A" intensity={1.4 + nightT * 2.4} distance={6.5} decay={1.5} />
      <pointLight position={[0, 2.1, 0.2]} color="#FFD18A" intensity={0.9 + nightT * 1.8} distance={5.2} decay={1.6} />

      {[
        { x: -0.82, kind: 'instagram' as const },
        { x: 0.82, kind: 'whatsapp' as const },
      ].map((door) => (
        <group key={door.kind} position={[door.x, 0.22, 1.08]}>
          <RoundedMesh size={[0.92, 1.24, 0.14]} radius={0.03} position={[0, 0.62, 0]} color={P.oakDark} />
          <mesh position={[0, 0.6, -0.02]}>
            <planeGeometry args={[0.76, 1.12]} />
            <SoftMat color={P.sunGlow} emissive={P.lampWarm} emissiveIntensity={0.8 + nightT * 0.9} />
          </mesh>
          <group position={[-0.36, 0.6, 0.05]} rotation={[0, -openAngle, 0]}>
            <RoundedMesh size={[0.74, 1.1, 0.06]} radius={0.02} position={[0.36, 0, 0]} color={door.kind === 'instagram' ? P.accent : P.sageDeep} />
            <RoundedMesh size={[0.48, 0.46, 0.07]} radius={0.02} position={[0.36, 0.18, 0]} color={P.creamLight} castShadow={false} />
            <mesh position={[0.64, -0.05, 0.045]}>
              <sphereGeometry args={[0.036, 10, 10]} />
              <SoftMat color={P.oakLight} />
            </mesh>
          </group>
          <RoundedMesh size={[0.96, 0.1, 0.42]} radius={0.03} position={[0, -0.06, 0.22]} color={P.oakLight} />
          <DoorBadge3D kind={door.kind} position={[0, 1.48, 0.16]} show={doorSignT} />
        </group>
      ))}

      <RoundedMesh size={[4.35, 0.2, 2.75]} radius={0.06} position={[0, 2.76, -0.06]} color={P.oakDark} />

      {roofT > 0.01 && (
        <group position={[0, 2.86 + (1 - roofT) * 0.8, -0.06]} scale={[1, roofT, 1]}>
          <RoundedMesh
            size={[4.5, 0.22, 1.78]}
            radius={0.06}
            position={[0, 0.42, 0.68]}
            rotation={[0.46, 0, 0]}
            color={P.accent}
          />
          <RoundedMesh
            size={[4.5, 0.22, 1.78]}
            radius={0.06}
            position={[0, 0.42, -0.68]}
            rotation={[-0.46, 0, 0]}
            color={P.accent}
          />
          <RoundedMesh size={[4.58, 0.22, 0.26]} radius={0.06} position={[0, 0.84, 0]} color={P.oakDark} />
          <RoundedMesh size={[0.44, 0.68, 0.44]} radius={0.04} position={[1.25, 0.85, -0.45]} color={P.slatePine} />
        </group>
      )}

      <WebsiteRoofSign3D
        position={[0, is24hMode ? 3.24 : 3.92, is24hMode ? 1.15 : 0.42]}
        show={webSignT}
        is24hMode={is24hMode}
      />

      <RoundedLeafPlant position={[-1.78, 0.22, 1.32]} scale={0.85} potColor={P.creamLight} trailing />
      <RoundedLeafPlant position={[1.78, 0.22, 1.32]} scale={0.85} potColor={P.accent} trailing />
    </group>
  );
};

const NightSkyProps: React.FC<{ nightT: number }> = ({ nightT }) => {
  if (nightT <= 0.05) return null;
  const rise = (1 - nightT) * -0.6;
  return (
    <group position={[0, rise, -3.5]}>
      <group position={[2.3, 4.35, 0]} scale={nightT}>
        <mesh>
          <sphereGeometry args={[0.26, 16, 14]} />
          <meshBasicMaterial color={P.sunGlow} />
        </mesh>
        <mesh position={[0.12, 0.06, 0.14]}>
          <sphereGeometry args={[0.22, 16, 14]} />
          <meshBasicMaterial color="#243438" />
        </mesh>
      </group>
      {[
        [-2.4, 4.5, 0.08],
        [-1.3, 4.85, 0.06],
        [0.4, 4.75, 0.07],
        [1.4, 4.2, 0.05],
        [-2.8, 3.85, 0.055],
      ].map(([sx, sy, sr], idx) => (
        <mesh key={idx} position={[sx, sy, 0]} scale={nightT}>
          <octahedronGeometry args={[sr, 0]} />
          <meshBasicMaterial color={P.sunGlow} />
        </mesh>
      ))}
    </group>
  );
};

export const HomeWorldScene5: React.FC<{ state: Scene5WorldState }> = ({ state }) => {
  const { frame, cam, panX, nightT, carryOfficial, admin, adminBubbles, ecosystem } = state;

  const camQuat = useMemo(() => {
    const m = new THREE.Matrix4().lookAt(
      new THREE.Vector3(...cam.pos),
      new THREE.Vector3(...cam.target),
      new THREE.Vector3(0, 1, 0)
    );
    return new THREE.Quaternion().setFromRotationMatrix(m);
  }, [cam.pos, cam.target]);

  const groundTex = useMemo(() => createFloorGradientTexture(), []);
  useEffect(() => () => groundTex.dispose(), [groundTex]);

  const bgColor = useMemo(() => {
    const cDay = new THREE.Color(P.creamWall);
    const cNight = new THREE.Color('#243438');
    return cDay.lerp(cNight, nightT).getStyle();
  }, [nightT]);

  const hemiIntensity = 0.62 - nightT * 0.34;
  const keyIntensity = 1.48 - nightT * 0.96;

  return (
    <>
      <color attach="background" args={[bgColor]} />
      <hemisphereLight args={['#FFF2DD', '#7D6A56', hemiIntensity]} />
      <directionalLight
        position={[6.5, 10, 4.2]}
        intensity={keyIntensity}
        color={nightT > 0.4 ? '#9FB5C2' : '#FFE5C2'}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
        shadow-camera-near={1}
        shadow-camera-far={34}
        shadow-radius={5}
        shadow-bias={-0.0004}
        shadow-normalBias={0.025}
      />
      <directionalLight position={[1.5, 3.5, -6]} intensity={0.45 - nightT * 0.22} color="#FFDDA8" />
      <directionalLight position={[-6, 4, 6]} intensity={0.32 - nightT * 0.12} color="#EADFD0" />

      <CameraDriver cam={cam} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[72, 72]} />
        <meshStandardMaterial
          map={groundTex}
          color={nightT > 0.45 ? '#364649' : '#EAE0CE'}
          roughness={0.92}
        />
      </mesh>

      <group position={[-panX, 0, 0]}>
        {carryOfficial && (
          <group position={[0, 0, 0]}>
            <CarryOfficialRoom actor={carryOfficial} />
          </group>
        )}

        {admin && (
          <group position={[ROOM_SPACING, 0, 0]}>
            <AdminRoomShell frame={frame} />
            <CozyPerson
              position={admin.pos}
              rotationY={admin.rotY}
              shirtColor={P.creamLight}
              pantsColor={P.slatePine}
              hairColor={P.oakDark}
              variant="shopkeeper"
              pose={admin.pose}
              expression={admin.expression}
              leftHand={<PhoneProp glow={admin.phoneGlow} />}
            />
            {adminBubbles.map((b, i) => {
              const age = frame - b.f;
              const life = 76;
              if (age < 0 || age > life) return null;
              const sc = pop(age, 11) * Math.min(1, (life - age) / 12);
              return (
                <AdminPingBubble
                  key={`${b.f}-${i}`}
                  text={b.text}
                  urgent={b.urgent}
                  pos={[b.pos[0] + Math.sin((frame + i * 9) / 10) * 0.02, b.pos[1] + age * 0.005, b.pos[2]]}
                  scale={Math.max(0.001, sc)}
                  camQuat={camQuat}
                />
              );
            })}
            <AdminEffortScreen3D
              origin={admin.screen.origin}
              pos={admin.screen.pos}
              scale={admin.screen.scale}
              tether={admin.screen.tether}
              scroll={admin.screen.scroll}
              unread={admin.screen.unread}
              pulse={admin.screen.pulse}
              camQuat={camQuat}
              frame={frame}
            />
            <Label3D
              text={admin.label.text}
              position={admin.label.pos}
              show={admin.label.show}
              camQuat={camQuat}
            />
          </group>
        )}

        {ecosystem.show && (
          <group position={[ROOM_SPACING * 2, 0, 0]}>
            <NightSkyProps nightT={nightT} />
            <ShopHouseDiorama
              nightT={nightT}
              roofT={ecosystem.roofT}
              webSignT={ecosystem.webSignT}
              doorSignT={ecosystem.doorSignT}
              doorOpenT={ecosystem.doorOpenT}
            />
            <MiniHomeLeftPC pose={ecosystem.pcPose} scale={ecosystem.homesT} nightT={nightT} />
            <MiniHomeRightPhone pose={ecosystem.hpPose} scale={ecosystem.homesT} nightT={nightT} />
            <OrderArcs visible={ecosystem.homesT > 0.35} pulse={ecosystem.orderPulse} />
            <Label3D
              text="24 JAM TANPA LIBUR"
              position={[0, 4.18, 0.4]}
              show={ecosystem.label24hShow}
              camQuat={camQuat}
            />
            <Label3D
              text="WEBSITE RUMAHNYA, IG & WA PINTUNYA"
              position={[0, 4.78, 0.35]}
              show={ecosystem.labelHouseShow}
              camQuat={camQuat}
            />
          </group>
        )}
      </group>
    </>
  );
};
