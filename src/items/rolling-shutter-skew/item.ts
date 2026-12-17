/* ローリングシャッターの傾き — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "rolling-shutter-skew",
  cat: "camera",
  kind: "motion",
  order: 2240,
  title: "ローリングシャッターの傾き",
  aka: ["Rolling Shutter Skew"],
  summary: "読み出しに時間がかかると、画面の上と下で撮影時刻がずれる。デモでは波打つ面の位相のずれを、行ごとの読み出し時刻差になぞらえた模式として見せる。",
  loop: 10,
  uses: ["film", "diagram"],
  impressions: ["explanatory", "calm"],
  compare: { off: "全行が同時に記録される", on: "行ごとに時刻がずれ傾く" },
  values: ["loop 10s", "count 40 · freq 12", "cycles 1 / loop · amp 0.36", "#4cc9f0 → #4361ee → #f72585"],
};
export default meta;
