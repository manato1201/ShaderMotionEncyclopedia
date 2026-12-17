/* 注意誘導の階層化 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "attention-salience-hierarchy",
  cat: "uimotion",
  kind: "motion",
  order: 2140,
  title: "注意誘導の階層化",
  aka: ["Attention Salience Hierarchy"],
  summary: "一番大事な要素だけが大きく動き、他は静かであれば、視線は迷わずそこへ向かう。デモでは中心の大きな要素の脈動を主役、周囲の点の回転を脇役になぞらえた模式として見せる。",
  loop: 8,
  uses: ["ui", "game"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "全要素が同じ強さで動く", on: "主役だけが強く動く" },
  values: ["loop 8s", "count 31 · freq 4", "cycles 2 / loop · amp 0.43", "#334155 → #94a3b8 → #22d3ee"],
};
export default meta;
