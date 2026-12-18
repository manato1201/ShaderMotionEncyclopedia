/* 曲げても潰れない腕(補正シェイプ)(Three.js)
   肘の角度に応じた補正量の芯。デモの人物とダンベルは demo.ts が組む。 */

export const LOOP = 10;
export const ELBOW_MIN_DEG = 14;
export const ELBOW_MAX_DEG = 128;
/** 補正ありで二頭筋が最大で何倍に盛り上がるか */
export const BICEP_MAX_SCALE = 1.55;

export type CorrectiveState = { elbowDeg: number; pinch: number; bicepScale: number };

/** 位相 ph(0..1)から肘の角度と二頭筋の倍率を決める。2往復でループが閉じる */
export function correctiveState(ph: number, on: boolean): CorrectiveState {
  const curl = 0.5 - 0.5 * Math.cos(ph * Math.PI * 2 * 2);
  const elbowDeg = ELBOW_MIN_DEG + (ELBOW_MAX_DEG - ELBOW_MIN_DEG) * curl;
  const pinch = Math.sin(Math.min(elbowDeg / ELBOW_MAX_DEG, 1) * Math.PI * 0.5);
  const bicepScale = on ? 1 + (BICEP_MAX_SCALE - 1) * pinch : 1 - 0.52 * pinch;
  return { elbowDeg, pinch, bicepScale };
}
