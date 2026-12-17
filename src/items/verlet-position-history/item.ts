/* 位置ベルレ積分(位置の履歴) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "verlet-position-history",
  cat: "physics",
  kind: "motion",
  order: 2030,
  title: "位置ベルレ積分(位置の履歴)",
  aka: ["Position Verlet Integration"],
  summary: "速度を明示的に持たない代わりに位置を直接直せるため、距離拘束を位置の修正として素直に適用できる。デモでは位置の履歴から次の位置が決まり、拘束で引き戻される様子として見せる。",
  loop: 10,
  uses: ["film", "diagram"],
  impressions: ["tense", "explanatory"],
  compare: { off: "速度を持って進める", on: "位置履歴から進める" },
  values: ["loop 10s", "count 90 · freq 12", "cycles 4 / loop · amp 0.5", "#ff7b00 → #ffea00 → #0077b6"],
};
export default meta;
