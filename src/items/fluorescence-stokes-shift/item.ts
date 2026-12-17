/* 蛍光とストークスシフト — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "fluorescence-stokes-shift",
  cat: "optics",
  kind: "shader",
  order: 2120,
  title: "蛍光とストークスシフト",
  aka: ["Fluorescence / Stokes Shift"],
  summary: "蛍光物質は短波長を吸収して長波長を放つため、紫外線の下で可視光に光る。デモでは板が励起光の色と違う色で光る様子として見せる。",
  loop: 10,
  uses: ["ui", "diagram"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "吸収した色のまま", on: "長波長へずれて光る" },
  values: ["loop 10s", "count 16 · freq 10", "cycles 2 / loop · amp 0.2", "#fca5a5 → #fde68a → #14532d"],
};
export default meta;
