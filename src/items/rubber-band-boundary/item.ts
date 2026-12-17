/* 境界のゴム抵抗 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "rubber-band-boundary",
  cat: "uimotion",
  kind: "motion",
  order: 2180,
  title: "境界のゴム抵抗",
  aka: ["Rubber Band Boundary"],
  summary: "端まで来ると動きが重くなり離すと戻るため、行き止まりであることが言葉なしに分かる。デモでは曲線の波の端の弱まりを、境界の抵抗になぞらえた模式として見せる。",
  loop: 6,
  uses: ["ui", "diagram"],
  impressions: ["tense", "explanatory"],
  compare: { off: "端で突然止まるか無限に動く", on: "端を超えると抵抗が増える" },
  values: ["loop 6s", "count 59 · freq 8", "cycles 2 / loop · amp 0.23", "#0f766e → #5eead4 → #facc15"],
};
export default meta;
