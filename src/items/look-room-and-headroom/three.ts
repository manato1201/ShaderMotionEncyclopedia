/* 視線の先と頭上に余白を残す(Three.js)
   人物が向いた側に空間があると自然に見え、向いた側が壁に近いと窮屈に見える。
   頭上の余白(headroom)は頭の大きさの半分ほどが目安。 */

export const LOOKROOM_LOOP = 8;
/** 視線方向の余白が画面幅に占める割合(on / off) */
export const LOOK_ROOM = { on: 0.62, off: 0.14 } as const;
/** 頭上の余白が画面高さに占める割合(on / off) */
export const HEADROOM = { on: 0.12, off: 0.02 } as const;
