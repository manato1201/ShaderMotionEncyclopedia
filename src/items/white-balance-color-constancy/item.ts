/* ホワイトバランス(白を白く) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "white-balance-color-constancy",
  cat: "shader-post",
  kind: "shader",
  order: 500,
  title: "ホワイトバランス(白を白く)",
  aka: ["White Balance"],
  summary: "人の目は光源の色に順応するが、センサーは補正しないと色かぶりする。電球色と昼光を行き来する照明の下で、白いシャツと紙が白く記録される様子と、光源の色がかぶる場合を比べる。",
  loop: 8,
  uses: ["film", "ui"],
  impressions: ["brisk", "bold"],
  compare: { off: "光源の色がそのままかぶる", on: "白いシャツが白く記録される" },
  values: ["loop 8s", "光源 2800〜6500K", "R/B ゲインで補正", "カラーチェッカー併置"],
};
export default meta;
