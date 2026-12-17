/* 接触多様体(複数接触点) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "contact-manifold-multiple-points",
  cat: "physics",
  kind: "motion",
  order: 2210,
  title: "接触多様体(複数接触点)",
  aka: ["Contact Manifold"],
  summary: "接触点が広がって分布すると、傾こうとする回転に対して押し戻す偶力が働く。デモでは接触点の配置で箱の安定性が変わる様子として見せる。",
  loop: 8,
  uses: ["film", "diagram"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "一点接触でぐらつく", on: "複数点で安定する" },
  values: ["loop 8s", "count 56 · freq 7", "cycles 3 / loop · amp 0.3", "#3a0ca3 → #7209b7 → #4cc9f0"],
};
export default meta;
