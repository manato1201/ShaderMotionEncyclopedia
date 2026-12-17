/* 挿入画で細部と時間をつなぐ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "insert-cutaway-detail",
  cat: "camera",
  kind: "motion",
  order: 2130,
  title: "挿入画で細部と時間をつなぐ",
  aka: ["Insert Shot"],
  summary: "時計や手紙の寄りの画は、説明なしに情報を渡す。デモでは点群と中心の核として、全体の中の細部へ注意が集まる模式を見せる。",
  loop: 6,
  uses: ["film", "ui"],
  impressions: ["brisk", "bold"],
  compare: { off: "細部が見えず情報が伝わらない", on: "細部の画が情報を補う" },
  values: ["loop 6s", "count 24 · freq 14", "cycles 1 / loop · amp 0.48", "#b388ff → #651fff → #84ffff"],
};
export default meta;
