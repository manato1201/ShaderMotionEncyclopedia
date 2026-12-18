// 壁ジャンプ(Three.js)
export const LOOP = 6;
export type WallPose = { x: number; y: number; side: number; contact: boolean; hop: number };
/** 1 秒ごとに左右の壁へ接触する。x は cos、跳躍の弧は放物線、高さの包絡は sin */
export function wallPose(t: number, on: boolean): WallPose {
  const x = ((t % LOOP) + LOOP) % LOOP;
  const f = x - Math.floor(x);
  const hop = 4 * f * (1 - f) * 0.35;
  const climb = Math.sin((x / LOOP) * Math.PI) * 1.55;
  return {
    x: on ? -Math.cos(Math.PI * x) * 1.02 : 0,
    y: on ? climb + hop : hop,
    side: Math.cos(Math.PI * x) >= 0 ? -1 : 1,
    contact: f < 0.08 || f > 0.92,
    hop,
  };
}
