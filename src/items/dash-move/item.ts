/* ダッシュ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "dash-move",
  cat: "motion-character",
  kind: "motion",
  order: 70,
  title: "ダッシュ",
  aka: ["Dash", "疾走", "ダッシュモーション"],
  summary:
    "構えから一気に加速し、前傾姿勢で駆け抜ける動き。加速の瞬間に体を倒し込み、速度線と足元の土煙を添えると、通常の走りとは違う「弾ける」速さが出る。",
  loop: 4,
  uses: ["game", "film"],
  impressions: ["brisk", "bold"],
  compare: { off: "直立したままの通常のジョグ", on: "前傾して加速するダッシュと速度線" },
  values: [
    "loop 4s",
    "構え 0.6s → 加速 0.6s → 疾走 → 減速",
    "最高速度 9.0 m/s(ジョグ 3.0 m/s)",
    "前傾 最大 34°",
    "速度線 40 本 · 土煙 24 個",
  ],
  related: ["walk-cycle-bob", "speed-ramping-rate-change"],
};
export default meta;
