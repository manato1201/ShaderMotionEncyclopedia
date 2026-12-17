/* センサーサイズと換算画角 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "sensor-size-crop-factor",
  cat: "camera",
  kind: "motion",
  order: 2220,
  title: "センサーサイズと換算画角",
  aka: ["Crop Factor"],
  summary: "レンズの像のうち記録される範囲は、センサーの大きさで決まる。デモでは板上の格子を記録面になぞらえ、像の中央部だけが切り取られる模式として見せる。",
  loop: 6,
  uses: ["film", "product"],
  impressions: ["soft", "calm"],
  compare: { off: "像全体が記録される", on: "中央部だけが切り取られる" },
  values: ["loop 6s", "count 24 · freq 8", "cycles 3 / loop · amp 0.24", "#90caf9 → #1565c0 → #ffcc80"],
};
export default meta;
