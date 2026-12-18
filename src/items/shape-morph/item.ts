/* 球と立方体のモーフ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "shape-morph",
  cat: "motion-blend",
  kind: "motion",
  order: 320,
  title: "球と立方体のモーフ",
  aka: ["Shape Morph", "モーフィング", "球から立方体"],
  summary: "球の頂点位置と、同じ向きで立方体の表面にある位置を、割合で混ぜる。頂点の対応が向きだけで決まるので、モデルを2つ用意しなくても球が立方体へなめらかに変わり、また戻る。",
  loop: 6,
  uses: ["film", "product", "ui"],
  impressions: ["dreamy", "soft"],
  compare: { off: "球のまま", on: "立方体へなめらかに変わる" },
  values: ["球 r 0.58", "立方体 半辺 0.50", "morph 0 → 1 → 0 / 6s", "ease smoothstep"],
  related: ["inflate-pulse", "face-explode", "squash-stretch"]
};
export default meta;
