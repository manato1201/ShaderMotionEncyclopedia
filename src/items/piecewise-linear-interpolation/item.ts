/* 区分線形補間(折れ点のある直線区間) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "piecewise-linear-interpolation",
  cat: "interpolation",
  kind: "motion",
  order: 2010,
  title: "区分線形補間(折れ点のある直線区間)",
  aka: ["Piecewise Linear Interpolation"],
  summary: "通過点を直線区間で結ぶ最も単純な補間で、点の上では正確でも傾きが急に変わる。デモでは折れ点で向きが切り替わる軌跡として見せる。",
  loop: 4,
  uses: ["diagram", "film"],
  impressions: ["explanatory", "calm"],
  compare: { off: "滑らかな曲線", on: "折れ点のある直線区間" },
  values: ["loop 4s", "count 16 · freq 3", "cycles 1 / loop · amp 0.18", "#4361ee → #4cc9f0 → #ffd60a"],
};
export default meta;
