/* 指数高度フォグの解析積分 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "analytic-exponential-height-fog",
  cat: "volumetrics",
  kind: "shader",
  order: 2190,
  title: "指数高度フォグの解析積分",
  aka: ["Analytic Height Fog"],
  summary: "高度フォグは密度が高度とともに指数的に減るため、視線に沿った光学的厚みを解析式で求められる。デモでは低い所に溜まる霧と高い所の晴れの境として見せる。",
  loop: 5,
  uses: ["film", "diagram"],
  impressions: ["explanatory", "bold"],
  compare: { off: "一様フォグで高さの差が出ない", on: "低所に溜まる霧になる" },
  values: ["loop 5s", "count 74 · freq 10", "cycles 2 / loop · amp 0.315", "#0b3d5c → #1b9aaa → #f4f1de"],
};
export default meta;
