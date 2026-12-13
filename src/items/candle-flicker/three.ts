// ろうそくの揺れる明かり(Three.js)
// 明かりの強さ・炎の傾き・炎の伸びを、周期の違う正弦の重ね合わせで決める。
// 周期はすべて「ループ 6 秒に整数回」(3・7・13 回など)なので、頭と尻の絵が一致する。
// 乱数は使わない。時刻 t だけで値が決まるので、シークしても同じ姿になる。
// 戻り値はそのまま PointLight.intensity への倍率、炎の rotation.z、炎の scale.y に使える。

/** ループの長さ(秒) */
export const CANDLE_LOOP = 6;

export type CandleFlicker = {
  /** 明かりの強さの倍率。on では 1±0.16 の範囲で揺れる(実際は約 0.84〜1.16) */
  intensity: number;
  /** 炎の傾き(ラジアン)。正で +X 側へ傾く。最大で約 0.10 */
  lean: number;
  /** 炎の縦の伸びの倍率。1±0.12 の範囲 */
  stretch: number;
};

/**
 * 時刻 t の揺れ。on=false は一定の光(強さ 1・傾き 0・伸び 1)。
 * 強さは遅くて大きい成分(3 回)に、速くて小さい成分(7 回・13 回)を足す。
 * 傾きと伸びは別の周期と位相にして、全部が同時に最大にならないようにする。
 */
export function candleFlicker(t: number, on = true): CandleFlicker {
  if (!on) return { intensity: 1, lean: 0, stretch: 1 };
  const x = ((t % CANDLE_LOOP) + CANDLE_LOOP) % CANDLE_LOOP;
  const phase = (2 * Math.PI * x) / CANDLE_LOOP; // ループ 1 周で 2π
  const intensity =
    1 +
    0.16 *
      (0.55 * Math.sin(3 * phase) +
        0.3 * Math.sin(7 * phase + 1.3) +
        0.15 * Math.sin(13 * phase + 4.1));
  const lean =
    0.1 * (0.6 * Math.sin(2 * phase + 0.7) + 0.4 * Math.sin(5 * phase + 2.9));
  const stretch =
    1 + 0.12 * (0.6 * Math.sin(3 * phase + 1.1) + 0.4 * Math.sin(8 * phase + 3.7));
  return { intensity, lean, stretch };
}
