/* 車輪の逆回転(時間的エイリアシング) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "temporal-aliasing-wagon-wheel",
  cat: "motion-special",
  kind: "motion",
  order: 210,
  title: "車輪の逆回転(時間的エイリアシング)",
  aka: ["Temporal Aliasing"],
  summary: "加速する馬車の車輪は、スポークが1フレームで間隔よりわずかに少なく進むと逆回転して見え、ちょうど間隔分では止まって見える。",
  loop: 10,
  uses: ["diagram", "game"],
  impressions: ["explanatory", "calm"],
  compare: { off: "実際の回転方向そのまま", on: "逆回転や静止に見える" },
  values: ["loop 10s", "spokes 8", "24fps"],
};
export default meta;
