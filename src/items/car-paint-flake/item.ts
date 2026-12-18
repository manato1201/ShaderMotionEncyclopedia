/* 車の塗装フレーク — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "car-paint-flake",
  cat: "shader-surface",
  kind: "shader",
  order: 1160,
  title: "車の塗装フレーク",
  aka: ["Car Paint", "Metallic Flake", "メタリック塗装"],
  summary:
    "車のメタリック塗装は、色の層に小さな金属片(フレーク)が浮かび、クリアコートが表面で光を返す。フレークのきらめきとクリアの反射を分けると塗装らしくなる。",
  loop: 8,
  uses: ["game", "film", "product"],
  impressions: ["immersive", "bold"],
  compare: { off: "つや消しの単色塗装", on: "フレークがきらめくメタリック" },
  values: [
    "loop 8s",
    "フレーク flake 1.0",
    "クリアコート 1.0",
    "車体は押し出し成形",
  ],
  related: ["clearcoat-layer", "ggx-specular", "fresnel-rim", "eye-shader"],
};
export default meta;
