/* ジオメトリ草(葉の板) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "grass-geometry-blades",
  cat: "shader-weather",
  kind: "shader",
  order: 1090,
  title: "ジオメトリ草(葉の板)",
  aka: ["Geometry Grass", "Grass Blades", "草のインスタンス"],
  summary:
    "地面のテクスチャでごまかさず、葉 1 枚ずつを細い板のジオメトリで生やす。根元から先への色のグラデーションと曲げで、風に揺れる草むらになる。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["immersive", "soft"],
  compare: { off: "地面の絵だけ(平ら)", on: "葉が立って風に揺れる" },
  values: [
    "loop 6s",
    "葉 6,000 枚 · 3 段曲げ",
    "bend 0.7",
    "高さ 0.36〜0.68m",
  ],
  related: ["landscape-grass-mask", "wind-sway", "leaf-wind-flutter", "alpha-test-cutout"],
};
export default meta;
