// 独楽の歳差(Three.js)
// 傾いた独楽の軸は、傾きを保ったまま歳差で円を描く。自転が速いほど歳差はゆっくりになる。
// ここでは自転 3 回転/秒、歳差 1 回転/6 秒、章動 ±2°(6 秒で 3 周期)と見やすい尺に落とす。
export type SpinningTop = {
  /** 軸の傾き(度) */
  tiltDeg: number;
  /** 自転(回転/秒) */
  spinRev: number;
  /** ループ秒数(= 歳差 1 回転) */
  loop: number;
};

/** 時刻 t の歳差・章動込みの傾き・自転の角度(ラジアン)。precess = false なら軸を固定する */
export function topAngles(
  t: number,
  p: SpinningTop,
  precess = true,
): { precession: number; tilt: number; spin: number } {
  const tilt = (p.tiltDeg * Math.PI) / 180;
  const nutation = ((2 * Math.PI) / 180) * Math.sin((2 * Math.PI * 3 * t) / p.loop);
  return {
    precession: precess ? (2 * Math.PI * t) / p.loop : 0,
    tilt: tilt + (precess ? nutation : 0),
    spin: 2 * Math.PI * p.spinRev * t,
  };
}
