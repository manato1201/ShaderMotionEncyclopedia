/* スミアフレーム — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "smear-frame",
  cat: "motion-special",
  kind: "motion",
  order: 170,
  title: "スミアフレーム",
  aka: ["Smear Frame", "スミア", "中割りの引き伸ばし"],
  summary:
    "高速で振る腕や剣を、1 コマだけ引き伸ばした形で描くアニメーションの技法。実際の軌跡を扇状に塗ることで、少ないコマ数でも速さと勢いが伝わり、動きの方向も読み取りやすくなる。",
  loop: 4,
  uses: ["film", "game"],
  impressions: ["brisk", "bold"],
  compare: { off: "引き伸ばしのない通常の振り", on: "軌跡を扇状に塗るスミア" },
  values: [
    "loop 4s",
    "振り下ろし 0.18s · 2 回",
    "剣の角度 162° → −40°",
    "角速度 最大 約 1680°/s",
    "スミアの濃さ 角速度に比例",
  ],
  related: ["motion-blur-trails", "shutter-angle-motion-blur"],
};
export default meta;
