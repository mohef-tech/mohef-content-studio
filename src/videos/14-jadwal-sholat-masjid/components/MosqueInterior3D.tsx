import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import {
  makeBrushedMetalMaps,
  makeMicroPolymerMaps,
} from '../../10-cctv-kabel-vs-tanpa-kabel/pbrTextures';
import {
  makeIvoryPlasterTexture,
  makeMarbleTileTexture,
  makeMihrabPatternTexture,
  makeSafCarpetTextures,
  makeSoftCornerAoTexture,
  makeTeakWoodTexture,
  makeWindowDaylightTexture,
} from './MosqueTextures';
import { MASJID_PALETTE as P, MOSQUE_TV_CENTER } from '../timeline';

export interface MosqueInterior3DProps {
  frame: number;
  internetOff: boolean;
  tvTexture: THREE.Texture;
}

const ROOM = {
  halfW: 4.4,
  width: 8.8,
  qiblaZ: -5.4,
  backZ: 5.8,
  depth: 11.2,
  centerZ: 0.2,
  ceilingY: 4.6,
} as const;

function createPointedArchFrameGeometry(
  outerW: number,
  outerH: number,
  thickness: number,
  depth: number
): THREE.ExtrudeGeometry {
  const hw = outerW / 2;
  const springY = outerH * 0.62;
  const shape = new THREE.Shape();
  shape.moveTo(-hw, 0);
  shape.lineTo(-hw, springY);
  shape.quadraticCurveTo(-hw, outerH * 0.88, 0, outerH);
  shape.quadraticCurveTo(hw, outerH * 0.88, hw, springY);
  shape.lineTo(hw, 0);
  shape.closePath();

  const iw = hw - thickness;
  const iSpringY = springY - thickness * 0.2;
  const iTopY = outerH - thickness * 1.15;
  const hole = new THREE.Path();
  hole.moveTo(-iw, thickness * 0.5);
  hole.lineTo(-iw, iSpringY);
  hole.quadraticCurveTo(-iw, outerH * 0.82, 0, iTopY);
  hole.quadraticCurveTo(iw, outerH * 0.82, iw, iSpringY);
  hole.lineTo(iw, thickness * 0.5);
  hole.closePath();
  shape.holes.push(hole);

  return new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 2,
    curveSegments: 20,
  });
}

function createPointedArchFillGeometry(w: number, h: number): THREE.ShapeGeometry {
  const hw = w / 2;
  const springY = h * 0.62;
  const shape = new THREE.Shape();
  shape.moveTo(-hw, 0);
  shape.lineTo(-hw, springY);
  shape.quadraticCurveTo(-hw, h * 0.88, 0, h);
  shape.quadraticCurveTo(hw, h * 0.88, hw, springY);
  shape.lineTo(hw, 0);
  shape.closePath();
  return new THREE.ShapeGeometry(shape, 20);
}

const ArchedWindow3D: React.FC<{
  position: [number, number, number];
  rotationY: number;
  frameGeo: THREE.ExtrudeGeometry;
  paneGeo: THREE.ShapeGeometry;
  skyTex: THREE.Texture;
  metalMaps: ReturnType<typeof makeBrushedMetalMaps>;
}> = ({ position, rotationY, frameGeo, paneGeo, skyTex, metalMaps }) => {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Recessed bright daylight glass pane */}
      <mesh geometry={paneGeo} position={[0, 0.03, 0.02]}>
        <meshBasicMaterial map={skyTex} toneMapped={false} />
      </mesh>

      {/* Outer pointed-arch window frame */}
      <mesh geometry={frameGeo} position={[0, 0, 0.01]} castShadow receiveShadow>
        <meshStandardMaterial
          color="#5F4329"
          roughness={0.5}
          metalness={0.12}
          roughnessMap={metalMaps.roughnessMap}
        />
      </mesh>

      {/* Inner vertical & horizontal lattice mullions */}
      <mesh position={[0, 1.05, 0.05]}>
        <boxGeometry args={[0.036, 2.02, 0.032]} />
        <meshStandardMaterial color="#6D4E31" roughness={0.5} metalness={0.1} />
      </mesh>
      {[0.65, 1.28, 1.74].map((y, idx) => (
        <mesh key={idx} position={[0, y, 0.05]}>
          <boxGeometry args={[idx === 2 ? 0.84 : 1.08, 0.032, 0.032]} />
          <meshStandardMaterial color="#6D4E31" roughness={0.5} metalness={0.1} />
        </mesh>
      ))}

      {/* Clean marble window sill */}
      <mesh position={[0, -0.02, 0.09]} castShadow receiveShadow>
        <boxGeometry args={[1.38, 0.075, 0.19]} />
        <meshStandardMaterial color="#EAE3D4" roughness={0.44} metalness={0.04} />
      </mesh>

      {/* Ultra-thin daylight edge sheen on inner sill (no fog cone) */}
      <mesh position={[0, 0.024, 0.15]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.12, 0.14]} />
        <meshBasicMaterial
          color="#FFFDF5"
          transparent
          opacity={0.07}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
};

export const MosqueInterior3D: React.FC<MosqueInterior3DProps> = ({
  frame,
  internetOff,
  tvTexture,
}) => {
  const carpet = useMemo(() => makeSafCarpetTextures(5, 7), []);
  const marbleTex = useMemo(() => makeMarbleTileTexture(8, 10), []);
  const wallTex = useMemo(() => makeIvoryPlasterTexture(P.ivoryWall, 5, 2), []);
  const ceilingTex = useMemo(() => makeIvoryPlasterTexture('#F7F4ED', 4, 5), []);
  const mihrabPatternTex = useMemo(() => makeMihrabPatternTexture(), []);
  const teakTex = useMemo(() => makeTeakWoodTexture(2, 2), []);
  const skyTex = useMemo(() => makeWindowDaylightTexture(), []);
  const cornerAoTex = useMemo(() => makeSoftCornerAoTexture(), []);
  const metalMaps = useMemo(() => makeBrushedMetalMaps(), []);
  const polymerMaps = useMemo(() => makeMicroPolymerMaps(), []);

  const windowFrameGeo = useMemo(
    () => createPointedArchFrameGeometry(1.26, 2.32, 0.09, 0.11),
    []
  );
  const windowPaneGeo = useMemo(
    () => createPointedArchFillGeometry(1.12, 2.2),
    []
  );
  const mihrabOuterArchGeo = useMemo(
    () => createPointedArchFrameGeometry(1.78, 3.12, 0.22, 0.16),
    []
  );
  const mihrabInnerBrassGeo = useMemo(
    () => createPointedArchFrameGeometry(1.42, 2.86, 0.045, 0.05),
    []
  );
  const mihrabBackGeo = useMemo(
    () => createPointedArchFillGeometry(1.44, 2.88),
    []
  );

  useEffect(() => {
    return () => {
      carpet.dispose();
      marbleTex.dispose();
      wallTex.dispose();
      ceilingTex.dispose();
      mihrabPatternTex.dispose();
      teakTex.dispose();
      skyTex.dispose();
      cornerAoTex.dispose();
      metalMaps.dispose();
      polymerMaps.dispose();
      windowFrameGeo.dispose();
      windowPaneGeo.dispose();
      mihrabOuterArchGeo.dispose();
      mihrabInnerBrassGeo.dispose();
      mihrabBackGeo.dispose();
    };
  }, [
    carpet,
    marbleTex,
    wallTex,
    ceilingTex,
    mihrabPatternTex,
    teakTex,
    skyTex,
    cornerAoTex,
    metalMaps,
    polymerMaps,
    windowFrameGeo,
    windowPaneGeo,
    mihrabOuterArchGeo,
    mihrabInnerBrassGeo,
    mihrabBackGeo,
  ]);

  const offlineBlink = internetOff ? (Math.sin(frame * 0.28) > -0.15 ? 1 : 0.22) : 0;

  return (
    <group>
      {/* Clean bright natural mosque lighting (no fog, no harsh glare) */}
      <hemisphereLight args={['#FFFDF8', '#D7D1C2', 1.05]} />
      <ambientLight color="#FFFBF2" intensity={0.42} />

      {/* Main soft daylight key from arched windows */}
      <directionalLight
        position={[5.8, 5.4, 2.4]}
        intensity={1.18}
        color="#FFF9ED"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-camera-near={0.5}
        shadow-camera-far={22}
        shadow-bias={-0.0005}
      />

      {/* Balanced soft fill from opposite arched windows */}
      <directionalLight position={[-5.5, 4.4, 1.5]} intensity={0.62} color="#F2F7FD" />

      {/* Subtle warm interior architectural fill on Qibla wall */}
      <pointLight
        position={[0.4, 3.85, -3.2]}
        intensity={3.2}
        distance={11}
        decay={2}
        color="#FFF6E5"
      />
      <pointLight
        position={[-1.65, 2.75, -5.12]}
        intensity={1.65}
        distance={4.2}
        decay={2}
        color="#FFE7BC"
      />

      {/* --- FLOOR: SATIN MARBLE BASE + RAISED SAF CARPET --- */}
      <mesh
        position={[0, 0, ROOM.centerZ]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[ROOM.width, ROOM.depth]} />
        <meshStandardMaterial
          map={marbleTex}
          roughness={0.48}
          metalness={0.03}
        />
      </mesh>

      {/* Main Prayer Hall Saf Carpet (matte woven, zero glare) */}
      <mesh position={[0, 0.01, 0.85]} receiveShadow>
        <boxGeometry args={[7.85, 0.02, 9.7]} />
        <meshStandardMaterial
          map={carpet.map}
          bumpMap={carpet.bumpMap}
          bumpScale={0.008}
          roughness={0.93}
          metalness={0.0}
        />
      </mesh>

      {/* Subtle brass-gold carpet front trim strip */}
      <mesh position={[0, 0.012, -4.01]} receiveShadow>
        <boxGeometry args={[7.88, 0.016, 0.04]} />
        <meshStandardMaterial
          color={P.brassGold}
          roughness={0.38}
          metalness={0.55}
        />
      </mesh>

      {/* --- WALLS & CEILING --- */}
      {/* Front Qibla Wall */}
      <mesh position={[0, ROOM.ceilingY / 2, ROOM.qiblaZ]} receiveShadow>
        <planeGeometry args={[ROOM.width, ROOM.ceilingY]} />
        <meshStandardMaterial map={wallTex} roughness={0.86} metalness={0.0} />
      </mesh>

      {/* Back Wall behind camera */}
      <mesh
        position={[0, ROOM.ceilingY / 2, ROOM.backZ]}
        rotation={[0, Math.PI, 0]}
      >
        <planeGeometry args={[ROOM.width, ROOM.ceilingY]} />
        <meshStandardMaterial map={wallTex} roughness={0.88} metalness={0.0} />
      </mesh>

      {/* Left Wall */}
      <mesh
        position={[-ROOM.halfW, ROOM.ceilingY / 2, ROOM.centerZ]}
        rotation={[0, Math.PI / 2, 0]}
        receiveShadow
      >
        <planeGeometry args={[ROOM.depth, ROOM.ceilingY]} />
        <meshStandardMaterial map={wallTex} roughness={0.86} metalness={0.0} />
      </mesh>

      {/* Right Wall */}
      <mesh
        position={[ROOM.halfW, ROOM.ceilingY / 2, ROOM.centerZ]}
        rotation={[0, -Math.PI / 2, 0]}
        receiveShadow
      >
        <planeGeometry args={[ROOM.depth, ROOM.ceilingY]} />
        <meshStandardMaterial map={wallTex} roughness={0.86} metalness={0.0} />
      </mesh>

      {/* Coffered Bright Ceiling */}
      <mesh
        position={[0, ROOM.ceilingY, ROOM.centerZ]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <planeGeometry args={[ROOM.width, ROOM.depth]} />
        <meshStandardMaterial map={ceilingTex} roughness={0.9} metalness={0.0} />
      </mesh>

      {/* Architectural Ceiling Beams & Crown Moulding */}
      {[-3.6, -1.2, 1.2, 3.6].map((zPos, i) => (
        <mesh key={i} position={[0, ROOM.ceilingY - 0.11, zPos]}>
          <boxGeometry args={[ROOM.width, 0.22, 0.24]} />
          <meshStandardMaterial color="#EFEAE0" roughness={0.82} />
        </mesh>
      ))}
      <mesh position={[0, ROOM.ceilingY - 0.08, ROOM.qiblaZ + 0.08]}>
        <boxGeometry args={[ROOM.width, 0.16, 0.16]} />
        <meshStandardMaterial color="#E7DFCE" roughness={0.78} />
      </mesh>
      <mesh position={[0, ROOM.ceilingY - 0.18, ROOM.qiblaZ + 0.05]}>
        <boxGeometry args={[ROOM.width, 0.04, 0.08]} />
        <meshStandardMaterial
          color={P.brassGold}
          roughness={0.34}
          metalness={0.62}
        />
      </mesh>

      {/* Recessed Warm Architectural Ceiling Downlights */}
      {[-2.2, 0, 2.2].map((xPos) =>
        [-4.2, -2.4, 0.0, 2.4].map((zPos) => (
          <group key={`${xPos}-${zPos}`} position={[xPos, ROOM.ceilingY - 0.015, zPos]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.075, 0.105, 24]} />
              <meshStandardMaterial
                color="#D9D2C5"
                roughness={0.35}
                metalness={0.45}
              />
            </mesh>
            <mesh position={[0, -0.002, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.075, 24]} />
              <meshBasicMaterial color="#FFFDF5" toneMapped={false} />
            </mesh>
          </group>
        ))
      )}

      {/* Marble Wainscoting & Cap Rail along Qibla & Side Walls */}
      <mesh position={[0, 0.45, ROOM.qiblaZ + 0.02]} receiveShadow>
        <boxGeometry args={[ROOM.width, 0.9, 0.04]} />
        <meshStandardMaterial
          map={marbleTex}
          color="#F3EDE0"
          roughness={0.46}
          metalness={0.03}
        />
      </mesh>
      <mesh position={[0, 0.92, ROOM.qiblaZ + 0.035]}>
        <boxGeometry args={[ROOM.width, 0.055, 0.07]} />
        <meshStandardMaterial color="#DFD4BE" roughness={0.5} />
      </mesh>

      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh
            position={[side * (ROOM.halfW - 0.02), 0.45, ROOM.centerZ]}
            receiveShadow
          >
            <boxGeometry args={[0.04, 0.9, ROOM.depth]} />
            <meshStandardMaterial
              map={marbleTex}
              color="#F3EDE0"
              roughness={0.46}
              metalness={0.03}
            />
          </mesh>
          <mesh position={[side * (ROOM.halfW - 0.035), 0.92, ROOM.centerZ]}>
            <boxGeometry args={[0.07, 0.055, ROOM.depth]} />
            <meshStandardMaterial color="#DFD4BE" roughness={0.5} />
          </mesh>
        </group>
      ))}

      {/* Clean Architectural Pilasters framing Qibla Wall */}
      {[-3.65, -0.78, 3.65].map((xPos, idx) => (
        <group key={idx} position={[xPos, 0, ROOM.qiblaZ + 0.09]}>
          <mesh position={[0, 2.25, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.28, 4.5, 0.18]} />
            <meshStandardMaterial color="#EDE6D8" roughness={0.78} />
          </mesh>
          {/* Base plinth */}
          <mesh position={[0, 0.14, 0.02]}>
            <boxGeometry args={[0.36, 0.28, 0.22]} />
            <meshStandardMaterial color="#E1D7C4" roughness={0.5} />
          </mesh>
          {/* Top capital */}
          <mesh position={[0, 4.38, 0.02]}>
            <boxGeometry args={[0.38, 0.2, 0.24]} />
            <meshStandardMaterial color="#E1D7C4" roughness={0.52} />
          </mesh>
          <mesh position={[0, 4.26, 0.025]}>
            <boxGeometry args={[0.34, 0.035, 0.21]} />
            <meshStandardMaterial
              color={P.brassGold}
              roughness={0.34}
              metalness={0.65}
            />
          </mesh>
        </group>
      ))}

      {/* Soft Architectural Corner Ambient Occlusion Strips */}
      <mesh position={[0, 0.36, ROOM.qiblaZ + 0.045]}>
        <planeGeometry args={[ROOM.width, 0.72]} />
        <meshBasicMaterial
          map={cornerAoTex}
          transparent
          opacity={0.45}
          depthWrite={false}
        />
      </mesh>
      <mesh
        position={[0, ROOM.ceilingY - 0.34, ROOM.qiblaZ + 0.045]}
        rotation={[0, 0, Math.PI]}
      >
        <planeGeometry args={[ROOM.width, 0.68]} />
        <meshBasicMaterial
          map={cornerAoTex}
          transparent
          opacity={0.34}
          depthWrite={false}
        />
      </mesh>

      {/* --- POINTED ARCHED WINDOWS (JENDELA LENGKUNG) --- */}
      {[-3.0, -0.5, 2.0].map((zPos, i) => (
        <React.Fragment key={i}>
          <ArchedWindow3D
            position={[-ROOM.halfW + 0.01, 1.24, zPos]}
            rotationY={Math.PI / 2}
            frameGeo={windowFrameGeo}
            paneGeo={windowPaneGeo}
            skyTex={skyTex}
            metalMaps={metalMaps}
          />
          <ArchedWindow3D
            position={[ROOM.halfW - 0.01, 1.24, zPos]}
            rotationY={-Math.PI / 2}
            frameGeo={windowFrameGeo}
            paneGeo={windowPaneGeo}
            skyTex={skyTex}
            metalMaps={metalMaps}
          />
        </React.Fragment>
      ))}

      {/* --- ARCHITECTURAL MIHRAB (LEFT-CENTER OF QIBLA WALL) --- */}
      <group position={[-1.92, 0, ROOM.qiblaZ]}>
        {/* Decorative geometric back panel */}
        <mesh geometry={mihrabBackGeo} position={[0, 0.02, 0.045]} receiveShadow>
          <meshStandardMaterial
            map={mihrabPatternTex}
            roughness={0.68}
            metalness={0.05}
          />
        </mesh>

        {/* Sculpted pointed arch marble surround */}
        <mesh
          geometry={mihrabOuterArchGeo}
          position={[0, 0, 0.02]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            map={marbleTex}
            color="#F2ECE0"
            roughness={0.44}
            metalness={0.04}
          />
        </mesh>

        {/* Brushed brass inner arch trim */}
        <mesh geometry={mihrabInnerBrassGeo} position={[0, 0.14, 0.165]}>
          <meshStandardMaterial
            color={P.brassGold}
            roughness={0.32}
            metalness={0.72}
            roughnessMap={metalMaps.roughnessMap}
          />
        </mesh>

        {/* Slender engaged flanking marble columns */}
        {[-0.78, 0.78].map((cx, i) => (
          <group key={i} position={[cx, 0, 0.18]}>
            <mesh position={[0, 0.12, 0]}>
              <cylinderGeometry args={[0.105, 0.12, 0.24, 20]} />
              <meshStandardMaterial color="#DFD5C2" roughness={0.45} />
            </mesh>
            <mesh position={[0, 1.18, 0]} castShadow>
              <cylinderGeometry args={[0.072, 0.078, 1.92, 20]} />
              <meshStandardMaterial color="#F2ECE0" roughness={0.4} metalness={0.05} />
            </mesh>
            <mesh position={[0, 2.2, 0]}>
              <cylinderGeometry args={[0.115, 0.08, 0.16, 20]} />
              <meshStandardMaterial
                color={P.brassGold}
                roughness={0.35}
                metalness={0.62}
              />
            </mesh>
          </group>
        ))}

        {/* Crown frieze plaque above mihrab arch */}
        <mesh position={[0, 3.32, 0.09]} castShadow>
          <boxGeometry args={[1.92, 0.22, 0.14]} />
          <meshStandardMaterial color="#E7DFCE" roughness={0.54} />
        </mesh>
        <mesh position={[0, 3.32, 0.165]}>
          <boxGeometry args={[1.76, 0.045, 0.02]} />
          <meshStandardMaterial
            color={P.brassGold}
            roughness={0.32}
            metalness={0.68}
          />
        </mesh>

        {/* Imam Sajadah neatly placed in front of Mihrab */}
        <mesh position={[0, 0.014, 0.78]} receiveShadow>
          <boxGeometry args={[0.76, 0.012, 1.18]} />
          <meshStandardMaterial color="#0A4C38" roughness={0.94} />
        </mesh>
        <mesh position={[0, 0.021, 0.78]}>
          <boxGeometry args={[0.66, 0.004, 1.08]} />
          <meshStandardMaterial color="#DFC58B" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.023, 0.78]}>
          <boxGeometry args={[0.61, 0.004, 1.03]} />
          <meshStandardMaterial color="#0E5E46" roughness={0.92} />
        </mesh>
      </group>

      {/* --- CARVED TEAKWOOD MIMBAR (NEXT TO MIHRAB) --- */}
      <group position={[-0.32, 0, -4.58]}>
        {/* Main teak podium body */}
        <mesh position={[0, 0.62, -0.18]} castShadow receiveShadow>
          <boxGeometry args={[0.78, 1.24, 0.74]} />
          <meshStandardMaterial
            map={teakTex}
            roughness={0.52}
            metalness={0.04}
          />
        </mesh>
        {/* Recessed front decorative wood panel */}
        <mesh position={[0, 0.64, 0.2]}>
          <boxGeometry args={[0.6, 0.94, 0.03]} />
          <meshStandardMaterial color={P.teakDark} roughness={0.56} />
        </mesh>
        <mesh position={[0, 0.64, 0.22]}>
          <boxGeometry args={[0.5, 0.84, 0.018]} />
          <meshStandardMaterial
            color={P.brassGold}
            roughness={0.38}
            metalness={0.58}
          />
        </mesh>
        <mesh position={[0, 0.64, 0.232]}>
          <boxGeometry args={[0.45, 0.79, 0.015]} />
          <meshStandardMaterial map={teakTex} roughness={0.5} />
        </mesh>

        {/* 3 Stepped entry stairs on front (+Z) */}
        {[0, 1, 2].map((s) => (
          <group key={s} position={[0, 0.12 + s * 0.22, 0.56 - s * 0.2]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.66, 0.22, 0.22]} />
              <meshStandardMaterial map={teakTex} roughness={0.54} />
            </mesh>
            {/* Emerald carpet runner strip on each tread */}
            <mesh position={[0, 0.114, 0]}>
              <boxGeometry args={[0.44, 0.012, 0.21]} />
              <meshStandardMaterial color="#0F5D46" roughness={0.92} />
            </mesh>
          </group>
        ))}

        {/* Side handrail posts & angled railings */}
        {[-0.36, 0.36].map((sx, i) => (
          <group key={i}>
            <mesh position={[sx, 0.55, 0.62]} castShadow>
              <cylinderGeometry args={[0.026, 0.03, 1.1, 14]} />
              <meshStandardMaterial map={teakTex} roughness={0.48} />
            </mesh>
            <mesh position={[sx, 1.1, 0.62]}>
              <sphereGeometry args={[0.038, 14, 14]} />
              <meshStandardMaterial
                color={P.brassGold}
                roughness={0.32}
                metalness={0.68}
              />
            </mesh>
            {/* Rear canopy support posts */}
            <mesh position={[sx, 1.56, -0.5]} castShadow>
              <cylinderGeometry args={[0.028, 0.032, 1.9, 14]} />
              <meshStandardMaterial map={teakTex} roughness={0.48} />
            </mesh>
            <mesh position={[sx, 1.56, 0.16]} castShadow>
              <cylinderGeometry args={[0.028, 0.032, 1.9, 14]} />
              <meshStandardMaterial map={teakTex} roughness={0.48} />
            </mesh>
          </group>
        ))}

        {/* Tilted lectern bookstand on podium top */}
        <mesh position={[0, 1.32, 0.04]} rotation={[0.32, 0, 0]} castShadow>
          <boxGeometry args={[0.48, 0.035, 0.32]} />
          <meshStandardMaterial color={P.teakDark} roughness={0.48} />
        </mesh>

        {/* Peaked traditional canopy crown with brass finial */}
        <mesh position={[0, 2.52, -0.17]} castShadow>
          <boxGeometry args={[0.88, 0.1, 0.84]} />
          <meshStandardMaterial map={teakTex} roughness={0.48} />
        </mesh>
        <mesh position={[0, 2.74, -0.17]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[0.56, 0.36, 4]} />
          <meshStandardMaterial color={P.teakDark} roughness={0.5} />
        </mesh>
        <mesh position={[0, 2.98, -0.17]}>
          <cylinderGeometry args={[0.012, 0.022, 0.16, 12]} />
          <meshStandardMaterial
            color={P.brassGold}
            roughness={0.28}
            metalness={0.78}
          />
        </mesh>
        <mesh position={[0, 3.08, -0.17]}>
          <sphereGeometry args={[0.034, 14, 14]} />
          <meshStandardMaterial
            color={P.brassGold}
            roughness={0.28}
            metalness={0.78}
          />
        </mesh>
      </group>

      {/* --- HIGH PENDANT CHANDELIER (CLEAR OF TV LINE OF SIGHT) --- */}
      <group position={[-0.45, 3.74, -1.75]}>
        <mesh position={[0, 0.44, 0]}>
          <cylinderGeometry args={[0.012, 0.012, 0.88, 12]} />
          <meshStandardMaterial
            color={P.brassGold}
            roughness={0.3}
            metalness={0.78}
          />
        </mesh>
        <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.42, 0.02, 12, 36]} />
          <meshStandardMaterial
            color={P.brassGold}
            roughness={0.28}
            metalness={0.78}
          />
        </mesh>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const ang = (i / 6) * Math.PI * 2;
          return (
            <group
              key={i}
              position={[Math.cos(ang) * 0.42, 0.04, Math.sin(ang) * 0.42]}
            >
              <mesh>
                <cylinderGeometry args={[0.042, 0.032, 0.11, 14]} />
                <meshBasicMaterial color="#FFF9E8" toneMapped={false} />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* --- HERO WALL-MOUNTED TV JADWAL SHOLAT --- */}
      <group position={MOSQUE_TV_CENTER}>
        {/* Clean architectural feature trim frame on the Qibla wall behind TV */}
        <mesh position={[0, 0, -0.088]} receiveShadow>
          <boxGeometry args={[2.52, 1.56, 0.024]} />
          <meshStandardMaterial color="#EFE8DA" roughness={0.76} />
        </mesh>
        {/* Subtle brass perimeter accent lines around TV feature panel */}
        <mesh position={[0, 0.775, -0.072]}>
          <boxGeometry args={[2.54, 0.022, 0.016]} />
          <meshStandardMaterial color={P.brassGold} roughness={0.34} metalness={0.62} />
        </mesh>
        <mesh position={[0, -0.775, -0.072]}>
          <boxGeometry args={[2.54, 0.022, 0.016]} />
          <meshStandardMaterial color={P.brassGold} roughness={0.34} metalness={0.62} />
        </mesh>

        {/* Discreet rear VESA wall-mount bracket */}
        <mesh position={[0, 0, -0.056]} castShadow>
          <boxGeometry args={[0.72, 0.46, 0.05]} />
          <meshStandardMaterial color="#1E242E" roughness={0.5} metalness={0.6} />
        </mesh>

        {/* Slim brushed dark-slate TV chassis & outer bezel */}
        <mesh position={[0, 0, -0.012]} castShadow receiveShadow>
          <boxGeometry args={[2.02, 1.16, 0.044]} />
          <meshStandardMaterial
            color="#141A24"
            roughness={0.32}
            metalness={0.62}
            roughnessMap={metalMaps.roughnessMap}
          />
        </mesh>
        {/* Thin metallic inner bevel lip */}
        <mesh position={[0, 0, 0.008]}>
          <boxGeometry args={[1.988, 1.128, 0.012]} />
          <meshStandardMaterial color="#273347" roughness={0.28} metalness={0.7} />
        </mesh>

        {/* Crisp 16:9 TV Display Screen (toneMapped=false for tack-sharp readability) */}
        <mesh position={[0, 0, 0.016]}>
          <planeGeometry args={[1.96, 1.1025]} />
          <meshBasicMaterial map={tvTexture} toneMapped={false} />
        </mesh>

        {/* Small discreet bottom-right emerald power LED on TV bezel */}
        <mesh position={[0.92, -0.568, 0.014]}>
          <boxGeometry args={[0.028, 0.009, 0.008]} />
          <meshBasicMaterial color="#34D399" toneMapped={false} />
        </mesh>

        {/* Clean slim wall cable trunking channel below TV */}
        <mesh position={[0, -0.82, -0.072]}>
          <boxGeometry args={[0.055, 0.56, 0.024]} />
          <meshStandardMaterial color="#E9E2D4" roughness={0.65} />
        </mesh>

        {/* Small wall-mounted WiFi Router right beside TV (lower-right) */}
        <group position={[1.12, -0.44, -0.018]}>
          {/* Tiny neat shelf */}
          <mesh position={[0, -0.045, 0.03]} castShadow receiveShadow>
            <boxGeometry args={[0.3, 0.022, 0.17]} />
            <meshStandardMaterial color="#DFD6C5" roughness={0.5} />
          </mesh>
          {/* Router body */}
          <mesh position={[0, 0, 0.02]} castShadow>
            <boxGeometry args={[0.22, 0.055, 0.12]} />
            <meshStandardMaterial
              color="#F3F6FA"
              roughness={0.38}
              metalness={0.08}
              roughnessMap={polymerMaps.roughnessMap}
            />
          </mesh>
          {/* Dark front status strip */}
          <mesh position={[0, 0, 0.081]}>
            <boxGeometry args={[0.19, 0.024, 0.004]} />
            <meshStandardMaterial color="#18212F" roughness={0.35} />
          </mesh>
          {/* Dual router antennas */}
          {[-0.075, 0.075].map((ax, i) => (
            <mesh key={i} position={[ax, 0.11, -0.02]} rotation={[0, 0, i === 0 ? 0.09 : -0.09]}>
              <cylinderGeometry args={[0.007, 0.009, 0.19, 10]} />
              <meshStandardMaterial color="#E2E8F0" roughness={0.4} />
            </mesh>
          ))}
          {/* Power LED (stays dim white) */}
          <mesh position={[-0.055, 0, 0.085]}>
            <sphereGeometry args={[0.006, 10, 10]} />
            <meshBasicMaterial color="#CBD5E1" toneMapped={false} />
          </mesh>
          {/* Internet WAN LED: green before internetOff, red blink/off after */}
          <mesh position={[0.015, 0, 0.085]}>
            <sphereGeometry args={[0.0075, 10, 10]} />
            <meshBasicMaterial
              color={internetOff ? (offlineBlink > 0.5 ? '#EF4444' : '#450A0A') : '#10B981'}
              toneMapped={false}
            />
          </mesh>
          {/* WiFi LED: turns off when internet dimatikan */}
          <mesh position={[0.055, 0, 0.085]}>
            <sphereGeometry args={[0.0065, 10, 10]} />
            <meshBasicMaterial
              color={internetOff ? '#334155' : '#22D3EE'}
              toneMapped={false}
            />
          </mesh>
        </group>
      </group>
    </group>
  );
};
