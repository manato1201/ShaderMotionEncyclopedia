/* 重心座標補間(三角形の三頂点の重み) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "barycentric-triangle-interpolation",
  cat: "interpolation",
  kind: "motion",
  order: 2260,
  title: "重心座標補間(三角形の三頂点の重み)",
  aka: ["Barycentric Interpolation"],
  summary: "三角形内の位置を三頂点への重みで表すと、色や法線などの属性も同じ重みで運べる。デモでは三つの頂点色が混ざる面として見せる。",
  loop: 4,
  uses: ["game", "diagram"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "頂点色が区切られて並ぶ", on: "三頂点の色が混ざる面" },
  values: ["loop 4s", "count 45 · freq 13", "cycles 2 / loop · amp 0.29", "#ef476f → #ffd166 → #06d6a0"],
};
export default meta;
