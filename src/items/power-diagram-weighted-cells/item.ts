/* パワー図(重み付きボロノイ) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "power-diagram-weighted-cells",
  cat: "procedural",
  kind: "shader",
  order: 2200,
  title: "パワー図(重み付きボロノイ)",
  aka: ["Power Diagram / Weighted Voronoi"],
  summary: "重い点のセルが広がり、軽い点のセルは縮んで消えることもある。デモでは重みで大きさの変わるセルとして見せ、対等な大きさのセルとの対比で原理が読めるようにする。",
  loop: 10,
  uses: ["film", "diagram"],
  impressions: ["explanatory", "bold"],
  compare: { off: "対等な大きさのセル", on: "重みで大きさの変わるセル" },
  values: ["loop 10s", "count 69 · freq 14", "cycles 4 / loop · amp 0.28", "#9d4edd → #4cc9f0 → #f8f9fa"],
};
export default meta;
