/* CCD法(末端から順に回す) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "ccd-ik-iteration",
  cat: "constraints",
  kind: "motion",
  order: 2020,
  title: "CCD法(末端から順に回す)",
  aka: ["Cyclic Coordinate Descent IK"],
  summary: "関節が多い鎖でも、末端から順に回す繰り返しで先端が目標へ近づいていく。デモでは連なりの揺れを、目標へ少しずつ寄る反復の模式として見せる。",
  loop: 5,
  uses: ["game", "film"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "一回の計算で解けない", on: "末端から順に回して反復" },
  values: ["loop 5s", "count 19 · freq 4", "cycles 2 / loop · amp 0.23", "#0f766e → #5eead4 → #facc15"],
};
export default meta;
