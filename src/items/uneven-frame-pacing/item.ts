/* フレームペーシングの不均一 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "uneven-frame-pacing",
  cat: "interpolation",
  kind: "motion",
  order: 2440,
  title: "フレームペーシングの不均一",
  aka: ["Uneven Frame Pacing"],
  summary: "平均では十分に速くても、間隔の長い所と短い所が混ざるとカクつきとして知覚される。デモでは間隔のばらついた並びが進む要素として見せる。",
  loop: 10,
  uses: ["film", "game"],
  impressions: ["explanatory", "bold"],
  compare: { off: "間隔がそろって滑らか", on: "間隔がばらついてカクつく" },
  values: ["loop 10s", "count 41 · freq 6", "cycles 3 / loop · amp 0.5", "#e63946 → #f1fa8c → #457b9d"],
};
export default meta;
