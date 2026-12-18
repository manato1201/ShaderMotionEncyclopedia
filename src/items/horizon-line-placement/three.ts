/* 地平線は目の高さに置く(Three.js)
   地平線(アイレベル)はカメラの目の高さと同じ高さに現れる。
   人物の目の高さにカメラを合わせると、遠くの人物の頭も同じ線に揃う。
   カメラを上げれば地平線は下がり、物の頭は線より下へ沈む。 */

export const HORIZON_LOOP = 8;
/** 人物の目の高さ [m] */
export const EYE_HEIGHT = 1.6;

/** ループ中のカメラ高さ [m]: 低い→目の高さ→高い→戻る */
export function cameraHeight(u: number): number {
  // u 0..1。1.6m を中心に ±1.1m を滑らかに往復する
  return EYE_HEIGHT + Math.sin(u * Math.PI * 2 - Math.PI / 2) * 1.1 * -1;
}
