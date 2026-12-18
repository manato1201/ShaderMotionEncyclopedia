/* 全身IK(重心を保って手を伸ばす) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "full-body-ik-balance",
  cat: "motion-blend",
  kind: "motion",
  order: 160,
  title: "全身IK(重心を保って手を伸ばす)",
  aka: ["Full Body IK Balance"],
  summary: "物に手を伸ばすと体全体が傾いて重心を保つ。一部の関節だけを解くより、腰の寄り・体幹の傾き・反対の腕の釣り合いまで含めた全身IKの方が自然な姿勢になる。",
  loop: 6,
  uses: ["game", "diagram"],
  impressions: ["bold", "explanatory"],
  compare: { off: "腕だけ伸びて届かない", on: "全身が重心を保って届く" },
  values: ["loop 6s", "棚の玉", "手と玉の距離表示"],
};
export default meta;
