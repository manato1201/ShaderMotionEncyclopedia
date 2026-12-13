// 歩行の上下動(Three.js)
// 4 秒で左右 2 歩ずつ(2 周期)。脚は正弦、体の上下動は歩数と同じ回数、腕は脚と逆位相。
export const LOOP = 4;

/** 歩行の位相(0..1、1 で左右 1 歩ずつ) */
export function gaitPhase(t: number): number {
  return (((t % LOOP) + LOOP) % LOOP) / LOOP * 2 % 1;
}

export type WalkPose = { legL: number; legR: number; armL: number; armR: number; bob: number; sway: number };

export function poseAt(t: number, on: boolean): WalkPose {
  if (!on) return { legL: 0, legR: 0, armL: 0, armR: 0, bob: 0, sway: 0 };
  const a = 2 * Math.PI * gaitPhase(t);
  return {
    legL: 28 * Math.sin(a),
    legR: 28 * Math.sin(a + Math.PI),
    armL: 22 * Math.sin(a + Math.PI),
    armR: 22 * Math.sin(a),
    bob: 0.07 * Math.abs(Math.cos(a)) - 0.035,
    sway: 3 * Math.sin(a),
  };
}
