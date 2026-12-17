/* デルタトラッキングとヌル衝突 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "delta-tracking-null-collision",
  cat: "volumetrics",
  kind: "shader",
  order: 2240,
  title: "デルタトラッキングとヌル衝突",
  aka: ["Delta Tracking"],
  summary: "デルタトラッキングは密度の上限に合わせて仮想粒子を足し、衝突候補を均一な分布から引いて本物かどうかを確率で判定する。デモでは光線上の衝突候補が採否される様子として見せる。",
  loop: 5,
  uses: ["film", "diagram"],
  impressions: ["explanatory", "bold"],
  compare: { off: "不均一密度では距離が引けない", on: "仮想衝突で均一化して引ける" },
  values: ["loop 5s", "count 20 · freq 11", "cycles 3 / loop · amp 0.54", "#3a0ca3 → #4361ee → #4cc9f0"],
};
export default meta;
