/* バランス回復の三つの戦略 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "balance-recovery-strategies",
  cat: "body",
  kind: "motion",
  order: 2150,
  title: "バランス回復の三つの戦略",
  aka: ["Balance Recovery Strategies"],
  summary: "倒れかけへの対処は、乱れの大きさで段階的に切り替わる。デモでは棒の高さの波を、乱れの大きさで戦略が切り替わる模式として見せる。",
  loop: 10,
  uses: ["film", "product"],
  impressions: ["bold", "explanatory"],
  compare: { off: "どんな乱れにも同じ対処をする", on: "乱れの大きさで対処が切り替わる" },
  values: ["loop 10s", "count 40 · freq 5", "cycles 3 / loop · amp 0.18", "#90caf9 → #1565c0 → #ffcc80"],
};
export default meta;
