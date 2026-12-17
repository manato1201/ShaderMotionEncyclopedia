/* 二群のうなり — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "beat-frequency-two-groups",
  cat: "array",
  kind: "motion",
  order: 2210,
  title: "二群のうなり",
  aka: ["Beat Frequency"],
  summary: "二群がそろう時期は動きが強まり、逆になる時期は打ち消し合って静かになる。デモでは群全体の強さがゆっくり満ち欠けする様子として見せる。",
  loop: 10,
  uses: ["game", "diagram"],
  impressions: ["tense", "explanatory"],
  compare: { off: "強さが一定のまま", on: "強さが満ち欠けする" },
  values: ["loop 10s", "count 90 · freq 12", "cycles 4 / loop · amp 0.5", "#ff7b00 → #ffea00 → #0077b6"],
};
export default meta;
