/* 微分バンプ(高さの画面微分で法線を曲げる) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "bump-derivative",
  cat: "shader-light",
  kind: "shader",
  order: 120,
  title: "微分バンプ(高さの画面微分で法線を曲げる)",
  aka: ["Derivative Bump", "Bump Mapping", "摂動法線"],
  summary: "高さの値だけを用意し、画面上の微分から法線の傾きを復元して陰影を付ける。UVの接線を用意しなくても、模様の高低が浮き彫りのように見える。",
  loop: 8,
  uses: ["game", "product", "diagram"],
  impressions: ["explanatory", "bold"],
  compare: { off: "模様の色だけ(平ら)", on: "微分で法線を曲げる" },
  values: ["bump strength 1.5", "高さ = 同心円+格子の点", "法線は dFdx / dFdy から復元"],
  related: ["detail-normal-blend", "parallax-occlusion", "roughness-variation"]
};
export default meta;
