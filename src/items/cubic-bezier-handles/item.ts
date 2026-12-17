/* 3次ベジェ曲線(両端ハンドルの独立) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "cubic-bezier-handles",
  cat: "interpolation",
  kind: "motion",
  order: 2090,
  title: "3次ベジェ曲線(両端ハンドルの独立)",
  aka: ["Cubic Bezier Curve"],
  summary: "両端のハンドルで出入り方向を別々に決められ、変曲のある曲線も一区間で描ける。デモでは両端から別方向へ引かれる軌跡として見せる。",
  loop: 8,
  uses: ["film", "game"],
  impressions: ["explanatory", "bold"],
  compare: { off: "両端が連動する曲線", on: "両端を別々に引ける曲線" },
  values: ["loop 8s", "count 72 · freq 14", "cycles 1 / loop · amp 0.2", "#4361ee → #4cc9f0 → #ffd60a"],
};
export default meta;
