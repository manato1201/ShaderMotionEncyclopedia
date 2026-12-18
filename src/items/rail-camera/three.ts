
// レールカメラ(Three.js)
// 軌道は円弧(半径 5.2→3.4、角度 -35°→35°、高さ 2.6→1.7)。
// 進み具合に easeInOut を掛けて往復するので、8秒で始点に戻る。off は始点で固定。
export const RAIL = { loop: 8, r0: 5.2, r1: 3.4, a0: -35, a1: 35, h0: 2.6, h1: 1.7 } as const;
export type RailState = { u: number; x: number; y: number; z: number; radius: number; angleDeg: number };
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const easeInOut = (x: number) => { const t = clamp01(x); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };

export function railState(t: number, on: boolean): RailState {
  const tt = ((t % RAIL.loop) + RAIL.loop) % RAIL.loop;
  const tri = tt < 4 ? tt / 4 : 1 - (tt - 4) / 4;
  const u = on ? easeInOut(tri) : 0;
  const radius = RAIL.r0 + (RAIL.r1 - RAIL.r0) * u;
  const angleDeg = RAIL.a0 + (RAIL.a1 - RAIL.a0) * u;
  const a = (angleDeg * Math.PI) / 180;
  return {
    u,
    x: Math.sin(a) * radius,
    y: RAIL.h0 + (RAIL.h1 - RAIL.h0) * u,
    z: Math.cos(a) * radius,
    radius,
    angleDeg,
  };
}
