/* Catmull-Romスプライン(全点を通る自動接線) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "catmull-rom-spline",
  cat: "interpolation",
  kind: "motion",
  order: 2030,
  title: "Catmull-Romスプライン(全点を通る自動接線)",
  aka: ["Catmull-Rom Spline"],
  summary: "制御点列をすべて通り、前後の点から接線を決めるため、手描きの経路化に向く。デモでは点を順に貫く滑らかな軌跡として見せる。",
  loop: 6,
  uses: ["film", "game"],
  impressions: ["explanatory", "bold"],
  compare: { off: "点を結ぶ折れ線", on: "全点を通る滑らかな曲線" },
  values: ["loop 6s", "count 30 · freq 9", "cycles 3 / loop · amp 0.28", "#7209b7 → #f72585 → #4cc9f0"],
};
export default meta;
