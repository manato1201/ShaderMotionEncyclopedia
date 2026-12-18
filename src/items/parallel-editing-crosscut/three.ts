/* 並行編集(クロスカッティング, Three.js)
   離れた場所の出来事を交互に見せると、観客はそれらが同時進行だと理解する。
   列車の到着と、駅へ走る人物が合流点へ向けて近づく。 */

export const CROSSCUT_LOOP = 10;
/** 2 つの出来事が合流する時刻 [s] */
export const CONVERGE_AT = 8.6;

/** 物語の進み具合 0..1(合流で 1) */
export function storyProgress(t: number): number {
  return Math.min(1, Math.max(0, t / CONVERGE_AT));
}

/**
 * 今どちらの場面を見せるか。on は交互カット(進むほど間隔が短くなる)、
 * off は A を最後まで見せてから B を見せる。
 */
export function shotAt(t: number, on: boolean): "A" | "B" {
  if (!on) return t < CROSSCUT_LOOP / 2 ? "A" : "B";
  // カット間隔は 1.5s から 0.55s へ短くなる
  let cursor = 0;
  let shot: "A" | "B" = "A";
  while (cursor < CROSSCUT_LOOP) {
    const interval = 1.5 - (cursor / CROSSCUT_LOOP) * 0.95;
    if (t < cursor + interval) return shot;
    cursor += interval;
    shot = shot === "A" ? "B" : "A";
  }
  return shot;
}
