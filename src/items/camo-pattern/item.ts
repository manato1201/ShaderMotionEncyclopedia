/* 迷彩模様(ノイズを段に切る) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "camo-pattern",
  cat: "procedural",
  kind: "shader",
  order: 1140,
  title: "迷彩模様(ノイズを段に切る)",
  aka: ["Camouflage", "カモフラージュ"],
  summary: "なめらかなノイズをしきい値で何段かに切ると、輪郭のはっきりした斑点が重なる迷彩模様になる。段の切り方で、斑点の大きさと色の割合が決まる。",
  loop: 8,
  uses: ["game", "product", "film"],
  impressions: ["bold", "calm"],
  compare: { off: "切らない濃淡", on: "4 段に切る" },
  values: ["4 段のしきい値", "ノイズ 3 オクターブ", "scale 2.1", "8s ループ"],
  related: ["billow-noise", "fbm-terrain-height", "checker-pattern"],
};
export default meta;
