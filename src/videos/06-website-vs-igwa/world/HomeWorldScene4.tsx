import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { spring } from 'remotion';
import type { ScamBubbleSpawn } from '../scene4Timeline';
import type { CamPose, V3 } from './camera';
import { CozyPerson, FigurePose } from './LowPolyFigures';
import {
  createArchedFrame,
  createArchedPanel,
  createFloorGradientTexture,
  createLightBeamTexture,
  createSmoothLathe,
  createWallGradientTexture,
} from './lowPolyGeo';
import { SHOP_PALETTE as P } from './palette';
import {
  createDesktopSiteTexture,
  OfficialWebBrowserScreen3D,
  ScamCompareScreen3D,
} from './ScreensScene4';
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
const WARN_RED = '#D44235';
const pop = (age: number, damping = 12) =>
  age <= 0 ? 0 : spring({ frame: age, fps: 30, config: { damping, stiffness: 190, mass: 0.72 } });

export const ROOM_SPACING = 7.2;

export interface ScamActorState {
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
    warnPulse: number;
    chatProgress: number;
  };
  label: { text: string; pos: V3; show: number };
}

export interface OfficialActorState {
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
    verifyProgress: number;
    checkPop: number;
  };
  label: { text: string; pos: V3; show: number };
}

export interface Scene4WorldState {
  frame: number;
  cam: CamPose;
  panX: number;
  duskFactor: number;
  scamActor: ScamActorState | null;
  officialActor: OfficialActorState | null;
  scamBubbles: ScamBubbleSpawn[];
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

const WideDayWindow: React.FC<{ position?: V3 }> = ({ position = [0.28, 1.98, -1.78] }) => {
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

const CozySofa: React.FC = () => (
  <group position={[-0.38, 0.2, -0.82]}>
    <SoftFloorShadow position={[0, 0, 0.05]} scaleX={2.35} scaleZ={1.3} opacity={0.34} />
    {[
      [-0.86, 0.07, -0.32],
      [0.86, 0.07, -0.32],
      [-0.86, 0.07, 0.32],
      [0.86, 0.07, 0.32],
    ].map(([lx, ly, lz], i) => (
      <mesh key={i} position={[lx, ly, lz]} castShadow>
        <cylinderGeometry args={[0.042, 0.032, 0.14, 12]} />
        <SoftMat color={P.oakDark} />
      </mesh>
    ))}
    <RoundedMesh size={[2.0, 0.2, 0.9]} radius={0.08} position={[0, 0.22, 0]} color={P.oakMid} />
    <RoundedMesh size={[1.92, 0.18, 0.84]} radius={0.07} position={[0, 0.38, 0.02]} color={P.oakLight} />
    <RoundedMesh size={[0.88, 0.16, 0.78]} radius={0.07} position={[-0.46, 0.44, 0.05]} color={P.creamLight} />
    <RoundedMesh size={[0.88, 0.16, 0.78]} radius={0.07} position={[0.46, 0.44, 0.05]} color={P.creamLight} />
    <RoundedMesh size={[1.96, 0.66, 0.26]} radius={0.11} position={[0, 0.68, -0.34]} rotation={[-0.08, 0, 0]} color={P.oakMid} />
    <RoundedMesh size={[0.26, 0.44, 0.88]} radius={0.1} position={[-0.9, 0.5, 0.02]} color={P.oakDark} />
    <RoundedMesh size={[0.26, 0.44, 0.88]} radius={0.1} position={[0.9, 0.5, 0.02]} color={P.oakDark} />
    <RoundedMesh size={[0.32, 0.32, 0.12]} radius={0.05} position={[0.62, 0.62, -0.14]} rotation={[-0.22, -0.25, -0.12]} color={P.accentSoft} />
    <RoundedMesh size={[0.28, 0.28, 0.11]} radius={0.05} position={[-0.68, 0.6, -0.14]} rotation={[-0.22, 0.28, 0.14]} color={P.sageMid} />
  </group>
);

const CoffeeTable: React.FC = () => (
  <group position={[-0.28, 0.2, 0.38]}>
    <SoftFloorShadow position={[0, 0, 0]} scaleX={1.35} scaleZ={0.9} opacity={0.28} />
    {[
      [-0.46, 0.16, -0.22],
      [0.46, 0.16, -0.22],
      [-0.46, 0.16, 0.22],
      [0.46, 0.16, 0.22],
    ].map(([lx, ly, lz], i) => (
      <mesh key={i} position={[lx, ly, lz]} castShadow>
        <cylinderGeometry args={[0.032, 0.024, 0.32, 10]} />
        <SoftMat color={P.oakDark} />
      </mesh>
    ))}
    <RoundedMesh size={[1.18, 0.07, 0.66]} radius={0.032} position={[0, 0.34, 0]} color={P.oakLight} />
    <CeramicVessel position={[-0.28, 0.37, 0.05]} height={0.14} radius={0.058} bodyColor={P.accent} lidColor={P.creamLight} kind="jar" />
    <RoundedMesh size={[0.26, 0.045, 0.2]} radius={0.015} position={[0.14, 0.39, -0.02]} rotation={[0, 0.22, 0]} color={P.creamLight} />
    <RoundedLeafPlant position={[0.38, 0.37, 0.08]} scale={0.42} potColor={P.sageMid} />
  </group>
);

const FloorLamp: React.FC = () => {
  const shade = useMemo(
    () =>
      createSmoothLathe(
        [
          [0.08, 0.34],
          [0.16, 0.24],
          [0.24, 0.0],
          [0.22, -0.01],
          [0.14, 0.22],
          [0.07, 0.32],
        ],
        20
      ),
    []
  );
  useEffect(() => () => shade.dispose(), [shade]);

  return (
    <group position={[1.18, 0.2, -1.28]}>
      <SoftFloorShadow position={[0, 0, 0]} scaleX={0.75} scaleZ={0.75} opacity={0.28} />
      <mesh position={[0, 0.03, 0]} castShadow>
        <cylinderGeometry args={[0.22, 0.24, 0.06, 18]} />
        <SoftMat color={P.slatePine} />
      </mesh>
      <mesh position={[0, 0.92, 0]} castShadow>
        <cylinderGeometry args={[0.028, 0.034, 1.76, 12]} />
        <SoftMat color={P.oakDark} />
      </mesh>
      <group position={[0, 1.68, 0]}>
        <mesh geometry={shade} castShadow>
          <SoftMat color={P.creamLight} emissive={P.lampWarm} emissiveIntensity={0.65} roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.08, 0]}>
          <sphereGeometry args={[0.075, 14, 12]} />
          <SoftMat color={P.creamLight} emissive={P.lampWarm} emissiveIntensity={1.8} />
        </mesh>
        <pointLight position={[0, -0.1, 0.1]} color="#FFD18A" intensity={2.8} distance={5.2} decay={1.65} />
      </group>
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

const StudyDeskAndChair: React.FC<{ frame: number }> = ({ frame }) => {
  const monitorTex = useMemo(() => createDesktopSiteTexture(), []);
  useEffect(() => () => monitorTex.dispose(), [monitorTex]);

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
          <SoftMat color={P.slatePine} />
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
            <SoftMat color={P.slatePine} />
          </mesh>
        ))}
        <RoundedMesh size={[1.64, 0.08, 0.78]} radius={0.035} position={[0, 0.64, 0]} color={P.creamLight} />

        <group position={[0.26, 0.68, -0.02]} rotation={[0, -2.85, 0]}>
          <RoundedMesh size={[0.2, 0.024, 0.16]} radius={0.01} position={[0, 0.012, -0.02]} color={P.slatePine} />
          <RoundedMesh size={[0.055, 0.14, 0.04]} radius={0.012} position={[0, 0.08, -0.05]} color={P.slatePine} />
          <RoundedMesh size={[0.66, 0.41, 0.036]} radius={0.02} position={[0, 0.29, -0.03]} color={P.slatePine} />
          <mesh position={[0, 0.29, -0.01]}>
            <planeGeometry args={[0.59, 0.34]} />
            <meshBasicMaterial map={monitorTex} toneMapped={false} />
          </mesh>
          <RoundedMesh size={[0.34, 0.022, 0.13]} radius={0.008} position={[-0.04, 0.011, 0.16]} color={P.creamLight} />
          <RoundedMesh size={[0.06, 0.024, 0.09]} radius={0.012} position={[0.21, 0.012, 0.16]} color={P.oakMid} />
        </group>

        <CeramicVessel position={[-0.36, 0.68, 0.15]} height={0.12} radius={0.05} bodyColor={P.sageMid} lidColor={P.creamLight} kind="jar" />
        <RoundedLeafPlant position={[-0.62, 0.68, -0.14]} scale={0.44} potColor={P.accentSoft} />
        {[0, 1, 2].map((i) => {
          const p = (frame * 0.024 + i * 0.33) % 1;
          return (
            <mesh
              key={i}
              position={[-0.36 + Math.sin(p * Math.PI * 2 + i) * 0.025, 0.84 + p * 0.2, 0.15]}
              scale={0.7 + p * 0.5}
            >
              <sphereGeometry args={[0.02, 8, 8]} />
              <meshBasicMaterial color={P.creamLight} transparent opacity={(1 - p) * 0.55} depthWrite={false} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
};

const RoomShell: React.FC<{ phase: 'scam' | 'official'; frame: number }> = ({ phase, frame }) => {
  const isScam = phase === 'scam';
  const wallPalette = isScam
    ? ['#DDD0BC', '#CCC0AC', '#B8A891']
    : ['#DCE7E0', '#C8DCD1', '#B0C6B9'];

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
  const trimCol = isScam ? P.oakDark : P.slatePine;

  return (
    <group>
      <SoftFloorShadow position={[0.15, 0, -0.1]} scaleX={w + 1.8} scaleZ={d + 1.8} opacity={0.36} />
      <RoundedMesh size={[w + 0.3, slabH, d + 0.3]} radius={0.06} position={[0, slabH / 2, -0.25]} color={isScam ? P.oakMid : P.slatePine} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, slabH + 0.004, -0.25]} receiveShadow>
        <planeGeometry args={[w, d]} />
        <meshStandardMaterial map={floorTex} color={isScam ? '#FFFFFF' : '#F3ECE0'} roughness={0.84} />
      </mesh>

      <RoundedMesh size={[2.7, 0.024, 1.95]} radius={0.04} position={[-0.2, slabH + 0.014, -0.05]} color={isScam ? P.creamWarm : P.sageLight} castShadow={false} />
      <RoundedMesh size={[2.46, 0.028, 1.72]} radius={0.03} position={[-0.2, slabH + 0.016, -0.05]} color={P.creamLight} castShadow={false} />

      <mesh position={[0, wallY, -1.93]} receiveShadow castShadow>
        <boxGeometry args={[w + 0.32, wallH, 0.16]} />
        <meshStandardMaterial map={backTex} roughness={0.88} />
      </mesh>
      <mesh position={[-2.08, wallY, -0.25]} receiveShadow castShadow>
        <boxGeometry args={[0.16, wallH, d]} />
        <meshStandardMaterial map={leftTex} roughness={0.88} />
      </mesh>

      {isScam ? (
        <>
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
        </>
      ) : (
        <>
          <RoundedMesh size={[w, 1.0, 0.03]} radius={0.01} position={[0, slabH + 0.52, -1.84]} color={P.sageMid} castShadow={false} />
          <RoundedMesh size={[0.03, 1.0, d]} radius={0.01} position={[-1.99, slabH + 0.52, -0.25]} color={P.sageMid} castShadow={false} />
          <RoundedMesh size={[w, 0.09, 0.05]} radius={0.02} position={[0, slabH + 1.04, -1.83]} color={P.oakLight} castShadow={false} />
          <RoundedMesh size={[0.05, 0.09, d]} radius={0.02} position={[-1.98, slabH + 1.04, -0.25]} color={P.oakLight} castShadow={false} />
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

      {isScam ? (
        <>
          <DuskArchWindow />
          <WallFrameArt position={[0.25, 2.02, -1.82]} size={[0.56, 0.7]} artColor={P.sageMid} rotationY={0} />
          <WallClock position={[-1.96, 2.28, -0.62]} />
          <WallShelfBooks position={[-1.86, 1.58, -0.1]} />
          <WallFrameArt position={[-1.96, 2.12, 0.62]} size={[0.48, 0.58]} artColor={P.accentSoft} />
          <CozySofa />
          <CoffeeTable />
          <FloorLamp />
        </>
      ) : (
        <>
          <WideDayWindow position={[0.32, 1.98, -1.78]} />
          <WallClock position={[-1.96, 2.58, -0.58]} rimColor={P.slatePine} />
          <ModularOfficeRack position={[-1.76, slabH, -0.52]} />
          <WallFrameArt position={[-1.96, 2.08, 0.42]} size={[0.46, 0.58]} artColor={P.accent} frameColor={P.slatePine} />
          <WallFrameArt position={[-1.96, 1.96, 0.96]} size={[0.42, 0.52]} artColor={P.sageDeep} frameColor={P.slatePine} />
          <StudyDeskAndChair frame={frame} />
        </>
      )}

      <RoundedLeafPlant position={[-1.58, slabH, 0.92]} scale={1.04} potColor={P.creamLight} trailing />
    </group>
  );
};

const ScamChatPings: React.FC<{
  frame: number;
  spawns: ScamBubbleSpawn[];
  camQuat: THREE.Quaternion;
}> = ({ frame, spawns, camQuat }) => {
  const life = 74;
  return (
    <group>
      {spawns.map((s, i) => {
        const age = frame - s.f;
        if (age < 0 || age > life) return null;
        const sc = pop(age, 11) * Math.min(1, (life - age) / 12);
        return (
          <ScamPingBubble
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

const ScamPingBubble: React.FC<{
  text: string;
  urgent?: boolean;
  pos: V3;
  scale: number;
  camQuat: THREE.Quaternion;
}> = ({ text, urgent = false, pos, scale, camQuat }) => {
  const { tex, cw, ch } = useMemo(() => {
    const fontPx = 36;
    const m = document.createElement('canvas').getContext('2d')!;
    m.font = `800 ${fontPx}px ${FONT}`;
    const tw = m.measureText(text).width;
    const w = Math.ceil(tw + 96);
    const h = 94;
    const t = canvasTexture(w, h, (ctx) => {
      ctx.fillStyle = urgent ? WARN_RED : P.creamLight;
      roundRectPath(ctx, 4, 4, w - 8, 72, 36);
      ctx.fill();
      ctx.strokeStyle = urgent ? P.creamLight : WARN_RED;
      ctx.lineWidth = 4;
      ctx.stroke();

      ctx.fillStyle = urgent ? P.creamLight : WARN_RED;
      ctx.beginPath();
      ctx.arc(38, 40, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = urgent ? WARN_RED : P.creamLight;
      ctx.font = `800 20px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('!', 38, 41);
      ctx.textAlign = 'left';

      ctx.fillStyle = urgent ? P.creamLight : P.slatePine;
      ctx.font = `800 ${fontPx}px ${FONT}`;
      ctx.fillText(text, 64, 41);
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

const HesitationPuffs: React.FC<{ frame: number; pos: V3; camQuat: THREE.Quaternion }> = ({
  frame,
  pos,
  camQuat,
}) => {
  const puffs = [
    { f: 62, dx: -0.28, dy: 1.66, sym: '!' },
    { f: 86, dx: 0.24, dy: 1.72, sym: '?' },
    { f: 112, dx: -0.14, dy: 1.78, sym: '?' },
  ];

  const textures = useMemo(
    () =>
      puffs.map((p) =>
        canvasTexture(96, 96, (ctx) => {
          ctx.fillStyle = p.sym === '!' ? WARN_RED : P.slatePine;
          ctx.beginPath();
          ctx.arc(48, 48, 42, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = P.creamLight;
          ctx.font = `800 50px ${FONT}`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(p.sym, 48, 50);
        })
      ),
    []
  );
  useEffect(() => () => textures.forEach((t) => t.dispose()), [textures]);

  return (
    <group position={pos}>
      {puffs.map((p, i) => {
        const age = frame - p.f;
        if (age < 0 || age > 58) return null;
        const sc = pop(age, 10) * Math.min(1, (58 - age) / 10);
        const bounce = Math.sin(age * 0.3) * 0.035;
        return (
          <group
            key={i}
            position={[p.dx, p.dy + age * 0.005 + bounce, 0.14]}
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

export const HomeWorldScene4: React.FC<{ state: Scene4WorldState }> = ({ state }) => {
  const { cam, frame, panX, duskFactor, scamActor, officialActor, scamBubbles } = state;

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
    const cDusk = new THREE.Color('#D8CDBD');
    const cDay = new THREE.Color(P.creamWall);
    return cDusk.lerp(cDay, 1 - duskFactor).getStyle();
  }, [duskFactor]);

  const hemiIntensity = 0.54 + (1 - duskFactor) * 0.14;
  const keyIntensity = 0.98 + (1 - duskFactor) * 0.56;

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
          color={duskFactor > 0.5 ? '#D8CCB8' : '#EAE0CE'}
          roughness={0.92}
        />
      </mesh>

      <group position={[-panX, 0, 0]}>
        {scamActor && (
          <group position={[0, 0, 0]}>
            <RoomShell phase="scam" frame={frame} />
            <CozyPerson
              position={scamActor.pos}
              rotationY={scamActor.rotY}
              shirtColor={P.accentSoft}
              pantsColor={P.slatePine}
              hairColor={P.oakDark}
              variant="customer"
              pose={scamActor.pose}
              expression={scamActor.expression}
              leftHand={scamActor.phoneGlow > 0.01 ? <PhoneProp glow={scamActor.phoneGlow} /> : undefined}
              hideTote
            />
            <ScamChatPings frame={frame} spawns={scamBubbles} camQuat={camQuat} />
            <HesitationPuffs frame={frame} pos={scamActor.pos} camQuat={camQuat} />
            <ScamCompareScreen3D
              origin={scamActor.screen.origin}
              pos={scamActor.screen.pos}
              scale={scamActor.screen.scale}
              tether={scamActor.screen.tether}
              warnPulse={scamActor.screen.warnPulse}
              chatProgress={scamActor.screen.chatProgress}
              camQuat={camQuat}
              frame={frame}
            />
            <Label3D
              text={scamActor.label.text}
              position={scamActor.label.pos}
              show={scamActor.label.show}
              camQuat={camQuat}
            />
          </group>
        )}

        {officialActor && (
          <group position={[ROOM_SPACING, 0, 0]}>
            <RoomShell phase="official" frame={frame} />
            <CozyPerson
              position={officialActor.pos}
              rotationY={officialActor.rotY}
              shirtColor={P.sageMid}
              pantsColor={P.slatePine}
              hairColor={P.slatePine}
              variant="customer"
              pose={officialActor.pose}
              expression={officialActor.expression}
              leftHand={officialActor.phoneGlow > 0.01 ? <PhoneProp glow={officialActor.phoneGlow} /> : undefined}
              hideTote
            />
            <OfficialWebBrowserScreen3D
              origin={officialActor.screen.origin}
              pos={officialActor.screen.pos}
              scale={officialActor.screen.scale}
              tether={officialActor.screen.tether}
              verifyProgress={officialActor.screen.verifyProgress}
              checkPop={officialActor.screen.checkPop}
              camQuat={camQuat}
              frame={frame}
            />
            <Label3D
              text={officialActor.label.text}
              position={officialActor.label.pos}
              show={officialActor.label.show}
              camQuat={camQuat}
            />
          </group>
        )}
      </group>
    </>
  );
};
