/* 歩行の二重支持と単脚支持 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "gait-phase-double-support",
  cat: "body",
  kind: "motion",
  order: 2030,
  title: "歩行の二重支持と単脚支持",
  aka: ["Gait Phases"],
  summary: "歩くことは、倒れかけを次の足で受け止める繰り返しである。デモでは棒の高さの波を、両足が接地する期間と片足だけの期間が交代する模式として見せる。",
  loop: 6,
  uses: ["diagram", "film"],
  impressions: ["explanatory", "immersive"],
  compare: { off: "常に両足が接地している", on: "接地の組み合わせが交代する" },
  values: ["loop 6s", "count 24 · freq 7", "cycles 3 / loop · amp 0.3", "#80ed99 → #22577a → #c7f9cc"],
};
export default meta;
