/* 共通運命によるグループ化 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "common-fate-grouping",
  cat: "uimotion",
  kind: "motion",
  order: 2110,
  title: "共通運命によるグループ化",
  aka: ["Common Fate Grouping"],
  summary: "枠や色を使わなくても、同時に動く要素同士が同じグループだと伝わる。デモでは要素が揃って回る様子を、まとまりの知覚の模式として見せる。",
  loop: 4,
  uses: ["ui"],
  impressions: ["calm", "soft"],
  compare: { off: "全要素がばらばらに動く", on: "同じグループが揃って動く" },
  values: ["loop 4s", "count 82 · freq 13", "cycles 3 / loop · amp 0.28", "#7c3aed → #c4b5fd → #fb7185"],
};
export default meta;
