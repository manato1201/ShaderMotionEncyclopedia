/* ジェスチャーの準備・ストローク・回収 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "gesture-phases-stroke",
  cat: "body",
  kind: "motion",
  order: 2170,
  title: "ジェスチャーの準備・ストローク・回収",
  aka: ["Gesture Phases"],
  summary: "手の動きの中で意味を持つのは一部であり、前後に準備と回収がある。デモでは棒の高さの波の山をストロークになぞらえ、その前後の区間を準備と回収の模式として見せる。",
  loop: 5,
  uses: ["film", "diagram"],
  impressions: ["tense", "explanatory"],
  compare: { off: "手が絶えず動き続ける", on: "ストロークの前後に準備と回収がある" },
  values: ["loop 5s", "count 16 · freq 9", "cycles 1 / loop · amp 0.3", "#4cc9f0 → #4361ee → #f72585"],
};
export default meta;
