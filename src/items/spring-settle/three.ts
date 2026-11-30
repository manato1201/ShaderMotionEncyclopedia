// ばねで止まる(Three.js)
// 減衰ばねの段階応答(0 から 1 へ)を解析解で書く。時間 t だけで値が決まるので、シークしても同じ姿になる。
//   ω = 2π · f、ωd = ω · √(1 − ζ²)
//   s(t) = 1 − e^(−ζωt) · (cos ωd·t + (ζω / ωd) · sin ωd·t)
// 減衰比 ζ が小さいほど行き過ぎて揺れ、行き過ぎの量は exp(−πζ / √(1 − ζ²))。
import * as THREE from "three";

/** 減衰ばねの段階応答(0 → 1)。freq: 固有振動数 [Hz]、damping: 減衰比 ζ(0 < ζ < 1) */
export function springStep(t: number, freq: number, damping: number): number {
  if (t <= 0) return 0;
  const w = 2 * Math.PI * freq;
  const wd = w * Math.sqrt(1 - damping * damping);
  const e = Math.exp(-damping * w * t);
  return 1 - e * (Math.cos(wd * t) + ((damping * w) / wd) * Math.sin(wd * t));
}

/** 行き過ぎの割合(最初の山) */
export function overshoot(damping: number): number {
  return Math.exp((-Math.PI * damping) / Math.sqrt(1 - damping * damping));
}

export type Drop = {
  /** 止まる位置の高さ */
  rest: number;
  /** 落とし始める高さの差 */
  height: number;
  freq: number;
  damping: number;
};

const inOutCubic = (x: number) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const outCubic = (x: number) => 1 - Math.pow(1 - x, 3);
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** 6 秒のループの「止まる位置への近づき具合」(0 = 上、1 = 止まる位置)。
    0.6s から落ち始め、5.0〜5.8s でイージングで上へ戻す(ループの頭と尻で一致する) */
export function settle(t: number, d: Drop, useSpring: boolean): number {
  const x = ((t % 6) + 6) % 6;
  const back = inOutCubic(clamp01((x - 5.0) / 0.8));
  const fall = useSpring
    ? springStep(x - 0.6, d.freq, d.damping)
    : outCubic(clamp01((x - 0.6) / 1.1));
  return fall * (1 - back);
}

/** 物を置く: 高さと、同じばねで回す向き(Y 回転 −90° → 0°) */
export function applySettle(obj: THREE.Object3D, d: Drop, s: number): void {
  obj.position.y = d.rest + d.height * (1 - s);
  obj.rotation.y = THREE.MathUtils.degToRad(-90) * (1 - s);
}
