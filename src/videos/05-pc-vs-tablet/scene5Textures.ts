import * as THREE from 'three';
import { PALETTE } from './constants';

const DISPLAY = '"DIN Condensed Bold", "DIN Condensed", "Avenir Next Condensed", Arial, sans-serif';
const BODY = '"Avenir Next", "Helvetica Neue", Arial, sans-serif';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!];
}

function finalize(c: HTMLCanvasElement): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function roundRect(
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

export function makeCommentPanelTexture(
  activeChoice: 'none' | 'pc' | 'tab' | 'both',
  typedPrompt: string,
  cursorOn: boolean
): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(880, 560);
  ctx.fillStyle = PALETTE.screenLight;
  ctx.fillRect(0, 0, 880, 560);

  ctx.fillStyle = PALETTE.slateDeep;
  ctx.fillRect(0, 0, 880, 82);

  ctx.fillStyle = PALETTE.accentBright;
  ctx.fillRect(0, 82, 880, 6);

  ctx.fillStyle = PALETTE.white;
  ctx.font = `700 38px ${DISPLAY}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('TULIS DI KOMENTAR', 34, 42);

  ctx.fillStyle = PALETTE.aluminumLight;
  ctx.font = `700 22px ${BODY}`;
  ctx.textAlign = 'right';
  ctx.fillText('PILIH + KENDALA', 846, 42);

  const pcSelected = activeChoice === 'pc' || activeChoice === 'both';
  const tabSelected = activeChoice === 'tab' || activeChoice === 'both';

  const drawOption = (
    x: number,
    label: string,
    sub: string,
    selected: boolean,
    isAccent: boolean
  ) => {
    ctx.fillStyle = selected ? (isAccent ? PALETTE.accent : PALETTE.slateDeep) : PALETTE.white;
    roundRect(ctx, x, 118, 392, 164, 16);
    ctx.fill();
    ctx.lineWidth = selected ? 6 : 3;
    ctx.strokeStyle = selected
      ? isAccent
        ? PALETTE.accentBright
        : PALETTE.accent
      : '#CBD5E1';
    ctx.stroke();

    const boxX = x + 28;
    const boxY = 178;
    ctx.fillStyle = selected ? PALETTE.white : PALETTE.screenLight;
    roundRect(ctx, boxX, boxY, 44, 44, 8);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = selected ? PALETTE.white : PALETTE.slateMid;
    ctx.stroke();

    if (selected) {
      ctx.strokeStyle = isAccent ? PALETTE.accent : PALETTE.slateDeep;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(boxX + 10, boxY + 23);
      ctx.lineTo(boxX + 19, boxY + 33);
      ctx.lineTo(boxX + 35, boxY + 13);
      ctx.stroke();
    }

    ctx.fillStyle = selected ? PALETTE.white : PALETTE.slateDeep;
    ctx.font = `700 48px ${DISPLAY}`;
    ctx.textAlign = 'left';
    ctx.fillText(label, x + 90, 184);

    ctx.fillStyle = selected ? '#E2E8F0' : PALETTE.slateMid;
    ctx.font = `700 21px ${BODY}`;
    ctx.fillText(sub, x + 90, 232);
  };

  drawOption(34, 'PC KASIR', 'RAMAI & MODULAR', pcSelected, false);
  drawOption(454, 'TABLET POS', 'RINGKAS & PORTABEL', tabSelected, true);

  ctx.fillStyle = PALETTE.slateMid;
  ctx.font = `700 22px ${BODY}`;
  ctx.textAlign = 'left';
  ctx.fillText('KENDALA TERBESAR DI TEMPATMU:', 36, 322);

  ctx.fillStyle = PALETTE.white;
  roundRect(ctx, 34, 348, 812, 176, 16);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = typedPrompt.length > 0 ? PALETTE.accent : PALETTE.slateMid;
  ctx.stroke();

  const shownText =
    typedPrompt.length > 0 ? typedPrompt : 'Tulis kendala terbesar di komentar...';
  ctx.fillStyle = typedPrompt.length > 0 ? PALETTE.slateDeep : '#94A3B8';
  ctx.font = `700 30px ${BODY}`;
  ctx.textAlign = 'left';
  ctx.fillText(shownText, 62, 422);

  if (cursorOn) {
    const textW = ctx.measureText(typedPrompt.length > 0 ? typedPrompt : '').width;
    const cx = 62 + textW + 6;
    ctx.fillStyle = PALETTE.accent;
    ctx.fillRect(cx, 396, 5, 48);
  }

  ctx.fillStyle = PALETTE.slateMid;
  ctx.font = `600 20px ${BODY}`;
  ctx.fillText('Contoh: lemot, printer putus, kabel berantakan...', 62, 486);

  return finalize(c);
}
