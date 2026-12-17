/* サブステップ分割 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "substepping-stability-cost",
  cat: "physics",
  kind: "motion",
  order: 2050,
  title: "サブステップ分割",
  aka: ["Substepping"],
  summary: "刻みを細かくすると爆発していた系が落ち着くが、その分だけ計算回数が増える。デモでは分割数を増やすにつれて暴れが収まる様子として見せる。",
  loop: 8,
  uses: ["diagram", "ui"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "大きな刻みで暴れる", on: "分割して落ち着く" },
  values: ["loop 8s", "count 56 · freq 7", "cycles 3 / loop · amp 0.3", "#3a0ca3 → #7209b7 → #4cc9f0"],
};
export default meta;
