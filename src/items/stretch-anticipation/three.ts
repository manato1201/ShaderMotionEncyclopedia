// 予備動作と伸縮(Three.js)
// ため(0〜0.6s で沈む)→ 跳躍(0.6〜1.8s、放物線)→ 着地の潰れ(1.8〜2.2s)→ 休み(2.2〜4s)。
export const LOOP = 4;
const smooth = (x: number) => { const v = Math.min(1, Math.max(0, x)); return v * v * (3 - 2 * v); };

export type JumpState = { y: number; scaleY: number; phase: string };

export function jumpAt(t: number, on: boolean): JumpState {
  const ph = (((t % LOOP) + LOOP) % LOOP);
  if (ph < 0.6) {
    const u = smooth(ph / 0.6);
    return { y: 0, scaleY: on ? 1 - 0.28 * u : 1, phase: "ため" };
  }
  if (ph < 1.8) {
    const u = (ph - 0.6) / 1.2;
    const y = 1.1 * 4 * u * (1 - u);
    const speed = Math.abs(1 - 2 * u); // 上昇・下降で大きく、頂点で 0
    /* ため終わりの 0.72 から跳び始めの伸びへ 0.18 秒でつなぐ(瞬間的な跳びを避ける) */
    const release = 0.53 * Math.max(0, 1 - u / 0.15);
    return { y, scaleY: on ? 1 + 0.25 * speed - release : 1, phase: u < 0.5 ? "上昇" : "下降" };
  }
  if (ph < 2.2) {
    const u = (ph - 1.8) / 0.4;
    const squash = Math.sin(Math.PI * u);
    /* 着地直後は跳んでいる間の伸び 1.25 から潰れへつなぐ */
    const carry = 0.25 * Math.max(0, 1 - u / 0.25);
    return { y: 0, scaleY: on ? 1 - 0.3 * squash + carry : 1, phase: "着地" };
  }
  return { y: 0, scaleY: 1, phase: "休み" };
}
