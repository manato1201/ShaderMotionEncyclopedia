/* 慣性とスナップの収束 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "momentum-snap-settling",
  cat: "uimotion",
  kind: "motion",
  order: 2190,
  title: "慣性とスナップの収束",
  aka: ["Momentum and Snap"],
  summary: "勢いよく送れば遠くまで進み、最後はきりのよい位置に収まるため操作が気持ちよく正確になる。デモでは経路を進む主体を慣性移動の模式として見せ、刻みへの吸着は考え方として示す。",
  loop: 8,
  uses: ["ui", "game"],
  impressions: ["explanatory", "calm"],
  compare: { off: "離した場所でそのまま止まる", on: "滑って刻みに吸着" },
  values: ["loop 8s", "count 66 · freq 9", "cycles 3 / loop · amp 0.28", "#7c3aed → #c4b5fd → #fb7185"],
};
export default meta;
