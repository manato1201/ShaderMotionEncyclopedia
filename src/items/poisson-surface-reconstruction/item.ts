/* ポアソン表面復元 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "poisson-surface-reconstruction",
  cat: "geometryproc",
  kind: "shader",
  order: 2280,
  title: "ポアソン表面復元",
  aka: ["Poisson Surface Reconstruction"],
  summary: "法線付き点群から指示関数の勾配場を作り、ポアソン方程式を解いて等値面として表面を取り出す。デモでは散らばった点と法線の向きから、滑らかな閉曲面が浮かび上がる様子として見せる。",
  loop: 6,
  uses: ["ui", "diagram"],
  impressions: ["soft", "explanatory"],
  compare: { off: "法線付きの点群", on: "復元された閉曲面" },
  values: ["loop 6s", "count 45 · freq 16", "cycles 4 / loop · amp 0.33", "#ef476f → #ffd166 → #06d6a0"],
};
export default meta;
