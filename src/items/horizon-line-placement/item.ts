/* 地平線は目の高さに置く — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "horizon-line-placement",
  cat: "depth",
  kind: "motion",
  order: 1010,
  title: "地平線は目の高さに置く",
  aka: ["Horizon Line", "アイレベル"],
  summary: "地平線(アイレベル)は、カメラの目の高さと同じ高さに現れる。目線の線を引いておくと、物の頭が線より上か下かで、目の高さより高いか低いかがそのまま読める。",
  loop: 8,
  uses: ["diagram", "film", "ui"],
  impressions: ["explanatory", "calm"],
  compare: { off: "目線の線なし", on: "目の高さに線を引く" },
  values: ["目の高さ 1.15 → 1.85", "線は奥 z = −6", "柱 5 本 · 高さ 3.0", "周期 8s で上下"],
  related: ["vanishing-point-guide", "relative-height-cue", "ground-plane-grid"],
};
export default meta;
