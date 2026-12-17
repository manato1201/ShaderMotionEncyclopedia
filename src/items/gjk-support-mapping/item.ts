/* GJK法(サポート写像) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "gjk-support-mapping",
  cat: "physics",
  kind: "motion",
  order: 2110,
  title: "GJK法(サポート写像)",
  aka: ["GJK Algorithm"],
  summary: "形状そのものではなく差集合を相手にすることで、任意の凸形状同士を同じ手順で判定できる。デモでは差集合の中で単体が原点へ近づいていく様子として見せる。",
  loop: 10,
  uses: ["diagram", "ui"],
  impressions: ["tense", "explanatory"],
  compare: { off: "形状ごとに判定を書く", on: "差集合で統一して判定する" },
  values: ["loop 10s", "count 90 · freq 12", "cycles 4 / loop · amp 0.5", "#ff7b00 → #ffea00 → #0077b6"],
};
export default meta;
