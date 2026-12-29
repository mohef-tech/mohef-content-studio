import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { CCTV_PALETTE as P, Vec3 } from '../timeline';
import {
  makeBrushedMetalMaps,
  makeMicroPolymerMaps,
  makeRadialAoTexture,
  makeRubberCableMaps,
} from '../pbrTextures';

export interface VolumetricConeProps {
  length: number;
  topRadius?: number;
  bottomRadius: number;
  color: string;
  opacity: number;
  position?: Vec3;
  rotation?: Vec3;
  edgePower?: number;
  axialPower?: number;
}

export const VolumetricLightCone: React.FC<VolumetricConeProps> = ({
  length,
  topRadius = 0.04,
  bottomRadius,
  color,
  opacity,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  edgePower = 1.85,
  axialPower = 1.65,
}) => {
  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      uniforms: {
        uColor: { value: new THREE.Color('#FFFFFF') },
        uOpacity: { value: 0 },
        uEdgePower: { value: edgePower },
        uAxialPower: { value: axialPower },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        varying vec3 vNormalView;
        varying vec3 vViewPos;

        void main() {
          vUv = uv;
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vViewPos = -mvPos.xyz;
          vNormalView = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        uniform float uOpacity;
        uniform float uEdgePower;
        uniform float uAxialPower;
        varying vec2 vUv;
        varying vec3 vNormalView;
        varying vec3 vViewPos;

        void main() {
          vec3 N = normalize(vNormalView);
          vec3 V = normalize(vViewPos);
          float fresnel = pow(abs(dot(N, V)), uEdgePower);

          float along = 1.0 - vUv.y;
          float topSoft = smoothstep(0.0, 0.08, along);
          float bottomFade = pow(clamp(1.0 - along, 0.0, 1.0), uAxialPower);
          float dustBand = 0.92 + 0.08 * sin(vUv.x * 18.8495 + along * 14.0);

          float alpha = fresnel * topSoft * bottomFade * dustBand * uOpacity;
          if (alpha < 0.001) discard;
          gl_FragColor = vec4(uColor * alpha, alpha);
        }
      `,
    });
  }, [edgePower, axialPower]);

  material.uniforms.uOpacity.value = opacity;
  material.uniforms.uColor.value.set(color);

  useEffect(() => {
    material.uniforms.uOpacity.value = opacity;
    material.uniforms.uColor.value.set(color);
  }, [material, opacity, color]);

  useEffect(() => {
    return () => {
      material.dispose();
    };
  }, [material]);

  if (opacity <= 0.002) return null;

  return (
    <mesh position={position} rotation={rotation} material={material}>
      <cylinderGeometry args={[topRadius, bottomRadius, length, 36, 1, true]} />
    </mesh>
  );
};

function computeAimQuaternion(from: Vec3, to: Vec3): THREE.Quaternion {
  const dir = new THREE.Vector3(
    to[0] - from[0],
    to[1] - from[1],
    to[2] - from[2]
  ).normalize();
  const up = new THREE.Vector3(0, 1, 0);
  const right = new THREE.Vector3().crossVectors(up, dir);
  if (right.lengthSq() < 0.0001) {
    right.set(1, 0, 0);
  } else {
    right.normalize();
  }
  const trueUp = new THREE.Vector3().crossVectors(dir, right).normalize();
  const mat = new THREE.Matrix4().makeBasis(right, trueUp, dir);
  return new THREE.Quaternion().setFromRotationMatrix(mat);
}

function buildWiredHousingGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.002, 0.0),
    new THREE.Vector2(0.044, 0.0),
    new THREE.Vector2(0.056, 0.012),
    new THREE.Vector2(0.062, 0.032),
    new THREE.Vector2(0.066, 0.145),
    new THREE.Vector2(0.064, 0.178),
    new THREE.Vector2(0.059, 0.194),
    new THREE.Vector2(0.052, 0.196),
  ];
  const geo = new THREE.LatheGeometry(pts, 32);
  geo.rotateX(Math.PI / 2);
  return geo;
}

function buildWirelessHousingGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.002, 0.0),
    new THREE.Vector2(0.036, 0.004),
    new THREE.Vector2(0.054, 0.022),
    new THREE.Vector2(0.064, 0.054),
    new THREE.Vector2(0.066, 0.118),
    new THREE.Vector2(0.063, 0.158),
    new THREE.Vector2(0.056, 0.174),
    new THREE.Vector2(0.049, 0.176),
  ];
  const geo = new THREE.LatheGeometry(pts, 32);
  geo.rotateX(Math.PI / 2);
  return geo;
}

function buildSunshieldGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-0.072, -0.004);
  shape.quadraticCurveTo(-0.074, 0.054, 0, 0.062);
  shape.quadraticCurveTo(0.074, 0.054, 0.072, -0.004);
  shape.lineTo(0.064, -0.004);
  shape.quadraticCurveTo(0.064, 0.044, 0, 0.052);
  shape.quadraticCurveTo(-0.064, 0.044, -0.064, -0.004);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.215,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.003,
    bevelSegments: 3,
    curveSegments: 20,
  });
  return geo;
}

export interface DetailedCctvUnit3DProps {
  variant: 'wired' | 'wireless';
  mountPos: Vec3;
  baseTarget: Vec3;
  wallZ?: number;
  ceilingY?: number;
  frame: number;
  sweepAngleRad?: number;
  sweepSpeed?: number;
  sweepPhase?: number;
  beamOpacity?: number;
  coneLength?: number;
  coneRadius?: number;
  zoneLightIntensity?: number;
}

export const DetailedCctvUnit3D: React.FC<DetailedCctvUnit3DProps> = ({
  variant,
  mountPos,
  baseTarget,
  wallZ = -6.12,
  ceilingY = 3.55,
  frame,
  sweepAngleRad = 0.07,
  sweepSpeed = 0.032,
  sweepPhase = 0,
  beamOpacity = 0.14,
  coneLength = 4.2,
  coneRadius = 1.45,
  zoneLightIntensity = 1.25,
}) => {
  const polymerMaps = useMemo(() => makeMicroPolymerMaps(), []);
  const metalMaps = useMemo(() => makeBrushedMetalMaps(), []);
  const rubberMaps = useMemo(() => makeRubberCableMaps(), []);
  const aoTex = useMemo(() => makeRadialAoTexture(), []);

  const wiredGeo = useMemo(() => buildWiredHousingGeometry(), []);
  const wirelessGeo = useMemo(() => buildWirelessHousingGeometry(), []);
  const visorGeo = useMemo(() => buildSunshieldGeometry(), []);

  const localWallZ = wallZ - mountPos[2];
  const localCeilingY = ceilingY - mountPos[1];
  const conduitX = -0.155;
  const conduitZ = localWallZ + 0.035;

  const pigtailGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, -0.032, 0.055),
      new THREE.Vector3(-0.024, -0.095, 0.032),
      new THREE.Vector3(-0.088, -0.118, localWallZ + 0.048),
      new THREE.Vector3(conduitX, -0.082, localWallZ + 0.034),
      new THREE.Vector3(conduitX, -0.038, localWallZ + 0.028),
    ]);
    return new THREE.TubeGeometry(curve, 36, 0.0082, 12, false);
  }, [conduitX, localWallZ]);

  useEffect(() => {
    return () => {
      polymerMaps.dispose();
      metalMaps.dispose();
      rubberMaps.dispose();
      aoTex.dispose();
      wiredGeo.dispose();
      wirelessGeo.dispose();
      visorGeo.dispose();
      pigtailGeo.dispose();
    };
  }, [
    polymerMaps,
    metalMaps,
    rubberMaps,
    aoTex,
    wiredGeo,
    wirelessGeo,
    visorGeo,
    pigtailGeo,
  ]);

  const sweepYaw = Math.sin(frame * sweepSpeed + sweepPhase) * sweepAngleRad;
  const dx = baseTarget[0] - mountPos[0];
  const dy = baseTarget[1] - mountPos[1];
  const dz = baseTarget[2] - mountPos[2];
  const cosY = Math.cos(sweepYaw);
  const sinY = Math.sin(sweepYaw);
  const sweptTarget: Vec3 = [
    mountPos[0] + dx * cosY - dz * sinY,
    mountPos[1] + dy,
    mountPos[2] + dx * sinY + dz * cosY,
  ];

  const aimQuat = computeAimQuaternion(mountPos, sweptTarget);
  const ledPulse = 0.85 + 0.15 * Math.sin(frame * 0.14 + sweepPhase);
  const isWired = variant === 'wired';

  const conduitBottomY = 0.052;
  const conduitHeight = Math.max(0.1, localCeilingY - conduitBottomY);
  const conduitCenterY = conduitBottomY + conduitHeight / 2;
  const clipYs = [
    conduitBottomY + conduitHeight * 0.24,
    conduitBottomY + conduitHeight * 0.56,
    conduitBottomY + conduitHeight * 0.86,
  ];

  const zoneLightPos: Vec3 = [
    mountPos[0] + (sweptTarget[0] - mountPos[0]) * 0.56,
    Math.max(1.1, mountPos[1] + (sweptTarget[1] - mountPos[1]) * 0.52),
    mountPos[2] + (sweptTarget[2] - mountPos[2]) * 0.56,
  ];

  const lensZ = isWired ? 0.194 : 0.174;
  const screwAngles = [
    Math.PI * 0.25,
    Math.PI * 0.75,
    Math.PI * 1.25,
    Math.PI * 1.75,
  ];

  return (
    <group>
      <group position={mountPos}>
        <mesh position={[0, 0, localWallZ + 0.002]}>
          <planeGeometry args={[0.36, 0.36]} />
          <meshBasicMaterial
            map={aoTex}
            transparent
            opacity={0.78}
            depthWrite={false}
          />
        </mesh>

        {isWired ? (
          <group>
            <mesh
              position={[0, 0, localWallZ + 0.006]}
              rotation={[Math.PI / 2, 0, 0]}
              receiveShadow
            >
              <cylinderGeometry args={[0.064, 0.066, 0.01, 28]} />
              <meshStandardMaterial
                color="#141922"
                roughness={0.86}
                metalness={0.04}
                roughnessMap={rubberMaps.roughnessMap}
              />
            </mesh>
            <mesh
              position={[0, 0, localWallZ + 0.017]}
              rotation={[Math.PI / 2, 0, 0]}
              castShadow
              receiveShadow
            >
              <cylinderGeometry args={[0.056, 0.062, 0.016, 28]} />
              <meshPhysicalMaterial
                color="#E7ECF2"
                roughness={0.36}
                metalness={0.18}
                clearcoat={0.22}
                roughnessMap={polymerMaps.roughnessMap}
                bumpMap={polymerMaps.bumpMap}
                bumpScale={0.0018}
              />
            </mesh>
            {screwAngles.map((ang, i) => (
              <mesh
                key={i}
                position={[
                  Math.cos(ang) * 0.045,
                  Math.sin(ang) * 0.045,
                  localWallZ + 0.026,
                ]}
                rotation={[Math.PI / 2, 0, 0]}
              >
                <cylinderGeometry args={[0.0045, 0.0045, 0.005, 6]} />
                <meshStandardMaterial
                  color="#CBD5E1"
                  roughness={0.24}
                  metalness={0.88}
                  roughnessMap={metalMaps.roughnessMap}
                />
              </mesh>
            ))}

            <mesh
              position={[0, 0, localWallZ + 0.052]}
              rotation={[Math.PI / 2, 0, 0]}
              castShadow
            >
              <cylinderGeometry args={[0.02, 0.028, 0.068, 18]} />
              <meshStandardMaterial
                color="#CBD5E1"
                roughness={0.3}
                metalness={0.76}
                roughnessMap={metalMaps.roughnessMap}
                bumpMap={metalMaps.bumpMap}
                bumpScale={0.0012}
              />
            </mesh>
            <mesh position={[0, 0, 0.014]} castShadow>
              <sphereGeometry args={[0.027, 20, 16]} />
              <meshStandardMaterial
                color={P.charcoal}
                roughness={0.34}
                metalness={0.72}
                roughnessMap={metalMaps.roughnessMap}
              />
            </mesh>
            <mesh
              position={[0.028, 0, 0.014]}
              rotation={[0, 0, Math.PI / 2]}
              castShadow
            >
              <cylinderGeometry args={[0.009, 0.009, 0.016, 14]} />
              <meshStandardMaterial
                color="#94A3B8"
                roughness={0.26}
                metalness={0.86}
              />
            </mesh>

            <mesh
              position={[0, -0.024, 0.054]}
              rotation={[0.45, 0, 0]}
              castShadow
            >
              <cylinderGeometry args={[0.011, 0.014, 0.028, 14]} />
              <meshStandardMaterial
                color="#181F2B"
                roughness={0.84}
                metalness={0.04}
                roughnessMap={rubberMaps.roughnessMap}
              />
            </mesh>

            <mesh geometry={pigtailGeo} castShadow>
              <meshStandardMaterial
                color="#1E2736"
                roughness={0.76}
                metalness={0.08}
                roughnessMap={rubberMaps.roughnessMap}
                bumpMap={rubberMaps.bumpMap}
                bumpScale={0.0022}
              />
            </mesh>

            <group position={[conduitX, 0.0, localWallZ]}>
              <mesh position={[0, 0, 0.002]}>
                <planeGeometry args={[0.2, 0.22]} />
                <meshBasicMaterial
                  map={aoTex}
                  transparent
                  opacity={0.72}
                  depthWrite={false}
                />
              </mesh>
              <mesh position={[0, 0, 0.024]} castShadow receiveShadow>
                <boxGeometry args={[0.086, 0.098, 0.046]} />
                <meshPhysicalMaterial
                  color="#DCE4EE"
                  roughness={0.4}
                  metalness={0.08}
                  clearcoat={0.18}
                  roughnessMap={polymerMaps.roughnessMap}
                  bumpMap={polymerMaps.bumpMap}
                  bumpScale={0.0014}
                />
              </mesh>
              <mesh position={[0, 0, 0.048]} castShadow>
                <boxGeometry args={[0.08, 0.092, 0.006]} />
                <meshPhysicalMaterial
                  color="#EEF3F9"
                  roughness={0.34}
                  metalness={0.06}
                  clearcoat={0.22}
                  roughnessMap={polymerMaps.roughnessMap}
                />
              </mesh>
              {[
                [-0.03, 0.036],
                [0.03, 0.036],
                [-0.03, -0.036],
                [0.03, -0.036],
              ].map(([sx, sy], idx) => (
                <mesh
                  key={idx}
                  position={[sx, sy, 0.052]}
                  rotation={[Math.PI / 2, 0, 0]}
                >
                  <cylinderGeometry args={[0.0036, 0.0036, 0.004, 8]} />
                  <meshStandardMaterial
                    color="#94A3B8"
                    roughness={0.24}
                    metalness={0.88}
                  />
                </mesh>
              ))}
              <mesh position={[0, -0.055, 0.026]} castShadow>
                <cylinderGeometry args={[0.0115, 0.013, 0.018, 14]} />
                <meshStandardMaterial
                  color="#334155"
                  roughness={0.48}
                  metalness={0.26}
                />
              </mesh>
              <mesh position={[0, 0.054, 0.035]} castShadow>
                <cylinderGeometry args={[0.013, 0.0145, 0.022, 16]} />
                <meshStandardMaterial
                  color="#CBD5E1"
                  roughness={0.32}
                  metalness={0.62}
                  roughnessMap={metalMaps.roughnessMap}
                />
              </mesh>
            </group>

            <mesh position={[conduitX, conduitCenterY, conduitZ]} castShadow receiveShadow>
              <cylinderGeometry args={[0.0105, 0.0105, conduitHeight, 18]} />
              <meshPhysicalMaterial
                color="#E5ECF4"
                roughness={0.34}
                metalness={0.06}
                clearcoat={0.24}
                roughnessMap={polymerMaps.roughnessMap}
              />
            </mesh>
            <mesh position={[conduitX, conduitCenterY, localWallZ + 0.003]}>
              <planeGeometry args={[0.058, conduitHeight]} />
              <meshBasicMaterial
                color="#040915"
                transparent
                opacity={0.34}
                depthWrite={false}
              />
            </mesh>

            {clipYs.map((cy, idx) => (
              <group key={idx} position={[conduitX, cy, conduitZ]}>
                <mesh castShadow>
                  <cylinderGeometry args={[0.0145, 0.0145, 0.019, 16]} />
                  <meshStandardMaterial
                    color="#94A3B8"
                    roughness={0.28}
                    metalness={0.82}
                    roughnessMap={metalMaps.roughnessMap}
                  />
                </mesh>
                <mesh position={[0, 0, -0.024]} castShadow>
                  <boxGeometry args={[0.048, 0.016, 0.022]} />
                  <meshStandardMaterial
                    color="#94A3B8"
                    roughness={0.28}
                    metalness={0.82}
                    roughnessMap={metalMaps.roughnessMap}
                  />
                </mesh>
                {[-0.018, 0.018].map((fx) => (
                  <mesh
                    key={fx}
                    position={[fx, 0, -0.012]}
                    rotation={[Math.PI / 2, 0, 0]}
                  >
                    <cylinderGeometry args={[0.003, 0.003, 0.005, 8]} />
                    <meshStandardMaterial
                      color="#E2E8F0"
                      roughness={0.22}
                      metalness={0.9}
                    />
                  </mesh>
                ))}
              </group>
            ))}

            <group position={[conduitX, localCeilingY - 0.004, conduitZ]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.028, 0.032, 0.014, 24]} />
                <meshStandardMaterial
                  color="#DCE4EE"
                  roughness={0.38}
                  metalness={0.28}
                  roughnessMap={polymerMaps.roughnessMap}
                />
              </mesh>
              <mesh position={[0, -0.01, 0]}>
                <cylinderGeometry args={[0.0145, 0.017, 0.012, 18]} />
                <meshStandardMaterial
                  color="#334155"
                  roughness={0.55}
                  metalness={0.22}
                />
              </mesh>
            </group>
          </group>
        ) : (
          <group>
            <mesh
              position={[0, 0, localWallZ + 0.005]}
              rotation={[Math.PI / 2, 0, 0]}
            >
              <cylinderGeometry args={[0.056, 0.058, 0.008, 28]} />
              <meshStandardMaterial
                color="#141922"
                roughness={0.86}
                metalness={0.04}
              />
            </mesh>
            <mesh
              position={[0, 0, localWallZ + 0.015]}
              rotation={[Math.PI / 2, 0, 0]}
              castShadow
              receiveShadow
            >
              <cylinderGeometry args={[0.046, 0.054, 0.014, 28]} />
              <meshPhysicalMaterial
                color="#EEF3F9"
                roughness={0.32}
                metalness={0.12}
                clearcoat={0.3}
                roughnessMap={polymerMaps.roughnessMap}
              />
            </mesh>
            <mesh
              position={[0, 0, localWallZ + 0.042]}
              rotation={[Math.PI / 2, 0, 0]}
              castShadow
            >
              <cylinderGeometry args={[0.017, 0.024, 0.052, 20]} />
              <meshStandardMaterial
                color="#DCE4EE"
                roughness={0.34}
                metalness={0.38}
                roughnessMap={metalMaps.roughnessMap}
              />
            </mesh>
            <mesh position={[0, 0, 0.006]} castShadow>
              <sphereGeometry args={[0.024, 20, 16]} />
              <meshStandardMaterial
                color="#CBD5E1"
                roughness={0.28}
                metalness={0.68}
                roughnessMap={metalMaps.roughnessMap}
              />
            </mesh>
          </group>
        )}

        <group position={[0, 0, 0.015]} quaternion={aimQuat}>
          <mesh
            geometry={isWired ? wiredGeo : wirelessGeo}
            castShadow
            receiveShadow
          >
            <meshPhysicalMaterial
              color={isWired ? '#EFF4FA' : '#F4F8FC'}
              roughness={0.36}
              metalness={0.08}
              clearcoat={0.28}
              clearcoatRoughness={0.32}
              roughnessMap={polymerMaps.roughnessMap}
              bumpMap={polymerMaps.bumpMap}
              bumpScale={0.0016}
            />
          </mesh>

          {isWired ? (
            <group>
              <mesh
                geometry={visorGeo}
                position={[0, 0.018, 0.016]}
                castShadow
                receiveShadow
              >
                <meshPhysicalMaterial
                  color={P.navyDeep}
                  roughness={0.42}
                  metalness={0.24}
                  clearcoat={0.24}
                  roughnessMap={polymerMaps.roughnessMap}
                />
              </mesh>
              {[-0.032, -0.019, -0.006, 0.006, 0.019, 0.032].map((fx, i) => (
                <mesh key={i} position={[fx, -0.06, 0.082]}>
                  <boxGeometry args={[0.004, 0.012, 0.095]} />
                  <meshStandardMaterial
                    color="#CBD5E1"
                    roughness={0.36}
                    metalness={0.58}
                  />
                </mesh>
              ))}
              <mesh position={[0, 0, 0.145]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.0675, 0.0675, 0.012, 32]} />
                <meshStandardMaterial
                  color="#94A3B8"
                  roughness={0.24}
                  metalness={0.86}
                  roughnessMap={metalMaps.roughnessMap}
                />
              </mesh>
            </group>
          ) : (
            <group>
              <mesh position={[0, 0, 0.125]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.067, 0.067, 0.01, 32]} />
                <meshStandardMaterial
                  color={P.navy}
                  roughness={0.38}
                  metalness={0.35}
                />
              </mesh>

              {[-1, 1].map((side) => (
                <group
                  key={side}
                  position={[side * 0.066, 0.018, 0.048]}
                  rotation={[0.08, 0, -side * 0.24]}
                >
                  <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
                    <cylinderGeometry args={[0.009, 0.009, 0.016, 14]} />
                    <meshStandardMaterial
                      color="#94A3B8"
                      roughness={0.26}
                      metalness={0.86}
                    />
                  </mesh>
                  <mesh position={[side * 0.006, 0.012, 0]} castShadow>
                    <sphereGeometry args={[0.0105, 14, 12]} />
                    <meshStandardMaterial
                      color={P.charcoal}
                      roughness={0.44}
                      metalness={0.38}
                    />
                  </mesh>
                  <mesh position={[side * 0.006, 0.115, 0]} castShadow>
                    <cylinderGeometry args={[0.0062, 0.01, 0.195, 16]} />
                    <meshPhysicalMaterial
                      color="#1B2433"
                      roughness={0.42}
                      metalness={0.18}
                      clearcoat={0.22}
                      roughnessMap={polymerMaps.roughnessMap}
                    />
                  </mesh>
                  <mesh position={[side * 0.006, 0.214, 0]}>
                    <sphereGeometry args={[0.0062, 12, 10]} />
                    <meshStandardMaterial
                      color="#1B2433"
                      roughness={0.42}
                      metalness={0.18}
                    />
                  </mesh>
                  <mesh position={[side * 0.006, 0.044, 0]}>
                    <cylinderGeometry args={[0.0096, 0.0096, 0.006, 16]} />
                    <meshStandardMaterial
                      color={P.cyanBright}
                      emissive={P.cyanBright}
                      emissiveIntensity={1.25 * ledPulse}
                      toneMapped={false}
                    />
                  </mesh>
                </group>
              ))}
            </group>
          )}

          <mesh position={[0, 0, lensZ - 0.006]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.056, 0.059, 0.016, 28]} />
            <meshPhysicalMaterial
              color="#0B1018"
              roughness={0.18}
              metalness={0.35}
              clearcoat={0.75}
              clearcoatRoughness={0.12}
            />
          </mesh>

          <mesh position={[0, 0, lensZ + 0.001]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.032, 0.037, 0.018, 28]} />
            <meshStandardMaterial
              color="#141B26"
              roughness={0.28}
              metalness={0.78}
              roughnessMap={metalMaps.roughnessMap}
            />
          </mesh>

          <mesh position={[0, 0, lensZ + 0.007]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.024, 0.028, 0.01, 24]} />
            <meshStandardMaterial
              color="#070B12"
              roughness={0.22}
              metalness={0.55}
            />
          </mesh>

          <mesh position={[0, 0, lensZ + 0.008]} scale={[1, 1, 0.42]}>
            <sphereGeometry args={[0.0235, 24, 18]} />
            <meshPhysicalMaterial
              color="#061D30"
              emissive="#0C4A6E"
              emissiveIntensity={0.35}
              roughness={0.04}
              metalness={0.14}
              clearcoat={1.0}
              clearcoatRoughness={0.03}
              ior={1.52}
              reflectivity={1.0}
            />
          </mesh>

          <mesh position={[0, 0, lensZ + 0.012]}>
            <ringGeometry args={[0.029, 0.0325, 32]} />
            <meshStandardMaterial
              color={P.cyanBright}
              emissive={P.cyanBright}
              emissiveIntensity={1.65 * ledPulse}
              toneMapped={false}
              side={THREE.DoubleSide}
            />
          </mesh>

          {[
            [0.039, 0.016],
            [-0.039, 0.016],
            [0.039, -0.016],
            [-0.039, -0.016],
          ].map(([ix, iy], idx) => (
            <group key={idx} position={[ix, iy, lensZ + 0.002]}>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.006, 0.0065, 0.004, 12]} />
                <meshStandardMaterial
                  color="#64748B"
                  roughness={0.26}
                  metalness={0.85}
                />
              </mesh>
              <mesh position={[0, 0, 0.0025]}>
                <sphereGeometry args={[0.0042, 10, 10]} />
                <meshStandardMaterial
                  color="#2D0C14"
                  emissive="#FB7185"
                  emissiveIntensity={0.75}
                  roughness={0.12}
                />
              </mesh>
            </group>
          ))}

          <mesh position={[0.022, 0.036, lensZ + 0.004]}>
            <sphereGeometry args={[0.0046, 12, 12]} />
            <meshStandardMaterial
              color={P.emeraldBright}
              emissive={P.emeraldBright}
              emissiveIntensity={2.8 * ledPulse}
              toneMapped={false}
            />
          </mesh>

          {!isWired && (
            <mesh position={[-0.022, 0.036, lensZ + 0.004]}>
              <sphereGeometry args={[0.0044, 12, 12]} />
              <meshStandardMaterial
                color={P.cyanBright}
                emissive={P.cyanBright}
                emissiveIntensity={2.6 * ledPulse}
                toneMapped={false}
              />
            </mesh>
          )}

          <VolumetricLightCone
            length={coneLength}
            topRadius={0.038}
            bottomRadius={coneRadius}
            color="#38D9F5"
            opacity={beamOpacity}
            position={[0, 0, lensZ + coneLength * 0.5]}
            rotation={[-Math.PI / 2, 0, 0]}
            edgePower={1.9}
            axialPower={1.7}
          />
        </group>
      </group>

      {zoneLightIntensity > 0.02 && (
        <pointLight
          position={zoneLightPos}
          intensity={zoneLightIntensity}
          distance={5.6}
          decay={1.75}
          color="#96EBFF"
        />
      )}
    </group>
  );
};
