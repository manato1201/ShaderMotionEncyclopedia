
// 壁登り(Three.js)
// 登り(0〜3s)と下り(3〜6s)で同じ掛け替え順序を使い、6秒で元に戻る。
// 手足は対角の組(右手+左足 / 左手+右足)を交互に動かす。off は掛けられず滑り落ちる。
export const CLIMB = { loop: 6, height: 1.6, cycle: 1.5 } as const;
export type ClimbState = { height: number; limb: number; grip: number; phaseLabel: string };
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (x: number) => { const t = clamp01(x); return t * t * (3 - 2 * t); };

export function climbState(t: number, on: boolean): ClimbState {
  const tt = ((t % CLIMB.loop) + CLIMB.loop) % CLIMB.loop;
  if (!on) {
    // 0.5 までよじ登っては滑り落ちる(3秒周期×2)
    const u = (tt % 3) / 3;
    const height = u < 0.55 ? 0.55 * smooth(u / 0.55) : 0.55 * (1 - smooth((u - 0.55) / 0.18));
    return { height: Math.max(height, 0), limb: Math.sin(tt * 9), grip: 0, phaseLabel: u < 0.55 ? "よじ登る" : "滑り落ちる" };
  }
  const up = tt < 3;
  const u = up ? tt / 3 : (tt - 3) / 3;
  const height = CLIMB.height * (up ? smooth(u) : 1 - smooth(u));
  // 掛け替えは登った距離で進む(1.5秒で左右一巡)
  const limb = Math.sin((tt / CLIMB.cycle) * Math.PI * 2);
  return { height, limb, grip: 1, phaseLabel: up ? "登る" : "降りる" };
}
