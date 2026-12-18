/* 雪の足跡と轍(変形) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "snow-trail-deformation",
  cat: "shader-weather",
  kind: "shader",
  order: 1180,
  title: "雪の足跡と轍(変形)",
  aka: ["Snow Deformation", "足跡", "Trail Deformation", "Heightmap Trail"],
  summary:
    "雪面に足跡とソリの轍を刻む。高さマップに深さと順序を描き、頂点を沈めて法線を崩す。進むにつれて跡が現れる。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["immersive", "calm", "soft"],
  compare: { off: "跡の残らない雪原", on: "足跡と轍が刻まれる" },
  values: [
    "loop 6s",
    "深さ 0.09m",
    "雪面 220×154 分割",
    "足跡 46 個",
  ],
  related: ["snow-accumulation", "snow-on-top", "particle-snowfall", "terrain-detail-scatter"],
};
export default meta;
