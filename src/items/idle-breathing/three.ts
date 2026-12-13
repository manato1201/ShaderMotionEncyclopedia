// 待機中の呼吸(Three.js)
// 吸う 1.6 秒・吐く 2.4 秒の非対称な周期。胸の膨らみ 0..1 を返す。
export const LOOP = 4;

/** 呼吸の膨らみ(0=吐き終わり、1=吸い終わり)。on=false は 0 */
export function breathAt(t: number, on: boolean): number {
  if (!on) return 0;
  const ph = (((t % LOOP) + LOOP) % LOOP);
  const s = (x: number) => { const v = Math.min(1, Math.max(0, x)); return v * v * (3 - 2 * v); };
  if (ph < 1.6) return s(ph / 1.6);
  return 1 - s((ph - 1.6) / 2.4);
}
