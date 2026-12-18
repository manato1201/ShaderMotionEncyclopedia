/* FFT海洋の波面 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "phillips-spectrum-fft-ocean",
  cat: "shader-weather",
  kind: "shader",
  order: 250,
  title: "FFT海洋の波面",
  aka: ["FFT海洋", "Phillips spectrum"],
  summary: "風速と風向から決まる波のスペクトルに乱数を掛け、逆FFTで波面へ戻すと、大小さまざまな波が重なった統計的に自然な沖の海になる。映画やゲームの海洋の定番。デモはその見た目を24成分の正弦波合成で近似し、FFT自体は行わない。",
  loop: 10,
  uses: ["film", "game"],
  impressions: ["dreamy", "soft"],
  compare: { off: "一方向のうねりだけ", on: "大小の波が重なる沖の海" },
  values: ["loop 10s", "波成分 24 本"],
};
export default meta;
