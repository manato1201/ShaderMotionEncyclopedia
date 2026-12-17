/* 最近傍補間(零次ホールドとブロック化) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "nearest-neighbor-zero-order-hold",
  cat: "interpolation",
  kind: "motion",
  order: 2250,
  title: "最近傍補間(零次ホールドとブロック化)",
  aka: ["Nearest Neighbor Interpolation"],
  summary: "混ぜずに最も近い値を選ぶため輪郭は鋭く保たれるが、拡大すると区画のブロックが見える。デモでは区画ごとに色が切り替わる板の模様として見せる。",
  loop: 10,
  uses: ["diagram", "film"],
  impressions: ["explanatory", "calm"],
  compare: { off: "混ざって輪郭がぼやける", on: "区画ごとに切り替わる" },
  values: ["loop 10s", "count 38 · freq 10", "cycles 1 / loop · amp 0.24", "#4361ee → #4cc9f0 → #ffd60a"],
};
export default meta;
