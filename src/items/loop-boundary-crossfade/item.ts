/* ループ境界のクロスフェード — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "loop-boundary-crossfade",
  cat: "interpolation",
  kind: "motion",
  order: 2360,
  title: "ループ境界のクロスフェード",
  aka: ["Loop Boundary Crossfade"],
  summary: "尾と頭を重ねる区間を設けると、位置の跳びが薄い二重像へ置き換わって継ぎ目が和らぐ。デモでは境目で模様が溶け合う板として見せる。",
  loop: 5,
  uses: ["diagram", "film"],
  impressions: ["explanatory", "calm"],
  compare: { off: "境目で位置が跳ぶ", on: "境目で溶け合う" },
  values: ["loop 5s", "count 58 · freq 8", "cycles 3 / loop · amp 0.48", "#e63946 → #f1fa8c → #457b9d"],
};
export default meta;
