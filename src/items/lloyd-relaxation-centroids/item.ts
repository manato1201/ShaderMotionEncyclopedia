/* 重み付きロイド緩和(密度場の重心) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "lloyd-relaxation-centroids",
  cat: "array",
  kind: "motion",
  order: 2080,
  title: "重み付きロイド緩和(密度場の重心)",
  aka: ["Weighted Lloyd Relaxation"],
  summary: "密度で重み付けした重心へ点を移す操作を繰り返すと、濃い領域には密に、薄い領域には疎に、しかし局所的には均等な配置になる。デモでは乱れた点群が密度場に沿った間隔へ整っていく様子として見せる。",
  loop: 8,
  uses: ["diagram", "ui"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "固まりのある初期配置", on: "密度に沿って整った配置" },
  values: ["loop 8s", "count 56 · freq 7", "cycles 3 / loop · amp 0.3", "#3a0ca3 → #7209b7 → #4cc9f0"],
};
export default meta;
