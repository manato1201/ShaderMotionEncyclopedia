/* 文脈で表情の読みが変わる — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "kuleshov-effect-context",
  cat: "camera",
  kind: "motion",
  order: 2180,
  title: "文脈で表情の読みが変わる",
  aka: ["Kuleshov Effect"],
  summary: "表情の意味は、それだけでは決まらず前後の文脈に依存する。デモでは板の色の文脈が替わる様子として、同じ画の読みが変わる模式を見せる。",
  loop: 6,
  uses: ["film", "game"],
  impressions: ["bold", "explanatory"],
  compare: { off: "文脈なしに画だけで判断する", on: "周囲の文脈で印象が変わる" },
  values: ["loop 6s", "count 28 · freq 11", "cycles 2 / loop · amp 0.36", "#ffd166 → #ef476f → #118ab2"],
};
export default meta;
