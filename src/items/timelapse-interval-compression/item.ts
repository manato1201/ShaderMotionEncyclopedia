/* タイムラプス(間欠撮影による圧縮) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "timelapse-interval-compression",
  cat: "interpolation",
  kind: "motion",
  order: 2530,
  title: "タイムラプス(間欠撮影による圧縮)",
  aka: ["Timelapse"],
  summary: "撮影間隔を再生間隔より長く取ることで、目に見えない遅い変化が動きとして現れる。デモではゆっくり変わる並びが速く移る要素として見せる。",
  loop: 8,
  uses: ["film", "ui"],
  impressions: ["brisk", "bold"],
  compare: { off: "遅すぎて変化が見えない", on: "圧縮されて動きが見える" },
  values: ["loop 8s", "count 31 · freq 7", "cycles 4 / loop · amp 0.19", "#9b5de5 → #00f5d4 → #fee440"],
};
export default meta;
