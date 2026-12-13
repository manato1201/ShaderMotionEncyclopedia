// 転がる球(Three.js)
// 滑らずに転がる条件は「回転角 = 進んだ距離 / 半径」。位置が x(t) なら回転角は x(t)/r で、
// 接触点の瞬間の速さは 0 になる。半径 0.32・振幅 1.3・周期 6 秒なら最大の速さは約 1.36。
export type RollingBall = {
  /** 半径 r */
  radius: number;
  /** 往復の振幅 */
  amp: number;
  /** ループ秒数(= 往復の周期) */
  loop: number;
};

/** 時刻 t の位置・速さ・回転角。rolling = false なら滑る(回転しない) */
export function rollingAt(
  t: number,
  b: RollingBall,
  rolling = true,
): { x: number; v: number; angle: number } {
  const w = (2 * Math.PI) / b.loop;
  const x = b.amp * Math.sin(w * t);
  return {
    x,
    v: b.amp * w * Math.cos(w * t),
    angle: rolling ? -x / b.radius : 0, // +X へ進むときは時計回り(-Z 軸まわり)
  };
}
