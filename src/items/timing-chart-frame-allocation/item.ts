/* タイミングチャート(コマ数配分の設計) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "timing-chart-frame-allocation",
  cat: "interpolation",
  kind: "motion",
  order: 2550,
  title: "タイミングチャート(コマ数配分の設計)",
  aka: ["Timing Chart"],
  summary: "同じ姿勢の列でもコマ数の配分で、詰まった所はゆっくり、開いた所は速く見える。デモでは間隔の詰まりと開きが並ぶ要素として見せる。",
  loop: 4,
  uses: ["game", "diagram"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "均等なコマ数配分", on: "詰まりと開きのある配分" },
  values: ["loop 4s", "count 45 · freq 13", "cycles 2 / loop · amp 0.29", "#ef476f → #ffd166 → #06d6a0"],
};
export default meta;
