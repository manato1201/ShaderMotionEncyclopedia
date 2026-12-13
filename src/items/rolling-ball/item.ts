/* 転がる球(滑らない条件) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "rolling-ball",
  cat: "physics",
  kind: "motion",
  order: 1070,
  title: "転がる球(滑らない条件)",
  aka: ["Rolling Ball", "転がり", "滑らない条件"],
  summary: "滑らずに転がる球は、進んだ距離と回転角が半径で結ばれる。模様の付いた球で回転と移動を比べると、滑っているかどうかが一目で分かる。",
  loop: 6,
  uses: ["game", "diagram", "film"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "滑る(回転しない)", on: "滑らずに転がる" },
  values: ["半径 0.32 · 振幅 1.3", "回転角 = 移動 / 半径", "最大の速さ 1.36", "接触点の速さ 0"],
  related: ["friction-slide", "spinning-top", "collision-bounce-balls"],
};
export default meta;
