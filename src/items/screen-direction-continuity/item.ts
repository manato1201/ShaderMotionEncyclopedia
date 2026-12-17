/* 画面上の進行方向を保つ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "screen-direction-continuity",
  cat: "camera",
  kind: "motion",
  order: 2110,
  title: "画面上の進行方向を保つ",
  aka: ["Screen Direction Continuity"],
  summary: "右へ進む画の次に左へ進む画が来ると、引き返したように読める。デモでは曲線上の波の進む向きが保たれる様子として、進行方向の一貫性の模式を見せる。",
  loop: 4,
  uses: ["diagram", "film"],
  impressions: ["calm", "soft"],
  compare: { off: "カットごとに進行方向が反転する", on: "進行方向が一貫する" },
  values: ["loop 4s", "count 12 · freq 10", "cycles 3 / loop · amp 0.36", "#80ed99 → #22577a → #c7f9cc"],
};
export default meta;
