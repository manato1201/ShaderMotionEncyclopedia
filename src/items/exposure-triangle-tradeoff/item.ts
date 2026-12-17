/* 露出の三要素の綱引き — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "exposure-triangle-tradeoff",
  cat: "camera",
  kind: "motion",
  order: 2270,
  title: "露出の三要素の綱引き",
  aka: ["Exposure Triangle"],
  summary: "明るさを保ちながらぼけやノイズの性格を選ぶのが露出の設計である。デモでは棒の高さの配分を三条件の配分になぞらえた模式として見せる。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["tense", "explanatory"],
  compare: { off: "一つの条件だけで明るさが決まる", on: "三条件の配分で性格が変わる" },
  values: ["loop 6s", "count 28 · freq 5", "cycles 4 / loop · amp 0.54", "#f4a261 → #264653 → #e9c46a"],
};
export default meta;
