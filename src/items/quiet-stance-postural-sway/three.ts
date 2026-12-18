/* 待機モーション(静止立位の微揺れ, Three.js)
   止まって立つ人物も、呼吸と重心の微小な揺れで生きて見える。
   揺れを消すと像のように固まる。待機アニメーションの基礎。 */

export const STANCE_LOOP = 4;
/** 呼吸の周期 [s] */
export const BREATH_SEC = 4;
/** 重心の揺れの振幅 [cm] */
export const SWAY_CM = 1.8;

export type StancePose = {
  swayX: number;
  swayZ: number;
  breath: number; // 0..1 吸気の山
  headYaw: number;
  armSwing: number;
};

export function stancePose(t: number): StancePose {
  const breath = 0.5 - Math.cos((t / BREATH_SEC) * Math.PI * 2) * 0.5;
  return {
    // 揺れは呼吸より速く、不規則に近い2つの周期の重ね合わせ
    swayX: (Math.sin(t * 1.9) * 0.6 + Math.sin(t * 3.7 + 1.3) * 0.4) * (SWAY_CM / 100),
    swayZ: (Math.cos(t * 1.4 + 0.6) * 0.7 + Math.sin(t * 2.9) * 0.3) * (SWAY_CM / 100) * 0.8,
    breath,
    headYaw: Math.sin(t * 0.785) * 0.14,
    armSwing: Math.sin(t * 1.9 + 0.4) * 0.02,
  };
}
