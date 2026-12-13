/* 誘電体のF0(正面の反射率) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "dielectric-f0",
  cat: "surface",
  kind: "shader",
  order: 1020,
  title: "誘電体のF0(正面の反射率)",
  aka: ["Dielectric F0", "IOR", "フレネル反射率"],
  summary: "ガラスや水のような非金属では、正面から見た反射率F0が屈折率だけで決まり、斜めになるほど反射は1へ近づく。屈折率1.5ならF0は0.04で、輪郭だけが鏡のように光る。",
  loop: 8,
  uses: ["product", "game", "diagram"],
  impressions: ["explanatory", "calm"],
  compare: { off: "反射率をF0(IOR 1.5で0.04)で一定にする", on: "Schlick近似で斜めほど強く" },
  values: ["IOR 1.5", "F0 = ((1.5-1)/(1.5+1))^2 = 0.04", "roughness 0.18", "斜めでは反射率→1"],
  related: ["clearcoat-layer", "refraction-glass", "cubemap-reflection"],
};
export default meta;
