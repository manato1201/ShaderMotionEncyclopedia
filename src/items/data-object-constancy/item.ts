/* データ変化での同一性保持 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "data-object-constancy",
  cat: "uimotion",
  kind: "motion",
  order: 2280,
  title: "データ変化での同一性保持",
  aka: ["Data Object Constancy"],
  summary: "棒が伸び縮みする様子を追えれば、表の差分を読むより速く変化が分かる。デモでは列の高さが連続的に変わる様子として見せる。",
  loop: 6,
  uses: ["ui", "diagram"],
  impressions: ["bold", "explanatory"],
  compare: { off: "新しいグラフに瞬時に置き換わる", on: "同じ要素が動いて変化を示す" },
  values: ["loop 6s", "count 57 · freq 6", "cycles 4 / loop · amp 0.33", "#b45309 → #fcd34d → #38bdf8"],
};
export default meta;
