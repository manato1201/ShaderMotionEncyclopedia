// 回避ローリング(Three.js)
// ループ 5 秒: 待機 → 右へ一回転(0.6〜2.1s)→ 待機 → 左へ一回転して戻る(2.9〜4.4s)。
// 進み具合 p(0=左、1=右)と回転角は同期する。時刻 t だけの式なのでシークしても同じ姿になる。
export const LOOP = 5;
export const FROM_X = -1.25;
export const DIST = 2.5;

const easeInOut = (u: number): number => u * u * (3 - 2 * u);

export type RollPose = { x: number; angleDeg: number; tuck: number; p: number };

/** 時刻 t の姿勢。on=false は回転なしで横滑りする比較用の形 */
export function poseAt(t: number, on: boolean): RollPose {
  const ph = (((t % LOOP) + LOOP) % LOOP) / LOOP;
  let p: number;
  let tuck = 0;
  if (ph < 0.12) {
    p = 0;
  } else if (ph < 0.42) {
    const u = (ph - 0.12) / 0.3;
    p = easeInOut(u);
    tuck = Math.sin(u * Math.PI);
  } else if (ph < 0.58) {
    p = 1;
  } else if (ph < 0.88) {
    const u = (ph - 0.58) / 0.3;
    p = 1 - easeInOut(u);
    tuck = Math.sin(u * Math.PI);
  } else {
    p = 0;
  }
  return {
    x: FROM_X + DIST * p,
    angleDeg: on ? -360 * p : 0,
    tuck: on ? tuck : 0,
    p,
  };
}

/** 弾の位置(右から左へ、転がりの間に頭上を通る)。見えないときは null */
export function projectileAt(t: number): { x: number; y: number } | null {
  const ph = (((t % LOOP) + LOOP) % LOOP) / LOOP;
  if (ph < 0.1 || ph > 0.46) return null;
  const u = (ph - 0.1) / 0.36;
  return { x: 2.3 - 4.6 * u, y: 1.32 };
}
