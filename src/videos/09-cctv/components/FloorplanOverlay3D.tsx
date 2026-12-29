import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Easing, interpolate } from 'remotion';
import { CCTV_PALETTE as P, Vec3 } from '../timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const SHOP_W = 5.44;
const SHOP_D = 6.12;

function worldToCanvas(wx: number, wz: number, w: number, h: number): [number, number] {
  return [((wx + 2.72) / SHOP_W) * w, ((wz + 6.12) / SHOP_D) * h];
}

function makeShopFloorplanTexture(): THREE.CanvasTexture {
  const W = 1024;
  const H = 1152;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;

  ctx.clearRect(0, 0, W, H);

  // Subtle translucent blueprint tint over shop floor
  ctx.fillStyle = 'rgba(11, 22, 44, 0.42)';
  ctx.fillRect(0, 0, W, H);

  // Architectural 0.5m grid lines
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.16)';
  ctx.lineWidth = 2;
  for (let wx = -2.5; wx <= 2.51; wx += 0.5) {
    const [cx] = worldToCanvas(wx, 0, W, H);
    ctx.beginPath();
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, H);
    ctx.stroke();
  }
  for (let wz = -6.0; wz <= 0.01; wz += 0.5) {
    const [, cy] = worldToCanvas(0, wz, W, H);
    ctx.beginPath();
    ctx.moveTo(0, cy);
    ctx.lineTo(W, cy);
    ctx.stroke();
  }

  // Perimeter architectural wall outline
  ctx.strokeStyle = 'rgba(103, 232, 249, 0.85)';
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, W - 16, H - 16);

  // Zone helper
  const drawZone = (
    x1: number,
    z1: number,
    x2: number,
    z2: number,
    label: string,
    color: string
  ) => {
    const [cx1, cy1] = worldToCanvas(x1, z1, W, H);
    const [cx2, cy2] = worldToCanvas(x2, z2, W, H);
    const rx = Math.min(cx1, cx2);
    const ry = Math.min(cy1, cy2);
    const rw = Math.abs(cx2 - cx1);
    const rh = Math.abs(cy2 - cy1);

    ctx.fillStyle = 'rgba(6, 182, 212, 0.12)';
    ctx.fillRect(rx, ry, rw, rh);
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    ctx.setLineDash([14, 10]);
    ctx.strokeRect(rx, ry, rw, rh);
    ctx.setLineDash([]);

    ctx.fillStyle = 'rgba(11, 22, 44, 0.84)';
    const pillW = Math.min(rw + 40, label.length * 17 + 34);
    const pillH = 38;
    const px = rx + rw / 2 - pillW / 2;
    const py = ry + rh / 2 - pillH / 2;
    ctx.fillRect(px, py, pillW, pillH);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(px, py, pillW, pillH);

    ctx.fillStyle = '#E0F7FA';
    ctx.font = '800 21px "Poppins", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, rx + rw / 2, ry + rh / 2 + 1);
  };

  drawZone(-2.52, -4.12, -0.64, -3.28, 'MEJA KASIR', P.orangeBright);
  drawZone(-2.68, -2.92, -2.18, -1.44, 'RAK KIRI', P.cyanBright);
  drawZone(2.18, -3.02, 2.68, -1.54, 'RAK KANAN', P.cyanBright);
  drawZone(-2.32, -6.08, -0.84, -5.62, 'RAK BELAKANG', P.cyanBright);
  drawZone(-2.26, -1.26, -0.98, -0.64, 'ETALASE', P.cyan);
  drawZone(1.02, -1.29, 2.3, -0.67, 'ETALASE', P.cyan);

  // Front door architectural swing arc
  const [fx, fy] = worldToCanvas(0.58, 0, W, H);
  const doorPx = (1.16 / SHOP_W) * W;
  ctx.strokeStyle = P.orangeBright;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(fx, fy - 8, doorPx, Math.PI, Math.PI * 1.48);
  ctx.stroke();

  const [fdx, fdy] = worldToCanvas(0, -0.18, W, H);
  ctx.fillStyle = 'rgba(11, 22, 44, 0.88)';
  ctx.fillRect(fdx - 108, fdy - 34, 216, 36);
  ctx.strokeStyle = P.orangeBright;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(fdx - 108, fdy - 34, 216, 36);
  ctx.fillStyle = '#FED7AA';
  ctx.font = '800 20px "Poppins", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('PINTU DEPAN', fdx, fdy - 15);

  // Back door architectural swing arc
  const [bx, by] = worldToCanvas(1.55, -6.12, W, H);
  ctx.fillStyle = 'rgba(11, 22, 44, 0.88)';
  ctx.fillRect(bx - 122, by + 16, 244, 36);
  ctx.strokeStyle = P.orangeBright;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(bx - 122, by + 16, 244, 36);
  ctx.fillStyle = '#FED7AA';
  ctx.font = '800 20px "Poppins", sans-serif';
  ctx.fillText('PINTU BELAKANG', bx, by + 35);

  // Floorplan title badge in center walkway
  const [cx, cy] = worldToCanvas(0, -2.55, W, H);
  ctx.fillStyle = 'rgba(11, 22, 44, 0.9)';
  ctx.fillRect(cx - 148, cy - 26, 296, 52);
  ctx.strokeStyle = P.cyanBright;
  ctx.lineWidth = 3;
  ctx.strokeRect(cx - 148, cy - 26, 296, 52);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 24px "Poppins", sans-serif';
  ctx.fillText('DENAH LANTAI TOKO', cx, cy + 1);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

interface CamNodeSpec {
  id: string;
  mountPos: Vec3;
  floorTarget: [number, number];
  appearFrame: number;
}

const CAM_NODES: CamNodeSpec[] = [
  { id: '01', mountPos: [-2.28, 3.28, -5.86], floorTarget: [-1.18, -3.28], appearFrame: 62 },
  { id: '02', mountPos: [2.38, 3.28, -0.45], floorTarget: [-1.15, -2.55], appearFrame: 76 },
  { id: '03', mountPos: [0.0, 3.28, 0.28], floorTarget: [0.0, -0.8], appearFrame: 90 },
  { id: '04', mountPos: [2.28, 3.28, -5.86], floorTarget: [0.92, -4.95], appearFrame: 104 },
];

export interface FloorplanOverlay3DProps {
  frame: number;
  fadeInRange: [number, number];
  fadeOutRange: [number, number];
}

export const FloorplanOverlay3D: React.FC<FloorplanOverlay3DProps> = ({
  frame,
  fadeInRange,
  fadeOutRange,
}) => {
  const floorplanTex = useMemo(() => makeShopFloorplanTexture(), []);

  const enterOp = interpolate(frame, fadeInRange, [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const exitOp = interpolate(frame, fadeOutRange, [1, 0], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const opacity = enterOp * exitOp;

  if (opacity <= 0.01) return null;

  return (
    <group>
      {/* Blueprint overlay integrated onto the real 3D shop floor */}
      <mesh position={[0, 0.015, -3.06]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[SHOP_W, SHOP_D]} />
        <meshBasicMaterial
          map={floorplanTex}
          transparent
          opacity={opacity * 0.94}
          depthWrite={false}
        />
      </mesh>

      {/* Camera node beacons + coverage sector rings on denah */}
      {CAM_NODES.map((node) => {
        const nodeT =
          interpolate(frame, [node.appearFrame, node.appearFrame + 16], [0, 1], {
            ...clamp,
            easing: Easing.out(Easing.back(1.4)),
          }) * exitOp;

        if (nodeT <= 0.01) return null;

        const [mx, my, mz] = node.mountPos;
        const pulse = 1 + Math.sin(frame * 0.16 + node.appearFrame) * 0.08;

        return (
          <group key={node.id}>
            {/* Vertical dashed drop indicator from camera mount down to floorplan */}
            {[0.4, 0.95, 1.5, 2.05, 2.6].map((dy) => (
              <mesh key={dy} position={[mx, dy, mz]}>
                <cylinderGeometry args={[0.022, 0.022, 0.28, 8]} />
                <meshBasicMaterial
                  color={P.cyanBright}
                  transparent
                  opacity={0.7 * nodeT}
                  depthWrite={false}
                />
              </mesh>
            ))}

            {/* Glowing overhead camera beacon ring */}
            <mesh position={[mx, my + 0.16, mz]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.18 * nodeT * pulse, 0.27 * nodeT * pulse, 28]} />
              <meshBasicMaterial
                color={P.orangeBright}
                transparent
                opacity={0.95 * nodeT}
                depthWrite={false}
                side={THREE.DoubleSide}
              />
            </mesh>
            <mesh position={[mx, my + 0.16, mz]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.12 * nodeT, 20]} />
              <meshBasicMaterial
                color={P.cyanBright}
                transparent
                opacity={0.9 * nodeT}
                depthWrite={false}
              />
            </mesh>

            {/* Floor footprint ring directly under camera */}
            <mesh position={[mx, 0.026, mz]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.18 * nodeT, 0.28 * nodeT, 24]} />
              <meshBasicMaterial
                color={P.orangeBright}
                transparent
                opacity={0.9 * nodeT}
                depthWrite={false}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};
