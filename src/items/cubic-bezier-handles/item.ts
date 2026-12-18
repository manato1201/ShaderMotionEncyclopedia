/* ベジェイージングの速度変化 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "cubic-bezier-handles",
  cat: "motion-basic",
  kind: "motion",
  order: 60,
  title: "ベジェイージングの速度変化",
  aka: ["Cubic Bezier Easing", "イージング"],
  summary: "両端のハンドルで出入り方向を別々に決めると、動き始めと止まり際の速度を独立に調整できる。転がるボールを往復させると、onでは端でゆっくり・真ん中で速くなり、残像の間隔にも速度の変化が現れる。offは一定速度で機械的に動く。",
  loop: 8,
  uses: ["film", "game"],
  impressions: ["explanatory", "bold"],
  compare: { off: "一定速度で機械的に動く", on: "端でゆっくり真ん中で速い" },
  values: ["loop 8s · 往復", "bezier(0.42, 0, 0.18, 1)", "残像 9個"],
};
export default meta;
