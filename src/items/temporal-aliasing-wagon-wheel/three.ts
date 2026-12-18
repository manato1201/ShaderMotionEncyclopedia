/* 車輪の逆回転(時間的エイリアシング, Three.js)
   スポークが 1 フレームでスポーク間隔よりわずかに少なく進むと、
   車輪は逆回転して見える。ちょうど間隔分なら止まって見える。 */

export const WAGON_LOOP = 10;
export const SPOKES = 8;
export const FPS = 24;

/** 時刻 t での実際の回転角 [rad]。回転数は徐々に上がって戻る */
export function wheelAngle(t: number): number {
  // 回転速度 [rev/s] は 0.6 → 3.4 → 0.6 と変わる。その積分を解析的に書く
  const w = (2 * Math.PI) / WAGON_LOOP;
  const revs = 2.0 * t - (1.4 / w) * Math.sin(w * t);
  return revs * Math.PI * 2;
}

/** 実際の回転数 [rpm] */
export function actualRpm(t: number): number {
  const w = (2 * Math.PI) / WAGON_LOOP;
  return (2.0 - 1.4 * Math.cos(w * t)) * 60;
}

/** フレーム標本化で見える回転数 [rpm]。スポークの対称性で折り返す */
export function apparentRpm(t: number): number {
  const revPerFrame = actualRpm(t) / 60 / FPS;
  const spokeStep = 1 / SPOKES;
  const folded = revPerFrame - Math.round(revPerFrame / spokeStep) * spokeStep;
  return folded * FPS * 60;
}
