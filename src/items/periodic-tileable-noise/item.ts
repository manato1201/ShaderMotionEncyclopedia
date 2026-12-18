/* 継ぎ目のないタイル模様(周期ノイズ) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "periodic-tileable-noise",
  cat: "shader-procedural",
  kind: "shader",
  order: 340,
  title: "継ぎ目のないタイル模様(周期ノイズ)",
  aka: ["Periodic / Tileable Noise"],
  summary: "格子の周期をそろえたノイズは、同じ模様を並べても継ぎ目が見えず大きな面を覆える。デモは石材の壁に 3×2 繰り返し、模様が流れても境界が見えない様子を見せる。",
  loop: 4,
  uses: ["film", "diagram"],
  impressions: ["explanatory", "bold"],
  compare: { off: "継ぎ目の見えるタイル", on: "継ぎ目なく並ぶタイル" },
  values: ["loop 4s", "繰り返し 3 × 2", "周期 4 格子"],
};
export default meta;
