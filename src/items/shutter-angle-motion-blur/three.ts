/* シャッター角と動きのぼけ(Three.js)
   露光が長いほど、動く物はその間に進んだ分だけ伸びて写る。
   24fps でシャッター角 180° なら露光は 1/48 秒。360° で倍の長さに伸びる。 */

export const SHUTTER_LOOP = 4;
export const FPS = 24;
/** シャッター角 [deg](on のとき) */
export const SHUTTER_DEG = 270;

/** 露光時間 [s] */
export function exposureSec(shutterDeg: number): number {
  return shutterDeg / 360 / FPS;
}
