// 順に落ちていく(Three.js)
// 並んだ物が同じ落下を、列の順に少しずつ遅れて始める。芯は「開始時刻 = 基準 + 番号 × 遅れ」だけ。
// 落下は加速する ease-in quad(重力らしく)、戻りは easeInOutCubic で静かに持ち上げる。
// 6 秒のループ: 0.6s 止まる → 番号順に落ちる(最後は 2.74s に着地)→ 3.8s から番号順に戻る → 5.56s で全員上に戻り、頭と尻が一致する。
import * as THREE from "three";

export const CASCADE = {
  /** 個数と間隔 */
  count: 9,
  spacing: 0.62,
  /** 落ちる高さ */
  fallHeight: 1.6,
  /** 落下の開始(先頭)と、1 個ごとの遅れと、落下にかかる時間 */
  start: 0.6,
  step: 0.18,
  fallDur: 0.7,
  /** 戻りの開始(先頭)と、1 個ごとの遅れと、戻りにかかる時間 */
  riseStart: 3.8,
  riseStep: 0.12,
  riseDur: 0.8,
  loop: 6,
} as const;

const clamp01 = (x: number): number => Math.min(1, Math.max(0, x));
const easeInQuad = (u: number): number => u * u;
const easeInOutCubic = (u: number): number =>
  u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;

/** ループ内の時刻(0..loop) */
export function cascadeTime(t: number): number {
  return ((t % CASCADE.loop) + CASCADE.loop) % CASCADE.loop;
}

/**
 * 番号 index の物の「落ち具合」(0 = 上、1 = 着地)。
 * on のとき開始時刻に番号 × 0.18s の遅れが付き、off のときは全員同時。
 */
export function cascadeAmount(index: number, t: number, on: boolean): number {
  const x = cascadeTime(t);
  const fallDelay = on ? index * CASCADE.step : 0;
  const riseDelay = on ? index * CASCADE.riseStep : 0;
  const fall = easeInQuad(
    clamp01((x - CASCADE.start - fallDelay) / CASCADE.fallDur),
  );
  const rise = easeInOutCubic(
    clamp01((x - CASCADE.riseStart - riseDelay) / CASCADE.riseDur),
  );
  return fall * (1 - rise);
}

/** 着地位置から測った高さ(上では fallHeight、着地で 0) */
export function cascadeY(index: number, t: number, on: boolean): number {
  return CASCADE.fallHeight * (1 - cascadeAmount(index, t, on));
}

/** 着地の瞬間のつぶれ(最大約 0.087)。着地から 0.35s かけて戻る */
export function cascadeSquash(index: number, t: number, on: boolean): number {
  const x = cascadeTime(t);
  const land = CASCADE.start + (on ? index * CASCADE.step : 0) + CASCADE.fallDur;
  const s = x - land;
  if (s < 0 || s > 0.35) return 0;
  return 0.15 * Math.sin((Math.PI * s) / 0.35) * (1 - s / 0.35);
}

/**
 * 列の物に落下を適用する。物の x・z は呼び出し側で並べ、ここでは y とつぶれだけを決める。
 * baseY は着地位置(台の天面など)。物の原点は底面にある前提で、つぶれは底面を基準にかける。
 */
export function applyCascade(
  objects: THREE.Object3D[],
  t: number,
  on: boolean,
  baseY = 0,
): void {
  objects.forEach((o, i) => {
    o.position.y = baseY + cascadeY(i, t, on);
    const sq = cascadeSquash(i, t, on);
    o.scale.set(1 + sq * 0.6, 1 - sq, 1 + sq * 0.6);
  });
}
