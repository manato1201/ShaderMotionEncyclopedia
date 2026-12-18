/* 渦巻きの順番(外周から中心へ) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "spiral-delay-order",
  cat: "motion-ui",
  kind: "motion",
  order: 440,
  title: "渦巻きの順番(外周から中心へ)",
  aka: ["Spiral Delay Order", "らせんの順番"],
  summary: "格子を外周から渦巻きにたどる順番で遅らせ、柱が順に山を描きながら中心へ向かう(山の幅 1.0s に対して遅れの刻みは約 0.054s なので、十数本が同時に動く)。順番そのものが模様になるので、床の線でたどる道筋も一緒に見せている。",
  loop: 6,
  uses: ["ui", "film", "diagram"],
  impressions: ["calm", "explanatory"],
  compare: { off: "全部いっせいに上下する", on: "外周から渦巻きに遅らせる" },
  values: ["7×7 = 49 本 · 間隔 0.46", "遅れ = 渦巻きの順番 / 48 × 2.6s", "開始 0.4s · 山の幅 1.0s", "高さ 0.35 → 1.05"],
  related: ["diagonal-sweep-delay", "center-out-burst", "phyllotaxis-growth"]
};
export default meta;
