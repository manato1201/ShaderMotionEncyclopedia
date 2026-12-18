/* スローモーション（水滴の跳ね返り） — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "slow-motion-time-scale",
  cat: "motion-special",
  kind: "motion",
  order: 160,
  title: "スローモーション（水滴の跳ね返り）",
  aka: ["Slow Motion Time Scale"],
  summary: "水滴が水面に落ちて跳ね返る一瞬は、実時間では目で追えない。時間倍率を下げると、水柱が立ち上がって球になる途中経過まで観察できる。",
  loop: 5,
  uses: ["film", "game"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "実時間で一瞬に過ぎる", on: "引き伸ばされて途中が見える" },
  values: ["現象の実時間 約 0.12 秒", "スロー倍率 約 1/20", "水柱の高さ 最大 0.85m"],
};
export default meta;
