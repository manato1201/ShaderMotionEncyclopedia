// カメラのリコイル(Three.js)
// ループ 6 秒に発砲 4 回(0.5 / 2.0 / 3.5 / 5.0s)。発砲直後に跳ね上がり、指数減衰で戻る。
// 時刻 t だけの式なのでシークしても同じ姿になる。
export const LOOP = 6;
export const SHOT_TIMES = [0.5, 2.0, 3.5, 5.0];

/** 跳ね上がり角度(度)。on=false では常に 0 */
export function pitchAt(t: number, on: boolean): number {
  if (!on) return 0;
  const tt = ((t % LOOP) + LOOP) % LOOP;
  let pitch = 0;
  for (const shot of SHOT_TIMES) {
    const dt = tt - shot;
    if (dt >= 0 && dt < 1.4) {
      pitch += 3.6 * (1 - Math.exp(-30 * dt)) * Math.exp(-5.5 * dt);
    }
  }
  return pitch;
}

/** 直近の発砲からの経過秒。発砲前は Infinity */
export function sinceShot(t: number): number {
  const tt = ((t % LOOP) + LOOP) % LOOP;
  let best = Infinity;
  for (const shot of SHOT_TIMES) {
    const dt = tt - shot;
    if (dt >= 0 && dt < best) best = dt;
  }
  return best;
}

/** ループ内で発砲した回数 */
export function shotsFired(t: number): number {
  const tt = ((t % LOOP) + LOOP) % LOOP;
  return SHOT_TIMES.filter((s) => tt >= s).length;
}
