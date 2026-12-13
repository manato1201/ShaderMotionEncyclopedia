/* 列の滝(列ごとに落ちて積む) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "column-cascade",
  cat: "array",
  kind: "motion",
  order: 1050,
  title: "列の滝(列ごとに落ちて積む)",
  aka: ["Column Cascade", "列ごとの落下"],
  summary: "壁に並べたブロックを、左の列から順に上から落として積み上げる。列の中では上の段が少し先に着き、下の段が追うので、列が 1 本の棒ではなく滝のように流れ落ちて見える。",
  loop: 6,
  uses: ["ui", "film", "product"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "全部いっせいに落ちる", on: "左の列から順に落とす" },
  values: ["7×5 = 35 個 · 間隔 0.48", "遅れ = (列 / 6 × 0.85 + 上からの段 / 4 × 0.15) × 2.2s", "開始 0.4s · 落下 0.9s", "落下距離 1.1"],
  related: ["row-cascade", "grid-wave-delay", "domino-chain"],
};
export default meta;
