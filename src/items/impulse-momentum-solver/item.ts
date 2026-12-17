/* インパルス法(運動量の直接修正) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "impulse-momentum-solver",
  cat: "physics",
  kind: "motion",
  order: 2140,
  title: "インパルス法(運動量の直接修正)",
  aka: ["Impulse-Based Solver"],
  summary: "接触の瞬間に速度だけを書き換えるため、剛い衝突でも大きな力を積分せずに済む。デモでは衝突の前後で速度の矢印が跳ね替わる様子として見せる。",
  loop: 4,
  uses: ["ui", "product"],
  impressions: ["explanatory", "bold"],
  compare: { off: "力で押し合って解く", on: "速度を直接修正する" },
  values: ["loop 4s", "count 24 · freq 3", "cycles 1 / loop · amp 0.2", "#4361ee → #f72585 → #ffd60a"],
};
export default meta;
