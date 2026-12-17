/* 誤りフィードバックの区別 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "error-feedback-distinctness",
  cat: "uimotion",
  kind: "motion",
  order: 2250,
  title: "誤りフィードバックの区別",
  aka: ["Error Feedback Distinctness"],
  summary: "短い横揺れのように成功とは違う動きであれば、読まなくても失敗だと分かる。デモでは曲線の列の波を、その場の揺れになぞらえた模式として見せる。",
  loop: 10,
  uses: ["ui", "film"],
  impressions: ["explanatory", "calm"],
  compare: { off: "成功と同じ動きで知らせる", on: "失敗専用の動きでその場に留まる" },
  values: ["loop 10s", "count 36 · freq 3", "cycles 1 / loop · amp 0.18", "#2563eb → #93c5fd → #f59e0b"],
};
export default meta;
