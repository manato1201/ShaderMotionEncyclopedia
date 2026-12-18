/* ストロボの断続光(動きを止めて見せる) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "strobe-pulse",
  cat: "motion-special",
  kind: "motion",
  order: 200,
  title: "ストロボの断続光(動きを止めて見せる)",
  aka: ["Strobe Light", "閃光で止める"],
  summary: "短い閃光を等間隔に繰り返すと、動いている物が閃光の瞬間の姿だけ並んで見える。回転や落下の途中経過を切り取るので、速い動きの確認や、舞台で時間を止めたような効果に使える。",
  loop: 4,
  uses: ["film", "game", "diagram"],
  impressions: ["tense", "explanatory"],
  compare: { off: "連続光で滑らかに動く", on: "閃光の瞬間だけ見える" },
  values: ["閃光 13 回 / 4s", "点灯の割合 14%", "球の周回 4s で 1 周", "環境光 75%"],
  related: ["lightning-flash", "neon-sign-flicker", "glow-pulse-light"]
};
export default meta;
