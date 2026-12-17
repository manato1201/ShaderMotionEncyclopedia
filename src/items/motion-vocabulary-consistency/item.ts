/* モーション語彙の一貫性 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "motion-vocabulary-consistency",
  cat: "uimotion",
  kind: "motion",
  order: 2150,
  title: "モーション語彙の一貫性",
  aka: ["Motion Vocabulary Consistency"],
  summary: "追加はいつも同じ現れ方、削除はいつも同じ消え方であれば、利用者は動きだけで意味を読み取れる。デモでは同じ種類の変化が同じ動きを繰り返す様子として見せる。",
  loop: 10,
  uses: ["ui", "film"],
  impressions: ["soft", "explanatory"],
  compare: { off: "同じ意味でも動きが毎回違う", on: "意味ごとに動きが固定" },
  values: ["loop 10s", "count 38 · freq 5", "cycles 3 / loop · amp 0.48", "#166534 → #86efac → #f97316"],
};
export default meta;
