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

function toSrgbTex(c: HTMLCanvasElement, rx = 1, ry = 1): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  if (rx !== 1 || ry !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(rx, ry);
  }
  return tex;
}

function toLinearTex(c: HTMLCanvasElement, rx = 1, ry = 1): THREE.CanvasTexture {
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

export interface CarpetTextureSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  dispose: () => void;
}

export function makeSafCarpetTextures(rx = 6, ry = 7): CarpetTextureSet {
  const [c, ctx] = createCanvas(512, 512);
  const [bc, bCtx] = createCanvas(256, 256);

  ctx.fillStyle = '#0F5D46';
  ctx.fillRect(0, 0, 512, 512);

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#0C4F3B');
  grad.addColorStop(0.16, '#11644B');
  grad.addColorStop(0.84, '#0F5B44');
  grad.addColorStop(1, '#0C4D3A');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  const rand = seededRand(409);
  for (let i = 0; i < 6200; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    ctx.fillStyle = i % 2 === 0 ? '#187559' : '#0A4332';
    ctx.globalAlpha = 0.08 + rand() * 0.08;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;

  // Crisp horizontal saf alignment border band near top of each tile
  ctx.fillStyle = '#0A3E2E';
  ctx.fillRect(0, 0, 512, 58);
  ctx.fillStyle = '#E3CA90';
  ctx.fillRect(0, 4, 512, 6);
  ctx.fillRect(0, 48, 512, 5);

  // Subtle geometric diamond chain inside saf band
  ctx.strokeStyle = 'rgba(227, 202, 144, 0.72)';
  ctx.lineWidth = 2.5;
  for (let x = 16; x < 512; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 16);
    ctx.lineTo(x + 12, 29);
    ctx.lineTo(x, 42);
    ctx.lineTo(x - 12, 29);
    ctx.closePath();
    ctx.stroke();
  }

  // Subtle prayer arch crest motif centered in each saf slot
  ctx.strokeStyle = 'rgba(227, 202, 144, 0.24)';
  ctx.lineWidth = 3;
  [128, 384].forEach((cx) => {
    ctx.beginPath();
    ctx.moveTo(cx - 88, 496);
    ctx.lineTo(cx - 88, 168);
    ctx.quadraticCurveTo(cx - 88, 108, cx, 78);
    ctx.quadraticCurveTo(cx + 88, 108, cx + 88, 168);
    ctx.lineTo(cx + 88, 496);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(227, 202, 144, 0.14)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 72, 486);
    ctx.lineTo(cx - 72, 174);
    ctx.quadraticCurveTo(cx - 72, 124, cx, 98);
    ctx.quadraticCurveTo(cx + 72, 124, cx + 72, 174);
    ctx.lineTo(cx + 72, 486);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(227, 202, 144, 0.24)';
    ctx.lineWidth = 3;
  });

  // Woven bump texture
  bCtx.fillStyle = 'rgb(128,128,128)';
  bCtx.fillRect(0, 0, 256, 256);
  const bRand = seededRand(811);
  for (let i = 0; i < 4800; i++) {
    const v = 104 + Math.round(bRand() * 48);
    bCtx.fillStyle = `rgb(${v},${v},${v})`;
    bCtx.fillRect(bRand() * 256, bRand() * 256, 2, 2);
  }
  bCtx.fillStyle = 'rgb(154,154,154)';
  bCtx.fillRect(0, 2, 256, 24);

  const map = toSrgbTex(c, rx, ry);
  const bumpMap = toLinearTex(bc, rx, ry);
  return {
    map,
    bumpMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
    },
  };
}

export function makeMarbleTileTexture(rx = 6, ry = 6): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(512, 512);
  ctx.fillStyle = '#EFE9DC';
  ctx.fillRect(0, 0, 512, 512);

  const rand = seededRand(317);
  for (let i = 0; i < 24; i++) {
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(186, 175, 155, 0.22)' : 'rgba(255, 255, 255, 0.34)';
    ctx.lineWidth = 1.2 + rand() * 2.5;
    ctx.beginPath();
    let x = rand() * 512;
    let y = rand() * 512;
    ctx.moveTo(x, y);
    for (let s = 0; s < 5; s++) {
      x += (rand() - 0.3) * 90;
      y += (rand() - 0.5) * 65;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  for (let i = 0; i < 1200; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#FFFFFF' : '#CFC5B2';
    ctx.globalAlpha = 0.06;
    ctx.fillRect(rand() * 512, rand() * 512, 2, 2);
  }
  ctx.globalAlpha = 1;

  ctx.strokeStyle = 'rgba(180, 168, 148, 0.55)';
  ctx.lineWidth = 3;
  ctx.strokeRect(1.5, 1.5, 509, 509);
  ctx.beginPath();
  ctx.moveTo(256, 0);
  ctx.lineTo(256, 512);
  ctx.moveTo(0, 256);
  ctx.lineTo(512, 256);
  ctx.stroke();

  return toSrgbTex(c, rx, ry);
}

export function makeIvoryPlasterTexture(baseHex = '#F4EFE5', rx = 4, ry = 2): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(512, 512);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  const rand = seededRand(613);
  for (let i = 0; i < 2200; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#FFFFFF' : '#C8BFA8';
    ctx.globalAlpha = 0.03 + rand() * 0.025;
    ctx.fillRect(rand() * 512, rand() * 512, 2, 2);
  }
  ctx.globalAlpha = 1;
  return toSrgbTex(c, rx, ry);
}

export function makeMihrabPatternTexture(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(512, 512);
  ctx.fillStyle = '#ECE4D4';
  ctx.fillRect(0, 0, 512, 512);

  const step = 64;
  ctx.strokeStyle = 'rgba(186, 152, 82, 0.34)';
  ctx.lineWidth = 2;

  for (let y = 0; y <= 512; y += step) {
    for (let x = 0; x <= 512; x += step) {
      // Clean geometric 8-point star lattice
      ctx.strokeRect(x - 16, y - 16, 32, 32);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.PI / 4);
      ctx.strokeRect(-16, -16, 32, 32);
      ctx.restore();
    }
  }

  ctx.strokeStyle = 'rgba(186, 152, 82, 0.52)';
  ctx.lineWidth = 6;
  ctx.strokeRect(18, 18, 476, 476);
  ctx.lineWidth = 2;
  ctx.strokeRect(30, 30, 452, 452);

  return toSrgbTex(c, 1, 2);
}

export function makeTeakWoodTexture(rx = 2, ry = 2): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(512, 512);
  ctx.fillStyle = '#7C5230';
  ctx.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 512; y += 2) {
    const wave = Math.sin(y * 0.035) * 9 + Math.sin(y * 0.13) * 3;
    const tone = Math.round(Math.sin((y + wave) * 0.065) * 14);
    ctx.fillStyle = `rgb(${126 + tone}, ${83 + Math.round(tone * 0.7)}, ${49 + Math.round(tone * 0.5)})`;
    ctx.globalAlpha = 0.42;
    ctx.fillRect(0, y, 512, 2);
  }
  ctx.globalAlpha = 0.14;
  ctx.fillStyle = '#3F2411';
  for (let i = 0; i < 40; i++) {
    ctx.fillRect(0, (i * 19) % 512, 512, 1);
  }
  ctx.globalAlpha = 1;
  return toSrgbTex(c, rx, ry);
}

export function makeWindowDaylightTexture(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256, 512);
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, '#D7ECFB');
  grad.addColorStop(0.45, '#EDF6FC');
  grad.addColorStop(0.85, '#FAF8F1');
  grad.addColorStop(1.0, '#F3EEDF');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 512);
  return toSrgbTex(c);
}

export function makeSoftCornerAoTexture(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(64, 256);
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0.0, 'rgba(32, 26, 18, 0.24)');
  grad.addColorStop(0.35, 'rgba(32, 26, 18, 0.09)');
  grad.addColorStop(1.0, 'rgba(32, 26, 18, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 256);
  return toSrgbTex(c);
}
