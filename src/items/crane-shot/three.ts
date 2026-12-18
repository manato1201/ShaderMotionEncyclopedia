// クレーンショット(Three.js)
export const LOOP = 10;
const inOutCubic = (x: number) => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
/** 10 秒: 1s 待つ → 4s 上がる → 1s 止まる → 4s 戻る */
export function craneProgress(t: number): number {
  const x = ((t % LOOP) + LOOP) % LOOP;
  if (x < 6) return inOutCubic(clamp01((x - 1) / 4));
  return 1 - inOutCubic(clamp01((x - 6) / 4));
}
export type CranePose = { pos: [number, number, number]; height: number; azimuthDeg: number };
export function cranePose(t: number, on: boolean): CranePose {
  const u = on ? craneProgress(t) : 0;
  const az = (-32 + u * 64) * Math.PI / 180;
  const r = 6.8 + u * 1.2, h = 1.3 + u * 3.9;
  return { pos: [Math.sin(az) * r, h, Math.cos(az) * r], height: h, azimuthDeg: -32 + u * 64 };
}
