/* 操作起点を変形原点にする — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "transform-origin-from-trigger",
  cat: "uimotion",
  kind: "motion",
  order: 2100,
  title: "操作起点を変形原点にする",
  aka: ["Transform Origin Anchoring"],
  summary: "要素が押した場所から広がると、どこから何が出たかが一目で分かる。デモでは一点を起点に広がる様子として見せる。",
  loop: 10,
  uses: ["ui", "film"],
  impressions: ["bold", "explanatory"],
  compare: { off: "中心から無関係に広がる", on: "押した場所から広がる" },
  values: ["loop 10s", "count 75 · freq 12", "cycles 2 / loop · amp 0.23", "#0f766e → #5eead4 → #facc15"],
};
export default meta;
