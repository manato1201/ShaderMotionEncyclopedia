/* 周期ノイズ(タイル化できる格子) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "periodic-tileable-noise",
  cat: "procedural",
  kind: "shader",
  order: 2260,
  title: "周期ノイズ(タイル化できる格子)",
  aka: ["Periodic / Tileable Noise"],
  summary: "同じ模様を並べても継ぎ目が見えず、大きな面を覆える。デモでは継ぎ目なく並ぶタイルとして見せ、継ぎ目の見えるタイルとの対比で原理が読めるようにする。",
  loop: 4,
  uses: ["film", "diagram"],
  impressions: ["explanatory", "bold"],
  compare: { off: "継ぎ目の見えるタイル", on: "継ぎ目なく並ぶタイル" },
  values: ["loop 4s", "count 31 · freq 16", "cycles 2 / loop · amp 0.2", "#4361ee → #f72585 → #ffd60a"],
};
export default meta;
