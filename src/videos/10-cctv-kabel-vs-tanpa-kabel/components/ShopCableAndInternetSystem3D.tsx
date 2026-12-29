import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import {
  makeBrushedMetalMaps,
  makeMicroPolymerMaps,
  makeRadialAoTexture,
} from '../pbrTextures';
import { CCTV_PALETTE as P, S3_ROUTER_POS, Vec3 } from '../timeline';

const FONT_HEAD = '"Poppins", "Avenir Next", -apple-system, BlinkMacSystemFont, sans-serif';
const CEILING_CONDUIT_Y = 3.49;
const BACK_CONDUIT_Z = -6.085;
const LEFT_CONDUIT_X = -2.685;
const DROP_Z = -3.86;

function makeRouterPlateTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 160;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#0B162C';
  ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.55)';
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, 500, 148);

  ctx.fillStyle = P.cyanBright;
  ctx.beginPath();
  ctx.arc(54, 80, 16, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = P.white;
  ctx.font = `800 44px ${FONT_HEAD}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('ALAT INTERNET', 92, 82);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawSignalMeterCanvas(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  strength01: number,
  frame: number
) {
  ctx.clearRect(0, 0, W, H);
  const strong = strength01 >= 0.5;
  const barsLit = strong ? 3 : 1;
  const accent = strong ? P.emeraldBright : P.orangeBright;
  const border = strong ? 'rgba(52, 211, 153, 0.85)' : 'rgba(251, 146, 60, 0.85)';

  ctx.fillStyle = 'rgba(7, 15, 32, 0.9)';
  drawRoundedRectPath(ctx, 8, 8, W - 16, H - 16, 28);
  ctx.fill();
  ctx.strokeStyle = border;
  ctx.lineWidth = 5;
  ctx.stroke();

  const cx = 78;
  const cy = 102;
  const radii = [16, 28, 40];
  ctx.lineCap = 'round';
  ctx.lineWidth = 7;

  radii.forEach((r, idx) => {
    const lit = barsLit >= idx + 1;
    const pulse = lit && strong ? 0.85 + 0.15 * Math.sin(frame * 0.25 - idx * 0.7) : 1;
    ctx.strokeStyle = lit ? accent : 'rgba(148, 163, 184, 0.25)';
    ctx.globalAlpha = pulse;
    ctx.beginPath();
    ctx.arc(cx, cy, r, -Math.PI * 0.78, -Math.PI * 0.22);
    ctx.stroke();
  });
  ctx.globalAlpha = 1;

  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(cx, cy, 6.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = strong ? '#A7F3D0' : '#FED7AA';
  ctx.font = `800 34px ${FONT_HEAD}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(strong ? 'Sinyal kuat' : 'Jarak jauh', 132, 68);

  ctx.fillStyle = P.slateLight;
  ctx.font = `600 24px ${FONT_HEAD}`;
  ctx.fillText(strong ? 'Jelas & dekat' : 'Terhalang rak', 132, 108);
}

const ConduitSegment: React.FC<{
  start: Vec3;
  end: Vec3;
  radius?: number;
  polymerMap: THREE.CanvasTexture;
  metalMap: THREE.CanvasTexture;
  clipCount?: number;
}> = ({ start, end, radius = 0.011, polymerMap, metalMap, clipCount = 2 }) => {
  const dx = end[0] - start[0];
  const dy = end[1] - start[1];
  const dz = end[2] - start[2];
  const length = Math.hypot(dx, dy, dz);
  if (length < 0.02) return null;

  const mid: Vec3 = [
    (start[0] + end[0]) * 0.5,
    (start[1] + end[1]) * 0.5,
    (start[2] + end[2]) * 0.5,
  ];
  const dir = new THREE.Vector3(dx, dy, dz).normalize();
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);

  const clips = Array.from({ length: clipCount }, (_, i) => {
    const t = (i + 1) / (clipCount + 1);
    return [
      start[0] + dx * t,
      start[1] + dy * t,
      start[2] + dz * t,
    ] as Vec3;
  });

  return (
    <group>
      <mesh position={mid} quaternion={quat} castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius, length, 14]} />
        <meshPhysicalMaterial
          color="#E8EFF7"
          roughness={0.34}
          metalness={0.06}
          clearcoat={0.22}
          roughnessMap={polymerMap}
        />
      </mesh>
      {clips.map((cp, idx) => (
        <mesh key={idx} position={cp} quaternion={quat} castShadow>
          <cylinderGeometry args={[radius * 1.38, radius * 1.38, 0.022, 14]} />
          <meshStandardMaterial
            color="#94A3B8"
            roughness={0.28}
            metalness={0.84}
            roughnessMap={metalMap}
          />
        </mesh>
      ))}
    </group>
  );
};

export interface ShopCableAndInternetSystem3DProps {
  frame: number;
  wiredPos: Vec3;
  wirelessPos: Vec3;
  signalStrength01: number;
  cableHighlight01: number;
  showDistanceGuide: number;
  cameraPos?: Vec3;
}

export const ShopCableAndInternetSystem3D: React.FC<ShopCableAndInternetSystem3DProps> = ({
  frame,
  wiredPos,
  wirelessPos,
  signalStrength01,
  cableHighlight01,
  showDistanceGuide,
  cameraPos = [0.78, 2.04, -0.15],
}) => {
  const polymerMaps = useMemo(() => makeMicroPolymerMaps(), []);
  const metalMaps = useMemo(() => makeBrushedMetalMaps(), []);
  const aoTex = useMemo(() => makeRadialAoTexture(), []);
  const routerPlateTex = useMemo(() => makeRouterPlateTexture(), []);

  const signalMeterTex = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 420;
    canvas.height = 152;
    const ctx = canvas.getContext('2d')!;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return { canvas, ctx, tex };
  }, []);

  useEffect(() => {
    return () => {
      polymerMaps.dispose();
      metalMaps.dispose();
      aoTex.dispose();
      routerPlateTex.dispose();
      signalMeterTex.tex.dispose();
    };
  }, [polymerMaps, metalMaps, aoTex, routerPlateTex, signalMeterTex]);

  useMemo(() => {
    drawSignalMeterCanvas(
      signalMeterTex.ctx,
      signalMeterTex.canvas.width,
      signalMeterTex.canvas.height,
      signalStrength01,
      frame
    );
    signalMeterTex.tex.needsUpdate = true;
  }, [frame, signalStrength01, signalMeterTex]);

  const wiredRiserX = wiredPos[0] - 0.155;
  const wiredY = wiredPos[1];

  const cablePath = useMemo(() => {
    const path = new THREE.CurvePath<THREE.Vector3>();
    path.add(
      new THREE.LineCurve3(
        new THREE.Vector3(wiredRiserX, wiredY + 0.05, BACK_CONDUIT_Z),
        new THREE.Vector3(wiredRiserX, CEILING_CONDUIT_Y, BACK_CONDUIT_Z)
      )
    );
    path.add(
      new THREE.LineCurve3(
        new THREE.Vector3(wiredRiserX, CEILING_CONDUIT_Y, BACK_CONDUIT_Z),
        new THREE.Vector3(LEFT_CONDUIT_X, CEILING_CONDUIT_Y, BACK_CONDUIT_Z)
      )
    );
    path.add(
      new THREE.LineCurve3(
        new THREE.Vector3(LEFT_CONDUIT_X, CEILING_CONDUIT_Y, BACK_CONDUIT_Z),
        new THREE.Vector3(LEFT_CONDUIT_X, CEILING_CONDUIT_Y, DROP_Z)
      )
    );
    path.add(
      new THREE.LineCurve3(
        new THREE.Vector3(LEFT_CONDUIT_X, CEILING_CONDUIT_Y, DROP_Z),
        new THREE.Vector3(LEFT_CONDUIT_X, 0.9, DROP_Z)
      )
    );
    path.add(
      new THREE.LineCurve3(
        new THREE.Vector3(LEFT_CONDUIT_X, 0.9, DROP_Z),
        new THREE.Vector3(-1.44, 0.96, -3.85)
      )
    );
    return path;
  }, [wiredRiserX, wiredY]);

  const pulseU = ((frame * 0.016) % 1 + 1) % 1;
  const pulsePos = cablePath.getPointAt(pulseU);

  const routerAntennaPos = new THREE.Vector3(
    S3_ROUTER_POS[0] + 0.08,
    S3_ROUTER_POS[1] + 0.16,
    S3_ROUTER_POS[2]
  );
  const wirelessAntennaPos = new THREE.Vector3(
    wirelessPos[0],
    wirelessPos[1] - 0.02,
    wirelessPos[2] + 0.04
  );
  const midLinkPos = new THREE.Vector3()
    .addVectors(routerAntennaPos, wirelessAntennaPos)
    .multiplyScalar(0.5);
  midLinkPos.y += 0.04;

  const badgePos: Vec3 = [
    S3_ROUTER_POS[0] + 0.46,
    S3_ROUTER_POS[1] + 0.46,
    S3_ROUTER_POS[2] + 0.08,
  ];
  const badgeYaw = Math.atan2(
    cameraPos[0] - badgePos[0],
    cameraPos[2] - badgePos[2]
  );

  const linkCurve = new THREE.QuadraticBezierCurve3(
    routerAntennaPos,
    midLinkPos,
    wirelessAntennaPos
  );
  const dashCount = signalStrength01 >= 0.5 ? 10 : 14;
  const linkColor = signalStrength01 >= 0.5 ? P.emeraldBright : P.orangeBright;
  const upVec = new THREE.Vector3(0, 1, 0);

  const isWirelessCeilingMounted = wirelessPos[2] > -5.95;
  const wirelessCeilingBracketHeight = Math.max(0.08, 3.55 - wirelessPos[1] + 0.08);
  const ledBlink = 0.8 + 0.2 * Math.sin(frame * 0.22);

  return (
    <group>
      {/* Back wall horizontal cornice conduit -> left corner */}
      <ConduitSegment
        start={[wiredRiserX, CEILING_CONDUIT_Y, BACK_CONDUIT_Z]}
        end={[LEFT_CONDUIT_X, CEILING_CONDUIT_Y, BACK_CONDUIT_Z]}
        polymerMap={polymerMaps.roughnessMap}
        metalMap={metalMaps.roughnessMap}
        clipCount={2}
      />

      {/* Left wall ceiling cornice conduit -> above cashier desk */}
      <ConduitSegment
        start={[LEFT_CONDUIT_X, CEILING_CONDUIT_Y, BACK_CONDUIT_Z]}
        end={[LEFT_CONDUIT_X, CEILING_CONDUIT_Y, DROP_Z]}
        polymerMap={polymerMaps.roughnessMap}
        metalMap={metalMaps.roughnessMap}
        clipCount={4}
      />

      {/* Left wall vertical conduit down behind cashier counter */}
      <ConduitSegment
        start={[LEFT_CONDUIT_X, CEILING_CONDUIT_Y, DROP_Z]}
        end={[LEFT_CONDUIT_X, 0.9, DROP_Z]}
        polymerMap={polymerMaps.roughnessMap}
        metalMap={metalMaps.roughnessMap}
        clipCount={4}
      />

      {/* Counter-level neat horizontal conduit into NVR */}
      <ConduitSegment
        start={[LEFT_CONDUIT_X, 0.9, DROP_Z]}
        end={[-1.44, 0.96, -3.85]}
        radius={0.0095}
        polymerMap={polymerMaps.roughnessMap}
        metalMap={metalMaps.roughnessMap}
        clipCount={2}
      />

      {/* Corner & Turn Junction Boxes */}
      {[
        [LEFT_CONDUIT_X, CEILING_CONDUIT_Y, BACK_CONDUIT_Z],
        [LEFT_CONDUIT_X, CEILING_CONDUIT_Y, DROP_Z],
        [LEFT_CONDUIT_X, 0.9, DROP_Z],
      ].map(([jx, jy, jz], idx) => (
        <mesh key={idx} position={[jx, jy, jz]} castShadow>
          <boxGeometry args={[0.056, 0.056, 0.056]} />
          <meshPhysicalMaterial
            color="#EEF3F9"
            roughness={0.36}
            metalness={0.1}
            clearcoat={0.22}
            roughnessMap={polymerMaps.roughnessMap}
          />
        </mesh>
      ))}

      {/* Subtle cyan conduit flow pulse */}
      {cableHighlight01 > 0.02 && (
        <group position={[pulsePos.x, pulsePos.y, pulsePos.z]}>
          <mesh>
            <sphereGeometry args={[0.022, 12, 10]} />
            <meshStandardMaterial
              color={P.cyanBright}
              emissive={P.cyanBright}
              emissiveIntensity={2.2 * cableHighlight01}
              toneMapped={false}
            />
          </mesh>
          <pointLight
            intensity={0.45 * cableHighlight01}
            distance={1.6}
            decay={2}
            color={P.cyanBright}
          />
        </group>
      )}

      {/* Sleek ceiling drop bracket when wireless camera moves to unobstructed ceiling position */}
      {isWirelessCeilingMounted && (
        <group position={[wirelessPos[0], wirelessPos[1], wirelessPos[2] - 0.08]}>
          <mesh
            position={[0, wirelessCeilingBracketHeight * 0.5 - 0.04, -0.02]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[0.14, wirelessCeilingBracketHeight, 0.044]} />
            <meshPhysicalMaterial
              color={P.navyDeep}
              roughness={0.38}
              metalness={0.48}
              clearcoat={0.2}
              roughnessMap={metalMaps.roughnessMap}
            />
          </mesh>
          <mesh
            position={[0, wirelessCeilingBracketHeight - 0.055, -0.02]}
            castShadow
          >
            <boxGeometry args={[0.2, 0.028, 0.14]} />
            <meshStandardMaterial
              color="#94A3B8"
              roughness={0.28}
              metalness={0.82}
              roughnessMap={metalMaps.roughnessMap}
            />
          </mesh>
        </group>
      )}

      {/* Shop Internet Router Device on Left Wall Shelf */}
      <group position={S3_ROUTER_POS}>
        <mesh position={[-0.14, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[0.48, 0.36]} />
          <meshBasicMaterial map={aoTex} transparent opacity={0.55} depthWrite={false} />
        </mesh>

        {/* Floating wall shelf & L-brackets */}
        <mesh position={[-0.03, -0.028, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.24, 0.024, 0.42]} />
          <meshPhysicalMaterial
            color="#E8EFF7"
            roughness={0.44}
            metalness={0.08}
            clearcoat={0.18}
            roughnessMap={polymerMaps.roughnessMap}
          />
        </mesh>
        {[-0.14, 0.14].map((bz) => (
          <mesh key={bz} position={[-0.09, -0.08, bz]} castShadow>
            <boxGeometry args={[0.11, 0.085, 0.022]} />
            <meshStandardMaterial
              color="#94A3B8"
              roughness={0.28}
              metalness={0.82}
              roughnessMap={metalMaps.roughnessMap}
            />
          </mesh>
        ))}

        {/* Neat vertical trunking for router power cable */}
        <ConduitSegment
          start={[-0.11, -0.04, 0]}
          end={[-0.11, -1.08, 0]}
          radius={0.0085}
          polymerMap={polymerMaps.roughnessMap}
          metalMap={metalMaps.roughnessMap}
          clipCount={2}
        />

        {/* Router Main Chassis */}
        <mesh position={[0, 0.012, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.17, 0.048, 0.27]} />
          <meshPhysicalMaterial
            color="#152238"
            roughness={0.34}
            metalness={0.32}
            clearcoat={0.32}
            roughnessMap={polymerMaps.roughnessMap}
          />
        </mesh>
        <mesh position={[0.087, 0.012, 0]}>
          <boxGeometry args={[0.006, 0.032, 0.25]} />
          <meshStandardMaterial
            color="#223452"
            roughness={0.32}
            metalness={0.55}
            roughnessMap={metalMaps.roughnessMap}
          />
        </mesh>

        {/* Front LED indicators */}
        {[
          [-0.06, P.emeraldBright],
          [-0.02, P.cyanBright],
          [0.02, signalStrength01 >= 0.5 ? P.emeraldBright : P.orangeBright],
        ].map(([lz, col], i) => (
          <mesh key={i} position={[0.091, 0.012, lz as number]}>
            <sphereGeometry args={[0.0046, 10, 10]} />
            <meshStandardMaterial
              color={col as string}
              emissive={col as string}
              emissiveIntensity={2.1 * ledBlink}
              toneMapped={false}
            />
          </mesh>
        ))}

        {/* Dual vertical articulated antennas */}
        {[-0.09, 0.09].map((az) => (
          <group key={az} position={[-0.055, 0.035, az]} rotation={[az * 1.1, 0, -0.06]}>
            <mesh position={[0, 0.095, 0]} castShadow>
              <cylinderGeometry args={[0.0065, 0.0095, 0.19, 14]} />
              <meshPhysicalMaterial
                color="#0F172A"
                roughness={0.4}
                metalness={0.22}
                clearcoat={0.24}
              />
            </mesh>
            <mesh position={[0, 0.16, 0]}>
              <cylinderGeometry args={[0.0078, 0.0078, 0.008, 14]} />
              <meshStandardMaterial
                color={signalStrength01 >= 0.5 ? P.emeraldBright : P.orangeBright}
                emissive={signalStrength01 >= 0.5 ? P.emeraldBright : P.orangeBright}
                emissiveIntensity={1.45 * ledBlink}
                toneMapped={false}
              />
            </mesh>
          </group>
        ))}

        {/* Crisp readable faceplate on shelf edge */}
        <mesh position={[0.092, -0.056, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[0.24, 0.075]} />
          <meshBasicMaterial map={routerPlateTex} />
        </mesh>
      </group>

      {/* Distance Guide & Signal Strength Indicator between Router and Wireless Camera */}
      {showDistanceGuide > 0.02 && (
        <group>
          {Array.from({ length: dashCount }).map((_, idx) => {
            const t0 = (idx + 0.15) / dashCount;
            const t1 = (idx + 0.65) / dashCount;
            const p0 = linkCurve.getPoint(Math.min(1, t0));
            const p1 = linkCurve.getPoint(Math.min(1, t1));
            const mid = new THREE.Vector3().addVectors(p0, p1).multiplyScalar(0.5);
            const delta = new THREE.Vector3().subVectors(p1, p0);
            const len = delta.length();
            if (len < 0.01) return null;
            const quat = new THREE.Quaternion().setFromUnitVectors(upVec, delta.clone().normalize());

            const travelBoost =
              signalStrength01 >= 0.5
                ? 0.72 +
                  0.28 *
                    Math.max(
                      0,
                      Math.sin((frame * 0.28 - idx * 0.65))
                    )
                : 0.48 + 0.24 * Math.sin(frame * 0.16 + idx);

            return (
              <mesh key={idx} position={[mid.x, mid.y, mid.z]} quaternion={quat}>
                <cylinderGeometry
                  args={[
                    signalStrength01 >= 0.5 ? 0.0095 : 0.007,
                    signalStrength01 >= 0.5 ? 0.0095 : 0.007,
                    len,
                    10,
                  ]}
                />
                <meshStandardMaterial
                  color={linkColor}
                  emissive={linkColor}
                  emissiveIntensity={1.65 * travelBoost * showDistanceGuide}
                  transparent
                  opacity={0.9 * showDistanceGuide * travelBoost}
                  toneMapped={false}
                />
              </mesh>
            );
          })}

          {/* Expanding pulse packet when signal strengthens */}
          {signalStrength01 >= 0.35 &&
            [0, 0.5].map((phaseOffset, i) => {
              const u = ((frame * 0.032 + phaseOffset) % 1 + 1) % 1;
              const p = linkCurve.getPoint(u);
              return (
                <mesh key={i} position={[p.x, p.y, p.z]}>
                  <sphereGeometry args={[0.026, 12, 12]} />
                  <meshStandardMaterial
                    color={P.cyanBright}
                    emissive={P.cyanBright}
                    emissiveIntensity={2.0 * showDistanceGuide * signalStrength01}
                    transparent
                    opacity={showDistanceGuide * signalStrength01}
                    toneMapped={false}
                  />
                </mesh>
              );
            })}

          {/* Crisp 3D Signal Badge cleanly above Shop Internet Device */}
          <group
            position={badgePos}
            rotation={[0, badgeYaw, 0]}
          >
            <mesh>
              <planeGeometry args={[0.74, 0.268]} />
              <meshBasicMaterial
                map={signalMeterTex.tex}
                transparent
                opacity={showDistanceGuide}
              />
            </mesh>
          </group>
        </group>
      )}
    </group>
  );
};
