
// ルートモーション(Three.js)
// 歩幅 0.75・1歩 0.8s から速度 0.9375/s を決め、腰(root)がその速度で進む。
// 接地中の足は歩幅ぶん後ろへ流れるので、ワールドでは止まって見える。off はその場歩き。
export const ROOT = { loop: 4, stride: 0.75, stepTime: 0.8, speed: 0.9375 } as const;
export type RootState = {
  x: number; dir: number; legSwing: number; armSwing: number; bob: number; speed: number;
};
export function rootState(t: number, on: boolean): RootState {
  const tt = ((t % ROOT.loop) + ROOT.loop) % ROOT.loop;
  const dir = tt < 2 ? 1 : -1;
  const local = tt % 2;
  const x = on ? dir * (-ROOT.speed + ROOT.speed * local) : 0;
  const stepPhase = (tt / ROOT.stepTime) * Math.PI * 2;
  return {
    x,
    dir,
    legSwing: Math.sin(stepPhase) * 0.55,
    armSwing: Math.sin(stepPhase) * 0.45,
    bob: Math.abs(Math.sin(stepPhase)) * 0.045,
    speed: on ? ROOT.speed : 0,
  };
}
