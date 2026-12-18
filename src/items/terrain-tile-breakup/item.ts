/* 地形タイルの繰り返し崩し — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "terrain-tile-breakup",
  cat: "shader-procedural",
  kind: "shader",
  order: 1030,
  title: "地形タイルの繰り返し崩し",
  aka: ["Tile Breakup", "テクスチャ繰り返し対策", "Macro Variation", "Dual Tiling"],
  summary:
    "同じ草タイルを並べると繰り返しが目立つ。タイルごとに回転とずらしを与え、大きなまだら(マクロ変調)と別倍率の重ね貼りを加えると、格子が読めなくなる。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["immersive", "explanatory"],
  compare: { off: "同じ模様の格子が読める", on: "回転+マクロ変調で格子が消える" },
  values: [
    "loop 6s",
    "タイル 1.1m 角",
    "breakup 0.9",
    "重ね貼り 0.37 倍・30°",
  ],
  related: ["periodic-tileable-noise", "value-noise", "terrain-slope-blend", "triplanar-mapping"],
};
export default meta;
