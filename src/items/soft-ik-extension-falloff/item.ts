/* ソフトIK(伸び切り付近の緩和) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "soft-ik-extension-falloff",
  cat: "constraints",
  kind: "motion",
  order: 2140,
  title: "ソフトIK(伸び切り付近の緩和)",
  aka: ["Soft IK"],
  summary: "腕がまっすぐになる瞬間のカクつきを、事前に緩めることで滑らかな到達になる。デモでは連なりの揺れを、伸び切り付近で緩める模式として見せる。",
  loop: 8,
  uses: ["game", "film"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "伸び切る瞬間に跳ぶ", on: "手前から緩めて滑らかに到達" },
  values: ["loop 8s", "count 31 · freq 4", "cycles 2 / loop · amp 0.43", "#334155 → #94a3b8 → #22d3ee"],
};
export default meta;
