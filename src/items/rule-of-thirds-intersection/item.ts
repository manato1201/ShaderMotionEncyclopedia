/* 三分割構図(交点に主役を置く) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "rule-of-thirds-intersection",
  cat: "motion-camera",
  kind: "motion",
  order: 310,
  title: "三分割構図(交点に主役を置く)",
  aka: ["Rule of Thirds"],
  summary: "灯台を画面の左1/3の交点に置き、地平線を下1/3に合わせると、空と海の広がりの中に主役が立つ。主役も地平線も中央では窮屈になる。",
  loop: 4,
  uses: ["film"],
  impressions: ["calm", "immersive"],
  compare: { off: "主役も地平線も画面中央", on: "主役を三分割の交点に置く" },
  values: ["loop 4s", "灯り 横約33% 縦約33%", "地平線 下1/3"],
};
export default meta;
