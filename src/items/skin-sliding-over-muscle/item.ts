/* 筋肉の上を滑る皮膚 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "skin-sliding-over-muscle",
  cat: "deform",
  kind: "shader",
  order: 2200,
  title: "筋肉の上を滑る皮膚",
  aka: ["Skin Sliding"],
  summary: "皮膚層が下の筋肉に対して接線方向へ滑ることを許し、関節の伸縮で皮膚が引っ張られすぎないようにする。デモでは関節を曲げても皮膚が滑って、表面の模様が伸びすぎない様子として見せる。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["bold", "tense"],
  compare: { off: "引っ張られて伸びる皮膚", on: "滑って伸びを逃がす皮膚" },
  values: ["loop 6s", "count 90 · freq 11", "cycles 3 / loop · amp 0.48", "#00bbf9 → #00f5d4 → #f15bb5"],
};
export default meta;
