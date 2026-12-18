/* 読み順に沿った段階遅延 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "stagger-reading-order",
  cat: "motion-ui",
  kind: "motion",
  order: 460,
  title: "読み順に沿った段階遅延",
  aka: ["Stagger in Reading Order"],
  summary: "要素が読む順に現れるため、視線は自然に次へ進み、全体の構造も把握しやすい。デモでは列の波が順序どおりに進む様子を、段階遅延の模式として見せる。",
  loop: 8,
  uses: ["ui", "game"],
  impressions: ["soft", "explanatory"],
  compare: { off: "全要素が同時か無秩序に出現", on: "読み順に少しずつ遅れて出現" },
  values: ["loop 8s", "count 68 · freq 11", "cycles 1 / loop · amp 0.18", "#2563eb → #93c5fd → #f59e0b"],
};
export default meta;
