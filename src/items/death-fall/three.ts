// 倒れるモーション(Three.js)
// ループ 6 秒: 待機(0〜1s)→ 加速して倒れる(1〜1.9s)→ 着地で跳ねて静止(1.9〜4.2s)→ 起き上がる(4.2〜5.4s)。
// 時刻 t だけの式なのでシークしても同じ姿になる。
export const LOOP = 6;
export const FALL_DEG = 88;

const clamp01 = (x: number): number => Math.min(1, Math.max(0, x));

export type FallPose = { angleDeg: number; state: string };

/** 時刻 t の倒れ角度。on=false は瞬間に切り替わる比較用の形 */
export function poseAt(t: number, on: boolean): FallPose {
  const tt = ((t % LOOP) + LOOP) % LOOP;
  if (!on) {
    return tt >= 1 && tt < 4.2
      ? { angleDeg: FALL_DEG, state: "倒れた姿(瞬間切替)" }
      : { angleDeg: 0, state: "立っている" };
  }
  if (tt < 1) return { angleDeg: 0, state: "立っている" };
  if (tt < 1.9) {
    const u = (tt - 1) / 0.9;
    return { angleDeg: FALL_DEG * u * u, state: "加速して倒れる" };
  }
  if (tt < 4.2) {
    const u = tt - 1.9;
    const bounce = 9 * Math.exp(-2.6 * u) * Math.sin(u * 13);
    return { angleDeg: FALL_DEG - Math.max(0, bounce), state: u < 0.7 ? "着地で跳ねる" : "倒れたまま静止" };
  }
  if (tt < 5.4) {
    const u = clamp01((tt - 4.2) / 1.2);
    const e = u * u * (3 - 2 * u);
    return { angleDeg: FALL_DEG * (1 - e), state: "起き上がる" };
  }
  return { angleDeg: 0, state: "立っている" };
}

/** 打撃の弾(右から胸へ)。見えないときは null */
export function projectileAt(t: number): { x: number; y: number } | null {
  const tt = ((t % LOOP) + LOOP) % LOOP;
  if (tt < 0.72 || tt > 1.02) return null;
  const u = (tt - 0.72) / 0.3;
  return { x: 2.4 - 2.35 * u, y: 1.25 };
}
