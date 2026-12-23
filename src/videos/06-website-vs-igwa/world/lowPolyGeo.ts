import * as THREE from 'three';

export function createRoundedBox(
  width: number,
  height: number,
  depth: number,
  radius = 0.06,
  bevelSegments = 4
): THREE.BufferGeometry {
  const r = Math.min(radius, width * 0.35, height * 0.35, depth * 0.35);
  const bw = Math.max(0.002, width - r * 2);
  const bh = Math.max(0.002, height - r * 2);
  const bd = Math.max(0.002, depth - r * 2);
  const hw = bw / 2;
  const hh = bh / 2;
  const cr = Math.min(r * 0.65, hw * 0.8, hh * 0.8);

  const shape = new THREE.Shape();
  shape.moveTo(-hw + cr, -hh);
  shape.lineTo(hw - cr, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + cr);
  shape.lineTo(hw, hh - cr);
  shape.quadraticCurveTo(hw, hh, hw - cr, hh);
  shape.lineTo(-hw + cr, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - cr);
  shape.lineTo(-hw, -hh + cr);
  shape.quadraticCurveTo(-hw, -hh, -hw + cr, -hh);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: bd,
    bevelEnabled: true,
    bevelSegments,
    steps: 1,
    bevelSize: r,
    bevelThickness: r,
    curveSegments: 6,
  });
  geo.center();
  geo.computeVertexNormals();
  return geo;
}

export function createArchedPanel(
  width: number,
  height: number,
  depth: number,
  bevel = 0.03
): THREE.BufferGeometry {
  const b = Math.min(bevel, width * 0.15, depth * 0.35);
  const hw = Math.max(0.01, width / 2 - b);
  const straightH = Math.max(0.05, height - width / 2 - b);
  const bd = Math.max(0.002, depth - b * 2);

  const shape = new THREE.Shape();
  shape.moveTo(-hw, 0);
  shape.lineTo(hw, 0);
  shape.lineTo(hw, straightH);
  shape.absarc(0, straightH, hw, 0, Math.PI, false);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: bd,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: b,
    bevelThickness: b,
    curveSegments: 14,
  });
  geo.translate(0, 0, -bd / 2);
  geo.computeVertexNormals();
  return geo;
}

export function createArchedFrame(
  outerW: number,
  outerH: number,
  border: number,
  depth: number
): THREE.BufferGeometry {
  const hw = outerW / 2;
  const straightH = Math.max(0.05, outerH - hw);
  const shape = new THREE.Shape();
  shape.moveTo(-hw, 0);
  shape.lineTo(hw, 0);
  shape.lineTo(hw, straightH);
  shape.absarc(0, straightH, hw, 0, Math.PI, false);
  shape.closePath();

  const ihw = Math.max(0.05, hw - border);
  const hole = new THREE.Path();
  hole.moveTo(-ihw, border);
  hole.lineTo(ihw, border);
  hole.lineTo(ihw, straightH);
  hole.absarc(0, straightH, ihw, 0, Math.PI, false);
  hole.closePath();
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.01, depth - 0.04),
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: 0.02,
    bevelThickness: 0.02,
    curveSegments: 14,
  });
  geo.translate(0, 0, -(depth - 0.04) / 2);
  geo.computeVertexNormals();
  return geo;
}

export function createSmoothLathe(
  points: [number, number][],
  segments = 16
): THREE.BufferGeometry {
  const vecs = points.map(([r, y]) => new THREE.Vector2(r, y));
  const geo = new THREE.LatheGeometry(vecs, segments);
  geo.computeVertexNormals();
  return geo;
}

export function createSoftLimb(
  topR: number,
  botR: number,
  length: number,
  segments = 14
): THREE.BufferGeometry {
  const half = length / 2;
  const pts: [number, number][] = [
    [0.001, -half - botR * 0.92],
    [botR * 0.55, -half - botR * 0.78],
    [botR * 0.92, -half - botR * 0.35],
    [botR, -half],
    [(topR + botR) * 0.51, 0],
    [topR, half],
    [topR * 0.92, half + topR * 0.35],
    [topR * 0.55, half + topR * 0.78],
    [0.001, half + topR * 0.92],
  ];
  return createSmoothLathe(pts, segments);
}

export function createRoundedLeaf(
  length = 0.22,
  width = 0.14
): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(width * 0.75, length * 0.18, width * 0.65, length * 0.82, 0, length);
  shape.bezierCurveTo(-width * 0.65, length * 0.82, -width * 0.75, length * 0.18, 0, 0);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.012,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.008,
    bevelThickness: 0.008,
    curveSegments: 8,
  });

  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const arch = Math.sin((y / length) * Math.PI) * 0.025;
    const cup = (x * x) / (width * width + 0.001) * 0.022;
    pos.setZ(i, z - arch + cup);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

export function createCurvedTube(
  points: [number, number, number][],
  radius = 0.018,
  tubularSegments = 16,
  radialSegments = 10
): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  const geo = new THREE.TubeGeometry(curve, tubularSegments, radius, radialSegments, false);
  geo.computeVertexNormals();
  return geo;
}

export function createWallGradientTexture(
  topColor: string,
  midColor: string,
  bottomColor: string,
  warmSpotX = 0.62
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, topColor);
  grad.addColorStop(0.55, midColor);
  grad.addColorStop(1, bottomColor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  const glow = ctx.createRadialGradient(
    512 * warmSpotX,
    210,
    20,
    512 * warmSpotX,
    240,
    310
  );
  glow.addColorStop(0, 'rgba(255, 240, 206, 0.38)');
  glow.addColorStop(0.6, 'rgba(255, 232, 192, 0.12)');
  glow.addColorStop(1, 'rgba(255, 232, 192, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 512, 512);

  const cornerAO = ctx.createLinearGradient(0, 0, 140, 0);
  cornerAO.addColorStop(0, 'rgba(130, 108, 86, 0.16)');
  cornerAO.addColorStop(1, 'rgba(130, 108, 86, 0)');
  ctx.fillStyle = cornerAO;
  ctx.fillRect(0, 0, 140, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createFloorGradientTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  const bg = ctx.createLinearGradient(0, 0, 1024, 1024);
  bg.addColorStop(0, '#D7C7B0');
  bg.addColorStop(0.45, '#E7DAC6');
  bg.addColorStop(1, '#CEBE9F');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 1024);

  const tiles = 14;
  const step = 1024 / tiles;
  for (let gx = 0; gx < tiles; gx++) {
    for (let gy = 0; gy < tiles; gy++) {
      const alt = (gx + gy) % 2 === 0;
      ctx.fillStyle = alt ? 'rgba(255, 249, 238, 0.24)' : 'rgba(176, 152, 122, 0.14)';
      const pad = 4;
      const x = gx * step + pad;
      const y = gy * step + pad;
      const w = step - pad * 2;
      const r = 10;
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + w - r);
      ctx.quadraticCurveTo(x + w, y + w, x + w - r, y + w);
      ctx.lineTo(x + r, y + w);
      ctx.quadraticCurveTo(x, y + w, x, y + w - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
      ctx.fill();
    }
  }

  const sunPool = ctx.createRadialGradient(480, 380, 30, 500, 440, 420);
  sunPool.addColorStop(0, 'rgba(255, 244, 214, 0.50)');
  sunPool.addColorStop(0.55, 'rgba(255, 233, 190, 0.18)');
  sunPool.addColorStop(1, 'rgba(255, 233, 190, 0)');
  ctx.fillStyle = sunPool;
  ctx.fillRect(0, 0, 1024, 1024);

  const edgeShade = ctx.createRadialGradient(512, 480, 260, 512, 512, 720);
  edgeShade.addColorStop(0, 'rgba(92, 72, 54, 0)');
  edgeShade.addColorStop(1, 'rgba(92, 72, 54, 0.24)');
  ctx.fillStyle = edgeShade;
  ctx.fillRect(0, 0, 1024, 1024);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSoftRadialTexture(
  innerRgba: string,
  midRgba: string,
  outerRgba: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createRadialGradient(128, 128, 8, 128, 128, 124);
  g.addColorStop(0, innerRgba);
  g.addColorStop(0.5, midRgba);
  g.addColorStop(1, outerRgba);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createLightBeamTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, 'rgba(255, 234, 186, 0.55)');
  g.addColorStop(0.45, 'rgba(255, 224, 165, 0.20)');
  g.addColorStop(1, 'rgba(255, 224, 165, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
