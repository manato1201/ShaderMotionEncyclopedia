/* IBL(環境マップによる照明) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "ibl-environment-map",
  cat: "lighting",
  kind: "shader",
  order: 1140,
  title: "IBL(環境マップによる照明)",
  aka: ["IBL", "Image-Based Lighting", "環境マップ"],
  summary: "周囲の景色を反射方向で引き、粗さに応じてぼかした環境光で照らす。このデモの景色は環境マップではなく式で作り、鋭い絵とぼけた絵を粗さ×1.6で混ぜる。金属は景色の色をそのまま映し、粗い面ほど映り込みが広がって柔らかくなる。",
  loop: 8,
  uses: ["product", "game", "film"],
  impressions: ["immersive", "calm"],
  compare: { off: "環境光なし(拡散+直接光)", on: "環境マップで照らす" },
  values: ["roughness 0.10 · 0.25 · 0.45", "metalness 0.90", "env 1.0", "揺れ ±20° / 8s"],
  related: ["ggx-specular", "light-probe-spherical", "matcap-lookup", "fresnel-rim"],
};
export default meta;
