// フリーズフレーム(Three.js)
// 動作の進み p(0..1)を時間で写像する。on では頂点(p=0.5)で 2 秒間 p が一定になる。
// ループ 6 秒: しゃがむ(0〜1s)→ 上昇(1〜2s)→ 凍結(2〜4s)→ 落下(4〜5s)→ 戻る(5〜6s)。
// 時刻 t だけの式なのでシークしても同じ姿になる。
export const LOOP = 6;

const clamp01 = (x: number): number => Math.min(1, Math.max(0, x));
const easeInOut = (u: number): number => u * u * (3 - 2 * u);

/** 動作の進み p(0..1)。on=false では止まらずに進む */
export function actionAt(t: number, on: boolean): number {
  const tt = ((t % LOOP) + LOOP) % LOOP;
  if (on) {
    if (tt < 1) return 0.25 * easeInOut(tt);
    if (tt < 2) return 0.25 + 0.25 * easeInOut(tt - 1);
    if (tt < 4) return 0.5;
    if (tt < 5) return 0.5 + 0.3 * easeInOut(tt - 4);
    return 0.8 + 0.2 * easeInOut(tt - 5);
  }
  if (tt < 1) return 0.25 * easeInOut(tt);
  if (tt < 2) return 0.25 + 0.25 * easeInOut(tt - 1);
  if (tt < 3) return 0.5 + 0.3 * easeInOut(tt - 2);
  if (tt < 4) return 0.8 + 0.2 * easeInOut(tt - 3);
  return 1;
}

export type JumpPose = { x: number; y: number; squash: number; lean: number; p: number; frozen: boolean };

/** 時刻 t の姿勢 */
export function poseAt(t: number, on: boolean): JumpPose {
  const tt = ((t % LOOP) + LOOP) % LOOP;
  const p = actionAt(t, on);
  const frozen = on && tt >= 2 && tt < 4;
  // 横移動: 跳躍の間(p 0.2〜0.85)に左から右へ、最後の区間で歩いて戻る
  let x: number;
  const jumpU = clamp01((p - 0.2) / 0.65);
  if (on && tt >= 5) {
    x = 1.4 - 2.8 * easeInOut(tt - 5);
  } else if (!on && tt >= 4) {
    x = 1.4 - 2.8 * easeInOut(clamp01((tt - 4) / 2));
  } else {
    x = -1.4 + 2.8 * easeInOut(jumpU);
  }
  // 高さ: 頂点 p=0.5 で最大の放物線
  const airU = clamp01((p - 0.25) / 0.55);
  const y = p > 0.25 && p < 0.8 ? 1.05 * 4 * airU * (1 - airU) : 0;
  const squash = p < 0.25 ? Math.sin((p / 0.25) * Math.PI) * 0.14 : p >= 0.8 ? Math.sin(((p - 0.8) / 0.2) * Math.PI) * 0.12 : 0;
  const lean = p > 0.25 && p < 0.8 ? -0.28 * Math.cos(airU * Math.PI) : 0;
  return { x, y, squash, lean, p, frozen };
}
