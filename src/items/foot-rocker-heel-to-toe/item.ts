/* かかとからつま先への転がり — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "foot-rocker-heel-to-toe",
  cat: "body",
  kind: "motion",
  order: 2040,
  title: "かかとからつま先への転がり",
  aka: ["Foot Rocker Sequence"],
  summary: "足は平らに着いて平らに離れるのではなく、転がるように接地する。デモでは曲線の波の進みを、支点が後ろから前へ移る転がりになぞらえた模式として見せる。",
  loop: 8,
  uses: ["game", "film"],
  impressions: ["soft", "calm"],
  compare: { off: "足裏全体が同時に接地する", on: "支点が前へ移り転がる" },
  values: ["loop 8s", "count 32 · freq 9", "cycles 4 / loop · amp 0.36", "#f4a261 → #264653 → #e9c46a"],
};
export default meta;
