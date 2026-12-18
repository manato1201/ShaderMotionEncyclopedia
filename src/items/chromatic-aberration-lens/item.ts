/* レンズの色収差(輪郭の色にじみ) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "chromatic-aberration-lens",
  cat: "shader-post",
  kind: "shader",
  order: 80,
  title: "レンズの色収差(輪郭の色にじみ)",
  aka: ["Chromatic Aberration"],
  summary: "レンズは色ごとに倍率が違うため、画面の周辺ほど輪郭に赤と青の縁が出る。写真らしさや安いレンズの質感を出すポストエフェクトに使う。",
  loop: 5,
  uses: ["product", "diagram"],
  impressions: ["immersive", "soft"],
  compare: { off: "色のにじまない輪郭", on: "周辺の輪郭に色の縁" },
  values: ["loop 5s", "周辺のずれ ±12px", "中心は0px"],
};
export default meta;
