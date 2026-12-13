/* 立方体の回転転換 — 一覧・検索・カードに出す項目 */
import type { ItemMeta } from "../../data/types";
const meta: ItemMeta = {
  id: "cube-rotate", cat: "transition", kind: "motion", order: 120,
  title: "立方体の回転転換",
  aka: ["Cube Rotate", "キューブ転換"],
  summary: "2つの場面を立方体の隣り合う面に貼り、立方体ごと回して切り替える。回転の途中で両方の面が見えるので、場面同士が立体の隣にある感覚になる。",
  loop: 6, uses: ["ui", "film", "game"], impressions: ["bold", "brisk"],
  compare: { off: "切り替える", on: "立方体の2面として回って切り替わる" },
  values: ["回転 90° × 2(1.2s ずつ)", "立方体の一辺 2.6", "向かい合う面は同じ場面", "ease smoothstep"],
  related: ["slide-push", "flip-card", "match-cut", "portal-push"],
};
export default meta;
