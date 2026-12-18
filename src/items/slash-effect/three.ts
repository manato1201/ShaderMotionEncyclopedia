
// スラッシュエフェクト(Three.js)
// 振りかぶり(0〜0.9s)→振り下ろし(0.9〜1.25s)→残光と回復(1.25〜3s)。
// 軌跡の明るさは振りの速さに比例し、当たった時刻(1.15s)から火花が散る。off は軌跡なし。
export const SLASH = { loop: 3, swingStart: 0.9, swingEnd: 1.25, hitAt: 1.15 } as const;
export type SlashState = {
  arm: number; arc: number; arcScale: number; sparkAge: number; label: string;
};
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (x: number) => { const t = clamp01(x); return t * t * (3 - 2 * t); };

export function slashState(t: number, on: boolean): SlashState {
  const tt = ((t % SLASH.loop) + SLASH.loop) % SLASH.loop;
  let arm: number;
  let label: string;
  if (tt < SLASH.swingStart) {
    arm = -0.3 - smooth(tt / SLASH.swingStart) * 2.2;
    label = "振りかぶり";
  } else if (tt < SLASH.swingEnd) {
    const u = (tt - SLASH.swingStart) / (SLASH.swingEnd - SLASH.swingStart);
    arm = -2.5 + (u * u) * 3.1;
    label = "振り下ろし";
  } else {
    arm = 0.6 - smooth((tt - SLASH.swingEnd) / 1.2) * 0.9;
    label = "回復";
  }
  const arcAge = tt - SLASH.swingStart;
  const arc = on && arcAge >= 0 && arcAge < 0.8
    ? Math.sin(clamp01(arcAge / 0.8) * Math.PI) : 0;
  return {
    arm,
    arc,
    arcScale: 0.7 + clamp01(arcAge / 0.45) * 0.45,
    sparkAge: tt - SLASH.hitAt,
    label,
  };
}
