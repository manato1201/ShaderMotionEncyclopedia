/* パーケット変形(タイルの漸進的変化) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "parquet-deformation",
  cat: "procedural",
  kind: "shader",
  order: 2380,
  title: "パーケット変形(タイルの漸進的変化)",
  aka: ["Parquet Deformation"],
  summary: "模様が画面を横切るにつれて別の模様へ姿を変え、境界は保たれる。デモでは場所ごとに姿を変える敷き詰めとして見せ、一様な敷き詰めとの対比で原理が読めるようにする。",
  loop: 5,
  uses: ["diagram", "ui"],
  impressions: ["soft", "explanatory"],
  compare: { off: "一様な敷き詰め", on: "場所ごとに姿を変える敷き詰め" },
  values: ["loop 5s", "count 81 · freq 4", "cycles 4 / loop · amp 0.22", "#9d4edd → #4cc9f0 → #f8f9fa"],
};
export default meta;
