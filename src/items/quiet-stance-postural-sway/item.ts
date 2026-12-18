/* 待機モーション(呼吸と微揺れ) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "quiet-stance-postural-sway",
  cat: "motion-character",
  kind: "motion",
  order: 250,
  title: "待機モーション(呼吸と微揺れ)",
  aka: ["Postural Sway"],
  summary: "止まって立つ人物も、呼吸と重心の微小な揺れ、視線のさまよいがあると生きて見える。揺れを消すと像のように固まる。待機アニメーションの基礎。",
  loop: 4,
  uses: ["ui", "diagram"],
  impressions: ["calm", "soft"],
  compare: { off: "像のように静止", on: "呼吸と微揺れで生きて見える" },
  values: ["loop 4s", "breath 4s", "sway +-1.8cm"],
};
export default meta;
