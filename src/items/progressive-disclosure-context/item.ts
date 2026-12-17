/* 文脈を保つ段階的開示 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "progressive-disclosure-context",
  cat: "uimotion",
  kind: "motion",
  order: 2210,
  title: "文脈を保つ段階的開示",
  aka: ["Progressive Disclosure Motion"],
  summary: "項目がその場で広がれば、前後の項目との関係を保ったまま詳細が読める。デモでは要素が組み上がる様子を開示の模式として見せ、周囲の文脈を残す条件は考え方として示す。",
  loop: 4,
  uses: ["ui"],
  impressions: ["soft", "explanatory"],
  compare: { off: "別画面へ飛んで文脈が消える", on: "その場で広がり文脈が残る" },
  values: ["loop 4s", "count 80 · freq 11", "cycles 1 / loop · amp 0.38", "#be123c → #fda4af → #a3e635"],
};
export default meta;
