/* 回転遷移(一回転して替わる) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "spin-transition",
  cat: "transition",
  kind: "motion",
  order: 1140,
  title: "回転遷移(一回転して替わる)",
  aka: ["Spin Transition", "スピン遷移", "回転ワイプ"],
  summary: "場面全体が縦軸で一回転し、背を向けた半回転の瞬間に次の場面へ替えて正面へ戻るつなぎ方。回転の勢いが合図になる、軽快で派手な切り替え。",
  loop: 10,
  uses: ["film", "game", "ui"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "カットで切り替える", on: "一回転の途中で入れ替える" },
  values: [
    "遷移 2.0s × 2 回 / ループ 10s",
    "回転 360°、入れ替えは 180° の 3.0s / 8.0s",
    "戻りは逆回転で往復",
    "ease inOutCubic、軌跡の輪は sin(πp) で光る",
  ],
  related: ["rotate-through-transition", "clock-wipe-transition", "push-zoom-transition"],
};
export default meta;
