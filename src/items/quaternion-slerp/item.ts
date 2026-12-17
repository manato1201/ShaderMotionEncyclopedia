/* クォータニオンSLERP(球面上の最短弧) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "quaternion-slerp",
  cat: "interpolation",
  kind: "motion",
  order: 2150,
  title: "クォータニオンSLERP(球面上の最短弧)",
  aka: ["Quaternion Slerp"],
  summary: "回転を球面上の点として結ぶため、途中で縮んだり速度が偏ったりしない。デモでは球面上を一定の速さで進む向きの列として見せる。",
  loop: 10,
  uses: ["film", "game"],
  impressions: ["explanatory", "bold"],
  compare: { off: "直線で混ぜて速度が偏る", on: "大円弧を等角速度で進む" },
  values: ["loop 10s", "count 41 · freq 6", "cycles 3 / loop · amp 0.5", "#e63946 → #f1fa8c → #457b9d"],
};
export default meta;
