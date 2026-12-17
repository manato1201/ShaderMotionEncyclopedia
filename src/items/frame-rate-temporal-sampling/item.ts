/* フレームレートと時間の標本化 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "frame-rate-temporal-sampling",
  cat: "camera",
  kind: "motion",
  order: 2260,
  title: "フレームレートと時間の標本化",
  aka: ["Frame Rate and Temporal Sampling"],
  summary: "記録の間隔が粗いと、速い周期運動は実際と違う向きや速さに見える。デモでは回転体を周期運動の模式として見せ、標本化間隔で見え方が変わる条件は考え方として示す。",
  loop: 5,
  uses: ["diagram", "film"],
  impressions: ["calm", "soft"],
  compare: { off: "動きが連続して記録される", on: "間隔次第で逆回転に見える" },
  values: ["loop 5s", "count 16 · freq 3", "cycles 3 / loop · amp 0.48", "#80ed99 → #22577a → #c7f9cc"],
};
export default meta;
