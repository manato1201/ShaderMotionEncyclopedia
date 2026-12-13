/* グーローシェーディング(頂点で光を計算) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "gouraud-vertex-lighting",
  cat: "lighting",
  kind: "shader",
  order: 1060,
  title: "グーローシェーディング(頂点で光を計算)",
  aka: ["Gouraud", "頂点ライティング", "色の補間"],
  summary: "光の計算を頂点だけで行い、面の内側は色を補間する。頂点が粗い球ではハイライトが頂点に張り付き、面の途中で山が消える様子が、画素ごとの計算との差として見える。",
  loop: 8,
  uses: ["game", "diagram", "ui"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "画素ごとの計算", on: "頂点ごとの計算+色の補間" },
  values: ["計算は頂点のみ", "二十面体 detail 1 · 八面体 detail 0", "shininess 48", "回転台 8s / 1 周"],
  related: ["flat-shading-facets", "phong-specular", "lambert-diffuse"],
};
export default meta;
