import type { V3 } from './camera';

export const SHOP = {
  minX: -1.9,
  maxX: 1.9,
  minZ: -1.9,
  maxZ: 1.1,
  slabH: 0.2,
  wallH: 3.0,
} as const;

export const COUNTER_OFFSET: V3 = [-0.32, SHOP.slabH, 0.07];
export const SHELF_OFFSET: V3 = [0.12, SHOP.slabH, -0.36];
export const KEEPER_POS: V3 = [0.4, SHOP.slabH, -1.25];
export const PARCEL_BASE: V3 = [1.35, 1.215, -1.19];
export const CHAT_ORIGIN: V3 = [0.45, 1.95, -0.4];
export const PHONE_HERO: V3 = [3.15, 2.95, 0.75];
export const ENTRANCE: V3 = [0.45, 0, 1.85];
export const SIDEWALK_Z = 2.75;
export const CURB_Z = 3.9;
