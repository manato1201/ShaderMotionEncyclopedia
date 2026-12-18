/* 加速して進む(イーズイン) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "accelerate-move",
  cat: "motion-basic",
  kind: "motion",
  order: 10,
  title: "加速して進む(イーズイン)",
  aka: ["Accelerate", "Ease In", "加速"],
  summary: "止まった状態から少しずつ速くなり、終点では最も速いまま到着する動き。重い物が動き出す感じや、画面の外へ勢いよく去る動きに向く。",
  loop: 6,
  uses: ["film", "game", "ui"],
  impressions: ["bold", "brisk"],
  compare: { off: "等速で進む", on: "加速して進む" },
  values: ["距離 3.2 · 移動 2.4s", "p = u²", "速さ 0 → 2.67 /s", "目盛りの間隔が広がる"],
  related: ["linear-move", "decelerate-move", "back-ease-move", "stretch-anticipation"]
};
export default meta;
