
// タイムストップ(Three.js)
// 落下(0〜1.2s)→停止(1.2〜3.4s)→再開して落下・弾む(3.4〜4.8s)→浮き上がって戻る(4.8〜6s)。
// off は停止せずに落ちて弾む。停止中は落下速度 0、色の冷たさ cold が 1 になる。
export const TSTOP = { loop: 6, stopStart: 1.2, stopEnd: 3.4, top: 2.9, mid: 1.7, floor: 0.35 } as const;
export type TimeStopState = {
  y: number; speed: number; frozen: boolean; cold: number; label: string;
};
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (x: number) => { const t = clamp01(x); return t * t * (3 - 2 * t); };
const fall = (u: number) => u * u; // 加速する落下

export function timeStopState(t: number, on: boolean, delay = 0): TimeStopState {
  const tt = ((t % TSTOP.loop) + TSTOP.loop) % TSTOP.loop;
  const local = Math.max(tt - delay, 0);
  if (!on) {
    if (local < 1.7) {
      const u = local / 1.7;
      return { y: TSTOP.top - (TSTOP.top - TSTOP.floor) * fall(u), speed: 2 * u * 1.5, frozen: false, cold: 0, label: "落下中" };
    }
    if (local < 4.8) {
      const u = (local - 1.7) / 3.1;
      const bounce = Math.abs(Math.sin(u * Math.PI * 3)) * 0.45 * (1 - u);
      return { y: TSTOP.floor + bounce, speed: 0.4 * (1 - u), frozen: false, cold: 0, label: "弾んで転がる" };
    }
    const u = smooth((local - 4.8) / 1.2);
    return { y: TSTOP.floor + (TSTOP.top - TSTOP.floor) * u, speed: 0.8, frozen: false, cold: 0, label: "戻る" };
  }
  if (local < TSTOP.stopStart) {
    const u = local / TSTOP.stopStart;
    return { y: TSTOP.top - (TSTOP.top - TSTOP.mid) * fall(u), speed: 2 * u, frozen: false, cold: 0, label: "落下中" };
  }
  if (local < TSTOP.stopEnd) {
    const cold = smooth((local - TSTOP.stopStart) / 0.25) * (1 - smooth((local - TSTOP.stopEnd + 0.25) / 0.25));
    return { y: TSTOP.mid, speed: 0, frozen: true, cold, label: "時間停止" };
  }
  if (local < 4.8) {
    const u = (local - TSTOP.stopEnd) / 1.4;
    if (u < 0.55) {
      const v = u / 0.55;
      return { y: TSTOP.mid - (TSTOP.mid - TSTOP.floor) * fall(v), speed: 2.4 * v, frozen: false, cold: 0, label: "再開・落下" };
    }
    const v = (u - 0.55) / 0.45;
    const bounce = Math.abs(Math.sin(v * Math.PI * 2)) * 0.35 * (1 - v);
    return { y: TSTOP.floor + bounce, speed: 0.5 * (1 - v), frozen: false, cold: 0, label: "弾む" };
  }
  const u = smooth((local - 4.8) / 1.2);
  return { y: TSTOP.floor + (TSTOP.top - TSTOP.floor) * u, speed: 0.8, frozen: false, cold: 0, label: "戻る" };
}
