/* 壊れる拘束の閾値(レンガ壁の崩壊) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "breakable-constraint-threshold",
  cat: "motion-physics",
  kind: "motion",
  order: 30,
  title: "壊れる拘束の閾値(レンガ壁の崩壊)",
  aka: ["Breakable Constraints"],
  summary: "鉄球がレンガ壁に当たると、応力が閾値を超えた拘束だけが外れる。衝撃点の周りから崩れ、遠いレンガは壁に残るため、壊れ方が荷重の分布を映す。",
  loop: 5,
  uses: ["game", "film"],
  impressions: ["dreamy", "soft"],
  compare: { off: "壊れずに耐え続ける", on: "閾値を超えた拘束から崩れる" },
  values: ["loop 5s", "threshold 0.34", "bricks 42"],
};
export default meta;
