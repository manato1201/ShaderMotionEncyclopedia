/* 既知の大きさの物を添える — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "scale-reference-object",
  cat: "depth",
  kind: "motion",
  order: 1090,
  title: "既知の大きさの物を添える",
  aka: ["Scale Reference", "大きさの物差し"],
  summary: "人の背丈など、大きさの分かっている物を添えると、隣の物の実寸がその場で測れる。物差しがないと、巨大な物も小さな模型も同じ絵になってしまう。",
  loop: 8,
  uses: ["product", "diagram", "film"],
  impressions: ["explanatory", "bold"],
  compare: { off: "物差しなし", on: "人物を物差しに置く" },
  values: ["人物の高さ 1.7", "扉の高さ 3.4(人物の 2 倍)", "物差しは扉の横", "カメラ横揺れ ±0.35"],
  related: ["relative-height-cue", "foreshortening-scale", "horizon-line-placement"],
};
export default meta;
