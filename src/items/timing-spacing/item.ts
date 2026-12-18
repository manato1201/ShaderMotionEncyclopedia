/* タイミングとスペーシング — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "timing-spacing",
  cat: "motion-basic",
  kind: "motion",
  order: 300,
  title: "タイミングとスペーシング",
  aka: ["Timing and Spacing", "タイミング", "スペーシング"],
  summary: "アニメーションの印象は、どれだけの時間で動くか(タイミング)と、コマごとにどれだけ進むか(スペーシング)で決まる。始まりと終わりで間隔を詰め、中間で広げると、加速と減速のある生き生きした動きになる。等間隔は機械的に見える。",
  loop: 4,
  uses: ["film", "game", "ui"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "等速で等間隔に進む", on: "両端で詰まり、中間で広がる" },
  values: ["loop 4s · 往復", "等間隔の残像 0.25s 刻み", "中間の速度 最大 約1.95m/s", "両端の速度 ほぼ 0", "イージング easeInOut"],
  related: ["elastic-overshoot-move", "hold-pose-timing", "steps-stop-motion"]
};
export default meta;
