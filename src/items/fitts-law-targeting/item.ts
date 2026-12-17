/* フィッツの法則と到達時間 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "fitts-law-targeting",
  cat: "body",
  kind: "motion",
  order: 2230,
  title: "フィッツの法則と到達時間",
  aka: ["Fitts's Law"],
  summary: "遠くて小さい的ほど狙うのに時間がかかる。デモでは道を進む移動を到達運動の模式として見せ、距離と的の大きさの影響は考え方として示す。",
  loop: 6,
  uses: ["film", "product"],
  impressions: ["bold", "explanatory"],
  compare: { off: "距離と的の大きさが時間に影響しない", on: "遠く小さい的ほど時間がかかる" },
  values: ["loop 6s", "count 24 · freq 8", "cycles 3 / loop · amp 0.24", "#90caf9 → #1565c0 → #ffcc80"],
};
export default meta;
