/* ねじれた塔(ドメインのねじり, Three.js)
   座標を高さごとに回すと、まっすぐな塔が螺旋にねじれる。
   メッシュを直接ねじるのと違い、窓や稜の細部が潰れずに回っていく。 */

export const TWIST_LOOP = 5;
/** 塔全体のねじれ角の最大値 [deg] */
export const MAX_TWIST_DEG = 165;
/** 階数 */
export const FLOORS = 26;
