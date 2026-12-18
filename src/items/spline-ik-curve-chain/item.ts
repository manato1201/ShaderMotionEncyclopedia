/* 曲線で操る尻尾・背骨(スプラインIK) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "spline-ik-curve-chain",
  cat: "motion-blend",
  kind: "motion",
  order: 350,
  title: "曲線で操る尻尾・背骨(スプラインIK)",
  aka: ["Spline IK"],
  summary: "背骨や尻尾のように長い連なりは、曲線の形を整えるだけで全体が滑らかに曲がる。関節を一つずつ回すより自然なうねりが作れる。",
  loop: 5,
  uses: ["game", "film"],
  impressions: ["tense", "explanatory"],
  compare: { off: "関節ごとに折れてぎこちない", on: "曲線の形で全体が滑らかに曲がる" },
  values: ["loop 5s", "連結16節", "先端の高さ表示"],
};
export default meta;
