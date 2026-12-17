/* 因果の起点から広がる反応 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "causal-origin-emanation",
  cat: "uimotion",
  kind: "motion",
  order: 2120,
  title: "因果の起点から広がる反応",
  aka: ["Causal Origin Emanation"],
  summary: "触れた場所から反応が広がれば、どの操作が何を引き起こしたかが迷わない。デモでは一点を中心に放射状に開く様子として見せる。",
  loop: 5,
  uses: ["ui", "product"],
  impressions: ["tense", "explanatory"],
  compare: { off: "反応が別の場所で起きる", on: "触れた点から反応が広がる" },
  values: ["loop 5s", "count 17 · freq 14", "cycles 4 / loop · amp 0.33", "#b45309 → #fcd34d → #38bdf8"],
};
export default meta;
