/* 鏡面ハイライトの形による曲面の読み — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "specular-highlight-curvature-cue",
  cat: "depth",
  kind: "motion",
  order: 2240,
  title: "鏡面ハイライトの形による曲面の読み",
  aka: ["Specular Highlight Shape Cue"],
  summary: "平らな面ではハイライトは小さくまとまり、曲がった面では曲率に応じて伸びたり歪んだりする。その形を読むことで、陰影だけでは分かりにくい曲面の様子が伝わる。デモでは曲率の違う面の上でハイライトの形が変わる様子として見せる。",
  loop: 8,
  uses: ["game", "diagram"],
  impressions: ["immersive", "explanatory"],
  compare: { off: "ハイライトのない面", on: "ハイライトの形で曲面が読める面" },
  values: ["loop 8s", "count 60 · freq 16", "cycles 4 / loop · amp 0.285", "#06d6a0 → #118ab2 → #073b4c"],
};
export default meta;
