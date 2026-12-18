/* 木目 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "wood-rings",
  cat: "shader-surface",
  kind: "shader",
  order: 400,
  title: "木目",
  aka: ["Wood Rings", "年輪"],
  summary: "中心軸からの距離に sin を当てると同心円の縞ができ、距離へノイズの揺れを足すと年輪のようにゆがむ。切り口では同心円、側面では縦に伸びた筋として、同じ式から木目が現れる。",
  loop: 6,
  uses: ["product", "game", "diagram"],
  impressions: ["calm", "explanatory"],
  compare: { off: "縞なし", on: "年輪の同心円をゆがめる" },
  values: [
    "ring freq 55",
    "warp 0.12 · fBm scale 2.6",
    "縞の位相 6s で 1 周",
    "早材と晩材の 2 色",
  ],
  related: ["worley-cracks", "ridged-mountains"]
};
export default meta;
