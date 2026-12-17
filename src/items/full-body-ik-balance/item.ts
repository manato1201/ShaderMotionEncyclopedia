/* 全身IKと重心の釣り合い — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "full-body-ik-balance",
  cat: "constraints",
  kind: "motion",
  order: 2260,
  title: "全身IKと重心の釣り合い",
  aka: ["Full Body IK Balance"],
  summary: "物に手を伸ばすと体全体が傾いて重心を保つため、一部の関節だけを解くより自然な姿勢になる。デモでは連なり全体が目標と釣り合いに合わせて動く様子として見せる。",
  loop: 6,
  uses: ["game", "diagram"],
  impressions: ["bold", "explanatory"],
  compare: { off: "腕だけが伸びて体は静止", on: "全身が重心を保って動く" },
  values: ["loop 6s", "count 57 · freq 6", "cycles 4 / loop · amp 0.33", "#b45309 → #fcd34d → #38bdf8"],
};
export default meta;
