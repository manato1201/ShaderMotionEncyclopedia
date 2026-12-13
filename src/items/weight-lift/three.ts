// 重さの表現(Three.js)
// 大きい箱(重い)と小さい箱(軽い)を、同じ高さ 1.10 まで持ち上げて下ろす。
// on: 重い方は持ち上げ前に高さの 12% 沈み(1.2 × 0.12 = 0.144)、1.8s かけて
//     smootherstep で遅く加速しゆっくり止まる(最高速度 1.10 / 1.8 × 1.875 = 1.15)。
//     軽い方は 3% だけ沈み(0.55 × 0.03 = 0.0165)、0.8s の easeOutCubic で
//     素早く上がる(最高速度 1.10 / 0.8 × 3 = 4.13)。到達は軽い 1.6s・重い 3.0s。
// off: どちらも同じ時刻・同じ smoothstep(0.6s から 1.6s で上昇、2.2s 到達、沈みなし)。
// 6 秒ループで、頭と尻はどちらも「床の上・沈みなし」で一致する。

/** 持ち上げ高さ(箱の底が床から離れる距離) */
export const LIFT_HEIGHT = 1.1;
/** 箱の一辺。重い方は大きく、軽い方は小さい */
export const HEAVY_SIZE = 1.2;
export const LIGHT_SIZE = 0.55;
/** 持ち上げ前の沈みの割合(高さに対する縦の縮み) */
export const HEAVY_SINK_RATIO = 0.12;
export const LIGHT_SINK_RATIO = 0.03;

export type LiftState = {
  /** 床からの持ち上げ量 */
  y: number;
  /** 縦の縮み率(1 で元の高さ。底を床に付けたまま縮める) */
  squash: number;
};

const seg = (t: number, a: number, b: number): number =>
  Math.min(1, Math.max(0, (t - a) / (b - a)));
const smooth = (u: number): number => u * u * (3 - 2 * u);
const smoother = (u: number): number => u * u * u * (u * (u * 6 - 15) + 10);
const easeOutCubic = (u: number): number => 1 - Math.pow(1 - u, 3);
const easeInCubic = (u: number): number => u * u * u;

/** 沈み込んでから戻る山。a で沈み始め、b で最も沈み、c で元の高さに戻る */
const sinkPulse = (t: number, a: number, b: number, c: number): number =>
  smooth(seg(t, a, b)) - smooth(seg(t, b, c));

/** 時刻 t(秒)の重い箱と軽い箱の状態。on で重さの演技を入れる */
export function weightLift(
  t: number,
  on: boolean,
): { heavy: LiftState; light: LiftState } {
  const x = ((t % 6) + 6) % 6;
  if (!on) {
    const y =
      LIFT_HEIGHT * (smooth(seg(x, 0.6, 2.2)) - smooth(seg(x, 3.6, 5.2)));
    return { heavy: { y, squash: 1 }, light: { y, squash: 1 } };
  }
  const heavy: LiftState = {
    // 1.2s から 1.8s で上昇し 3.0s 到達。3.6s から 1.6s でゆっくり下りる
    y: LIFT_HEIGHT * (smoother(seg(x, 1.2, 3.0)) - smoother(seg(x, 3.6, 5.2))),
    // 持ち上げ前に 12% 沈み、着地でも 8% 沈んで 6.0s までに戻る
    squash:
      1 -
      HEAVY_SINK_RATIO * sinkPulse(x, 0.6, 1.2, 1.9) -
      0.08 * sinkPulse(x, 5.2, 5.45, 6.0),
  };
  const light: LiftState = {
    // 0.8s から 0.8s で素早く上昇し 1.6s 到達。下りは加速して 4.2s に着地
    y:
      LIFT_HEIGHT *
      (easeOutCubic(seg(x, 0.8, 1.6)) - easeInCubic(seg(x, 3.6, 4.2))),
    // 持ち上げ前の沈みは 3% だけ。着地の沈みも 6% と浅く、すぐ戻る
    squash:
      1 -
      LIGHT_SINK_RATIO * sinkPulse(x, 0.6, 0.8, 1.1) -
      0.06 * sinkPulse(x, 4.2, 4.35, 4.8),
  };
  return { heavy, light };
}
