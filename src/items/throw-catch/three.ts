
// 投げてキャッチ(Three.js)
// 4秒で往復: A→B(0.4〜1.3s)、保持、B→A(2.4〜3.3s)、保持。
// on は放物線(頂点 2.3)、off は地面を転がる。腕の振りと受け止めの沈みも状態に含める。
export const THROW = { loop: 4, dist: 3.2, apex: 2.3, flight: 0.9 } as const;
export type ThrowState = {
  x: number; y: number; flying: boolean; holder: number;
  armA: number; armB: number; dipA: number; dipB: number; speed: number;
};
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (x: number) => { const t = clamp01(x); return t * t * (3 - 2 * t); };

export function throwState(t: number, on: boolean): ThrowState {
  const tt = ((t % THROW.loop) + THROW.loop) % THROW.loop;
  const half = THROW.dist / 2;
  let x = -half, y = 1.25, flying = false, holder = 0, speed = 0;
  const flights: [number, number, number][] = [[0.4, -half, half], [2.4, half, -half]];
  for (const [start, from, to] of flights) {
    const u = (tt - start) / THROW.flight;
    if (u >= 0 && u <= 1) {
      flying = true;
      x = from + (to - from) * u;
      y = on ? 1.25 + (THROW.apex - 1.25) * 4 * u * (1 - u) : 0.16;
      speed = Math.abs(to - from) / THROW.flight;
      holder = -1;
    }
  }
  if (!flying) {
    holder = tt < 2 ? (tt < 0.4 ? 0 : 1) : (tt < 2.4 ? 1 : 0);
    x = holder === 0 ? -half : half;
    y = on ? 1.25 : 0.16;
    if (!on) x = holder === 0 ? -half + 0.35 : half - 0.35;
  }
  // 腕: 投げる直前に振りかぶり、放した後に振り切る。受ける側は両手を前に出す
  const armFor = (who: number): number => {
    const throwAt = who === 0 ? 0.4 : 2.4;
    const catchAt = who === 0 ? 3.3 : 1.3;
    const dtThrow = ((tt - throwAt) % 4 + 4) % 4;
    const dtCatch = ((tt - catchAt) % 4 + 4) % 4;
    if (dtThrow < 0.45) return -0.6 - Math.sin((dtThrow / 0.45) * Math.PI) * 1.5;
    if (dtCatch < 0.6) return -1.25 * smooth(dtCatch / 0.25) * (1 - smooth((dtCatch - 0.35) / 0.25));
    if (holder === who && on) return -0.55;
    return -0.12;
  };
  const dipFor = (who: number): number => {
    const catchAt = who === 0 ? 3.3 : 1.3;
    const dt = ((tt - catchAt) % 4 + 4) % 4;
    return on && dt < 0.4 ? Math.sin((dt / 0.4) * Math.PI) * 0.08 : 0;
  };
  return { x, y, flying, holder, armA: armFor(0), armB: armFor(1), dipA: dipFor(0), dipB: dipFor(1), speed };
}
