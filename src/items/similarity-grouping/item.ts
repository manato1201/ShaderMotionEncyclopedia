/* 類似性による群化 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "similarity-grouping",
  cat: "array",
  kind: "motion",
  order: 2130,
  title: "類似性による群化",
  aka: ["Similarity Grouping"],
  summary: "位置が混ざっていても、同じ色や形の要素は仲間として拾われ、模様として浮かび上がる。デモでは混在した要素の中から同色の列や形が群として読める様子として見せる。",
  loop: 10,
  uses: ["diagram", "ui"],
  impressions: ["tense", "explanatory"],
  compare: { off: "位置の近さだけで読む", on: "似たもの同士で読む" },
  values: ["loop 10s", "count 90 · freq 12", "cycles 4 / loop · amp 0.5", "#ff7b00 → #ffea00 → #0077b6"],
};
export default meta;
