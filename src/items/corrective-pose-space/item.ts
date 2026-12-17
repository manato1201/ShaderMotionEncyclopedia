/* 補正シェイプとポーズ空間変形 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "corrective-pose-space",
  cat: "constraints",
  kind: "motion",
  order: 2150,
  title: "補正シェイプとポーズ空間変形",
  aka: ["Corrective Pose Space Deformation"],
  summary: "肘を曲げたときに細くなる腕へ補正を加えることで、筋肉らしい形が保たれる。デモでは球面の模様の変化を、ポーズに応じた補正の模式として見せる。",
  loop: 10,
  uses: ["game", "film"],
  impressions: ["soft", "explanatory"],
  compare: { off: "曲げると形が潰れる", on: "ポーズに応じて形を補正" },
  values: ["loop 10s", "count 38 · freq 5", "cycles 3 / loop · amp 0.48", "#166534 → #86efac → #f97316"],
};
export default meta;
