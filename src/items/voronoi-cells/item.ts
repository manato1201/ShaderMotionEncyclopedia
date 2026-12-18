/* ボロノイ(細胞の模様) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "voronoi-cells",
  cat: "shader-procedural",
  kind: "shader",
  order: 730,
  title: "ボロノイ(細胞の模様)",
  aka: ["Voronoi", "Worley Noise", "セルラーノイズ", "細胞模様"],
  summary: "格子の各マスに特徴点を 1 つ置き、近い順に 2 つの点までの距離 F1・F2 を周りのマスだけから求める。F2 − F1 が小さい所が細胞の境目になり、特徴点を時間で回すと細胞がうごめく。",
  loop: 8,
  uses: ["game", "film", "product"],
  impressions: ["dreamy", "calm"],
  compare: { off: "値ノイズ", on: "ボロノイの距離" },
  values: ["scale 3.2 · 3×3×3 マスを探す", "境目 F2 − F1 < 0.05", "jitter 0.8 · 8s で 1 周", "境目 #3fd8c7"],
  related: ["domain-warp", "truchet-tiles", "triplanar-mapping"]
};
export default meta;
