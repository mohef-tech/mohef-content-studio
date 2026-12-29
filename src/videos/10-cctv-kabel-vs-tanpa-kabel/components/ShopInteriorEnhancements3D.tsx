import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { SHOP_DIM } from '../../09-cctv/components/ShopWorld3D';
import { CCTV_PALETTE as P } from '../timeline';
import {
  makeBrushedMetalMaps,
  makeCornerAoTexture,
  makeTileWetRoughnessMap,
} from '../pbrTextures';
import { VolumetricLightCone } from './DetailedCctvUnit3D';

export function createWetFloorReflector(
  roughnessMap: THREE.CanvasTexture,
  width = 5.6,
  depth = 6.24,
  position: [number, number, number] = [0, 0.0028, -3.1],
  strength = 0.28,
  tileRepeat: [number, number] = [5.0, 6.0]
): Reflector {
  const geo = new THREE.PlaneGeometry(width, depth);
  const reflector = new Reflector(geo, {
    textureWidth: 512,
    textureHeight: 512,
    clipBias: 0.003,
    multisample: 0,
    color: 0xffffff,
    shader: {
      name: 'WetFloorReflectorShader',
      uniforms: {
        color: { value: null },
        tDiffuse: { value: null },
        textureMatrix: { value: null },
        tRoughness: { value: roughnessMap },
        uStrength: { value: strength },
        uTileRepeat: { value: new THREE.Vector2(tileRepeat[0], tileRepeat[1]) },
      },
      vertexShader: /* glsl */ `
        uniform mat4 textureMatrix;
        varying vec4 vReflectUv;
        varying vec2 vTileUv;
        varying vec3 vWorldPos;

        void main() {
          vTileUv = uv;
          vReflectUv = textureMatrix * vec4(position, 1.0);
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D tDiffuse;
        uniform sampler2D tRoughness;
        uniform float uStrength;
        uniform vec2 uTileRepeat;
        varying vec4 vReflectUv;
        varying vec2 vTileUv;
        varying vec3 vWorldPos;

        void main() {
          vec2 tileUv = vTileUv * uTileRepeat;
          float rough = texture2D(tRoughness, tileUv).r;
          float gloss = clamp(1.0 - rough, 0.0, 1.0);

          vec2 projUv = vReflectUv.xy / max(0.0001, vReflectUv.w);
          float spread = 0.0032 + rough * 0.0048;

          vec3 refl = texture2D(tDiffuse, projUv).rgb * 0.36;
          refl += texture2D(tDiffuse, projUv + vec2(spread, 0.0)).rgb * 0.16;
          refl += texture2D(tDiffuse, projUv + vec2(-spread, 0.0)).rgb * 0.16;
          refl += texture2D(tDiffuse, projUv + vec2(0.0, spread)).rgb * 0.16;
          refl += texture2D(tDiffuse, projUv + vec2(0.0, -spread)).rgb * 0.16;

          vec3 V = normalize(cameraPosition - vWorldPos);
          float ndv = clamp(V.y, 0.0, 1.0);
          float fresnel = mix(0.28, 1.0, pow(1.0 - ndv, 2.6));

          float alpha = gloss * fresnel * uStrength;
          if (alpha < 0.005) discard;
          gl_FragColor = vec4(refl, alpha);
        }
      `,
    },
  });

  const mat = reflector.material as THREE.ShaderMaterial;
  mat.transparent = true;
  mat.depthWrite = false;
  mat.uniforms.tRoughness.value = roughnessMap;
  reflector.rotation.x = -Math.PI / 2;
  reflector.position.set(position[0], position[1], position[2]);
  reflector.renderOrder = 1;
  return reflector;
}

export interface ShopInteriorEnhancements3DProps {
  volumetricStrength?: number;
}

export const ShopInteriorEnhancements3D: React.FC<ShopInteriorEnhancements3DProps> = ({
  volumetricStrength = 1,
}) => {
  const wetRoughMap = useMemo(() => makeTileWetRoughnessMap(5, 6), []);
  const cornerAoTex = useMemo(() => makeCornerAoTexture(), []);
  const metalMaps = useMemo(() => makeBrushedMetalMaps(), []);
  const reflector = useMemo(() => createWetFloorReflector(wetRoughMap), [wetRoughMap]);

  useEffect(() => {
    return () => {
      reflector.geometry.dispose();
      reflector.dispose();
      wetRoughMap.dispose();
      cornerAoTex.dispose();
      metalMaps.dispose();
    };
  }, [reflector, wetRoughMap, cornerAoTex, metalMaps]);

  const ceilingY = SHOP_DIM.ceilingY;
  const trackXs = [-1.38, 1.38];
  const trackZs = [-4.9, -3.65, -2.35, -1.1];

  return (
    <group>
      <primitive object={reflector} />

      <group>
        <mesh position={[0, ceilingY - 0.018, -6.108]} receiveShadow>
          <boxGeometry args={[5.52, 0.038, 0.024]} />
          <meshStandardMaterial color="#E6ECF3" roughness={0.62} metalness={0.08} />
        </mesh>
        <mesh position={[0, ceilingY - 0.044, -6.114]}>
          <boxGeometry args={[5.52, 0.014, 0.012]} />
          <meshStandardMaterial color={P.navyDeep} roughness={0.68} metalness={0.22} />
        </mesh>

        {[-2.715, 2.715].map((wx) => (
          <mesh key={wx} position={[wx, ceilingY - 0.022, -3.1]} receiveShadow>
            <boxGeometry args={[0.044, 0.048, 6.18]} />
            <meshStandardMaterial color="#E6ECF3" roughness={0.62} metalness={0.08} />
          </mesh>
        ))}

        {[-1.82, 0, 1.82].map((cx) => (
          <mesh key={cx} position={[cx, ceilingY - 0.003, -3.1]}>
            <boxGeometry args={[0.014, 0.006, 6.16]} />
            <meshStandardMaterial color="#CBD5E1" roughness={0.72} metalness={0.14} />
          </mesh>
        ))}
        {[-5.1, -3.6, -2.1, -0.6].map((cz) => (
          <mesh key={cz} position={[0, ceilingY - 0.003, cz]}>
            <boxGeometry args={[5.48, 0.006, 0.014]} />
            <meshStandardMaterial color="#CBD5E1" roughness={0.72} metalness={0.14} />
          </mesh>
        ))}

        {[-2.35, -1.65, -0.35, 0.35, 1.65, 2.35].map((sx) => (
          <mesh key={sx} position={[sx, 2.02, -6.112]} castShadow receiveShadow>
            <boxGeometry args={[0.028, 3.04, 0.018]} />
            <meshStandardMaterial
              color="#15294A"
              roughness={0.56}
              metalness={0.22}
            />
          </mesh>
        ))}
      </group>

      <group>
        <mesh position={[0, ceilingY - 0.14, -6.114]}>
          <planeGeometry args={[5.52, 0.32]} />
          <meshBasicMaterial map={cornerAoTex} transparent opacity={0.72} depthWrite={false} />
        </mesh>
        <mesh position={[0, 0.14, -6.114]} rotation={[0, 0, Math.PI]}>
          <planeGeometry args={[5.52, 0.28]} />
          <meshBasicMaterial map={cornerAoTex} transparent opacity={0.62} depthWrite={false} />
        </mesh>
        <mesh position={[-2.732, ceilingY - 0.14, -3.1]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[6.18, 0.3]} />
          <meshBasicMaterial map={cornerAoTex} transparent opacity={0.65} depthWrite={false} />
        </mesh>
        <mesh position={[2.732, ceilingY - 0.14, -3.1]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[6.18, 0.3]} />
          <meshBasicMaterial map={cornerAoTex} transparent opacity={0.65} depthWrite={false} />
        </mesh>
        <mesh position={[0, ceilingY - 0.006, -5.94]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[5.52, 0.36]} />
          <meshBasicMaterial map={cornerAoTex} transparent opacity={0.54} depthWrite={false} />
        </mesh>
      </group>

      {trackXs.map((tx) =>
        trackZs.map((tz) => (
          <group key={`${tx}-${tz}`} position={[tx, ceilingY - 0.12, tz]}>
            <mesh position={[0, 0.056, 0]}>
              <cylinderGeometry args={[0.054, 0.054, 0.018, 20]} />
              <meshStandardMaterial
                color="#475569"
                roughness={0.3}
                metalness={0.76}
                roughnessMap={metalMaps.roughnessMap}
              />
            </mesh>
            <mesh position={[0, -0.064, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.036, 18]} />
              <meshStandardMaterial
                color="#FFF9EB"
                emissive="#FFE7B8"
                emissiveIntensity={1.68}
                toneMapped={false}
              />
            </mesh>
            <VolumetricLightCone
              length={2.75}
              topRadius={0.042}
              bottomRadius={0.78}
              color="#FFE6BC"
              opacity={0.058 * volumetricStrength}
              position={[0, -1.44, 0]}
              edgePower={2.1}
              axialPower={1.85}
            />
          </group>
        ))
      )}

      <pointLight
        position={[-0.94, 3.24, -5.58]}
        intensity={0.95}
        distance={3.4}
        decay={1.8}
        color="#FFF2DC"
      />
      <pointLight
        position={[0.94, 3.24, -5.58]}
        intensity={0.95}
        distance={3.4}
        decay={1.8}
        color="#FFF2DC"
      />
    </group>
  );
};
