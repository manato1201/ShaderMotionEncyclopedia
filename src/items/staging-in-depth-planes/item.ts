/* 奥行きの面に演技を分ける — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "staging-in-depth-planes",
  cat: "camera",
  kind: "motion",
  order: 2060,
  title: "奥行きの面に演技を分ける",
  aka: ["Staging in Depth"],
  summary: "手前と奥で同時に別のことが起きると、観客は画の中を探して読む。デモでは要素が層状に組み上がる様子を、奥行きの面へ行為を分ける模式として見せる。",
  loop: 4,
  uses: ["diagram", "game"],
  impressions: ["explanatory", "immersive"],
  compare: { off: "全要素が同じ距離にある", on: "層ごとに別の動きが起きる" },
  values: ["loop 4s", "count 48 · freq 13", "cycles 2 / loop · amp 0.48", "#ff8a80 → #37474f → #ffe082"],
};
export default meta;
