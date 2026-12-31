import React, { useEffect, useMemo } from 'react';
import { makeBrushedMetalMaps, makeMicroPolymerMaps } from '../pbrTextures';
import { CCTV_PALETTE as P } from '../timeline';

export interface CctvMonitorDeskExtras3DProps {
  isFrozen: boolean;
  frame: number;
  showRecorder?: boolean;
}

export const CctvMonitorDeskExtras3D: React.FC<CctvMonitorDeskExtras3DProps> = ({
  isFrozen,
  frame,
  showRecorder = true,
}) => {
  const metalMaps = useMemo(() => makeBrushedMetalMaps(), []);
  const polymerMaps = useMemo(() => makeMicroPolymerMaps(), []);

  useEffect(() => {
    return () => {
      metalMaps.dispose();
      polymerMaps.dispose();
    };
  }, [metalMaps, polymerMaps]);

  const pulse = Math.sin(frame * 0.25) > 0 ? 1.4 : 0.7;

  return (
    <group position={[-1.58, 0.94, -3.7]}>
      {showRecorder && (
        <group position={[0.14, 0, -0.15]} rotation={[0, -0.06, 0]}>
          <mesh position={[0, 0.024, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.24, 0.048, 0.18]} />
            <meshPhysicalMaterial
              color="#151C28"
              roughness={0.38}
              metalness={0.42}
              clearcoat={0.2}
              roughnessMap={metalMaps.roughnessMap}
            />
          </mesh>
          <mesh position={[0, 0.024, 0.091]}>
            <boxGeometry args={[0.22, 0.032, 0.004]} />
            <meshStandardMaterial
              color="#263244"
              roughness={0.32}
              metalness={0.75}
              roughnessMap={metalMaps.roughnessMap}
            />
          </mesh>
          <mesh position={[-0.085, 0.026, 0.094]}>
            <sphereGeometry args={[0.0038, 10, 10]} />
            <meshStandardMaterial
              color={P.emeraldBright}
              emissive={P.emeraldBright}
              emissiveIntensity={1.5}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[-0.068, 0.026, 0.094]}>
            <sphereGeometry args={[0.0038, 10, 10]} />
            <meshStandardMaterial
              color={isFrozen ? '#EF4444' : P.cyanBright}
              emissive={isFrozen ? '#EF4444' : P.cyanBright}
              emissiveIntensity={isFrozen ? 1.7 : pulse}
              toneMapped={false}
            />
          </mesh>
        </group>
      )}

      <group position={[0.12, 0, 0.17]}>
        <mesh position={[0, 0.002, 0]} receiveShadow>
          <boxGeometry args={[0.2, 0.004, 0.17]} />
          <meshStandardMaterial
            color="#1A2232"
            roughness={0.88}
            roughnessMap={polymerMaps.roughnessMap}
          />
        </mesh>
        <mesh position={[0.01, 0.013, 0]} scale={[0.85, 0.55, 1.35]} castShadow>
          <sphereGeometry args={[0.026, 16, 12]} />
          <meshPhysicalMaterial
            color="#1E293B"
            roughness={0.35}
            metalness={0.18}
            clearcoat={0.4}
          />
        </mesh>
      </group>
    </group>
  );
};