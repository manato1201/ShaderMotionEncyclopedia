// ニュートンのゆりかご(Three.js)
// 周期2秒を0.5秒の4区間に分け、左右の端の球だけが交互に振れる。
//   左端: 区間0で -A → 0(落ちて衝突)、区間1・2で静止、区間3で 0 → -A(跳ね上がる)
//   右端: 区間0で静止、区間1で 0 → A(跳ね上がる)、区間2で A → 0(落ちて衝突)、区間3で静止
// 上がる区間は sin、落ちる区間は cos で書くので、衝突点では角度0・角速度最大、
// 頂点では角速度0になる。中央の3個は常に角度0。
// 比較の off は全球が同じ角度で振れる(勢いが渡らない普通の振り子の列)。

/** 球の個数 */
export const CRADLE_COUNT = 5;
/** 球の半径 */
export const CRADLE_RADIUS = 0.16;
/** 球の間隔(直径0.32より少し広く) */
export const CRADLE_SPACING = 0.34;
/** 支点から球の中心までのひもの長さ */
export const CRADLE_STRING = 1.4;
/** 振れ角の最大(rad)。約36° */
export const CRADLE_AMPLITUDE = 0.62;
/** 周期(秒)。6秒のループに3周期入る */
export const CRADLE_PERIOD = 2;

/**
 * 時刻 t の各球の振れ角(rad)を左から順に5個返す。
 * 正の角度は右へ振れた状態。on=false は全球が同じ角度で一緒に振れる。
 */
export function cradleAngles(t: number, on = true): number[] {
  const a = CRADLE_AMPLITUDE;
  if (!on) {
    const angle = a * Math.cos((2 * Math.PI * t) / CRADLE_PERIOD);
    return [angle, angle, angle, angle, angle];
  }
  const phase = ((t % CRADLE_PERIOD) + CRADLE_PERIOD) % CRADLE_PERIOD;
  const quarter = CRADLE_PERIOD / 4;
  const q = Math.min(3, Math.floor(phase / quarter));
  const u = (phase - q * quarter) / quarter; // 区間内の進み具合 0..1
  const rise = Math.sin((Math.PI / 2) * u); // 0 → 1(衝突点で速く、頂点で止まる)
  const fall = Math.cos((Math.PI / 2) * u); // 1 → 0(頂点で止まり、衝突点で速い)
  const left = q === 0 ? -a * fall : q === 3 ? -a * rise : 0;
  const right = q === 1 ? a * rise : q === 2 ? a * fall : 0;
  return [left, 0, 0, 0, right];
}
