/* 指差しの到達と保持 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "deictic-pointing-hold",
  cat: "body",
  kind: "motion",
  order: 2190,
  title: "指差しの到達と保持",
  aka: ["Deictic Pointing"],
  summary: "指す動きは、到達した後の静止で意味が確定する。デモでは道を進む移動を対象へ向かう軌道の模式として見せ、到達後の保持は考え方として示す。",
  loop: 8,
  uses: ["diagram", "film"],
  impressions: ["explanatory", "immersive"],
  compare: { off: "指が対象を通り過ぎる", on: "到達して保持される" },
  values: ["loop 8s", "count 36 · freq 13", "cycles 3 / loop · amp 0.42", "#80ed99 → #22577a → #c7f9cc"],
};
export default meta;
