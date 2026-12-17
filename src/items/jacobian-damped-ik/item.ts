/* ヤコビアン法と減衰最小二乗 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "jacobian-damped-ik",
  cat: "constraints",
  kind: "motion",
  order: 2040,
  title: "ヤコビアン法と減衰最小二乗",
  aka: ["Jacobian Damped Least Squares IK"],
  summary: "複数の目標や拘束を同時に扱え、特異な姿勢でも減衰によって暴れを抑えられる。デモでは連なり全体の動きを、目標へ少しずつ寄る更新の模式として見せる。",
  loop: 8,
  uses: ["game", "diagram"],
  impressions: ["bold", "explanatory"],
  compare: { off: "目標ごとに個別に解く", on: "複数拘束を一括して解く" },
  values: ["loop 8s", "count 33 · freq 6", "cycles 4 / loop · amp 0.33", "#b45309 → #fcd34d → #38bdf8"],
};
export default meta;
