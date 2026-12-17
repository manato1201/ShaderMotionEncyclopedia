/* バウムガルト安定化(めり込み修正) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "baumgarte-penetration-correction",
  cat: "physics",
  kind: "motion",
  order: 2190,
  title: "バウムガルト安定化(めり込み修正)",
  aka: ["Baumgarte Stabilization"],
  summary: "深くめり込むほど強く押し戻すため、積み重なりの沈みが蓄積しにくくなる。デモでは沈んだ物体が少しずつ浮き戻る様子として見せる。",
  loop: 10,
  uses: ["game", "diagram"],
  impressions: ["tense", "explanatory"],
  compare: { off: "めり込みが蓄積する", on: "めり込みに応じて押し戻す" },
  values: ["loop 10s", "count 90 · freq 12", "cycles 4 / loop · amp 0.5", "#ff7b00 → #ffea00 → #0077b6"],
};
export default meta;
