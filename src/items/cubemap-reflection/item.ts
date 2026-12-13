/* キューブマップ反射(環境を映す金属) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "cubemap-reflection",
  cat: "surface",
  kind: "shader",
  order: 1120,
  title: "キューブマップ反射(環境を映す金属)",
  aka: ["Cubemap Reflection", "Environment Map", "映り込み"],
  summary: "反射ベクトルの向きでキューブマップを引き、周囲の環境をそのまま映す。映り込みの形が金属の質感を決めるが、このデモでは直接光の鏡面も別に足している。offでも式で作った環境反射が残る。",
  loop: 8,
  uses: ["game", "product", "film"],
  impressions: ["immersive", "bold"],
  compare: { off: "キューブマップなし(式の環境反射+鏡面)", on: "キューブマップを映す" },
  values: ["roughness 0.12", "reflection 1.0", "キューブマップ 128px×6面"],
  related: ["planar-reflection", "dielectric-f0", "matcap-lookup"],
};
export default meta;
