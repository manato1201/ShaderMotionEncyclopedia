// 波打つバーの列(Three.js)
// i 本目のバーの高さは h = baseHeight + amplitude · sin(2π·t/loop − i·phaseStep)。
// 位相差 phaseStep を本数に比例させる(i 倍する)ことが芯で、山の位置は
// i = (2π·t/loop − π/2) / phaseStep と時間に比例して進む。バー自体は上下するだけなのに、
// 山が列に沿って移動して見える。phaseStep = 0 なら全本がそろって動く(比較の off)。
// t が loop 進むと位相がちょうど 1 周するので、絵は 0〜loop で循環する。
import * as THREE from "three";

export type WaveBars = {
  /** バーの本数 */
  count: number;
  /** 隣との間隔(中心から中心) */
  spacing: number;
  /** 高さの中心 */
  baseHeight: number;
  /** 高さの振れ幅(±) */
  amplitude: number;
  /** 隣との位相差(ラジアン)。2π/10 = 36° なら波長は 10 本 */
  phaseStep: number;
  /** 周期(秒)。この時間で位相が 1 周し、山が波長 1 つ分進む */
  loop: number;
};

export const WAVE_BARS: WaveBars = {
  count: 21,
  spacing: 0.32,
  baseHeight: 1.1,
  amplitude: 0.75,
  phaseStep: (Math.PI * 2) / 10,
  loop: 4,
};

/** i 本目(0 始まり)の位相。on = false では位相差を 0 にして全本そろえる */
export function barPhase(
  cfg: WaveBars,
  i: number,
  t: number,
  on: boolean,
): number {
  const step = on ? cfg.phaseStep : 0;
  return (Math.PI * 2 * t) / cfg.loop - i * step;
}

/** i 本目の高さ。baseHeight ± amplitude の範囲 */
export function barHeight(
  cfg: WaveBars,
  i: number,
  t: number,
  on: boolean,
): number {
  return cfg.baseHeight + cfg.amplitude * Math.sin(barPhase(cfg, i, t, on));
}

/**
 * バーの列を時刻 t の形に置く。
 * bars は「高さ 1・底が y=0」のメッシュの配列で、scale.y に高さを入れる。
 * caps はバーの頭に載せる目印(省略可)で、高さの位置へ移す。
 * 列の中心が x=0 になるよう並べ、底の高さは baseY。
 */
export function applyWaveBars(
  bars: THREE.Object3D[],
  caps: THREE.Object3D[] | null,
  cfg: WaveBars,
  t: number,
  on: boolean,
  baseY = 0,
): void {
  for (let i = 0; i < bars.length; i++) {
    const h = barHeight(cfg, i, t, on);
    const x = (i - (bars.length - 1) / 2) * cfg.spacing;
    const bar = bars[i]!;
    bar.position.set(x, baseY, 0);
    bar.scale.set(1, h, 1);
    const cap = caps?.[i];
    if (cap) cap.position.set(x, baseY + h, 0);
  }
}
