/* リバースフットの転がり支点 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "reverse-foot-roll-pivot",
  cat: "constraints",
  kind: "motion",
  order: 2240,
  title: "リバースフットの転がり支点",
  aka: ["Reverse Foot Rig"],
  summary: "歩行で踵から爪先へ体重が移る転がりを、支点の切替で再現できる。デモでは連なりの傾きを足の転がりの模式として見せ、支点の切替は考え方として示す。",
  loop: 4,
  uses: ["game", "film"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "足首だけで回して滑る", on: "支点を切り替えて転がる" },
  values: ["loop 4s", "count 43 · freq 4", "cycles 2 / loop · amp 0.23", "#0f766e → #5eead4 → #facc15"],
};
export default meta;
