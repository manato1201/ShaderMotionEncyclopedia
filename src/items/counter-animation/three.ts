// カウンターアニメーション(Three.js)
// 4 秒ループ: 2.6 秒かけて 0 → 1,280 を easeOut で数え上げ、残りは到達表示を保つ。
export const LOOP = 4;
export const TARGET = 1280;
export const COUNT_SEC = 2.6;

/** 進行度 0..1 */
export function progressAt(t: number, on: boolean): number {
  if (!on) return 1;
  const ph = (((t % LOOP) + LOOP) % LOOP);
  const u = Math.min(1, ph / COUNT_SEC);
  return 1 - Math.pow(1 - u, 3);
}

/** 表示する数値 */
export function valueAt(t: number, on: boolean): number {
  return Math.round(progressAt(t, on) * TARGET);
}

/** 桁が増えた直後の跳ね(1 が通常) */
export function popAt(t: number, on: boolean): number {
  if (!on) return 1;
  const v = valueAt(t, on);
  const digits = String(v).length;
  // 桁が増える境界(10,100,1000)を過ぎた直後だけ跳ねる
  for (const edge of [10, 100, 1000]) {
    const before = valueAt(t - 0.12, on);
    if (before < edge && v >= edge) return 1.18;
  }
  void digits;
  const ph = (((t % LOOP) + LOOP) % LOOP);
  if (ph > COUNT_SEC && ph < COUNT_SEC + 0.18) return 1.14;
  return 1;
}
