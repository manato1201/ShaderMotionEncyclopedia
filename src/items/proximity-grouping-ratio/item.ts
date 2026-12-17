/* 近接による群化と間隔比 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "proximity-grouping-ratio",
  cat: "array",
  kind: "motion",
  order: 2120,
  title: "近接による群化と間隔比",
  aka: ["Proximity Grouping"],
  summary: "同じ点群でも、間隔の付け方だけで行にも列にも群として読めるようになる。デモでは間隔の比を変えるにつれて群の読み方が切り替わる様子として見せる。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["soft", "calm"],
  compare: { off: "等間隔で群が読めない", on: "間隔比で群が現れる" },
  values: ["loop 6s", "count 72 · freq 10", "cycles 1 / loop · amp 0.25", "#22223b → #9a8c98 → #f2e9e4"],
};
export default meta;
