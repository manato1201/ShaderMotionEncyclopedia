/* ロールバック再模擬(巻き戻して差し替える) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "rollback-resimulation",
  cat: "interpolation",
  kind: "motion",
  order: 2480,
  title: "ロールバック再模擬(巻き戻して差し替える)",
  aka: ["Rollback Resimulation"],
  summary: "予測で進めた状態を巻き戻して正しい入力で進め直すと、遅れを待たずに正確さを取り戻せる。デモでは関節の列が少し戻ってから進み直す要素として見せる。",
  loop: 8,
  uses: ["diagram", "film"],
  impressions: ["explanatory", "calm"],
  compare: { off: "入力を待って遅れる", on: "巻き戻して進み直す" },
  values: ["loop 8s", "count 69 · freq 5", "cycles 3 / loop · amp 0.32", "#7209b7 → #f72585 → #4cc9f0"],
};
export default meta;
