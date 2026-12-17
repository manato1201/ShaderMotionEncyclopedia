/* T字接合による前後関係の判定 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "t-junction-depth-order",
  cat: "depth",
  kind: "motion",
  order: 2090,
  title: "T字接合による前後関係の判定",
  aka: ["T-Junction Depth Order"],
  summary: "奥の物の輪郭は手前の物の縁で途切れるため、交点はT字になる。この局所的な形だけで、全体を見なくても前後の順序が判定できる。デモではT字に交わる輪郭と、横棒と縦棒の対応として見せる。",
  loop: 8,
  uses: ["ui", "game"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "交わり方が曖昧な輪郭", on: "T字で前後が決まる輪郭" },
  values: ["loop 8s", "count 24 · freq 13", "cycles 1 / loop · amp 0.51", "#4361ee → #f72585 → #ffd60a"],
};
export default meta;
