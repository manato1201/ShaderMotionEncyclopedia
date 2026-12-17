/* 出現後の保持時間と読解の設計 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "reveal-hold-reading-time",
  cat: "reveal",
  kind: "shader",
  order: 2280,
  title: "出現後の保持時間と読解の設計",
  aka: ["Reveal Hold and Reading Time"],
  summary: "出現が終わっても読みには時間がかかるため、すぐに次へ移ると内容が取りこぼされる。保持の長さは情報量と読みの速さの釣り合いで決まる。デモでは出現の後に静止して読める時間が続く流れとして見せる。",
  loop: 6,
  uses: ["film", "diagram"],
  impressions: ["soft", "calm"],
  compare: { off: "出現直後に次へ移る流れ", on: "読める時間が確保される流れ" },
  values: ["loop 6s", "count 12 · freq 14", "cycles 4 / loop · amp 0.465", "#7209b7 → #4cc9f0 → #f72585"],
};
export default meta;
