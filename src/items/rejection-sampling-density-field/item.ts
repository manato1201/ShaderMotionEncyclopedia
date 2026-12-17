/* 棄却法による密度場 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "rejection-sampling-density-field",
  cat: "array",
  kind: "motion",
  order: 2070,
  title: "棄却法による密度場",
  aka: ["Rejection Sampling by Density"],
  summary: "密度の高い場所ほど候補が残りやすいので、点の濃淡がそのまま密度場の形を描く。デモでは濃い領域に点が集まり、薄い領域ではまばらになる様子として見せる。",
  loop: 5,
  uses: ["game", "film"],
  impressions: ["dreamy", "soft"],
  compare: { off: "どこでも同じ密度", on: "密度場に沿う濃淡" },
  values: ["loop 5s", "count 40 · freq 4", "cycles 2 / loop · amp 0.4", "#2a9d8f → #e9c46a → #e76f51"],
};
export default meta;
