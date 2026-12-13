// マッチカット(Three.js)
// 主役の回転は時間だけで決めて切り替えをまたいで続け、背景だけを入れ替える。
// 形・位置・大きさ・動きがそろっていると、背景が変わっても同じ物として追える。
import * as THREE from "three";

/** ループ秒数 */
export const LOOP = 6;
/** 背景を切り替える時刻(秒) */
export const CUT = 3;
/** 輪の回転の速さ(度/秒) */
export const SPIN_DEG = 60;

/** 時刻 t の輪の回転角(ラジアン)。切り替えの前後で途切れない */
export function ringAngle(t: number): number {
  const x = ((t % LOOP) + LOOP) % LOOP;
  return THREE.MathUtils.degToRad(SPIN_DEG) * x;
}

/** 時刻 t で見せる背景。0 = 前のカット、1 = 次のカット */
export function sceneIndex(t: number): 0 | 1 {
  const x = ((t % LOOP) + LOOP) % LOOP;
  return x < CUT ? 0 : 1;
}
