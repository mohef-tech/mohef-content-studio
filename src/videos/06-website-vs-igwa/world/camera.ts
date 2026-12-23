export type V3 = [number, number, number];

export interface CamKey {
  f: number;
  target: V3;
  zoom: number;
  az: number;
  el: number;
}

export interface CamPose {
  pos: V3;
  target: V3;
  zoom: number;
}

export const CAM_DIST = 24;

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export function camPose(keys: CamKey[], frame: number): CamPose {
  let a = keys[0];
  let b = keys[0];
  let t = 0;
  if (frame >= keys[keys.length - 1].f) {
    a = b = keys[keys.length - 1];
  } else {
    for (let i = 0; i < keys.length - 1; i++) {
      if (frame >= keys[i].f && frame < keys[i + 1].f) {
        a = keys[i];
        b = keys[i + 1];
        t = ease((frame - a.f) / (b.f - a.f));
        break;
      }
    }
  }
  const target: V3 = [
    mix(a.target[0], b.target[0], t),
    mix(a.target[1], b.target[1], t),
    mix(a.target[2], b.target[2], t),
  ];
  const az = mix(a.az, b.az, t);
  const el = mix(a.el, b.el, t);
  const pos: V3 = [
    target[0] + CAM_DIST * Math.cos(el) * Math.sin(az),
    target[1] + CAM_DIST * Math.sin(el),
    target[2] + CAM_DIST * Math.cos(el) * Math.cos(az),
  ];
  return { pos, target, zoom: mix(a.zoom, b.zoom, t) };
}
