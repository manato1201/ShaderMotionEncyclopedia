/* 軸線を越えない180度の規則 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "axis-180-degree-rule",
  cat: "camera",
  kind: "motion",
  order: 2070,
  title: "軸線を越えない180度の規則",
  aka: ["180-Degree Rule"],
  summary: "軸線を越えると、二人の左右が突然入れ替わって見える。デモでは板上の格子を軸線とその両側の模式として見せ、同じ側に留まる条件を表す。",
  loop: 5,
  uses: ["film", "product"],
  impressions: ["soft", "calm"],
  compare: { off: "軸線を越えて左右が反転する", on: "同じ側から撮り左右が保たれる" },
  values: ["loop 5s", "count 16 · freq 15", "cycles 3 / loop · amp 0.54", "#90caf9 → #1565c0 → #ffcc80"],
};
export default meta;
