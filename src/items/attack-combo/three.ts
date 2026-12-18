// 攻撃コンボ(Three.js)
// 6 秒に 3 段。1 段目=横薙ぎ、2 段目=逆薙ぎ、3 段目=振りかぶって叩き込み。
// 各段は 2 秒: 溜め(0〜0.25)→振り抜き(0.25〜0.42)→止め→戻し。
export const LOOP = 6;

export type ComboPose = {
  stage: number;        // 0,1,2
  swing: number;        // 振り抜きの進行 0..1
  armAngle: number;     // 剣を持つ腕の角度(度)
  twist: number;        // 体のひねり(度)
  step: number;         // 踏み込み量(m)
  crouch: number;       // 沈み込み(m)
  trail: number;        // 軌跡の濃さ 0..1
  hit: number;          // 当たった直後の強さ 0..1
};

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (a: number, b: number, x: number) => {
  const u = clamp01((x - a) / (b - a));
  return u * u * (3 - 2 * u);
};

export function poseAt(t: number, on: boolean): ComboPose {
  const ph = (((t % LOOP) + LOOP) % LOOP) / LOOP;
  const stage = Math.min(2, Math.floor(ph * 3));
  const sp = ph * 3 - stage;
  const wind = smooth(0.05, 0.25, sp);          // 溜め
  const swing = smooth(0.25, 0.42, sp);         // 振り抜き
  const recover = smooth(0.60, 0.95, sp);       // 戻し
  const effStage = on ? stage : 0;
  // 段ごとの腕の角度: 溜め→振り抜き
  const angles: [number, number][] = [[-70, 95], [80, -95], [-150, 35]];
  const [from, to] = angles[effStage]!;
  let arm = from * wind + (to - from) * swing;
  arm = arm * (1 - recover) + (-15) * recover;
  const twistDir = effStage === 1 ? -1 : 1;
  return {
    stage,
    swing,
    armAngle: arm,
    twist: twistDir * (28 * wind - 46 * swing) * (1 - recover),
    step: (on ? stage * 0.16 : 0) + swing * 0.12 - recover * 0.12,
    crouch: 0.06 * wind + (effStage === 2 ? 0.10 * swing : 0.02 * swing),
    trail: swing > 0 && swing < 1 ? 1 : Math.max(0, 1 - (sp - 0.42) / 0.14),
    hit: Math.max(0, 1 - Math.abs(sp - 0.44) / 0.10),
  };
}
