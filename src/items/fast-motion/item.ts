/* ファストモーション — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "fast-motion",
  cat: "motion-special",
  kind: "motion",
  order: 20,
  title: "ファストモーション",
  aka: ["Fast Motion", "早回し", "タイムラプス", "倍速"],
  summary:
    "時間の流れを速める演出。走る人の脚と腕、時計の針、流れる景色がそろって倍速になり、残像が速度感を足す。速さの倍率をそろえるのが要。",
  loop: 6,
  uses: ["film", "game", "ui"],
  impressions: ["brisk", "bold"],
  compare: { off: "通常の速さ", on: "4倍速の世界" },
  values: [
    "loop 6s",
    "倍率 speedScale 4.00倍",
    "残像 ghostAmt 0.70",
    "時計の針も同じ倍率",
    "脚 1歩/秒 → 4歩/秒",
  ],
  related: ["slow-motion-time-scale", "speed-ramping-rate-change"],
};
export default meta;
