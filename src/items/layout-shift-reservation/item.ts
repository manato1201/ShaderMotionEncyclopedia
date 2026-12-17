/* レイアウトシフトの回避 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "layout-shift-reservation",
  cat: "uimotion",
  kind: "motion",
  order: 2220,
  title: "レイアウトシフトの回避",
  aka: ["Layout Shift Reservation"],
  summary: "場所が確保されていれば、内容が届いても読んでいた位置がずれず、誤タップも起きない。デモでは板上の同心円を確保された場所の模式として見せ、中身が後から満ちる条件は考え方として示す。",
  loop: 5,
  uses: ["ui", "product"],
  impressions: ["bold", "explanatory"],
  compare: { off: "内容の到着で周囲が跳ぶ", on: "枠を確保し中身だけ満ちる" },
  values: ["loop 5s", "count 15 · freq 12", "cycles 2 / loop · amp 0.43", "#334155 → #94a3b8 → #22d3ee"],
};
export default meta;
