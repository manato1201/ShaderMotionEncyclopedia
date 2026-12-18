/* 挿入画(手元の寄り) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "insert-cutaway-detail",
  cat: "motion-camera",
  kind: "motion",
  order: 150,
  title: "挿入画(手元の寄り)",
  aka: ["Insert Shot"],
  summary: "部屋の全景の途中で机の上の懐中時計と鍵へカットして寄ると、細部と時刻が伝わり、時間の経過もつなげる。映像編集の基本の画のつなぎ方。",
  loop: 6,
  uses: ["film"],
  impressions: ["calm", "explanatory"],
  compare: { off: "寄らないので細部が見えない", on: "挿入画で時計と鍵を見せる" },
  values: ["loop 6s", "寄り 2.0–4.3s", "寄りで時計まで約1.5→1.3"],
};
export default meta;
