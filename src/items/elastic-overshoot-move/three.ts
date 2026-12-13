// 弾んで行き過ぎる(弾性)(Three.js)
// 移動区間(ループの 10〜50%)で進み、50〜60% は止まり、60〜100% で戻る。進み具合 p はイージング関数で決まる。
// 時刻 t だけの式なので、シークしても同じ位置になる。
export const LOOP = 6;
export const FROM_X = -1.4;
export const DIST = 2.6;

/** イージング: 区間の進み具合 u(0..1)→ 位置の割合 p。on=false は比較用の形 */
export function easeU(u: number, on: boolean): number {
  const x = Math.min(1, Math.max(0, u));
  if (!on) return x * x * (3 - 2 * x);
  return x === 0 ? 0 : x === 1 ? 1 : Math.pow(2, -10 * x) * Math.sin((x * 10 - 0.75) * (2 * Math.PI / 3)) + 1;
}

/** 時刻 t の位置の割合 p(0=始点、1=終点。行き過ぎでは 1 を超える) */
export function progressAt(t: number, on: boolean): number {
  const ph = (((t % LOOP) + LOOP) % LOOP) / LOOP;
  if (ph < 0.1) return 0;
  if (ph < 0.5) return easeU((ph - 0.1) / 0.4, on);
  if (ph < 0.6) return 1;
  const u = (ph - 0.6) / 0.4;
  return 1 - u * u * (3 - 2 * u);
}

export function xAt(t: number, on: boolean): number {
  return FROM_X + DIST * progressAt(t, on);
}

/** 数値微分による速さ(単位/秒)。表示用 */
export function speedAt(t: number, on: boolean): number {
  const h = 0.01;
  return Math.abs(xAt(t + h, on) - xAt(t - h, on)) / (2 * h);
}
