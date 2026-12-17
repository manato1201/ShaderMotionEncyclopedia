/* 重心と支持基底面 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "center-of-mass-support-base",
  cat: "body",
  kind: "motion",
  order: 2010,
  title: "重心と支持基底面",
  aka: ["Center of Mass and Base of Support"],
  summary: "立つことは、重心を足の作る範囲の中に保ち続けることである。デモでは板上の格子を支持基底面の模式として見せ、重心の投影がその内側にある条件を表す。",
  loop: 4,
  uses: ["film", "diagram"],
  impressions: ["tense", "explanatory"],
  compare: { off: "重心が基底の外に出て倒れる", on: "重心が基底の中に保たれる" },
  values: ["loop 4s", "count 12 · freq 3", "cycles 1 / loop · amp 0.18", "#4cc9f0 → #4361ee → #f72585"],
};
export default meta;
