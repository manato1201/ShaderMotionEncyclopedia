/* 図地分離(主題と背景の割り当て) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "figure-ground-segregation",
  cat: "depth",
  kind: "motion",
  order: 2170,
  title: "図地分離(主題と背景の割り当て)",
  aka: ["Figure-Ground Segregation"],
  summary: "輪郭は主題側に属すると読まれ、背景側はその後ろへ続く面として補完される。割り当てが反転すると、同じ絵でも前後と形の読みが入れ替わる。デモでは割り当ての反転で主題と背景が入れ替わる模様として見せる。",
  loop: 5,
  uses: ["ui", "game"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "割り当てが曖昧な模様", on: "主題と背景が定まる模様" },
  values: ["loop 5s", "count 36 · freq 9", "cycles 1 / loop · amp 0.42", "#4361ee → #f72585 → #ffd60a"],
};
export default meta;
