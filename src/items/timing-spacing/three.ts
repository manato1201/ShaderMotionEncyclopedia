// タイミングとスペーシング(Three.js)
// 4 秒で往復。on は easeInOut(両端で詰まり中間で広がる)、off は等速。
export const LOOP = 4;
export const TRAVEL = 2.6; // 移動距離(m)

/** 進行度 0..1(往復の三角波にイージングを掛ける) */
export function progressAt(t: number, on: boolean): number {
  const ph = (((t % LOOP) + LOOP) % LOOP) / LOOP;
  const tri = ph < 0.5 ? ph * 2 : 2 - ph * 2;
  return on ? tri * tri * (3 - 2 * tri) : tri;
}

/** 位置(m)。中央を 0 とする */
export function positionAt(t: number, on: boolean): number {
  return (progressAt(t, on) - 0.5) * TRAVEL;
}

/** 速度 m/s(数値微分) */
export function velocityAt(t: number, on: boolean): number {
  const e = 0.001;
  return (positionAt(t + e, on) - positionAt(t - e, on)) / (2 * e);
}
