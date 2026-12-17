/* 着地の衝撃を関節で吸収する — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "landing-impact-absorption",
  cat: "body",
  kind: "motion",
  order: 2080,
  title: "着地の衝撃を関節で吸収する",
  aka: ["Landing Impact Absorption"],
  summary: "硬く着地すると衝撃は短時間に集中し、深く沈むと分散する。デモでは関節の連なりの屈曲として、接地後に沈み込む模式を見せる。",
  loop: 6,
  uses: ["ui", "diagram"],
  impressions: ["calm", "soft"],
  compare: { off: "接地と同時に硬く止まる", on: "関節が曲がり沈み込む" },
  values: ["loop 6s", "count 28 · freq 4", "cycles 4 / loop · amp 0.18", "#a5d6a7 → #2e7d32 → #fff59d"],
};
export default meta;
