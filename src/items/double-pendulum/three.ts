// 二重振り子(Three.js)
// 大振幅の二重振り子はカオスで閉じた式を持たない。ここでは小振幅の二つの振動モードを重ねる:
//   θ1 = 0.50·cos(ω1·t) + 0.28·cos(ω2·t)
//   θ2 = 0.50·cos(ω1·t) − 0.40·cos(ω2·t)   (第二の腕は絶対角度)
// 本来の周波数比は 1 + √2 ≈ 2.41。ループを閉じるため 6 秒で 5 回と 12 回(比 2.4)に丸めてある。
export type DoublePendulum = {
  /** 腕の長さ(2 本とも同じ) */
  arm: number;
  /** ループ秒数 */
  loop: number;
};

/** 時刻 t の二つの腕の絶対角度(ラジアン)。free = false なら関節を固定(θ2 = θ1) */
export function doubleAngles(
  t: number,
  p: DoublePendulum,
  free = true,
): { a1: number; a2: number } {
  const w1 = (2 * Math.PI * 5) / p.loop;
  const w2 = (2 * Math.PI * 12) / p.loop;
  const a1 = 0.5 * Math.cos(w1 * t) + 0.28 * Math.cos(w2 * t);
  const a2 = free ? 0.5 * Math.cos(w1 * t) - 0.4 * Math.cos(w2 * t) : a1;
  return { a1, a2 };
}

/** 支点を原点とした関節と先端の位置 */
export function doublePoints(
  t: number,
  p: DoublePendulum,
  free = true,
): { joint: [number, number]; tip: [number, number] } {
  const { a1, a2 } = doubleAngles(t, p, free);
  const jx = p.arm * Math.sin(a1);
  const jy = -p.arm * Math.cos(a1);
  return {
    joint: [jx, jy],
    tip: [jx + p.arm * Math.sin(a2), jy - p.arm * Math.cos(a2)],
  };
}
