// ランニングサイクル(Three.js)
// 4 秒に 10 歩(2.5 歩/s)。脚は大きく振れ、膝は後ろで深く曲がり、体は前傾して上下する。
export const LOOP = 4;

/** 走りの位相(0..1、1 で左右 1 歩ずつ=1 周期) */
export function runPhase(t: number): number {
  return ((t * 1.25) % 1 + 1) % 1;
}

export type RunPose = {
  legL: number; legR: number; kneeL: number; kneeR: number;
  armL: number; armR: number; elbowL: number; elbowR: number;
  bob: number; lean: number; sway: number;
};

const D = Math.PI / 180;

export function poseAt(t: number, on: boolean): RunPose {
  if (!on) return { legL: 0, legR: 0, kneeL: 6, kneeR: 6, armL: 0, armR: 0, elbowL: 12, elbowR: 12, bob: 0, lean: 0, sway: 0 };
  const a = 2 * Math.PI * runPhase(t);
  // 膝: 脚が後ろへ行くほど深く曲がる(蹴り出し後の折りたたみ)
  const knee = (ph: number) => 18 + 77 * Math.pow(Math.max(0, -Math.cos(ph)), 1.6);
  return {
    legL: 52 * Math.sin(a),
    legR: 52 * Math.sin(a + Math.PI),
    kneeL: knee(a),
    kneeR: knee(a + Math.PI),
    armL: 44 * Math.sin(a + Math.PI),
    armR: 44 * Math.sin(a),
    elbowL: 82 + 16 * Math.sin(a + Math.PI),
    elbowR: 82 + 16 * Math.sin(a),
    bob: 0.11 * Math.abs(Math.cos(a)) - 0.04,
    lean: 12,
    sway: 4 * Math.sin(a),
  };
}
export { D as DEG };
