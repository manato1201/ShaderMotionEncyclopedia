/* 余白の量で均衡を取る — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "negative-space-balance",
  cat: "camera",
  kind: "motion",
  order: 2030,
  title: "余白の量で均衡を取る",
  aka: ["Negative Space Balance"],
  summary: "何もない部分が大きいほど、主役は小さく孤立して見える。デモでは板の模様の偏りとして、空白側の面積が印象を決める構図の模式を見せる。",
  loop: 6,
  uses: ["diagram", "film"],
  impressions: ["calm", "soft"],
  compare: { off: "要素が画面を埋める", on: "広い空白が主役を際立たせる" },
  values: ["loop 6s", "count 24 · freq 7", "cycles 3 / loop · amp 0.3", "#80ed99 → #22577a → #c7f9cc"],
};
export default meta;
