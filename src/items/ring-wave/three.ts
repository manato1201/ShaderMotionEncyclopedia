
// リングウェーブ(Three.js)。輪の年齢から半径と濃さが決まる。
export const RING_WAVE_LOOP = 6;
export const RING_COUNT = 6;
export type RingState = { frontRadius: number; pulse: number };
export function ringAge(t: number, i: number): number {
  const cyc = (((t % RING_WAVE_LOOP) + RING_WAVE_LOOP) % RING_WAVE_LOOP) / RING_WAVE_LOOP;
  return ((cyc * 3 + i / RING_COUNT) % 1 + 1) % 1;
}
export function ringRadius(age: number): number { return 0.3 + (1 - Math.pow(1 - age, 2)) * 2.4; }
export function ringState(t: number, on: boolean): RingState {
  const tt = ((t % RING_WAVE_LOOP) + RING_WAVE_LOOP) % RING_WAVE_LOOP;
  return { frontRadius: on ? ringRadius(ringAge(t, 0)) : 1.3,
    pulse: on ? 1 + 0.16 * Math.sin((tt / RING_WAVE_LOOP) * Math.PI * 2 * 3) : 1 };
}
