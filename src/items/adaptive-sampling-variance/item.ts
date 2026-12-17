/* 分散に応じた適応標本配分 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "adaptive-sampling-variance",
  cat: "sampling",
  kind: "shader",
  order: 2170,
  title: "分散に応じた適応標本配分",
  aka: ["Adaptive Sampling"],
  summary: "滑らかな領域は少ない標本で足りるので、ばらつきの大きい領域へ標本を集中させると同じ総量で誤差が下がる。デモでは棒の列の高さの偏りとして、標本配分の偏りをなぞらえる。",
  loop: 5,
  uses: ["diagram", "game"],
  impressions: ["explanatory", "calm"],
  compare: { off: "全領域へ均等に標本を配る", on: "分散の大きい所へ標本が集まる" },
  values: ["loop 5s", "count 64 · freq 5", "cycles 1 / loop · amp 0.5", "#3d405b → #81b29a → #f2cc8f"],
};
export default meta;
