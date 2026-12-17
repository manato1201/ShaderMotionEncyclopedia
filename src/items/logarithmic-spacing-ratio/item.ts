/* 対数間隔(等比の並び) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "logarithmic-spacing-ratio",
  cat: "array",
  kind: "motion",
  order: 2100,
  title: "対数間隔(等比の並び)",
  aka: ["Logarithmic Spacing"],
  summary: "半径を等比で増やすと、間隔そのものではなく間隔と半径の比がそろった並びになる。デモでは中心から外へ間隔が少しずつ広がる並びとして見せる。",
  loop: 5,
  uses: ["game", "diagram"],
  impressions: ["calm", "explanatory"],
  compare: { off: "等間隔の並び", on: "外ほど広い等比の並び" },
  values: ["loop 5s", "count 36 · freq 5", "cycles 2 / loop · amp 0.3", "#06d6a0 → #118ab2 → #ffd166"],
};
export default meta;
