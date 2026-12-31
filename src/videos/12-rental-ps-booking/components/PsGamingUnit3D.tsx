import React, { useMemo } from 'react';
import * as THREE from 'three';
import { PbrMapPair } from '../../10-cctv-kabel-vs-tanpa-kabel/pbrTextures';

export interface PsGamingUnit3DProps {
  unitNumber: number;
  side: 'left' | 'right';
  zPos: number;
  seatingType: 'sofa' | 'chairs';
  tvTexture: THREE.Texture;
  plaqueTexture: THREE.Texture;
  woodTexture: THREE.Texture;
  fabricMaps: PbrMapPair;
  metalMaps: PbrMapPair;
  radialAoTex: THREE.Texture;
  accentColor: string;
}

const DualSenseProp: React.FC<{
  position: [number, number, number];
  rotationY: number;
  ledColor: string;
}> = ({ position, rotationY, ledColor }) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    <mesh castShadow>
      <boxGeometry args={[0.145, 0.028, 0.078]} />
      <meshStandardMaterial color="#F1F5F9" roughness={0.34} metalness={0.08} />
    </mesh>
    <mesh position={[-0.06, -0.008, 0.02]} rotation={[0.2, 0, 0.25]} castShadow>
      <capsuleGeometry args={[0.018, 0.048, 6, 8]} />
      <meshStandardMaterial color="#F1F5F9" roughness={0.34} />
    </mesh>
    <mesh position={[0.06, -0.008, 0.02]} rotation={[0.2, 0, -0.25]} castShadow>
      <capsuleGeometry args={[0.018, 0.048, 6, 8]} />
      <meshStandardMaterial color="#F1F5F9" roughness={0.34} />
    </mesh>
    <mesh position={[0, 0.008, 0.008]}>
      <boxGeometry args={[0.088, 0.02, 0.05]} />
      <meshStandardMaterial color="#0F172A" roughness={0.42} />
    </mesh>
    <mesh position={[0, 0.017, -0.02]}>
      <boxGeometry args={[0.058, 0.005, 0.008]} />
      <meshStandardMaterial
        color={ledColor}
        emissive={ledColor}
        emissiveIntensity={1.1}
        toneMapped={false}
      />
    </mesh>
  </group>
);

const LowGamingChair3D: React.FC<{
  position: [number, number, number];
  accentColor: string;
  fabricMaps: PbrMapPair;
}> = ({ position, accentColor, fabricMaps }) => (
  <group position={position}>
    {/* Low wide pedestal base */}
    <mesh position={[0, 0.03, 0]} castShadow>
      <cylinderGeometry args={[0.24, 0.26, 0.04, 18]} />
      <meshStandardMaterial color="#111827" roughness={0.4} metalness={0.65} />
    </mesh>
    <mesh position={[0, 0.16, 0]} castShadow>
      <cylinderGeometry args={[0.038, 0.045, 0.24, 12]} />
      <meshStandardMaterial color="#1E293B" roughness={0.35} metalness={0.7} />
    </mesh>
    {/* Deep low gaming seat */}
    <mesh position={[0, 0.31, -0.02]} castShadow receiveShadow>
      <boxGeometry args={[0.5, 0.11, 0.5]} />
      <meshStandardMaterial
        color="#1E293B"
        roughness={0.74}
        metalness={0.05}
        roughnessMap={fabricMaps.roughnessMap}
      />
    </mesh>
    {/* Seat side bolsters */}
    {[-0.22, 0.22].map((bx) => (
      <mesh key={bx} position={[bx, 0.36, -0.02]} castShadow>
        <boxGeometry args={[0.08, 0.08, 0.48]} />
        <meshStandardMaterial color={accentColor} roughness={0.65} />
      </mesh>
    ))}
    {/* Reclined gaming bucket backrest */}
    <mesh position={[0, 0.64, 0.2]} rotation={[0.16, 0, 0]} castShadow receiveShadow>
      <boxGeometry args={[0.46, 0.58, 0.1]} />
      <meshStandardMaterial
        color="#1E293B"
        roughness={0.74}
        metalness={0.05}
        roughnessMap={fabricMaps.roughnessMap}
      />
    </mesh>
    {/* Accent racing stripe on backrest */}
    <mesh position={[0, 0.65, 0.145]} rotation={[0.16, 0, 0]}>
      <boxGeometry args={[0.18, 0.48, 0.015]} />
      <meshStandardMaterial color={accentColor} roughness={0.62} />
    </mesh>
    {/* Low armrests */}
    {[-0.27, 0.27].map((ax) => (
      <mesh key={ax} position={[ax, 0.47, 0.02]} castShadow>
        <boxGeometry args={[0.06, 0.18, 0.34]} />
        <meshStandardMaterial color="#0F172A" roughness={0.55} />
      </mesh>
    ))}
  </group>
);

export const PsGamingUnit3D: React.FC<PsGamingUnit3DProps> = ({
  unitNumber,
  side,
  zPos,
  seatingType,
  tvTexture,
  plaqueTexture,
  woodTexture,
  fabricMaps,
  metalMaps,
  radialAoTex,
  accentColor,
}) => {
  // Left booths sit against X = -3.32 facing +X (rotY = +PI/2)
  // Right booths sit against X = +3.32 facing -X (rotY = -PI/2)
  const wallX = side === 'left' ? -3.32 : 3.32;
  const rotY = side === 'left' ? Math.PI / 2 : -Math.PI / 2;

  const slatOffsets = useMemo(
    () => [-0.62, -0.5, -0.38, -0.26, -0.14, -0.02, 0.1, 0.22, 0.34, 0.46, 0.58],
    []
  );

  return (
    <group position={[wallX, 0, zPos]} rotation={[0, rotY, 0]}>
      {/* Warm Oak Acoustic Slat Backing Panel behind each booth */}
      <mesh position={[0, 1.54, 0.015]} receiveShadow>
        <boxGeometry args={[1.44, 2.34, 0.02]} />
        <meshStandardMaterial color="#16233B" roughness={0.82} metalness={0.05} />
      </mesh>
      {slatOffsets.map((sx) => (
        <mesh key={sx} position={[sx, 1.54, 0.032]} castShadow receiveShadow>
          <boxGeometry args={[0.048, 2.3, 0.024]} />
          <meshStandardMaterial map={woodTexture} color="#B8895E" roughness={0.6} metalness={0.04} />
        </mesh>
      ))}

      {/* Crisp thin vertical gaming LED strips flanking booth panel (no bloom bleed) */}
      {[-0.71, 0.71].map((lx) => (
        <mesh key={lx} position={[lx, 1.54, 0.03]}>
          <boxGeometry args={[0.014, 2.26, 0.012]} />
          <meshStandardMaterial
            color={accentColor}
            emissive={accentColor}
            emissiveIntensity={0.85}
            toneMapped={false}
          />
        </mesh>
      ))}

      {/* Unit Number Plaque above TV */}
      <group position={[0, 2.24, 0.06]}>
        <mesh castShadow>
          <boxGeometry args={[0.44, 0.13, 0.022]} />
          <meshStandardMaterial color="#0F1B33" roughness={0.35} metalness={0.45} />
        </mesh>
        <mesh position={[0, 0, 0.013]}>
          <planeGeometry args={[0.42, 0.116]} />
          <meshStandardMaterial
            map={plaqueTexture}
            emissiveMap={plaqueTexture}
            emissive="#FFFFFF"
            emissiveIntensity={0.65}
            roughness={0.32}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Large Wall-Mounted 60" 4K Gaming TV */}
      <group position={[0, 1.58, 0.095]}>
        <mesh position={[0, 0, -0.025]}>
          <boxGeometry args={[0.46, 0.28, 0.035]} />
          <meshStandardMaterial color="#111827" roughness={0.5} metalness={0.7} />
        </mesh>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.38, 0.79, 0.036]} />
          <meshStandardMaterial
            color="#101724"
            roughness={0.34}
            metalness={0.5}
            roughnessMap={metalMaps.roughnessMap}
          />
        </mesh>
        <mesh position={[0, -0.388, 0.012]}>
          <boxGeometry args={[1.38, 0.016, 0.016]} />
          <meshStandardMaterial color="#64748B" roughness={0.28} metalness={0.78} />
        </mesh>
        {/* Sharp Live Gameplay Screen (no bloom washout) */}
        <mesh position={[0, 0.004, 0.02]}>
          <planeGeometry args={[1.33, 0.74]} />
          <meshStandardMaterial
            map={tvTexture}
            emissiveMap={tvTexture}
            emissive="#FFFFFF"
            emissiveIntensity={0.86}
            roughness={0.22}
            metalness={0.04}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[0.62, -0.388, 0.022]}>
          <sphereGeometry args={[0.006, 8, 8]} />
          <meshStandardMaterial
            color="#34D399"
            emissive="#34D399"
            emissiveIntensity={1.2}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Tidy cable channel from TV to shelf */}
      <mesh position={[0, 1.02, 0.05]}>
        <boxGeometry args={[0.04, 0.36, 0.018]} />
        <meshStandardMaterial color="#1E293B" roughness={0.55} metalness={0.25} />
      </mesh>

      {/* Floating Media Shelf below TV */}
      <group position={[0, 0.82, 0.19]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.32, 0.052, 0.32]} />
          <meshStandardMaterial color="#1A2742" roughness={0.44} metalness={0.18} />
        </mesh>
        <mesh position={[0, 0, 0.161]}>
          <boxGeometry args={[1.32, 0.05, 0.008]} />
          <meshStandardMaterial map={woodTexture} color="#C49365" roughness={0.55} />
        </mesh>
        {/* Crisp thin under-shelf gaming LED strip */}
        <mesh position={[0, -0.028, 0.08]}>
          <boxGeometry args={[1.2, 0.007, 0.01]} />
          <meshStandardMaterial
            color={accentColor}
            emissive={accentColor}
            emissiveIntensity={0.9}
            toneMapped={false}
          />
        </mesh>

        {/* Detailed PlayStation 5 Console */}
        <group position={[0.36, 0.026, 0.01]} rotation={[0, -0.22, 0]}>
          <mesh position={[0, 0.008, 0]} castShadow>
            <cylinderGeometry args={[0.075, 0.08, 0.016, 20]} />
            <meshStandardMaterial color="#090D14" roughness={0.48} metalness={0.25} />
          </mesh>
          <mesh position={[0, 0.175, 0]} castShadow>
            <boxGeometry args={[0.052, 0.33, 0.21]} />
            <meshStandardMaterial color="#0A0F1A" roughness={0.2} metalness={0.45} />
          </mesh>
          <mesh position={[-0.036, 0.182, 0.004]} rotation={[0, 0, 0.035]} castShadow>
            <boxGeometry args={[0.014, 0.352, 0.228]} />
            <meshStandardMaterial color="#F1F5F9" roughness={0.34} metalness={0.08} />
          </mesh>
          <mesh position={[0.036, 0.182, 0.004]} rotation={[0, 0, -0.035]} castShadow>
            <boxGeometry args={[0.014, 0.352, 0.228]} />
            <meshStandardMaterial color="#F1F5F9" roughness={0.34} metalness={0.08} />
          </mesh>
          <mesh position={[-0.024, 0.22, 0.106]}>
            <boxGeometry args={[0.006, 0.22, 0.006]} />
            <meshStandardMaterial
              color="#38BDF8"
              emissive="#22D3EE"
              emissiveIntensity={1.25}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[0.024, 0.22, 0.106]}>
            <boxGeometry args={[0.006, 0.22, 0.006]} />
            <meshStandardMaterial
              color="#38BDF8"
              emissive="#22D3EE"
              emissiveIntensity={1.25}
              toneMapped={false}
            />
          </mesh>
        </group>

        {/* Soundbar */}
        <mesh position={[-0.22, 0.052, 0.02]} castShadow>
          <boxGeometry args={[0.68, 0.052, 0.075]} />
          <meshStandardMaterial color="#0F172A" roughness={0.46} metalness={0.35} />
        </mesh>
      </group>

      {/* Small Low Table with 2 PlayStation Controllers & Drinks */}
      <group position={[0, 0, 0.88]}>
        <mesh position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.92, 0.6]} />
          <meshBasicMaterial map={radialAoTex} transparent opacity={0.48} depthWrite={false} />
        </mesh>
        <mesh position={[0, 0.32, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.74, 0.036, 0.42]} />
          <meshStandardMaterial map={woodTexture} color="#AD7E54" roughness={0.5} metalness={0.06} />
        </mesh>
        {[-0.32, 0.32].map((lx) => (
          <mesh key={lx} position={[lx, 0.16, 0]} castShadow>
            <boxGeometry args={[0.028, 0.32, 0.36]} />
            <meshStandardMaterial color="#1E293B" roughness={0.42} metalness={0.62} />
          </mesh>
        ))}

        {/* Two active DualSense controllers sitting cleanly on the small table */}
        <DualSenseProp
          position={[-0.14, 0.354, 0.04]}
          rotationY={0.22 + (unitNumber % 2) * 0.12}
          ledColor="#22D3EE"
        />
        <DualSenseProp
          position={[0.14, 0.354, -0.02]}
          rotationY={-0.28 + (unitNumber % 3) * 0.1}
          ledColor="#FB923C"
        />

        {/* Cold drink cans */}
        <mesh position={[-0.3, 0.395, -0.1]} castShadow>
          <cylinderGeometry args={[0.03, 0.026, 0.11, 14]} />
          <meshStandardMaterial color="#0EA5E9" roughness={0.32} metalness={0.45} />
        </mesh>
        <mesh position={[0.3, 0.39, 0.1]} castShadow>
          <cylinderGeometry args={[0.032, 0.026, 0.1, 14]} />
          <meshStandardMaterial color="#F97316" roughness={0.34} metalness={0.35} />
        </mesh>
      </group>

      {/* Low Sofa OR Pair of Low Gaming Chairs facing the TV (NO humans) */}
      {seatingType === 'sofa' ? (
        <group position={[0, 0, 1.48]}>
          <mesh position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.56, 0.96]} />
            <meshBasicMaterial map={radialAoTex} transparent opacity={0.54} depthWrite={false} />
          </mesh>
          <mesh position={[0, 0.18, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.3, 0.15, 0.7]} />
            <meshStandardMaterial
              color="#1F2E4A"
              roughness={0.82}
              metalness={0.04}
              roughnessMap={fabricMaps.roughnessMap}
            />
          </mesh>
          {[-0.3, 0.3].map((cx) => (
            <mesh key={cx} position={[cx, 0.32, -0.02]} castShadow receiveShadow>
              <boxGeometry args={[0.57, 0.15, 0.62]} />
              <meshStandardMaterial
                color="#2B3D5E"
                roughness={0.84}
                metalness={0.04}
                roughnessMap={fabricMaps.roughnessMap}
                bumpMap={fabricMaps.bumpMap}
                bumpScale={0.002}
              />
            </mesh>
          ))}
          <mesh position={[0, 0.54, 0.26]} rotation={[0.14, 0, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.28, 0.4, 0.17]} />
            <meshStandardMaterial
              color="#243554"
              roughness={0.84}
              metalness={0.04}
              roughnessMap={fabricMaps.roughnessMap}
            />
          </mesh>
          {[-0.61, 0.61].map((ax) => (
            <mesh key={ax} position={[ax, 0.39, 0.02]} castShadow receiveShadow>
              <boxGeometry args={[0.11, 0.34, 0.7]} />
              <meshStandardMaterial
                color="#1E2C47"
                roughness={0.82}
                roughnessMap={fabricMaps.roughnessMap}
              />
            </mesh>
          ))}
          {[-0.56, 0.56].map((fx) =>
            [-0.27, 0.27].map((fz) => (
              <mesh key={`${fx}-${fz}`} position={[fx, 0.05, fz]} castShadow>
                <cylinderGeometry args={[0.022, 0.018, 0.1, 10]} />
                <meshStandardMaterial color="#3B2A1A" roughness={0.6} />
              </mesh>
            ))
          )}
          {/* Accent gaming cushion */}
          <mesh position={[0.38, 0.46, 0.12]} rotation={[-0.22, -0.28, 0.12]} castShadow>
            <boxGeometry args={[0.24, 0.21, 0.085]} />
            <meshStandardMaterial color={accentColor} roughness={0.82} />
          </mesh>
        </group>
      ) : (
        <group position={[0, 0, 1.46]}>
          <mesh position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.48, 0.88]} />
            <meshBasicMaterial map={radialAoTex} transparent opacity={0.5} depthWrite={false} />
          </mesh>
          <LowGamingChair3D position={[-0.34, 0, 0]} accentColor={accentColor} fabricMaps={fabricMaps} />
          <LowGamingChair3D position={[0.34, 0, 0]} accentColor={accentColor} fabricMaps={fabricMaps} />
        </group>
      )}
    </group>
  );
};
