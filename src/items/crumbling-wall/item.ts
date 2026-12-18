/* 崩れる壁(遅れの伝播) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "crumbling-wall",
  cat: "motion-physics",
  kind: "motion",
  order: 90,
  title: "崩れる壁(遅れの伝播)",
  aka: ["Crumbling Wall", "崩壊", "遅延伝播"],
  summary: "壁の崩れは、衝撃の点から距離に応じて遅れて伝わる。れんがごとに遅れを与えると、崩壊の波が壁を走り、一斉に落ちる場合とは全く違う姿になる。",
  loop: 7,
  uses: ["film", "game"],
  impressions: ["bold", "explanatory"],
  compare: { off: "一斉に崩れる", on: "衝撃点から遅れて崩れる" },
  values: ["れんが 8×5 = 40 個", "伝播の速さ 2.2 /s", "最大の遅れ 約1.52s", "落下 g 4.9"],
  related: ["explosion-debris", "domino-chain", "shatter-burst"]
};
export default meta;
