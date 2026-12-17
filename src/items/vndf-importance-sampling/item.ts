/* 可視法線分布の重点サンプリング — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "vndf-importance-sampling",
  cat: "lighting",
  kind: "shader",
  order: 2230,
  title: "可視法線分布の重点サンプリング",
  aka: ["VNDF Importance Sampling"],
  summary: "遮蔽されて見えない微小面を引かないことで、少ない標本でも艶が安定して推定できる。デモでは点の集まりが艶の山に集中する様子として見せる。",
  loop: 8,
  uses: ["diagram", "product"],
  impressions: ["dreamy", "explanatory"],
  compare: { off: "無駄の多い標本点", on: "山に集中する標本点" },
  values: ["loop 8s", "count 80 · freq 7", "cycles 2 / loop · amp 0.4", "#e2e8f0 → #94a3b8 → #0f172a"],
};
export default meta;
