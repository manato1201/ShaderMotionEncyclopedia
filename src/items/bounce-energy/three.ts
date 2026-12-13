// 弾むたびに低くなる(Three.js)
// 反発係数 e は「跳ね返る速さ / 当たる速さ」の比。速さが e 倍になるので、
// 最高点の高さは e の2乗倍ずつ下がり、飛行時間も e 倍ずつ短くなる。
//   最初の落下: 高さ H0 から自由落下(時間 √(2H0/g))
//   k 回目の弾み: 最高点 Hk = H0·e^(2k)、飛行時間 2·√(2Hk/g)、放物線で上下する
// 弾みは16回で打ち切って静止させ、5.2–6.0秒で元の高さへ滑らかに持ち上げて循環させる
// (持ち上げはループのための演出で、物理の式ではない)。
// 比較の off は周期1.2秒の放物線で、毎回同じ高さ H0 まで弾む。

/** 反発係数 */
export const BOUNCE_RESTITUTION = 0.72;
/** 初めの高さ(球の下端と床の間) */
export const BOUNCE_HEIGHT0 = 1.8;
/** 重力加速度 */
export const BOUNCE_GRAVITY = 9.8;
/** 球の半径 */
export const BOUNCE_RADIUS = 0.22;
/** ループ秒数 */
export const BOUNCE_LOOP = 6;
/** 持ち上げを始める時刻(秒)。ここからループの終わりまでで元の高さへ戻す */
export const BOUNCE_LIFT_START = 5.2;
/** 弾みの打ち切り回数(これ以降は静止) */
export const BOUNCE_MAX = 16;

export type BounceState = {
  /** 球の下端と床の間の高さ */
  height: number;
  /** 何回目の弾みか(最初の落下と持ち上げ中は0) */
  bounce: number;
  /** その回の最高点の高さ */
  apex: number;
};

/** 時刻 t の球の状態。on=false は同じ高さで弾み続ける */
export function bounceState(t: number, on = true): BounceState {
  const e = BOUNCE_RESTITUTION;
  const h0 = BOUNCE_HEIGHT0;
  const g = BOUNCE_GRAVITY;
  const x = ((t % BOUNCE_LOOP) + BOUNCE_LOOP) % BOUNCE_LOOP;

  if (!on) {
    // 周期1.2秒の放物線。t=0 で最高点から落ち始め、6秒で5回着地する
    const period = 1.2;
    const u = ((x + period / 2) % period) / period;
    return {
      height: h0 * 4 * u * (1 - u),
      bounce: Math.floor((x + period / 2) / period + 1e-9),
      apex: h0,
    };
  }

  if (x >= BOUNCE_LIFT_START - 1e-9) {
    // 静止した球を元の高さへ持ち上げる(smoothstep で両端とも速度0)
    const u = (x - BOUNCE_LIFT_START) / (BOUNCE_LOOP - BOUNCE_LIFT_START);
    return { height: h0 * u * u * (3 - 2 * u), bounce: 0, apex: h0 };
  }

  const fallTime = Math.sqrt((2 * h0) / g);
  if (x < fallTime) {
    return { height: h0 - 0.5 * g * x * x, bounce: 0, apex: h0 };
  }

  // 飛行時間を積算して、何回目の弾みの中にいるかを決める
  let elapsed = fallTime;
  let apex = h0;
  for (let k = 1; k <= BOUNCE_MAX; k++) {
    apex *= e * e; // Hk = H0·e^(2k)
    const flight = 2 * Math.sqrt((2 * apex) / g);
    if (x < elapsed + flight) {
      const tau = x - elapsed;
      const v = Math.sqrt(2 * g * apex); // 跳ね上がりの速さ
      return { height: v * tau - 0.5 * g * tau * tau, bounce: k, apex };
    }
    elapsed += flight;
  }
  return { height: 0, bounce: BOUNCE_MAX, apex }; // 弾み終わって静止
}
