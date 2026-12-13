// 姿勢で止める(Three.js)
// 4 つの姿勢(角度)を、0.5 秒で移って 1 秒止める配分で巡る。off は止めずに同じ角度の間を流れ続ける。
export const LOOP = 6;
export const POSES = [-50, 10, 55, -15];
const smooth = (x: number) => { const v = Math.min(1, Math.max(0, x)); return v * v * (3 - 2 * v); };

/** 時刻 t の腕の角度(度)。姿勢 i は [i*1.5, i*1.5+1.0) の間止まり、続く 0.5 秒で次へ移る */
export function angleAt(t: number, on: boolean): number {
  const ph = (((t % LOOP) + LOOP) % LOOP);
  const seg = Math.floor(ph / 1.5) % 4;
  const local = ph - seg * 1.5;
  const a = POSES[seg]!, b = POSES[(seg + 1) % 4]!;
  if (!on) return a + (b - a) * smooth(local / 1.5);
  if (local < 1.0) return a;
  return a + (b - a) * smooth((local - 1.0) / 0.5);
}

/** 止まっている最中かどうかと、姿勢の番号 */
export function holdState(t: number): { pose: number; holding: boolean } {
  const ph = (((t % LOOP) + LOOP) % LOOP);
  const seg = Math.floor(ph / 1.5) % 4;
  return { pose: seg, holding: ph - seg * 1.5 < 1.0 };
}
