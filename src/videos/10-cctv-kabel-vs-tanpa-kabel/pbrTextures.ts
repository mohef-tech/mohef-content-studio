import * as THREE from 'three';

function createCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!];
}

function seededRand(seedInit: number): () => number {
  let s = seedInit;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function toLinearTexture(c: HTMLCanvasElement, rx = 1, ry = 1): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  tex.anisotropy = 4;
  if (rx !== 1 || ry !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(rx, ry);
  }
  return tex;
}

export interface PbrMapPair {
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  dispose: () => void;
}

export function makeMicroPolymerMaps(): PbrMapPair {
  const [rc, rCtx] = createCanvas(256, 256);
  const [bc, bCtx] = createCanvas(256, 256);
  rCtx.fillStyle = 'rgb(104,104,104)';
  rCtx.fillRect(0, 0, 256, 256);
  bCtx.fillStyle = 'rgb(128,128,128)';
  bCtx.fillRect(0, 0, 256, 256);

  const rand = seededRand(701);
  for (let i = 0; i < 4200; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const sz = 1 + rand() * 1.8;
    const rv = 90 + Math.round(rand() * 32);
    const bv = 114 + Math.round(rand() * 28);
    rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
    rCtx.fillRect(x, y, sz, sz);
    bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bCtx.fillRect(x, y, sz, sz);
  }

  const roughnessMap = toLinearTexture(rc, 2, 2);
  const bumpMap = toLinearTexture(bc, 2, 2);
  return {
    roughnessMap,
    bumpMap,
    dispose: () => {
      roughnessMap.dispose();
      bumpMap.dispose();
    },
  };
}

export function makeBrushedMetalMaps(): PbrMapPair {
  const [rc, rCtx] = createCanvas(256, 256);
  const [bc, bCtx] = createCanvas(256, 256);
  rCtx.fillStyle = 'rgb(74,74,74)';
  rCtx.fillRect(0, 0, 256, 256);
  bCtx.fillStyle = 'rgb(128,128,128)';
  bCtx.fillRect(0, 0, 256, 256);

  const rand = seededRand(919);
  for (let y = 0; y < 256; y++) {
    const streak = 58 + Math.round(rand() * 34);
    const bStreak = 116 + Math.round(rand() * 24);
    rCtx.fillStyle = `rgb(${streak},${streak},${streak})`;
    rCtx.fillRect(0, y, 256, 1);
    bCtx.fillStyle = `rgb(${bStreak},${bStreak},${bStreak})`;
    bCtx.fillRect(0, y, 256, 1);
  }
  for (let i = 0; i < 480; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const w = 18 + rand() * 70;
    const v = 46 + Math.round(rand() * 52);
    rCtx.fillStyle = `rgba(${v},${v},${v},0.35)`;
    rCtx.fillRect(x, y, w, 1);
  }

  const roughnessMap = toLinearTexture(rc, 2, 2);
  const bumpMap = toLinearTexture(bc, 2, 2);
  return {
    roughnessMap,
    bumpMap,
    dispose: () => {
      roughnessMap.dispose();
      bumpMap.dispose();
    },
  };
}

export function makeRubberCableMaps(): PbrMapPair {
  const [rc, rCtx] = createCanvas(256, 256);
  const [bc, bCtx] = createCanvas(256, 256);
  rCtx.fillStyle = 'rgb(198,198,198)';
  rCtx.fillRect(0, 0, 256, 256);
  bCtx.fillStyle = 'rgb(128,128,128)';
  bCtx.fillRect(0, 0, 256, 256);

  const rand = seededRand(1217);
  for (let i = 0; i < 3600; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const rv = 176 + Math.round(rand() * 44);
    const bv = 112 + Math.round(rand() * 32);
    rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
    rCtx.fillRect(x, y, 2, 2);
    bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bCtx.fillRect(x, y, 2, 2);
  }

  const roughnessMap = toLinearTexture(rc, 4, 1);
  const bumpMap = toLinearTexture(bc, 4, 1);
  return {
    roughnessMap,
    bumpMap,
    dispose: () => {
      roughnessMap.dispose();
      bumpMap.dispose();
    },
  };
}

export function makeTileWetRoughnessMap(rx = 5, ry = 6): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(512, 512);
  ctx.fillStyle = 'rgb(64,64,64)';
  ctx.fillRect(0, 0, 512, 512);

  const rand = seededRand(331);
  for (let i = 0; i < 180; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const r = 18 + rand() * 48;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    const v = 42 + Math.round(rand() * 54);
    g.addColorStop(0, `rgba(${v},${v},${v},0.22)`);
    g.addColorStop(1, `rgba(${v},${v},${v},0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = 'rgb(245,245,245)';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 504, 504);
  ctx.beginPath();
  ctx.moveTo(256, 0);
  ctx.lineTo(256, 512);
  ctx.moveTo(0, 256);
  ctx.lineTo(512, 256);
  ctx.stroke();

  return toLinearTexture(c, rx, ry);
}

export function makeCornerAoTexture(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(64, 256);
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0.0, 'rgba(4, 9, 20, 0.56)');
  grad.addColorStop(0.28, 'rgba(6, 13, 28, 0.24)');
  grad.addColorStop(0.68, 'rgba(6, 13, 28, 0.06)');
  grad.addColorStop(1.0, 'rgba(6, 13, 28, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function makeRadialAoTexture(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256, 256);
  const grad = ctx.createRadialGradient(128, 128, 18, 128, 128, 124);
  grad.addColorStop(0.0, 'rgba(4, 9, 20, 0.52)');
  grad.addColorStop(0.48, 'rgba(6, 13, 28, 0.22)');
  grad.addColorStop(1.0, 'rgba(6, 13, 28, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
