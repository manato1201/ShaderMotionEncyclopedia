
// 乗り越え(Three.js)。時刻 t だけから姿勢が決まる状態関数。
export const MANTLING_LOOP = 8;
export type MantleState = { x: number; y: number; lean: number; arm: number; elbow: number; legL: number; legR: number; kneeL: number; kneeR: number; phase: string; dir: number };
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const seg = (u: number, a: number, b: number) => { const s = clamp01((u - a) / (b - a)); return s * s * (3 - 2 * s); };
const keys = (u: number, ks: [number, number][]) => {
  for (let i = 1; i < ks.length; i++) {
    const [t1, v1] = ks[i]!; const [t0, v0] = ks[i - 1]!;
    if (u <= t1) { const s = seg(u, t0, t1); return v0 + (v1 - v0) * s; }
  }
  return ks[ks.length - 1]![1];
};
export function mantleState(t: number, on: boolean): MantleState {
  const tt = ((t % MANTLING_LOOP) + MANTLING_LOOP) % MANTLING_LOOP;
  const dir = tt < 4 ? 1 : -1;
  const u = (tt % 4) / 4;
  if (!on) {
    const jumpU = clamp01((u - 0.25) / 0.5);
    return { x: -1.7 + 3.4 * u, y: 1.25 * Math.sin(Math.PI * jumpU), lean: 12 * Math.sin(Math.PI * jumpU),
      arm: -25, elbow: 10, legL: 30 * Math.sin(Math.PI * jumpU), legR: -20 * Math.sin(Math.PI * jumpU),
      kneeL: 50 * Math.sin(Math.PI * jumpU), kneeR: 30 * Math.sin(Math.PI * jumpU), phase: "跳躍", dir };
  }
  const x = keys(u, [[0, -1.7], [0.3, -0.62], [0.55, -0.22], [0.8, 0.62], [1, 1.7]]);
  const y = keys(u, [[0, 0], [0.3, 0], [0.55, 0.62], [0.72, 0.55], [0.88, 0], [1, 0]]);
  const reach = seg(u, 0.2, 0.38) * (1 - seg(u, 0.68, 0.88));
  const kneeUp = seg(u, 0.42, 0.6) * (1 - seg(u, 0.74, 0.9));
  const walk = Math.sin(u * Math.PI * 6) * 22 * (1 - seg(u, 0.25, 0.4)) + Math.sin(u * Math.PI * 6) * 22 * seg(u, 0.85, 0.95);
  const phase = u < 0.3 ? "接近" : u < 0.45 ? "手をつく" : u < 0.65 ? "膝を上げる" : u < 0.85 ? "乗り越える" : "着地";
  return { x, y, lean: 8 + reach * 26, arm: reach * 72 + walk * 0.4, elbow: reach * 18,
    legL: walk + kneeUp * 85, legR: -walk + kneeUp * 15, kneeL: kneeUp * 95 + Math.max(0, -walk), kneeR: kneeUp * 25 + Math.max(0, walk), phase, dir };
}
