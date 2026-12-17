/* ループ用ノイズの円環標本 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "loop-noise-circular-sampling",
  cat: "interpolation",
  kind: "motion",
  order: 2370,
  title: "ループ用ノイズの円環標本",
  aka: ["Looping Noise by Circular Sampling"],
  summary: "円環を一周して戻る経路でノイズを読むと、揺れは不規則でも出発点へ必ず戻る。デモでは不規則に見えて境目で跳ばない揺れの並びとして見せる。",
  loop: 6,
  uses: ["game", "diagram"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "不規則で頭尾が合わない", on: "不規則でも頭尾が合う" },
  values: ["loop 6s", "count 65 · freq 11", "cycles 4 / loop · amp 0.53", "#9b5de5 → #00f5d4 → #fee440"],
};
export default meta;
