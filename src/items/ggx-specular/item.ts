/* GGX鏡面反射(粗さで広がるハイライト) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "ggx-specular",
  cat: "shader-light",
  kind: "shader",
  order: 270,
  title: "GGX鏡面反射(粗さで広がるハイライト)",
  aka: ["GGX", "Trowbridge-Reitz", "マイクロファセット"],
  summary: "微小面の向きの分布 D、遮蔽 G、フレネル F を掛け合わせ、粗さでハイライトの広がりと強さを決める。粗いほど光は広く弱く、滑らかなほど狭く強くなり、金属やプラスチックの質感の土台になる。",
  loop: 8,
  uses: ["game", "product", "film"],
  impressions: ["calm", "explanatory"],
  compare: { off: "Blinn-Phong の丸い山", on: "GGX(D・G・F)" },
  values: ["roughness 0.18 · 0.38 · 0.62", "F0 0.04(誘電体)", "spec = D·G·F / (4·N·L·N·V)", "揺れ ±20° / 8s"],
  related: ["phong-specular", "ibl-environment-map", "fresnel-rim", "aniso-highlight"]
};
export default meta;
