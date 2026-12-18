// パララックススクロール(Three.js)
// 層ごとの移動量はループ 8 秒で繰り返し周期の整数倍になるので、継ぎ目なく回る。
// 遠: 周期 2.4 × 1 周 / 中: 周期 1.6 × 3 周 / 近: 周期 1.2 × 6 周。速さ比は 1:2:3。
// 比較の off は全層とも 4.8(共通の倍数)だけ動く。時刻 t だけの式。
export const LOOP = 8;
export type LayerId = "far" | "mid" | "near";
export const LAYERS: Record<LayerId, { period: number; moveOn: number; moveOff: number }> = {
  far: { period: 2.4, moveOn: 2.4, moveOff: 4.8 },
  mid: { period: 1.6, moveOn: 4.8, moveOff: 4.8 },
  near: { period: 1.2, moveOn: 7.2, moveOff: 4.8 },
};

/** 層の移動量(左へ流れる距離) */
export function offsetAt(layer: LayerId, t: number, on: boolean): number {
  const ph = (((t % LOOP) + LOOP) % LOOP) / LOOP;
  const spec = LAYERS[layer];
  return ph * (on ? spec.moveOn : spec.moveOff);
}

/** 層の速さ(単位/秒) */
export function speedOf(layer: LayerId, on: boolean): number {
  const spec = LAYERS[layer];
  return (on ? spec.moveOn : spec.moveOff) / LOOP;
}
