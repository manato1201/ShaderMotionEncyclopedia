/* 関節の自由度の型 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "joint-dof-types",
  cat: "constraints",
  kind: "motion",
  order: 2080,
  title: "関節の自由度の型",
  aka: ["Joint Degrees of Freedom"],
  summary: "指の関節は一方向、肩はあらゆる方向と、型の選択が姿勢の自然さを決める。デモでは連なりの回転を自由度の模式として見せ、軸の数の違いは考え方として示す。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "全関節が自由に回る", on: "関節ごとに軸を限定" },
  values: ["loop 6s", "count 61 · freq 10", "cycles 4 / loop · amp 0.53", "#9d174d → #f9a8d4 → #60a5fa"],
};
export default meta;
