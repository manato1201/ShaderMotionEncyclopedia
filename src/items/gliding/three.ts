// 滑空(Three.js)
export const LOOP = 8;
export type GlidePose = { y: number; bank: number; pitch: number; spread: number };
/** 滑空は緩い上下とバンク、落下は大きな上下と前傾 */
export function glidePose(t: number, on: boolean): GlidePose {
  const ph = (((t % LOOP) + LOOP) % LOOP) / LOOP * Math.PI * 2;
  return on
    ? { y: 2.15 + Math.sin(ph * 2) * 0.32, bank: Math.sin(ph * 2) * 0.31, pitch: 0.28, spread: 1 }
    : { y: 1.7 + Math.sin(ph * 2) * 0.95, bank: Math.sin(ph * 4) * 0.12, pitch: 0.95, spread: 0.25 };
}
