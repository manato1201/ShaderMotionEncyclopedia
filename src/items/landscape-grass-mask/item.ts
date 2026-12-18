/* 草原の草マスク — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "landscape-grass-mask",
  cat: "shader-weather",
  kind: "shader",
  order: 1060,
  title: "草原の草マスク",
  aka: ["Grass Mask", "Landscape Grass", "草の密度マスク"],
  summary:
    "草の葉を地形全体に生やすのではなく、湿り気・斜面・道のマスクで密度と色を決める。湿り気と道の位置は地面の色にも使い、草のある所は濃く、ない所は乾いて見える。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["immersive", "calm"],
  compare: { off: "道も乾地も一様に草", on: "湿った窪地にだけ濃く生える" },
  values: [
    "loop 6s",
    "葉 8,800 枚インスタンス",
    "mask しきい値 0.50",
    "風 wind 0.6",
  ],
  related: ["grass-geometry-blades", "terrain-detail-scatter", "wind-sway", "alpha-test-cutout"],
};
export default meta;
