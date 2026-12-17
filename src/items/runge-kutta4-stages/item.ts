/* ルンゲ＝クッタ法の多段評価 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "runge-kutta4-stages",
  cat: "physics",
  kind: "motion",
  order: 2040,
  title: "ルンゲ＝クッタ法の多段評価",
  aka: ["Classical Runge-Kutta (RK4)"],
  summary: "一歩の中で傾きを四回測るため、同じ刻みでも軌跡が正確な曲線に沿いやすくなる。デモでは粗い刻みでも軌跡が基準の曲線から離れにくい様子として見せる。",
  loop: 5,
  uses: ["game", "film"],
  impressions: ["dreamy", "soft"],
  compare: { off: "粗い刻みで軌跡がずれる", on: "粗い刻みでも軌跡が沿う" },
  values: ["loop 5s", "count 40 · freq 4", "cycles 2 / loop · amp 0.4", "#2a9d8f → #e9c46a → #e76f51"],
};
export default meta;
