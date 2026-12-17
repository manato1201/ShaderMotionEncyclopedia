/* 対数時間軸(古いほど粗く圧縮する) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "logarithmic-time-axis",
  cat: "interpolation",
  kind: "motion",
  order: 2560,
  title: "対数時間軸(古いほど粗く圧縮する)",
  aka: ["Logarithmic Time Axis"],
  summary: "対数軸では桁の違う時間幅を同じ画面に収められ、直近の細部と長期の傾向を同時に見られる。デモでは直近ほど密に読む配分を、棒の列に置き換えて見せる。",
  loop: 5,
  uses: ["film", "game"],
  impressions: ["explanatory", "bold"],
  compare: { off: "直近と長期が両立しない軸", on: "直近が密で遠方が粗い軸" },
  values: ["loop 5s", "count 52 · freq 3", "cycles 3 / loop · amp 0.34", "#7209b7 → #f72585 → #4cc9f0"],
};
export default meta;
