
// タイムリバース(Three.js)。場面時刻 s だけから物の位置が決まる。
export const TIME_REVERSE_LOOP = 8;
export const BLOCK_DELAYS = [0, 0.05, 0.1, 0.15, 0.2, 0.28, 0.36, 0.44, 0.52, 0.6, 0.68, 0.76];
export type ReverseState = { s: number; direction: string; fallen: number };
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export function reverseState(t: number, on: boolean): ReverseState {
  const tt = ((t % TIME_REVERSE_LOOP) + TIME_REVERSE_LOOP) % TIME_REVERSE_LOOP;
  let s: number, direction: string;
  if (on) {
    if (tt < 3) { s = tt / 3; direction = "順行"; }
    else if (tt < 4) { s = 1; direction = "停止"; }
    else if (tt < 7) { s = 1 - (tt - 4) / 3; direction = "逆行"; }
    else { s = 0; direction = "停止"; }
  } else {
    if (tt < 3) { s = tt / 3; direction = "順行"; }
    else if (tt < 7.5) { s = 1; direction = "停止"; }
    else { s = 0; direction = "瞬時に戻る"; }
  }
  const fallen = BLOCK_DELAYS.filter((d) => clamp01((s - d) / (1 - d)) > 0.5).length;
  return { s, direction, fallen };
}
export function blockProgress(s: number, delay: number): number {
  const u = clamp01((s - delay) / (1 - delay));
  return u * u * (3 - 2 * u);
}
