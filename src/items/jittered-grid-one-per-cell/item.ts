/* マルチジッタ格子(行と列にも一点) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "jittered-grid-one-per-cell",
  cat: "array",
  kind: "motion",
  order: 2060,
  title: "マルチジッタ格子(行と列にも一点)",
  aka: ["Multi-Jittered Sampling"],
  summary: "一マスに一点という制約が密度を均一に保ち、行と列の帯にも一点ずつ入る相関が軸方向の偏りも崩す。デモでは格子の枠の中で点がばらつきながら全体は均一に覆う様子として見せる。",
  loop: 10,
  uses: ["film", "diagram"],
  impressions: ["tense", "explanatory"],
  compare: { off: "規則正しい格子配置", on: "マスと行列の帯に一点ずつの配置" },
  values: ["loop 10s", "count 81 · freq 12", "cycles 4 / loop · amp 0.5", "#ff7b00 → #ffea00 → #0077b6"],
};
export default meta;
