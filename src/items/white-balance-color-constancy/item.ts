/* ホワイトバランスと色の恒常性 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "white-balance-color-constancy",
  cat: "camera",
  kind: "motion",
  order: 2280,
  title: "ホワイトバランスと色の恒常性",
  aka: ["White Balance"],
  summary: "人の目は光源の色に順応するが、センサーは補正しないと色かぶりする。デモでは球面の色味の変化を、光源の色を補正する模式として見せる。",
  loop: 8,
  uses: ["film", "ui"],
  impressions: ["brisk", "bold"],
  compare: { off: "光源の色がそのままかぶる", on: "白が白く記録される" },
  values: ["loop 8s", "count 36 · freq 7", "cycles 1 / loop · amp 0.18", "#b388ff → #651fff → #84ffff"],
};
export default meta;
