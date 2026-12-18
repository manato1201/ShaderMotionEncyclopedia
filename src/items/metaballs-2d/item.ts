/* 2Dメタボール — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "metaballs-2d",
  cat: "shader-procedural",
  kind: "shader",
  order: 1330,
  title: "2Dメタボール",
  aka: ["Metaballs", "粘液の融合", "場のしきい値"],
  summary: "いくつもの円の場(距離の逆二乗)を足し合わせ、合計がしきい値を超えた所を物体として描く。円同士が近づくと橋が架かって融合し、離れるとちぎれる、粘液のような動きになる。",
  loop: 10,
  uses: ["game", "ui", "film"],
  impressions: ["soft", "dreamy", "immersive"],
  compare: { off: "ただの円の集まり", on: "場のしきい値で融合する" },
  values: ["球 6 個", "場 r²/d² の和", "しきい値 1.0", "amount 1.0"],
  related: ["smooth-voronoi-blend", "marching-squares-contours", "sdf-morph-lerp"],
};
export default meta;
