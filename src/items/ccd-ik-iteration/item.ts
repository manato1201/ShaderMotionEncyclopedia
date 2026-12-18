/* CCD IK(末端から関節を回す) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "ccd-ik-iteration",
  cat: "motion-blend",
  kind: "motion",
  order: 90,
  title: "CCD IK(末端から関節を回す)",
  aka: ["Cyclic Coordinate Descent IK"],
  summary: "関節の多い腕でも、末端側の関節から順に先端が目標を向くよう回す反復を繰り返すと、グリッパーが移動する目標へ届く。ロボットアームや触手のIKに使う。",
  loop: 5,
  uses: ["game", "film"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "反復1回では先端が届かない", on: "末端から順に回して届く" },
  values: ["loop 5s", "関節 4 · 反復 14 回", "目標は円軌道"],
};
export default meta;
