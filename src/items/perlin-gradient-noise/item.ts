/* パーリンノイズ(勾配の補間) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "perlin-gradient-noise",
  cat: "shader-procedural",
  kind: "shader",
  order: 350,
  title: "パーリンノイズ(勾配の補間)",
  aka: ["Perlin Noise", "勾配ノイズ", "Gradient Noise"],
  summary: "格子の隅に乱数の向き(勾配)を置き、隅からのずれとの内積を補間する。値そのものを補間する値ノイズより、濃淡の山と谷がはっきりして自然なうねりになる。",
  loop: 8,
  uses: ["game", "film", "diagram"],
  impressions: ["calm", "dreamy"],
  compare: { off: "値ノイズ", on: "勾配ノイズ(パーリン)" },
  values: ["scale 2.2", "補間 6f⁵−15f⁴+10f³", "出力 約 −1〜1", "8s ループ"],
  related: ["value-noise", "simplex-noise", "fbm-terrain-height"]
};
export default meta;
