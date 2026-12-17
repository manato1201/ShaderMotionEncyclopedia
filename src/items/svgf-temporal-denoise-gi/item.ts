/* SVGF(分散誘導の時間蓄積) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "svgf-temporal-denoise-gi",
  cat: "lighting",
  kind: "shader",
  order: 2870,
  title: "SVGF(分散誘導の時間蓄積)",
  aka: ["Spatiotemporal Variance-Guided Filtering"],
  summary: "少ないレイの間接光は粒立つため、過去フレームと近傍を分散に応じて混ぜると輪郭を保ちながら均せる。デモでは粒立ちが輪郭を残して均される様子として見せる。",
  loop: 5,
  uses: ["game", "diagram"],
  impressions: ["calm", "explanatory"],
  compare: { off: "粒立ったままの間接光", on: "輪郭を保って均された間接光" },
  values: ["loop 5s", "count 61 · freq 6", "cycles 1 / loop · amp 0.54", "#f72585 → #4361ee → #4cc9f0"],
};
export default meta;
