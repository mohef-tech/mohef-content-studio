import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  createArchedFrame,
  createArchedPanel,
  createCurvedTube,
  createLightBeamTexture,
  createRoundedBox,
  createRoundedLeaf,
  createSmoothLathe,
  createSoftRadialTexture,
} from './lowPolyGeo';
import { SHOP_PALETTE as P } from './palette';

type V3 = [number, number, number];

export const SoftMat: React.FC<{
  color: string;
  roughness?: number;
  metalness?: number;
  emissive?: string;
  emissiveIntensity?: number;
  transparent?: boolean;
  opacity?: number;
}> = ({
  color,
  roughness = 0.72,
  metalness = 0.03,
  emissive,
  emissiveIntensity = 0,
  transparent = false,
  opacity = 1,
}) => (
  <meshStandardMaterial
    color={color}
    roughness={roughness}
    metalness={metalness}
    emissive={emissive ?? '#000000'}
    emissiveIntensity={emissiveIntensity}
    transparent={transparent}
    opacity={opacity}
  />
);

export const RoundedMesh: React.FC<{
  size: V3;
  radius?: number;
  position?: V3;
  rotation?: V3;
  color: string;
  roughness?: number;
  castShadow?: boolean;
  receiveShadow?: boolean;
}> = ({
  size,
  radius = 0.045,
  position,
  rotation,
  color,
  roughness = 0.72,
  castShadow = true,
  receiveShadow = true,
}) => {
  const [w, h, d] = size;
  const geo = useMemo(() => createRoundedBox(w, h, d, radius, 4), [w, h, d, radius]);
  return (
    <mesh
      geometry={geo}
      position={position}
      rotation={rotation}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
    >
      <SoftMat color={color} roughness={roughness} />
    </mesh>
  );
};

export const SoftFloorShadow: React.FC<{
  position: V3;
  scaleX: number;
  scaleZ: number;
  opacity?: number;
}> = ({ position, scaleX, scaleZ, opacity = 0.34 }) => {
  const tex = useMemo(
    () =>
      createSoftRadialTexture(
        'rgba(62, 46, 34, 0.85)',
        'rgba(62, 46, 34, 0.32)',
        'rgba(62, 46, 34, 0)'
      ),
    []
  );
  return (
    <mesh
      position={[position[0], position[1] + 0.005, position[2]]}
      rotation={[-Math.PI / 2, 0, 0]}
      scale={[scaleX, scaleZ, 1]}
    >
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial
        map={tex}
        transparent
        opacity={opacity}
        depthWrite={false}
      />
    </mesh>
  );
};

export const RoundedLeafPlant: React.FC<{
  position: V3;
  scale?: number;
  potColor?: string;
  trailing?: boolean;
}> = ({ position, scale = 1, potColor = P.accent, trailing = false }) => {
  const { potGeo, soilGeo, leafGeo, smallLeafGeo } = useMemo(() => {
    const pot = createSmoothLathe(
      [
        [0.001, 0],
        [0.125, 0],
        [0.15, 0.03],
        [0.185, 0.16],
        [0.195, 0.25],
        [0.21, 0.27],
        [0.21, 0.32],
        [0.185, 0.335],
        [0.16, 0.31],
        [0.155, 0.26],
      ],
      18
    );
    const soil = createSmoothLathe(
      [
        [0.001, 0.26],
        [0.16, 0.27],
        [0.13, 0.295],
        [0.001, 0.305],
      ],
      14
    );
    const leaf = createRoundedLeaf(0.24, 0.155);
    const smallLeaf = createRoundedLeaf(0.14, 0.105);
    return { potGeo: pot, soilGeo: soil, leafGeo: leaf, smallLeafGeo: smallLeaf };
  }, []);

  const rosettes = useMemo(() => {
    const items: {
      rotY: number;
      tiltX: number;
      scale: number;
      y: number;
      color: string;
    }[] = [];
    for (let i = 0; i < 7; i++) {
      items.push({
        rotY: (i / 7) * Math.PI * 2 + 0.15,
        tiltX: 0.92 + (i % 2) * 0.14,
        scale: 1.05,
        y: 0.28,
        color: i % 2 === 0 ? P.sageDeep : P.sageMid,
      });
    }
    for (let i = 0; i < 6; i++) {
      items.push({
        rotY: (i / 6) * Math.PI * 2 + 0.45,
        tiltX: 0.56 + (i % 2) * 0.1,
        scale: 0.92,
        y: 0.31,
        color: i % 2 === 0 ? P.sageMid : P.sageLight,
      });
    }
    for (let i = 0; i < 4; i++) {
      items.push({
        rotY: (i / 4) * Math.PI * 2 + 0.2,
        tiltX: 0.25,
        scale: 0.72,
        y: 0.33,
        color: P.sageLight,
      });
    }
    return items;
  }, []);

  return (
    <group position={position} scale={scale}>
      <mesh geometry={potGeo} castShadow receiveShadow>
        <SoftMat color={potColor} roughness={0.68} />
      </mesh>
      <mesh geometry={soilGeo} receiveShadow>
        <SoftMat color={P.oakDark} roughness={0.92} />
      </mesh>
      {rosettes.map((l, idx) => (
        <group key={idx} position={[0, l.y, 0]} rotation={[0, l.rotY, 0]}>
          <mesh
            geometry={leafGeo}
            rotation={[l.tiltX, 0, 0]}
            scale={l.scale}
            castShadow
            receiveShadow
          >
            <SoftMat color={l.color} roughness={0.64} />
          </mesh>
        </group>
      ))}
      {trailing && (
        <group position={[0.16, 0.26, 0.08]}>
          {[0, 1, 2, 3].map((i) => (
            <mesh
              key={i}
              geometry={smallLeafGeo}
              position={[0.04 + i * 0.015, -0.07 * i, 0.03 * (i % 2)]}
              rotation={[2.15, i * 0.7, 0.25 * (i % 2 === 0 ? 1 : -1)]}
              scale={0.85 - i * 0.08}
              castShadow
            >
              <SoftMat color={i % 2 === 0 ? P.sageLight : P.sageMid} roughness={0.65} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
};

export const CeramicVessel: React.FC<{
  position: V3;
  height?: number;
  radius?: number;
  bodyColor: string;
  lidColor?: string;
  kind?: 'jar' | 'vase' | 'bottle';
}> = ({
  position,
  height = 0.28,
  radius = 0.095,
  bodyColor,
  lidColor = P.oakMid,
  kind = 'jar',
}) => {
  const { bodyGeo, lidGeo } = useMemo(() => {
    if (kind === 'vase') {
      const body = createSmoothLathe(
        [
          [0.001, 0],
          [radius * 0.62, 0],
          [radius * 0.96, height * 0.24],
          [radius * 1.05, height * 0.48],
          [radius * 0.72, height * 0.72],
          [radius * 0.44, height * 0.86],
          [radius * 0.56, height],
          [radius * 0.44, height],
          [radius * 0.36, height * 0.84],
        ],
        16
      );
      return { bodyGeo: body, lidGeo: null };
    }
    if (kind === 'bottle') {
      const body = createSmoothLathe(
        [
          [0.001, 0],
          [radius * 0.86, 0],
          [radius, height * 0.08],
          [radius, height * 0.56],
          [radius * 0.68, height * 0.72],
          [radius * 0.38, height * 0.82],
          [radius * 0.38, height * 0.94],
          [0.001, height * 0.94],
        ],
        16
      );
      const lid = createSmoothLathe(
        [
          [0.001, height * 0.92],
          [radius * 0.46, height * 0.92],
          [radius * 0.44, height * 1.04],
          [0.001, height * 1.05],
        ],
        14
      );
      return { bodyGeo: body, lidGeo: lid };
    }
    const body = createSmoothLathe(
      [
        [0.001, 0],
        [radius * 0.78, 0],
        [radius * 1.02, height * 0.22],
        [radius * 1.04, height * 0.56],
        [radius * 0.86, height * 0.82],
        [radius * 0.68, height * 0.90],
        [0.001, height * 0.90],
      ],
      16
    );
    const lid = createSmoothLathe(
      [
        [0.001, height * 0.86],
        [radius * 0.78, height * 0.86],
        [radius * 0.80, height * 0.97],
        [radius * 0.24, height * 0.99],
        [radius * 0.28, height * 1.08],
        [0.001, height * 1.10],
      ],
      14
    );
    return { bodyGeo: body, lidGeo: lid };
  }, [height, radius, kind]);

  return (
    <group position={position}>
      <mesh geometry={bodyGeo} castShadow receiveShadow>
        <SoftMat color={bodyColor} roughness={0.52} />
      </mesh>
      {lidGeo && (
        <mesh geometry={lidGeo} castShadow>
          <SoftMat color={lidColor} roughness={0.68} />
        </mesh>
      )}
    </group>
  );
};

export const WovenBasket: React.FC<{
  position: V3;
  scale?: number;
  withProduce?: boolean;
}> = ({ position, scale = 1, withProduce = true }) => {
  const { bodyGeo, rimGeo, handleGeo } = useMemo(() => {
    const body = createSmoothLathe(
      [
        [0.001, 0],
        [0.16, 0],
        [0.21, 0.08],
        [0.235, 0.22],
        [0.215, 0.24],
        [0.185, 0.22],
        [0.145, 0.04],
        [0.001, 0.04],
      ],
      18
    );
    const rim = new THREE.TorusGeometry(0.225, 0.022, 10, 20);
    const handle = createCurvedTube(
      [
        [-0.21, 0.22, 0],
        [-0.17, 0.34, 0],
        [0, 0.38, 0],
        [0.17, 0.34, 0],
        [0.21, 0.22, 0],
      ],
      0.016,
      16,
      8
    );
    return { bodyGeo: body, rimGeo: rim, handleGeo: handle };
  }, []);

  return (
    <group position={position} scale={scale}>
      <mesh geometry={bodyGeo} castShadow receiveShadow>
        <SoftMat color={P.oakMid} roughness={0.82} />
      </mesh>
      <mesh geometry={rimGeo} position={[0, 0.23, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <SoftMat color={P.oakDark} roughness={0.8} />
      </mesh>
      <mesh geometry={handleGeo} castShadow>
        <SoftMat color={P.oakDark} roughness={0.8} />
      </mesh>
      {withProduce && (
        <group position={[0, 0.20, 0]}>
          <mesh position={[-0.07, 0.03, 0.04]} scale={[1.1, 0.85, 1]} castShadow>
            <sphereGeometry args={[0.075, 14, 12]} />
            <SoftMat color={P.accent} roughness={0.62} />
          </mesh>
          <mesh position={[0.07, 0.025, 0.03]} scale={[1, 0.9, 1.05]} castShadow>
            <sphereGeometry args={[0.072, 14, 12]} />
            <SoftMat color={P.sageLight} roughness={0.65} />
          </mesh>
          <mesh position={[0.0, 0.045, -0.05]} scale={[1.15, 0.82, 0.95]} castShadow>
            <sphereGeometry args={[0.078, 14, 12]} />
            <SoftMat color={P.oakLight} roughness={0.75} />
          </mesh>
        </group>
      )}
    </group>
  );
};

export const StackedBowls: React.FC<{ position: V3 }> = ({ position }) => {
  const bowlGeo = useMemo(
    () =>
      createSmoothLathe(
        [
          [0.001, 0],
          [0.068, 0],
          [0.105, 0.04],
          [0.118, 0.09],
          [0.106, 0.095],
          [0.09, 0.045],
          [0.055, 0.015],
          [0.001, 0.015],
        ],
        16
      ),
    []
  );
  return (
    <group position={position}>
      <mesh geometry={bowlGeo} position={[0, 0, 0]} castShadow receiveShadow>
        <SoftMat color={P.creamLight} roughness={0.48} />
      </mesh>
      <mesh geometry={bowlGeo} position={[0.008, 0.065, 0]} rotation={[0, 0, 0.08]} castShadow>
        <SoftMat color={P.sageLight} roughness={0.5} />
      </mesh>
      <mesh geometry={bowlGeo} position={[-0.006, 0.13, 0]} rotation={[0, 0, -0.07]} castShadow>
        <SoftMat color={P.accentSoft} roughness={0.5} />
      </mesh>
    </group>
  );
};

export const PendantLamp: React.FC<{ position: V3; lightIntensity?: number }> = ({
  position,
  lightIntensity = 3.2,
}) => {
  const { shadeGeo, innerGeo, capGeo, beamTex } = useMemo(() => {
    const shade = createSmoothLathe(
      [
        [0.048, 0.34],
        [0.08, 0.30],
        [0.18, 0.21],
        [0.27, 0.08],
        [0.31, 0.0],
        [0.295, -0.014],
        [0.25, 0.07],
        [0.16, 0.19],
        [0.065, 0.28],
      ],
      22
    );
    const inner = createSmoothLathe(
      [
        [0.001, 0.22],
        [0.24, 0.05],
        [0.285, -0.005],
      ],
      20
    );
    const cap = createSmoothLathe(
      [
        [0.001, 0.33],
        [0.065, 0.33],
        [0.058, 0.41],
        [0.024, 0.45],
        [0.001, 0.45],
      ],
      16
    );
    return {
      shadeGeo: shade,
      innerGeo: inner,
      capGeo: cap,
      beamTex: createLightBeamTexture(),
    };
  }, []);

  return (
    <group position={position}>
      <mesh position={[0, 1.95, 0]}>
        <cylinderGeometry args={[0.013, 0.013, 3.1, 10]} />
        <SoftMat color={P.slatePine} roughness={0.65} />
      </mesh>
      <mesh geometry={capGeo} castShadow>
        <SoftMat color={P.oakMid} roughness={0.62} />
      </mesh>
      <mesh geometry={shadeGeo} castShadow>
        <SoftMat color={P.slatePine} roughness={0.64} />
      </mesh>
      <mesh geometry={innerGeo}>
        <SoftMat
          color={P.sunGlow}
          emissive={P.lampWarm}
          emissiveIntensity={0.95}
          roughness={0.35}
        />
      </mesh>
      <mesh position={[0, 0.06, 0]}>
        <sphereGeometry args={[0.085, 16, 14]} />
        <SoftMat
          color={P.creamLight}
          emissive={P.lampWarm}
          emissiveIntensity={1.65}
          roughness={0.2}
        />
      </mesh>
      <pointLight
        position={[0, -0.18, 0]}
        color="#FFCA7A"
        intensity={lightIntensity}
        distance={5.4}
        decay={1.65}
      />
      <mesh position={[0, -1.06, 0]}>
        <coneGeometry args={[1.05, 2.25, 22, 1, true]} />
        <meshBasicMaterial
          map={beamTex}
          color="#FFD692"
          transparent
          opacity={0.17}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
};

export const CashierCounter: React.FC = () => {
  const {
    posNeckGeo,
    mugGeo,
    mugHandleGeo,
    clocheBaseGeo,
    clocheDomeGeo,
    receiptGeo,
  } = useMemo(() => {
    const neck = createCurvedTube(
      [
        [0, 0.08, 0.05],
        [0, 0.19, 0.08],
        [0, 0.31, 0.03],
      ],
      0.032,
      14,
      12
    );
    const mug = createSmoothLathe(
      [
        [0.001, 0],
        [0.048, 0],
        [0.058, 0.025],
        [0.060, 0.105],
        [0.052, 0.115],
        [0.046, 0.10],
        [0.044, 0.02],
        [0.001, 0.02],
      ],
      16
    );
    const mHandle = createCurvedTube(
      [
        [0.052, 0.085, 0],
        [0.092, 0.08, 0],
        [0.092, 0.035, 0],
        [0.052, 0.03, 0],
      ],
      0.011,
      14,
      8
    );
    const cBase = createSmoothLathe(
      [
        [0.001, 0],
        [0.10, 0],
        [0.06, 0.04],
        [0.05, 0.09],
        [0.185, 0.11],
        [0.19, 0.135],
        [0.001, 0.135],
      ],
      20
    );
    const cDome = createSmoothLathe(
      [
        [0.165, 0.135],
        [0.165, 0.24],
        [0.135, 0.31],
        [0.075, 0.355],
        [0.001, 0.365],
      ],
      20
    );
    const receipt = createCurvedTube(
      [
        [0, 0.12, -0.02],
        [0, 0.18, -0.04],
        [0, 0.22, -0.09],
      ],
      0.038,
      10,
      4
    );
    return {
      posNeckGeo: neck,
      mugGeo: mug,
      mugHandleGeo: mHandle,
      clocheBaseGeo: cBase,
      clocheDomeGeo: cDome,
      receiptGeo: receipt,
    };
  }, []);

  const flutes = useMemo(() => {
    const xs: number[] = [];
    for (let i = 0; i < 15; i++) {
      xs.push(-0.91 + i * 0.13);
    }
    return xs;
  }, []);

  const sideFlutes = [-0.26, -0.13, 0, 0.13, 0.26];

  return (
    <group position={[0.82, 0, -0.52]}>
      <SoftFloorShadow position={[0.12, 0, -0.12]} scaleX={3.15} scaleZ={1.95} opacity={0.34} />
      <RoundedMesh size={[2.02, 0.14, 0.78]} radius={0.05} position={[0, 0.07, 0]} color={P.slatePine} />
      <RoundedMesh size={[2.10, 0.80, 0.82]} radius={0.09} position={[0, 0.51, 0]} color={P.slatePine} />
      {flutes.map((fx) => (
        <mesh key={fx} position={[fx, 0.52, 0.41]} castShadow receiveShadow>
          <capsuleGeometry args={[0.056, 0.60, 6, 12]} />
          <SoftMat color={P.oakMid} roughness={0.66} />
        </mesh>
      ))}
      {sideFlutes.map((fz) => (
        <mesh key={fz} position={[-1.05, 0.52, fz]} castShadow receiveShadow>
          <capsuleGeometry args={[0.054, 0.60, 6, 12]} />
          <SoftMat color={P.oakMid} roughness={0.66} />
        </mesh>
      ))}
      <RoundedMesh size={[2.16, 0.07, 0.88]} radius={0.032} position={[0, 0.91, 0]} color={P.oakDark} />
      <RoundedMesh size={[2.32, 0.11, 1.00]} radius={0.052} position={[0, 0.985, 0.02]} color={P.oakLight} roughness={0.6} />
      <RoundedMesh size={[0.58, 0.90, 0.82]} radius={0.08} position={[0.85, 0.46, -0.74]} color={P.slatePine} />
      <RoundedMesh size={[0.68, 0.105, 0.88]} radius={0.048} position={[0.85, 0.96, -0.74]} color={P.oakLight} roughness={0.6} />
      <group position={[-0.66, 1.04, -0.02]} rotation={[0, 0.24, 0]}>
        <RoundedMesh size={[0.42, 0.095, 0.36]} radius={0.038} position={[0, 0.048, 0]} color={P.slatePine} />
        <mesh position={[0, 0.048, -0.18]} rotation={[0, 0, Math.PI / 2]}>
          <capsuleGeometry args={[0.012, 0.11, 4, 10]} />
          <SoftMat color={P.oakLight} roughness={0.55} />
        </mesh>
        <mesh geometry={posNeckGeo} castShadow>
          <SoftMat color={P.slatePine} roughness={0.65} />
        </mesh>
        <group position={[0, 0.35, 0.02]} rotation={[-0.14, 0, 0]}>
          <RoundedMesh size={[0.44, 0.30, 0.085]} radius={0.04} color={P.slatePine} />
          <RoundedMesh
            size={[0.36, 0.22, 0.02]}
            radius={0.018}
            position={[0, 0, -0.04]}
            color={P.creamLight}
            castShadow={false}
          />
          <mesh position={[0.09, 0.05, 0.042]}>
            <sphereGeometry args={[0.028, 12, 10]} />
            <SoftMat color={P.accent} roughness={0.5} />
          </mesh>
        </group>
      </group>
      <group position={[-0.16, 1.04, 0.10]} rotation={[0, -0.15, 0]}>
        <RoundedMesh size={[0.18, 0.125, 0.22]} radius={0.042} position={[0, 0.062, 0]} color={P.slatePine} />
        <mesh position={[0.048, 0.126, 0.05]}>
          <sphereGeometry args={[0.016, 10, 10]} />
          <SoftMat color={P.accent} roughness={0.45} />
        </mesh>
        <mesh geometry={receiptGeo} scale={[1.2, 1, 0.28]} castShadow>
          <SoftMat color={P.creamLight} roughness={0.88} />
        </mesh>
      </group>
      <group position={[0.66, 1.04, 0.12]}>
        <mesh geometry={clocheBaseGeo} castShadow receiveShadow>
          <SoftMat color={P.oakMid} roughness={0.6} />
        </mesh>
        <mesh position={[-0.05, 0.165, 0.03]} scale={[1.15, 0.72, 1]} castShadow>
          <sphereGeometry args={[0.055, 14, 12]} />
          <SoftMat color={P.oakLight} roughness={0.78} />
        </mesh>
        <mesh position={[0.055, 0.16, -0.02]} scale={[1.05, 0.78, 1.05]} castShadow>
          <sphereGeometry args={[0.052, 14, 12]} />
          <SoftMat color={P.accentSoft} roughness={0.72} />
        </mesh>
        <mesh position={[0, 0.21, 0]} scale={[1.0, 0.75, 1.0]} castShadow>
          <sphereGeometry args={[0.046, 14, 12]} />
          <SoftMat color={P.oakMid} roughness={0.75} />
        </mesh>
        <mesh geometry={clocheDomeGeo}>
          <SoftMat color={P.creamLight} roughness={0.14} transparent opacity={0.32} />
        </mesh>
        <mesh position={[0, 0.382, 0]}>
          <sphereGeometry args={[0.024, 12, 12]} />
          <SoftMat color={P.creamLight} roughness={0.22} transparent opacity={0.62} />
        </mesh>
      </group>
      <group position={[0.28, 1.04, -0.22]} rotation={[0, -0.5, 0]}>
        <mesh geometry={mugGeo} castShadow>
          <SoftMat color={P.sageMid} roughness={0.48} />
        </mesh>
        <mesh geometry={mugHandleGeo} castShadow>
          <SoftMat color={P.sageMid} roughness={0.48} />
        </mesh>
      </group>
    </group>
  );
};

export const MerchandiseShelf: React.FC = () => {
  const { archBackGeo, archFrameGeo } = useMemo(() => {
    const back = createArchedPanel(1.24, 2.38, 0.07, 0.024);
    const frame = createArchedFrame(1.32, 2.46, 0.085, 0.58);
    return { archBackGeo: back, archFrameGeo: frame };
  }, []);

  const shelfYs = [0.28, 0.88, 1.48];
  const bayZs = [-0.74, 0.74];

  return (
    <group position={[-1.74, 0, -0.14]}>
      <SoftFloorShadow position={[0.14, 0, 0]} scaleX={1.25} scaleZ={3.35} opacity={0.34} />
      {bayZs.map((bz) => (
        <group key={bz} position={[0, 0, bz]} rotation={[0, Math.PI / 2, 0]}>
          <mesh geometry={archBackGeo} position={[0, 0.06, -0.24]} receiveShadow>
            <SoftMat color={P.creamWarm} roughness={0.84} />
          </mesh>
          <mesh geometry={archFrameGeo} position={[0, 0.04, 0]} castShadow receiveShadow>
            <SoftMat color={P.oakMid} roughness={0.66} />
          </mesh>
          {[-0.50, 0.50].map((fx) =>
            [-0.18, 0.18].map((fz) => (
              <mesh key={`${fx}_${fz}`} position={[fx, 0.045, fz]} castShadow>
                <sphereGeometry args={[0.06, 12, 10]} />
                <SoftMat color={P.oakDark} roughness={0.72} />
              </mesh>
            ))
          )}
          {shelfYs.map((sy) => (
            <RoundedMesh
              key={sy}
              size={[1.22, 0.075, 0.52]}
              radius={0.03}
              position={[0, sy, 0.01]}
              color={P.oakLight}
              roughness={0.62}
            />
          ))}
        </group>
      ))}
      <WovenBasket position={[0.05, 0.32, -0.96]} scale={0.82} withProduce />
      <WovenBasket position={[0.05, 0.32, -0.46]} scale={0.78} withProduce />
      <WovenBasket position={[0.05, 0.32, 0.50]} scale={0.82} withProduce />
      <CeramicVessel position={[0.04, 0.32, 0.98]} height={0.38} radius={0.135} bodyColor={P.creamLight} lidColor={P.oakDark} kind="vase" />
      <CeramicVessel position={[0.05, 0.92, -1.04]} height={0.30} radius={0.095} bodyColor={P.creamLight} lidColor={P.accent} kind="jar" />
      <CeramicVessel position={[0.04, 0.92, -0.76]} height={0.36} radius={0.062} bodyColor={P.sageDeep} lidColor={P.oakDark} kind="bottle" />
      <CeramicVessel position={[0.06, 0.92, -0.58]} height={0.30} radius={0.056} bodyColor={P.accentSoft} lidColor={P.oakDark} kind="bottle" />
      <StackedBowls position={[0.04, 0.92, -0.34]} />

      <RoundedMesh size={[0.24, 0.28, 0.24]} radius={0.05} position={[0.04, 1.06, 0.44]} rotation={[0, 0.14, 0]} color={P.accent} />
      <CeramicVessel position={[0.05, 0.92, 0.76]} height={0.28} radius={0.092} bodyColor={P.sageLight} lidColor={P.oakMid} kind="jar" />
      <CeramicVessel position={[0.05, 0.92, 1.04]} height={0.36} radius={0.062} bodyColor={P.creamLight} lidColor={P.oakDark} kind="bottle" />
      <RoundedLeafPlant position={[0.04, 1.52, -0.96]} scale={0.76} potColor={P.creamLight} trailing />
      <CeramicVessel position={[0.04, 1.52, -0.54]} height={0.36} radius={0.105} bodyColor={P.sageMid} kind="vase" />
      <RoundedMesh size={[0.24, 0.16, 0.26]} radius={0.045} position={[0.04, 1.60, 0.50]} color={P.slatePine} />
      <RoundedMesh size={[0.19, 0.14, 0.21]} radius={0.04} position={[0.04, 1.74, 0.50]} rotation={[0, 0.22, 0]} color={P.accentSoft} />
      <RoundedLeafPlant position={[0.04, 1.52, 0.96]} scale={0.74} potColor={P.accent} trailing />
    </group>
  );
};

export const ForegroundDisplayStand: React.FC = () => {
  const { legGeo, seatGeo } = useMemo(() => {
    const leg = createSmoothLathe(
      [
        [0.001, 0],
        [0.042, 0],
        [0.046, 0.04],
        [0.036, 0.46],
        [0.001, 0.48],
      ],
      12
    );
    const seat = createSmoothLathe(
      [
        [0.001, 0],
        [0.34, 0],
        [0.39, 0.025],
        [0.395, 0.065],
        [0.35, 0.09],
        [0.001, 0.09],
      ],
      24
    );
    return { legGeo: leg, seatGeo: seat };
  }, []);

  return (
    <group position={[2.22, 0, 1.54]}>
      <SoftFloorShadow position={[0, 0, 0]} scaleX={1.25} scaleZ={1.25} opacity={0.32} />
      {[0, 1, 2].map((i) => {
        const ang = (i / 3) * Math.PI * 2 + 0.4;
        return (
          <mesh
            key={i}
            geometry={legGeo}
            position={[Math.cos(ang) * 0.22, 0, Math.sin(ang) * 0.22]}
            rotation={[Math.sin(ang) * 0.14, 0, -Math.cos(ang) * 0.14]}
            castShadow
          >
            <SoftMat color={P.oakDark} roughness={0.7} />
          </mesh>
        );
      })}
      <mesh geometry={seatGeo} position={[0, 0.44, 0]} castShadow receiveShadow>
        <SoftMat color={P.oakLight} roughness={0.62} />
      </mesh>
      <RoundedLeafPlant position={[-0.08, 0.53, -0.04]} scale={1.08} potColor={P.creamLight} trailing />
      <CeramicVessel position={[0.18, 0.53, 0.12]} height={0.22} radius={0.07} bodyColor={P.accent} lidColor={P.oakLight} kind="jar" />
    </group>
  );
};
