// 中心から広がる時間差(Three.js)
// 全員が同じ上下動をするが、開始の遅れを中心からの距離に比例させる。
//   遅れ = 距離 × 0.45s/単位
//   高さ h = 0.85 · (0.5 − 0.5·cos(2π(t − 遅れ) / 2.4))
// 遅れが距離に比例するので、同じ高さの点が中心を囲む輪になり、山が外へ広がって見える。
// 比較の off は遅れ 0(全員が一斉に動く)。
import * as THREE from "three";

export type RadialStagger = {
  /** 1 辺の個数(9 なら 9×9) */
  grid: number;
  /** 格子の間隔 */
  spacing: number;
  /** 距離 1 単位あたりの遅れ(秒) */
  delayPerUnit: number;
  /** 上下動の振幅(床からの高さの最大) */
  amplitude: number;
  /** 1 周の秒数 */
  loop: number;
};

export const RADIAL_STAGGER: RadialStagger = {
  grid: 9,
  spacing: 0.5,
  delayPerUnit: 0.45,
  amplitude: 0.85,
  loop: 2.4,
};

/** 格子の各点の位置と、中心からの距離 */
export function radialPositions(
  p: RadialStagger = RADIAL_STAGGER,
): { x: number; z: number; dist: number }[] {
  const out: { x: number; z: number; dist: number }[] = [];
  const half = (p.grid - 1) / 2;
  for (let iz = 0; iz < p.grid; iz++) {
    for (let ix = 0; ix < p.grid; ix++) {
      const x = (ix - half) * p.spacing;
      const z = (iz - half) * p.spacing;
      out.push({ x, z, dist: Math.hypot(x, z) });
    }
  }
  return out;
}

/** 中心からの距離に対する遅れ(秒)。距離に比例するのが芯 */
export function delayForDistance(
  dist: number,
  p: RadialStagger = RADIAL_STAGGER,
): number {
  return dist * p.delayPerUnit;
}

/** 時刻 t における、中心から dist の点の高さ。on=false なら遅れなし(一斉) */
export function liftAt(
  t: number,
  dist: number,
  on: boolean,
  p: RadialStagger = RADIAL_STAGGER,
): number {
  const delay = on ? delayForDistance(dist, p) : 0;
  const phase = (t - delay) / p.loop;
  return p.amplitude * (0.5 - 0.5 * Math.cos(2 * Math.PI * phase));
}

/** 格子の各物へ高さを反映する。items の baseY は静止時の y */
export function applyRadialStagger(
  items: { object: THREE.Object3D; dist: number; baseY: number }[],
  t: number,
  on: boolean,
  p: RadialStagger = RADIAL_STAGGER,
): void {
  for (const it of items) {
    it.object.position.y = it.baseY + liftAt(t, it.dist, on, p);
  }
}
