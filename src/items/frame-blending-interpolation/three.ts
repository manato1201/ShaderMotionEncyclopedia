/* フレームブレンド(Three.js)
   動きを推定せず前後のコマを平均するだけでも、時間の段差は和らぐ。
   代わりに速い物の輪郭が二重に残る。低いフレームレートの素材を
   なめらかに見せる素朴な方法で、残像として意図的に使うこともある。 */

export const BLEND_LOOP = 5;
/** 元素材のフレームレート */
export const SOURCE_FPS = 8;

/** 時刻 t を元素材のコマ境界へ丸める(コマ送りの位置) */
export function frameTime(t: number): number {
  return Math.floor(t * SOURCE_FPS) / SOURCE_FPS;
}

/** コマの中での進み具合 0..1(ブレンドの重み) */
export function frameBlend(t: number): number {
  return t * SOURCE_FPS - Math.floor(t * SOURCE_FPS);
}
