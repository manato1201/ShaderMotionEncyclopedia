/* トルクとてこの腕の長さ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "torque-lever-arm",
  cat: "body",
  kind: "motion",
  order: 2250,
  title: "トルクとてこの腕の長さ",
  aka: ["Torque and Lever Arm"],
  summary: "同じ重さでも、体から離して持つほど関節への負担は増える。デモでは支点からの距離で要素の傾きが変わる様子として見せる。",
  loop: 10,
  uses: ["film", "diagram"],
  impressions: ["tense", "explanatory"],
  compare: { off: "力の大きさだけで負担が決まる", on: "距離が長いほど負担が増える" },
  values: ["loop 10s", "count 40 · freq 12", "cycles 1 / loop · amp 0.36", "#4cc9f0 → #4361ee → #f72585"],
};
export default meta;
