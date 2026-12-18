// スピードライン(Three.js)
export const LOOP = 6;
export type RunPose = { bob: number; swing: number; lean: number };
/** 歩調 3 歩/秒。線ありでは前傾が深くなる */
export function runPose(t: number, on: boolean): RunPose {
  const ph = t * Math.PI * 2 * 1.5;
  return { bob: Math.abs(Math.sin(ph)) * 0.09, swing: Math.sin(ph), lean: on ? 0.34 : 0.14 };
}
