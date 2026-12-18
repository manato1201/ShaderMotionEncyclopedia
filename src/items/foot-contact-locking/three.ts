/* 接地固定(フットロック)(Three.js)
   接地中の足をベルトと同じ速度で後退させる芯。デモの人物とトレッドミルは demo.ts が組む。 */

export const LOOP = 4;
export const BELT_SPEED = 0.73; // m/s
export const STRIDE = 0.85; // m
export const STANCE_RATIO = 0.58;

export type FootState = { x: number; lift: number; grounded: boolean };

/** 歩行周期 cyc(0..1)での足の前後位置 x と持ち上げ量。on=false は後退が足りず滑る */
export function footState(cyc: number, on: boolean): FootState {
  const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
  if (cyc < STANCE_RATIO) {
    const k = cyc / STANCE_RATIO;
    const locked = lerp(STRIDE / 2, -STRIDE / 2, k);
    const sliding = lerp(STRIDE / 2, -STRIDE / 2, k * k * 0.55 + k * 0.2);
    return { x: on ? locked : sliding, lift: 0, grounded: true };
  }
  const k = (cyc - STANCE_RATIO) / (1 - STANCE_RATIO);
  const from = on ? -STRIDE / 2 : lerp(STRIDE / 2, -STRIDE / 2, 0.75);
  return { x: lerp(from, STRIDE / 2, k * k * (3 - 2 * k)), lift: Math.sin(k * Math.PI) * 0.24, grounded: false };
}
