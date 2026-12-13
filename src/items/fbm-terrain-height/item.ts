/* fBm の地形(重ねたノイズで高さを作る) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "fbm-terrain-height",
  cat: "procedural",
  kind: "shader",
  order: 1030,
  title: "fBm の地形(重ねたノイズで高さを作る)",
  aka: ["fBm", "Fractal Brownian Motion", "地形生成"],
  summary: "ノイズを周波数を倍々にしながら 5 段重ね、大きなうねりの上に細かい凹凸を乗せて地形の高さにする。段を増やすほど、山肌らしい細部が増えていく。",
  loop: 8,
  uses: ["game", "film", "diagram"],
  impressions: ["immersive", "calm"],
  compare: { off: "ノイズ 1 段だけ", on: "5 段重ねる(fBm)" },
  values: ["5 オクターブ", "周波数 ×2.02 / 段", "振幅 ×0.5 / 段", "高さ 0.38"],
  related: ["perlin-gradient-noise", "billow-noise", "turbulence-marble"],
};
export default meta;
