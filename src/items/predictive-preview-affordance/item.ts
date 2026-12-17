/* 予告による予測可能性 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "predictive-preview-affordance",
  cat: "uimotion",
  kind: "motion",
  order: 2130,
  title: "予告による予測可能性",
  aka: ["Predictive Preview"],
  summary: "端に次の要素が少し覗いていれば、横へ送れることと送った先が予測できる。デモでは板上の格子を画面配置の模式として見せ、次の一部を先に見せる予告は考え方として示す。",
  loop: 6,
  uses: ["ui", "diagram"],
  impressions: ["explanatory", "calm"],
  compare: { off: "操作するまで次が見えない", on: "次の一部が先に見える" },
  values: ["loop 6s", "count 24 · freq 3", "cycles 1 / loop · amp 0.38", "#be123c → #fda4af → #a3e635"],
};
export default meta;
