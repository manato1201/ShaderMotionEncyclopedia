/* モーションキャプチャ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "motion-capture",
  cat: "motion-blend",
  kind: "motion",
  order: 220,
  title: "モーションキャプチャ",
  aka: ["Motion Capture", "モーキャプ", "マーカー"],
  summary:
    "体に付けた反射マーカーの位置を周囲のカメラで測り、関節の動きとして復元する技術。点群のままでは人の動きに見えなくても、骨格と体に結び付けると演技がそのまま蘇る。",
  loop: 4,
  uses: ["film", "game"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "マーカーの点群だけ", on: "骨格と体に復元" },
  values: [
    "loop 4s · 演技 2 周期",
    "マーカー 15 点",
    "カメラ 4 台",
    "骨 16 本",
  ],
  related: ["linear-blend-skinning", "ragdoll-joint-limits", "fk-ik-blend-switch"],
};
export default meta;
