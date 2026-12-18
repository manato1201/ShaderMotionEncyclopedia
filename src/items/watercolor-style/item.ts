/* 水彩画風 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "watercolor-style",
  cat: "shader-post",
  kind: "shader",
  order: 490,
  title: "水彩画風",
  aka: ["Watercolor", "水彩", "にじみ"],
  summary:
    "風景の色面の境界をノイズでにじませ、縁に顔料が溜まる濃い輪郭と紙の粒を重ねる。平坦な色面の絵が、水を含んだ紙に描いた水彩画の質感に変わる。",
  loop: 8,
  uses: ["film", "ui", "product"],
  impressions: ["soft", "calm", "dreamy"],
  compare: { off: "平坦な色面の風景", on: "にじみと顔料の溜まりのある水彩" },
  values: [
    "loop 8s",
    "にじみ幅 noise 0.035",
    "顔料の溜まり 縁で ×0.72",
    "紙の粒 hash 420",
    "色面 5 層",
  ],
};
export default meta;
