/* 三分割の交点に置く — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "rule-of-thirds-intersection",
  cat: "camera",
  kind: "motion",
  order: 2010,
  title: "三分割の交点に置く",
  aka: ["Rule of Thirds"],
  summary: "主役を中央からずらすと、残りの余白が方向や関係を語り始める。デモでは三分割の格子を板の模様として見せ、交点を配置の目安にする。",
  loop: 4,
  uses: ["film", "diagram"],
  impressions: ["explanatory", "calm"],
  compare: { off: "主役が画面中央にある", on: "交点付近に寄り余白が生まれる" },
  values: ["loop 4s", "count 12 · freq 3", "cycles 1 / loop · amp 0.18", "#4cc9f0 → #4361ee → #f72585"],
};
export default meta;
