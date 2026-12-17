/* ドリブンキー(連動カーブ) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "driven-keys-mapping",
  cat: "constraints",
  kind: "motion",
  order: 2220,
  title: "ドリブンキー(連動カーブ)",
  aka: ["Driven Keys"],
  summary: "指を曲げる量に応じて関節全体が連動するなど、一つの操作で複数の動きが決まる。デモでは入力の変化に伴い出力がカーブに沿って変わる様子として見せる。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["calm", "soft"],
  compare: { off: "属性を一つずつ手で動かす", on: "入力に応じて出力が自動連動" },
  values: ["loop 6s", "count 22 · freq 13", "cycles 3 / loop · amp 0.48", "#166534 → #86efac → #f97316"],
};
export default meta;
