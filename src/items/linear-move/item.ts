/* 等速で進む(リニア) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "linear-move",
  cat: "motion-basic",
  kind: "motion",
  order: 130,
  title: "等速で進む(リニア)",
  aka: ["Linear Move", "一定速度", "等速運動"],
  summary: "始点から終点まで、速さを変えずに一定の割合で進む動き。機械やベルト、進行表示のように「予測できること」が大事な場面に向くが、生き物の動きとしては硬く見える。",
  loop: 6,
  uses: ["ui", "diagram", "product"],
  impressions: ["explanatory", "calm"],
  compare: { off: "加速と減速を付ける", on: "等速で進む" },
  values: ["距離 3.2 · 移動 2.4s", "速さ 1.33 /s で一定", "p = u(直線)", "止まる 0.6s を前後に置く"],
  related: ["accelerate-move", "decelerate-move", "steps-stop-motion", "path-follow-curve"]
};
export default meta;
