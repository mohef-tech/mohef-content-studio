import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { interpolate, spring } from 'remotion';
import type { AdminBubbleSpawn } from '../scene3Timeline';
import type { CamPose, V3 } from './camera';
import { CozyPerson, FigurePose } from './LowPolyFigures';
import {
  createArchedFrame,
  createArchedPanel,
  createFloorGradientTexture,
  createLightBeamTexture,
  createRoundedBox,
  createSmoothLathe,
  createWallGradientTexture,
} from './lowPolyGeo';
import { SHOP_PALETTE as P } from './palette';
import {
  AdminChatScreen3D,
  CustomerEcommerceScreen3D,
  OwnerDashboardScreen3D,
} from './ScreensScene3';
import {
  CeramicVessel,
  RoundedLeafPlant,
  RoundedMesh,
  SoftFloorShadow,
  SoftMat,
  StackedBowls,
} from './ShopFurniture';
import { Label3D, PhoneProp } from './ShopLife';
import { canvasTexture, roundRectPath } from './ShopShell';

const FONT = '"Avenir Next", "Helvetica Neue", Arial, sans-serif';
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const pop = (age: number, damping = 12) =>
  age <= 0 ? 0 : spring({ frame: age, fps: 30, config: { damping, stiffness: 190, mass: 0.72 } });

export const ROOM_SPACING = 7.2;

export interface RoomActorState {
  pos: V3;
  rotY: number;
  pose: FigurePose;
  phoneGlow: number;
  expression: 'neutral' | 'panic' | 'smile';
  variant: 'shopkeeper' | 'customer';
  shirtColor: string;
  hairColor: string;
  screen: {
    origin: V3;
    pos: V3;
    scale: number;
    tether: number;
    scroll?: number;
    unreadCount?: number;
    errorPulse?: number;
    stepIndex?: number;
    tap?: number;
    reveal?: number;
  };
  label: { text: string; pos: V3; show: number };
}

export interface Scene3WorldState {
  frame: number;
  cam: CamPose;
  panX: number;
  nightFactor: number;
  admin: RoomActorState | null;
  customer: RoomActorState | null;
  owner: RoomActorState | null;
  adminBubbles: AdminBubbleSpawn[];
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

const WallClock: React.FC<{ position: V3; rotationY?: number; rimColor?: string }> = ({
  position,
  rotationY = Math.PI / 2,
  rimColor = P.oakMid,
}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
      <cylinderGeometry args={[0.22, 0.22, 0.045, 22]} />
      <SoftMat color={rimColor} roughness={0.62} />
    </mesh>
    <mesh position={[0, 0, 0.025]}>
      <circleGeometry args={[0.175, 22]} />
      <SoftMat color={P.creamLight} roughness={0.5} />
    </mesh>
    <mesh position={[0, 0.045, 0.03]} rotation={[0, 0, -0.35]}>
      <boxGeometry args={[0.018, 0.1, 0.01]} />
      <SoftMat color={P.slatePine} />
    </mesh>
    <mesh position={[0.038, 0.01, 0.03]} rotation={[0, 0, -1.25]}>
      <boxGeometry args={[0.015, 0.075, 0.01]} />
      <SoftMat color={P.accent} />
    </mesh>
  </group>
);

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

const LeftWallShelfBooks: React.FC<{ position: V3 }> = ({ position }) => (
  <group position={position}>
    <RoundedMesh size={[0.26, 0.045, 0.92]} radius={0.018} color={P.oakMid} />
    <RoundedMesh size={[0.16, 0.19, 0.05]} radius={0.012} position={[0.01, 0.12, -0.26]} color={P.sageMid} />
    <RoundedMesh size={[0.16, 0.22, 0.05]} radius={0.012} position={[0.01, 0.135, -0.2]} color={P.accentSoft} />
    <RoundedMesh size={[0.16, 0.17, 0.05]} radius={0.012} position={[0.01, 0.11, -0.14]} color={P.slatePine} />
    <RoundedLeafPlant position={[0, 0.025, 0.2]} scale={0.38} potColor={P.creamLight} trailing />
  </group>
);

const HomeArchWindow: React.FC<{ night: boolean; position?: V3 }> = ({
  night,
  position = [-0.85, 1.25, -1.78],
}) => {
  const { frame, glass, beam } = useMemo(
    () => ({
      frame: createArchedFrame(1.36, 1.56, 0.11, 0.14),
      glass: createArchedPanel(1.2, 1.42, 0.04, 0.01),
      beam: createLightBeamTexture(),
    }),
    []
  );
  useEffect(
    () => () => {
      frame.dispose();
      glass.dispose();
      beam.dispose();
    },
    [frame, glass, beam]
  );

  return (
    <group position={position}>
      <mesh geometry={glass} position={[0, 0.06, -0.02]}>
        <SoftMat
          color={night ? '#253436' : P.creamLight}
          emissive={night ? '#3B5254' : P.sunGlow}
          emissiveIntensity={night ? 0.35 : 0.78}
          roughness={0.3}
        />
      </mesh>
      {night && (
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
      )}
      <mesh geometry={frame} position={[0, 0, 0.02]} castShadow receiveShadow>
        <SoftMat color={P.oakMid} roughness={0.68} />
      </mesh>
      <RoundedMesh size={[0.28, 1.46, 0.1]} radius={0.045} position={[-0.76, 0.72, 0.08]} color={P.sageLight} />
      <RoundedMesh size={[0.28, 1.46, 0.1]} radius={0.045} position={[0.76, 0.72, 0.08]} color={P.sageLight} />
      <RoundedMesh size={[1.76, 0.09, 0.22]} radius={0.04} position={[0, 0.02, 0.08]} color={P.oakLight} />
      <RoundedLeafPlant position={[0.38, 0.07, 0.1]} scale={0.44} potColor={P.accent} />
      {!night && (
        <mesh position={[0.12, -0.18, 1.25]} rotation={[0.98, 0.08, -0.1]}>
          <planeGeometry args={[1.15, 2.7]} />
          <meshBasicMaterial
            map={beam}
            color="#FFE3AA"
            transparent
            opacity={0.22}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}
    </group>
  );
};

const WideOfficeWindow: React.FC<{ position?: V3 }> = ({ position = [0.22, 1.98, -1.78] }) => {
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

const StoreSignboard: React.FC<{ position: V3 }> = ({ position }) => {
  const tex = useMemo(
    () =>
      canvasTexture(560, 200, (ctx) => {
        ctx.fillStyle = P.slatePine;
        roundRectPath(ctx, 8, 8, 544, 184, 34);
        ctx.fill();
        ctx.strokeStyle = P.oakLight;
        ctx.lineWidth = 8;
        ctx.stroke();

        ctx.fillStyle = P.accent;
        ctx.beginPath();
        ctx.arc(92, 100, 44, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = P.creamLight;
        roundRectPath(ctx, 68, 82, 48, 36, 8);
        ctx.fill();

        ctx.fillStyle = P.creamLight;
        ctx.font = `800 50px ${FONT}`;
        ctx.textBaseline = 'middle';
        ctx.fillText('TOKO KAMU', 162, 82);
        ctx.fillStyle = P.sunGlow;
        ctx.font = `700 26px ${FONT}`;
        ctx.fillText('E-COMMERCE RESMI · 24 JAM', 162, 134);
      }),
    []
  );
  useEffect(() => () => tex.dispose(), [tex]);

  return (
    <group position={position}>
      <RoundedMesh size={[1.62, 0.6, 0.08]} radius={0.03} color={P.oakDark} />
      <mesh position={[0, 0, 0.044]}>
        <planeGeometry args={[1.54, 0.54]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
    </group>
  );
};

const ModularOfficeRack: React.FC<{ position: V3 }> = ({ position }) => (
  <group position={position}>
    <SoftFloorShadow position={[0.1, 0, 0]} scaleX={0.75} scaleZ={1.7} opacity={0.28} />
    {[-0.64, 0.64].map((pz) =>
      [-0.16, 0.16].map((px) => (
        <RoundedMesh
          key={`${px}_${pz}`}
          size={[0.055, 2.02, 0.055]}
          radius={0.015}
          position={[px, 1.01, pz]}
          color={P.slatePine}
        />
      ))
    )}
    {[0.28, 0.92, 1.56, 2.02].map((sy) => (
      <RoundedMesh
        key={sy}
        size={[0.38, 0.055, 1.36]}
        radius={0.02}
        position={[0, sy, 0]}
        color={P.oakLight}
      />
    ))}
    <RoundedMesh size={[0.28, 0.24, 0.42]} radius={0.03} position={[0, 0.43, -0.32]} color={P.creamWarm} />
    <RoundedMesh size={[0.28, 0.24, 0.42]} radius={0.03} position={[0, 0.43, 0.28]} color={P.sageMid} />
    <RoundedMesh size={[0.22, 0.26, 0.07]} radius={0.015} position={[0.02, 1.08, -0.38]} color={P.accentSoft} />
    <RoundedMesh size={[0.22, 0.29, 0.07]} radius={0.015} position={[0.02, 1.09, -0.29]} color={P.slatePine} />
    <RoundedMesh size={[0.22, 0.24, 0.07]} radius={0.015} position={[0.02, 1.07, -0.2]} color={P.oakMid} />
    <CeramicVessel position={[0, 0.95, 0.28]} height={0.26} radius={0.095} bodyColor={P.creamLight} lidColor={P.oakDark} kind="vase" />
    <RoundedMesh size={[0.26, 0.2, 0.34]} radius={0.025} position={[0, 1.69, -0.26]} color={P.accent} />
    <RoundedLeafPlant position={[0, 1.59, 0.32]} scale={0.56} potColor={P.creamLight} trailing />
    <RoundedLeafPlant position={[0, 2.05, -0.26]} scale={0.52} potColor={P.sageLight} />
  </group>
);

const StoreProductRack: React.FC<{ position: V3 }> = ({ position }) => (
  <group position={position}>
    <SoftFloorShadow position={[0.12, 0, 0]} scaleX={0.9} scaleZ={2.15} opacity={0.32} />
    <RoundedMesh size={[0.46, 2.18, 1.92]} radius={0.04} position={[-0.04, 1.09, 0]} color={P.oakMid} />
    <RoundedMesh size={[0.38, 1.98, 1.74]} radius={0.03} position={[0.02, 1.09, 0]} color={P.creamWarm} receiveShadow />
    {[0.24, 0.84, 1.44, 2.06].map((sy) => (
      <RoundedMesh
        key={sy}
        size={[0.44, 0.065, 1.82]}
        radius={0.025}
        position={[0.04, sy, 0]}
        color={P.oakLight}
      />
    ))}
    <RoundedMesh size={[0.28, 0.24, 0.3]} radius={0.03} position={[0.08, 0.39, -0.54]} color={P.oakLight} />
    <RoundedMesh size={[0.28, 0.04, 0.08]} radius={0.01} position={[0.08, 0.52, -0.54]} color={P.accent} castShadow={false} />
    <RoundedMesh size={[0.28, 0.24, 0.3]} radius={0.03} position={[0.08, 0.39, -0.14]} color={P.sageLight} />
    <CeramicVessel position={[0.08, 0.27, 0.45]} height={0.34} radius={0.11} bodyColor={P.creamLight} lidColor={P.oakDark} kind="vase" />

    <CeramicVessel position={[0.08, 0.87, -0.52]} height={0.26} radius={0.09} bodyColor={P.accent} lidColor={P.creamLight} kind="jar" />
    <CeramicVessel position={[0.08, 0.87, -0.16]} height={0.22} radius={0.08} bodyColor={P.sageMid} lidColor={P.oakLight} kind="jar" />
    <StackedBowls position={[0.08, 0.87, 0.42]} />

    <RoundedMesh size={[0.26, 0.22, 0.28]} radius={0.03} position={[0.08, 1.58, -0.45]} color={P.accentSoft} />
    <CeramicVessel position={[0.08, 1.47, 0.02]} height={0.28} radius={0.09} bodyColor={P.creamLight} lidColor={P.oakMid} kind="bottle" />
    <RoundedLeafPlant position={[0.08, 1.47, 0.52]} scale={0.58} potColor={P.sageDeep} trailing />
  </group>
);

const DeskLamp: React.FC<{ position: V3; night: boolean }> = ({ position, night }) => {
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
          <SoftMat
            color={P.creamLight}
            emissive={P.lampWarm}
            emissiveIntensity={night ? 0.85 : 0.32}
            roughness={0.45}
          />
        </mesh>
        <mesh position={[0, 0.03, 0]}>
          <sphereGeometry args={[0.042, 12, 10]} />
          <SoftMat color={P.creamLight} emissive={P.lampWarm} emissiveIntensity={night ? 2.0 : 0.9} />
        </mesh>
        {night && (
          <pointLight position={[0.12, -0.06, 0.18]} color="#FFD085" intensity={3.2} distance={4.8} decay={1.6} />
        )}
      </group>
    </group>
  );
};

const DeskLaptop: React.FC<{ position: V3; rotationY?: number; glowColor?: string }> = ({
  position,
  rotationY = 0,
  glowColor = P.sunGlow,
}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    <RoundedMesh size={[0.42, 0.026, 0.28]} radius={0.01} position={[0, 0.013, 0]} color={P.slatePine} />
    <RoundedMesh size={[0.34, 0.008, 0.16]} radius={0.004} position={[0, 0.028, 0.02]} color={P.creamWarm} castShadow={false} />
    <group position={[0, 0.024, -0.125]} rotation={[-0.36, 0, 0]}>
      <RoundedMesh size={[0.42, 0.28, 0.02]} radius={0.01} position={[0, 0.14, 0]} color={P.slatePine} />
      <mesh position={[0, 0.14, 0.012]}>
        <planeGeometry args={[0.37, 0.23]} />
        <meshStandardMaterial color={P.creamLight} emissive={glowColor} emissiveIntensity={0.65} />
      </mesh>
    </group>
  </group>
);

const DeskDesktopMonitor: React.FC<{ position: V3; rotationY?: number }> = ({
  position,
  rotationY = 0,
}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    <RoundedMesh size={[0.2, 0.024, 0.16]} radius={0.01} position={[0, 0.012, -0.02]} color={P.slatePine} />
    <RoundedMesh size={[0.055, 0.14, 0.04]} radius={0.012} position={[0, 0.08, -0.05]} color={P.slatePine} />
    <RoundedMesh size={[0.62, 0.39, 0.036]} radius={0.02} position={[0, 0.29, -0.03]} color={P.slatePine} />
    <mesh position={[0, 0.29, -0.01]}>
      <planeGeometry args={[0.55, 0.32]} />
      <meshStandardMaterial color={P.creamLight} emissive={P.sunGlow} emissiveIntensity={0.72} />
    </mesh>
    <RoundedMesh size={[0.34, 0.022, 0.13]} radius={0.008} position={[-0.04, 0.011, 0.16]} color={P.creamLight} />
    <RoundedMesh size={[0.06, 0.024, 0.09]} radius={0.012} position={[0.21, 0.012, 0.16]} color={P.oakMid} />
  </group>
);

const RoomDeskAndChair: React.FC<{
  phase: 'admin' | 'customer' | 'owner';
  frame: number;
}> = ({ phase, frame }) => {
  const isNight = phase === 'admin';
  const chairSeat = phase === 'customer' ? P.accentSoft : P.sageMid;
  const chairBack = phase === 'customer' ? P.accent : P.sageDeep;
  const deskTop = phase === 'customer' ? P.creamLight : P.oakLight;
  const deskLeg = phase === 'admin' ? P.oakDark : P.slatePine;

  return (
    <group>
      <group position={[-0.68, 0.2, -1.04]} rotation={[0, 0.26, 0]}>
        <SoftFloorShadow position={[0, 0, 0]} scaleX={0.85} scaleZ={0.85} opacity={0.3} />
        <mesh position={[0, 0.04, 0]} castShadow>
          <cylinderGeometry args={[0.24, 0.26, 0.05, 16]} />
          <SoftMat color={P.slatePine} />
        </mesh>
        <mesh position={[0, 0.2, 0]} castShadow>
          <cylinderGeometry args={[0.042, 0.042, 0.32, 12]} />
          <SoftMat color={deskLeg} />
        </mesh>
        <RoundedMesh size={[0.56, 0.11, 0.54]} radius={0.048} position={[0, 0.38, 0]} color={chairSeat} />
        <RoundedMesh size={[0.52, 0.46, 0.11]} radius={0.048} position={[0, 0.65, -0.22]} rotation={[-0.08, 0, 0]} color={chairBack} />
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
            <SoftMat color={deskLeg} />
          </mesh>
        ))}
        <RoundedMesh size={[1.64, 0.08, 0.78]} radius={0.035} position={[0, 0.64, 0]} color={deskTop} />
        {phase === 'admin' && (
          <RoundedMesh size={[0.46, 0.18, 0.66]} radius={0.03} position={[0.52, 0.5, 0]} color={P.oakMid} />
        )}

        {phase === 'admin' && (
          <>
            <DeskLamp position={[-0.62, 0.68, -0.18]} night={isNight} />
            <group position={[0, 0.68, 0]}>
              <RoundedMesh size={[0.42, 0.028, 0.3]} radius={0.01} position={[-0.06, 0.014, 0.04]} rotation={[0, -0.14, 0]} color={P.creamLight} />
              <RoundedMesh size={[0.38, 0.008, 0.26]} radius={0.004} position={[-0.06, 0.03, 0.04]} rotation={[0, -0.14, 0]} color={P.creamWarm} castShadow={false} />
              <RoundedMesh size={[0.24, 0.032, 0.2]} radius={0.008} position={[0.42, 0.016, -0.06]} rotation={[0, 0.28, 0]} color={P.creamLight} />
              <RoundedMesh size={[0.24, 0.026, 0.2]} radius={0.008} position={[0.46, 0.044, -0.02]} rotation={[0, -0.35, 0]} color={P.creamWarm} />
              <RoundedMesh size={[0.22, 0.022, 0.18]} radius={0.008} position={[-0.36, 0.011, 0.14]} rotation={[0, 0.42, 0]} color={P.accentSoft} />
            </group>
          </>
        )}

        {phase === 'customer' && (
          <group position={[0, 0.68, 0]}>
            <DeskDesktopMonitor position={[0.3, 0, -0.04]} rotationY={-2.85} />
            <CeramicVessel position={[-0.4, 0, 0.15]} height={0.12} radius={0.05} bodyColor={P.accent} lidColor={P.creamLight} kind="jar" />
            <RoundedLeafPlant position={[-0.62, 0, -0.16]} scale={0.42} potColor={P.sageMid} />
          </group>
        )}

        {phase === 'owner' && (
          <group position={[0, 0.68, 0]}>
            <DeskLaptop position={[0.24, 0, 0.02]} rotationY={-2.82} glowColor={P.sunGlow} />
            <CeramicVessel position={[-0.32, 0, 0.14]} height={0.12} radius={0.052} bodyColor={P.sageMid} lidColor={P.creamLight} kind="jar" />
            <RoundedMesh size={[0.24, 0.18, 0.24]} radius={0.025} position={[-0.62, 0.09, -0.1]} rotation={[0, 0.18, 0]} color={P.oakMid} />
            <RoundedMesh size={[0.25, 0.03, 0.07]} radius={0.01} position={[-0.62, 0.19, -0.1]} rotation={[0, 0.18, 0]} color={P.accent} castShadow={false} />
            {[0, 1, 2].map((i) => {
              const p = (frame * 0.025 + i * 0.33) % 1;
              return (
                <mesh
                  key={i}
                  position={[-0.32 + Math.sin(p * Math.PI * 2 + i) * 0.03, 0.16 + p * 0.22, 0.14]}
                  scale={0.7 + p * 0.6}
                >
                  <sphereGeometry args={[0.022, 8, 8]} />
                  <meshBasicMaterial color={P.creamLight} transparent opacity={(1 - p) * 0.55} depthWrite={false} />
                </mesh>
              );
            })}
          </group>
        )}
      </group>
    </group>
  );
};

const RoomShell: React.FC<{ phase: 'admin' | 'customer' | 'owner'; frame: number }> = ({
  phase,
  frame,
}) => {
  const wallPalette =
    phase === 'admin'
      ? ['#DFD4C3', '#CFC1AE', '#BCA992']
      : phase === 'customer'
        ? ['#DCE6E0', '#CBDDD3', '#B5C8BE']
        : ['#F7F0E4', '#EBE0CE', '#D9C8B0'];

  const { floorTex, backTex, leftTex } = useMemo(
    () => ({
      floorTex: createFloorGradientTexture(),
      backTex: createWallGradientTexture(wallPalette[0], wallPalette[1], wallPalette[2], 0.52),
      leftTex: createWallGradientTexture(wallPalette[0], wallPalette[1], wallPalette[2], 0.4),
    }),
    [phase]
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
  const trimCol = phase === 'customer' ? P.slatePine : P.oakDark;
  const rugOuter = phase === 'customer' ? P.sageLight : P.creamWarm;
  const rugInner = phase === 'customer' ? P.creamLight : phase === 'owner' ? P.sageMid : P.creamLight;

  return (
    <group>
      <SoftFloorShadow position={[0.15, 0, -0.1]} scaleX={w + 1.8} scaleZ={d + 1.8} opacity={0.36} />
      <RoundedMesh size={[w + 0.3, slabH, d + 0.3]} radius={0.06} position={[0, slabH / 2, -0.25]} color={phase === 'customer' ? P.slatePine : P.oakMid} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, slabH + 0.004, -0.25]} receiveShadow>
        <planeGeometry args={[w, d]} />
        <meshStandardMaterial
          map={floorTex}
          color={phase === 'customer' ? '#F3ECE0' : '#FFFFFF'}
          roughness={0.84}
        />
      </mesh>

      <RoundedMesh size={[2.7, 0.024, 1.95]} radius={0.04} position={[-0.2, slabH + 0.014, -0.05]} color={rugOuter} castShadow={false} />
      <RoundedMesh size={[2.46, 0.028, 1.72]} radius={0.03} position={[-0.2, slabH + 0.016, -0.05]} color={rugInner} castShadow={false} />

      <mesh position={[0, wallY, -1.93]} receiveShadow castShadow>
        <boxGeometry args={[w + 0.32, wallH, 0.16]} />
        <meshStandardMaterial map={backTex} roughness={0.88} />
      </mesh>
      <mesh position={[-2.08, wallY, -0.25]} receiveShadow castShadow>
        <boxGeometry args={[0.16, wallH, d]} />
        <meshStandardMaterial map={leftTex} roughness={0.88} />
      </mesh>

      {phase === 'owner' && (
        <>
          <RoundedMesh size={[w, 1.05, 0.03]} radius={0.01} position={[0, slabH + 0.54, -1.84]} color={P.sageMid} castShadow={false} />
          <RoundedMesh size={[0.03, 1.05, d]} radius={0.01} position={[-1.99, slabH + 0.54, -0.25]} color={P.sageMid} castShadow={false} />
          <RoundedMesh size={[w, 0.09, 0.05]} radius={0.02} position={[0, slabH + 1.08, -1.83]} color={P.oakMid} castShadow={false} />
          <RoundedMesh size={[0.05, 0.09, d]} radius={0.02} position={[-1.98, slabH + 1.08, -0.25]} color={P.oakMid} castShadow={false} />
        </>
      )}

      <RoundedMesh size={[w + 0.44, 0.16, 0.36]} radius={0.06} position={[0, slabH + wallH + 0.06, -1.93]} color={trimCol} />
      <RoundedMesh size={[0.36, 0.16, d + 0.2]} radius={0.06} position={[-2.08, slabH + wallH + 0.06, -0.15]} color={trimCol} />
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

      {phase === 'admin' && (
        <>
          <HomeArchWindow night />
          <WallFrameArt position={[0.7, 2.02, -1.82]} size={[0.62, 0.74]} rotationY={0} />
          <WallClock position={[-1.96, 2.26, -0.62]} />
          <LeftWallShelfBooks position={[-1.86, 1.56, -0.12]} />
          <WallFrameArt position={[-1.96, 2.12, 0.62]} size={[0.48, 0.58]} artColor={P.sageMid} />
        </>
      )}

      {phase === 'customer' && (
        <>
          <WideOfficeWindow position={[0.32, 1.98, -1.78]} />
          <WallClock position={[-1.96, 2.58, -0.58]} rimColor={P.slatePine} />
          <ModularOfficeRack position={[-1.76, slabH, -0.52]} />
          <WallFrameArt position={[-1.96, 2.08, 0.42]} size={[0.46, 0.58]} artColor={P.accent} frameColor={P.slatePine} />
          <WallFrameArt position={[-1.96, 1.96, 0.96]} size={[0.42, 0.52]} artColor={P.sageDeep} frameColor={P.slatePine} />
        </>
      )}

      {phase === 'owner' && (
        <>
          <HomeArchWindow night={false} position={[-0.95, 1.25, -1.78]} />
          <StoreSignboard position={[0.68, 2.28, -1.81]} />
          <StoreProductRack position={[-1.74, slabH, -0.25]} />
          <WallClock position={[-1.96, 2.56, 0.95]} rimColor={P.oakMid} />
        </>
      )}

      <RoomDeskAndChair phase={phase} frame={frame} />
      <RoundedLeafPlant position={[-1.58, slabH, 0.92]} scale={1.04} potColor={P.creamLight} trailing />
    </group>
  );
};

const RECEIPT_SLIPS = [
  { f: 34, vx: -0.62, vy: 0.92, vz: 0.44, rx: 0.4, ry: 0.7, rz: -0.5 },
  { f: 42, vx: 0.35, vy: 1.05, vz: 0.58, rx: -0.5, ry: -0.4, rz: 0.6 },
  { f: 50, vx: -0.85, vy: 0.86, vz: -0.22, rx: 0.3, ry: 0.9, rz: 0.4 },
  { f: 58, vx: 0.12, vy: 1.12, vz: 0.72, rx: -0.6, ry: 0.5, rz: -0.3 },
  { f: 66, vx: -0.38, vy: 1.24, vz: -0.34, rx: 0.7, ry: -0.6, rz: 0.5 },
  { f: 74, vx: 0.48, vy: 0.96, vz: 0.18, rx: -0.3, ry: 0.8, rz: -0.6 },
  { f: 84, vx: -0.72, vy: 1.16, vz: 0.52, rx: 0.5, ry: -0.8, rz: 0.3 },
  { f: 94, vx: 0.24, vy: 1.28, vz: -0.15, rx: -0.4, ry: 0.6, rz: 0.7 },
] as const;

const FlyingReceipts: React.FC<{ frame: number }> = ({ frame }) => {
  const { tex, geo } = useMemo(() => {
    const t = canvasTexture(160, 210, (ctx) => {
      ctx.fillStyle = P.creamLight;
      roundRectPath(ctx, 4, 4, 152, 202, 16);
      ctx.fill();
      ctx.strokeStyle = P.creamShadow;
      ctx.lineWidth = 4;
      ctx.stroke();

      ctx.fillStyle = P.slatePine;
      roundRectPath(ctx, 22, 28, 86, 12, 6);
      ctx.fill();
      roundRectPath(ctx, 22, 54, 112, 10, 5);
      ctx.fill();
      roundRectPath(ctx, 22, 78, 72, 10, 5);
      ctx.fill();

      ctx.strokeStyle = P.accent;
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(48, 118);
      ctx.lineTo(112, 174);
      ctx.moveTo(112, 118);
      ctx.lineTo(48, 174);
      ctx.stroke();
    });
    const g = createRoundedBox(0.24, 0.31, 0.014, 0.006, 2);
    return { tex: t, geo: g };
  }, []);

  useEffect(
    () => () => {
      tex.dispose();
      geo.dispose();
    },
    [tex, geo]
  );

  return (
    <group position={[-0.45, 0.94, -0.34]}>
      {RECEIPT_SLIPS.map((s, i) => {
        const age = frame - s.f;
        if (age < 0) return null;
        const t = Math.min(1, age / 42);
        const flutter = Math.sin(age * 0.24 + i * 1.4) * 0.14;
        const x = s.vx * t + flutter;
        const y = s.vy * Math.sin(t * Math.PI * 0.72) + age * 0.004;
        const z = s.vz * t + Math.cos(age * 0.2 + i) * 0.08;
        const sc = pop(age, 10);
        return (
          <group
            key={i}
            position={[x, y, z]}
            rotation={[s.rx + age * 0.035, s.ry + age * 0.04, s.rz + flutter]}
            scale={sc}
          >
            <mesh geometry={geo} castShadow>
              <SoftMat color={P.creamLight} roughness={0.85} />
            </mesh>
            <mesh position={[0, 0, 0.009]}>
              <planeGeometry args={[0.21, 0.27]} />
              <meshBasicMaterial map={tex} toneMapped={false} />
            </mesh>
            <mesh position={[0, 0, -0.009]} rotation={[0, Math.PI, 0]}>
              <planeGeometry args={[0.21, 0.27]} />
              <meshBasicMaterial map={tex} toneMapped={false} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

const StressBursts: React.FC<{ frame: number; pos: V3; camQuat: THREE.Quaternion }> = ({
  frame,
  pos,
  camQuat,
}) => {
  const puffs = [
    { f: 78, dx: -0.28, dy: 1.56, sym: '!' },
    { f: 90, dx: 0.26, dy: 1.64, sym: '?' },
    { f: 102, dx: 0.0, dy: 1.72, sym: '!' },
    { f: 114, dx: -0.2, dy: 1.76, sym: '✗' },
  ];

  const makeTex = (sym: string) =>
    canvasTexture(96, 96, (ctx) => {
      ctx.fillStyle = P.accent;
      ctx.beginPath();
      ctx.arc(48, 48, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = P.creamLight;
      ctx.font = `800 50px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(sym, 48, 50);
    });

  const textures = useMemo(() => puffs.map((p) => makeTex(p.sym)), []);
  useEffect(() => () => textures.forEach((t) => t.dispose()), [textures]);

  return (
    <group position={pos}>
      {puffs.map((p, i) => {
        const age = frame - p.f;
        if (age < 0 || age > 48) return null;
        const sc = pop(age, 10) * Math.min(1, (48 - age) / 10);
        const bounce = Math.sin(age * 0.35) * 0.04;
        return (
          <group
            key={i}
            position={[p.dx, p.dy + age * 0.006 + bounce, 0.12]}
            quaternion={camQuat}
            scale={Math.max(0.001, sc)}
          >
            <mesh renderOrder={19}>
              <planeGeometry args={[0.28, 0.28]} />
              <meshBasicMaterial map={textures[i]} transparent depthTest={false} depthWrite={false} toneMapped={false} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

const AdminChatPings: React.FC<{
  frame: number;
  spawns: AdminBubbleSpawn[];
  camQuat: THREE.Quaternion;
}> = ({ frame, spawns, camQuat }) => {
  const life = 68;
  return (
    <group>
      {spawns.map((s, i) => {
        const age = frame - s.f;
        if (age < 0 || age > life) return null;
        const sc = pop(age, 11) * Math.min(1, (life - age) / 12);
        return (
          <AdminPingBubble
            key={`${s.f}-${i}`}
            text={s.text}
            urgent={s.urgent}
            pos={[s.pos[0] + Math.sin((frame + i * 11) / 10) * 0.02, s.pos[1] + age * 0.005, s.pos[2]]}
            scale={Math.max(0.001, sc)}
            camQuat={camQuat}
          />
        );
      })}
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

export const HomeWorldScene3: React.FC<{ state: Scene3WorldState }> = ({ state }) => {
  const { cam, frame, panX, nightFactor, admin, customer, owner, adminBubbles } = state;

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
    const cNight = new THREE.Color('#D9CEBD');
    const cDay = new THREE.Color(P.creamWall);
    return cNight.lerp(cDay, 1 - nightFactor).getStyle();
  }, [nightFactor]);

  const hemiIntensity = 0.52 + (1 - nightFactor) * 0.14;
  const keyIntensity = 0.95 + (1 - nightFactor) * 0.6;

  return (
    <>
      <color attach="background" args={[bgColor]} />
      <hemisphereLight args={['#FFF2DD', '#7D6A56', hemiIntensity]} />
      <directionalLight
        position={[6.5, 10, 4.2]}
        intensity={keyIntensity}
        color="#FFE5C2"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={7}
        shadow-camera-bottom={-7}
        shadow-camera-near={1}
        shadow-camera-far={30}
        shadow-radius={5}
        shadow-bias={-0.0004}
        shadow-normalBias={0.025}
      />
      <directionalLight position={[1.5, 3.5, -6]} intensity={0.45} color="#FFDDA8" />
      <directionalLight position={[-6, 4, 6]} intensity={0.32} color="#EADFD0" />

      <CameraDriver cam={cam} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[64, 64]} />
        <meshStandardMaterial
          map={groundTex}
          color={nightFactor > 0.5 ? '#D8CCB8' : '#EAE0CE'}
          roughness={0.92}
        />
      </mesh>

      <group position={[-panX, 0, 0]}>
        {admin && (
          <group position={[0, 0, 0]}>
            <RoomShell phase="admin" frame={frame} />
            <CozyPerson
              position={admin.pos}
              rotationY={admin.rotY}
              shirtColor={admin.shirtColor}
              pantsColor={P.slatePine}
              hairColor={admin.hairColor}
              variant={admin.variant}
              pose={admin.pose}
              expression={admin.expression}
              leftHand={admin.phoneGlow > 0.01 ? <PhoneProp glow={admin.phoneGlow} /> : undefined}
              hideTote
            />
            <FlyingReceipts frame={frame} />
            <AdminChatPings frame={frame} spawns={adminBubbles} camQuat={camQuat} />
            {interpolate(frame, [74, 82], [0, 1], clamp) > 0.05 && (
              <StressBursts frame={frame} pos={admin.pos} camQuat={camQuat} />
            )}
            <AdminChatScreen3D
              origin={admin.screen.origin}
              pos={admin.screen.pos}
              scale={admin.screen.scale}
              tether={admin.screen.tether}
              scroll={admin.screen.scroll ?? 0}
              unreadCount={admin.screen.unreadCount ?? 34}
              errorPulse={admin.screen.errorPulse ?? 0}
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

        {customer && (
          <group position={[ROOM_SPACING, 0, 0]}>
            <RoomShell phase="customer" frame={frame} />
            <CozyPerson
              position={customer.pos}
              rotationY={customer.rotY}
              shirtColor={customer.shirtColor}
              pantsColor={P.slatePine}
              hairColor={customer.hairColor}
              variant={customer.variant}
              pose={customer.pose}
              expression={customer.expression}
              leftHand={customer.phoneGlow > 0.01 ? <PhoneProp glow={customer.phoneGlow} /> : undefined}
              hideTote
            />
            <CustomerEcommerceScreen3D
              origin={customer.screen.origin}
              pos={customer.screen.pos}
              scale={customer.screen.scale}
              tether={customer.screen.tether}
              stepIndex={customer.screen.stepIndex ?? 0}
              tap={customer.screen.tap ?? 0}
              camQuat={camQuat}
              frame={frame}
            />
            <Label3D
              text={customer.label.text}
              position={customer.label.pos}
              show={customer.label.show}
              camQuat={camQuat}
            />
          </group>
        )}

        {owner && (
          <group position={[ROOM_SPACING * 2, 0, 0]}>
            <RoomShell phase="owner" frame={frame} />
            <CozyPerson
              position={owner.pos}
              rotationY={owner.rotY}
              shirtColor={owner.shirtColor}
              pantsColor={P.slatePine}
              hairColor={owner.hairColor}
              variant={owner.variant}
              pose={owner.pose}
              expression={owner.expression}
              hideTote
            />
            <OwnerDashboardScreen3D
              origin={owner.screen.origin}
              pos={owner.screen.pos}
              scale={owner.screen.scale}
              tether={owner.screen.tether}
              reveal={owner.screen.reveal ?? 1}
              camQuat={camQuat}
              frame={frame}
            />
            <Label3D
              text={owner.label.text}
              position={owner.label.pos}
              show={owner.label.show}
              camQuat={camQuat}
            />
          </group>
        )}
      </group>
    </>
  );
};
