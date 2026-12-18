/* よろけ回復(Three.js)
   乱れの大きさで対処が切り替わる: 小さい乱れは足首、大きい乱れは股関節と腕、
   さらに大きい乱れは踏み出して支持基底そのものを移す。 */
import { clamp, ease, lerp, smoothstep } from "../../kit/math";

export const BALANCE_LOOP = 10;
/** 3 回の押し(開始時刻と強さ)。強さ 1=足首 / 2=股関節 / 3=踏み出し */
export const PUSHES = [
  { at: 0.6, level: 1 },
  { at: 3.6, level: 2 },
  { at: 6.6, level: 3 },
] as const;

export type Pose = {
  lean: number; // 体の傾き [rad](+ で右へ)
  hipX: number; // 腰の横移動
  crouch: number; // しゃがみ込み 0..1
  armL: number; // 左腕の開き [rad]
  armR: number;
  step: number; // 右足の踏み出し 0..1
  fall: number; // 転倒 0..1
  strategy: string;
  pushLevel: number;
};

/** 押し 1 回分の反応。u は押しからの経過秒。on=false では常に対処が足首だけになる */
function react(level: number, u: number, on: boolean): Pose {
  const base: Pose = { lean: 0, hipX: 0, crouch: 0, armL: 0.12, armR: 0.12, step: 0, fall: 0, strategy: "静止", pushLevel: level };
  if (u < 0 || u > 2.9) return { ...base, pushLevel: 0 };
  const amp = [0, 0.09, 0.22, 0.4][level]!;
  const wobble = Math.sin(u * 7) * Math.exp(-u * 1.7);
  const hit = smoothstep(0, 0.16, u) * Math.exp(-u * 1.1);
  if (!on && level === 3) {
    // 足首だけで受けると倒れる。倒れてから起き上がってループに戻る
    const fall = smoothstep(0.25, 1.0, u) * (1 - smoothstep(2.0, 2.85, u));
    return { ...base, lean: amp * hit + fall * 1.45, hipX: fall * 0.55, armL: 0.12 + fall * 1.6, armR: 0.12 + fall * 0.7, fall, strategy: "足首だけでは倒れる" };
  }
  if (level === 1 || !on) {
    // 足首戦略: 足裏の圧中心をずらして小さく揺れて戻る
    return { ...base, lean: amp * hit + wobble * 0.05, hipX: wobble * 0.02, strategy: "足首で戻す" };
  }
  if (level === 2) {
    // 股関節戦略: 腰を折って逆へ振り、腕を回して角運動量を逃がす
    const swing = Math.sin(u * 5.2) * Math.exp(-u * 1.5);
    return {
      ...base,
      lean: amp * hit + swing * 0.13,
      hipX: -swing * 0.14,
      crouch: Math.abs(swing) * 0.55,
      armL: 0.12 + Math.max(0, swing) * 1.9,
      armR: 0.12 + Math.max(0, -swing) * 1.9,
      strategy: "股関節と腕で戻す",
    };
  }
  // 踏み出し戦略: 倒れる側へ一歩出して基底を移し、体重を乗せてから足を戻す
  const out = ease.outCubic(clamp(u / 0.45));
  const back = smoothstep(1.7, 2.6, u);
  const step = out * (1 - back);
  return {
    ...base,
    lean: amp * hit * (1 - out * 0.75) + wobble * 0.04,
    hipX: lerp(0, 0.42, out) * (1 - back * 0.9),
    crouch: out * (1 - back) * 0.5,
    armL: 0.12 + out * (1 - back) * 2.1,
    armR: 0.12 + out * (1 - back) * 1.1,
    step,
    strategy: "踏み出して基底を移す",
  };
}

export function balancePose(t: number, on: boolean): Pose {
  for (const p of PUSHES) {
    const u = t - p.at;
    if (u >= 0 && u <= 2.9) return react(p.level, u, on);
  }
  return { lean: 0, hipX: 0, crouch: 0, armL: 0.12, armR: 0.12, step: 0, fall: 0, strategy: "静止", pushLevel: 0 };
}
