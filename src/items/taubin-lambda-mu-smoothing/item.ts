/* Taubin平滑化(λ-μ法) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "taubin-lambda-mu-smoothing",
  cat: "geometryproc",
  kind: "shader",
  order: 2250,
  title: "Taubin平滑化(λ-μ法)",
  aka: ["Taubin Smoothing"],
  summary: "正の係数で縮める平滑化と負の係数で膨らませる平滑化を交互に行い、体積の縮小を抑える。デモではざらついた表面が滑らかになっても、全体の大きさが保たれる様子として見せる。",
  loop: 10,
  uses: ["game", "diagram"],
  impressions: ["explanatory", "bold"],
  compare: { off: "ざらついた表面", on: "体積を保って滑らかになった表面" },
  values: ["loop 10s", "count 24 · freq 13", "cycles 1 / loop · amp 0.18", "#2ec4b6 → #f4f1de → #e07a5f"],
};
export default meta;
