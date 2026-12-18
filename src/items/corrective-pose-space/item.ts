/* 曲げても潰れない腕(補正シェイプ) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "corrective-pose-space",
  cat: "motion-blend",
  kind: "motion",
  order: 100,
  title: "曲げても潰れない腕(補正シェイプ)",
  aka: ["Corrective Pose Space Deformation"],
  summary: "肘を曲げたときに細く潰れる腕へ、ポーズに応じた補正シェイプを加えると、上腕二頭筋が盛り上がって筋肉らしい形が保たれる。",
  loop: 10,
  uses: ["game", "film"],
  impressions: ["soft", "explanatory"],
  compare: { off: "曲げるほど腕が細く潰れる", on: "二頭筋が盛り上がり太さを保つ" },
  values: ["loop 10s", "肘 14°–128°", "二頭筋 ×1.55"],
};
export default meta;
