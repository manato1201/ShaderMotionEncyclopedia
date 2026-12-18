
// ブレンドツリー(Three.js)。速度パラメータで待機・歩き・走りを混ぜる。
export const BLEND_TREE_LOOP = 8;
export type BlendState = { speed: number; dist: number; wIdle: number; wWalk: number; wRun: number; leg: number; arm: number; bob: number; lean: number; knee: number; stateName: string };
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export function blendState(t: number, on: boolean): BlendState {
  const tt = ((t % BLEND_TREE_LOOP) + BLEND_TREE_LOOP) % BLEND_TREE_LOOP;
  const phase = (tt / BLEND_TREE_LOOP) * Math.PI * 2;
  const speed = 3 - 3 * Math.cos(phase);
  const dist = 3 * tt - 3 * (BLEND_TREE_LOOP / (Math.PI * 2)) * Math.sin(phase);
  const wIdle = clamp01(1 - speed / 1.5);
  const wRun = clamp01((speed - 3.5) / 2);
  const wWalk = clamp01(1 - wIdle - wRun);
  let amp: number, gait: number, stateName: string;
  if (on) {
    amp = Math.min(speed * 10, 52);
    gait = 0.4 * tt + 0.35 * dist;
    stateName = wRun > 0.5 ? "走り寄り" : wIdle > 0.5 ? "待機寄り" : "歩き寄り";
  } else if (speed < 1.5) { amp = 0; gait = 0; stateName = "待機"; }
  else if (speed < 4) { amp = 30; gait = tt * 1.7; stateName = "歩き"; }
  else { amp = 52; gait = tt * 2.7; stateName = "走り"; }
  const leg = amp * Math.sin(gait * Math.PI * 2);
  return { speed, dist, wIdle, wWalk, wRun, leg, arm: amp * 0.7 * Math.sin(gait * Math.PI * 2),
    bob: (0.008 + 0.011 * speed) * Math.abs(Math.cos(gait * Math.PI * 2)) * (amp > 0 ? 1 : 0),
    lean: speed * 2.4, knee: Math.max(0, -leg) * 0.9 + speed * 3, stateName };
}
