/* ブレンドスペース — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "blend-space",
  cat: "motion-blend",
  kind: "motion",
  order: 60,
  title: "ブレンドスペース",
  aka: ["Blend Space", "ブレンドツリー", "モーションブレンド", "歩きと走り"],
  summary:
    "止まる・歩く・走るの動きを、速度に合わせて滑らかに混ぜる仕組み。中央の走り手の左右に低速と高速の残像を置き、歩幅と腕の振りと体の傾きが速度で少しずつ増える様子を比べる。",
  loop: 8,
  uses: ["game", "film"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "速度で切り替わる動き", on: "滑らかに混ざる動き" },
  values: [
    "loop 8s",
    "最高速度 maxSpeed 3.20m/s",
    "混ぜ幅 blendWidth 0.90",
    "歩幅・腕振り・傾きを速度で補間",
    "地面の縞は距離と同期",
    "残像 2体(低速・高速)",
  ],
  related: ["walk-cycle-bob", "arm-swing-counter-rotation"],
};
export default meta;
