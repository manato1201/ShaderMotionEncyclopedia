/* 自然3次スプライン(曲率までつなぐ) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "natural-cubic-spline",
  cat: "interpolation",
  kind: "motion",
  order: 2050,
  title: "自然3次スプライン(曲率までつなぐ)",
  aka: ["Natural Cubic Spline"],
  summary: "曲率のつながりまでそろえるため滑らかに見えやすく、端では曲がりを消す条件を置く。デモでは曲率が途切れず流れる一本の軌跡として見せる。",
  loop: 10,
  uses: ["product", "diagram"],
  impressions: ["explanatory", "immersive"],
  compare: { off: "区間ごとに独立な曲線", on: "曲率まで連続する曲線" },
  values: ["loop 10s", "count 44 · freq 15", "cycles 1 / loop · amp 0.38", "#3a86ff → #8338ec → #ffbe0b"],
};
export default meta;
