/* 割り込み可能で可逆な遷移 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "interruptible-reversible-transition",
  cat: "uimotion",
  kind: "motion",
  order: 2040,
  title: "割り込み可能で可逆な遷移",
  aka: ["Interruptible Transition"],
  summary: "動きの途中で気が変わっても、現在の位置から滑らかに戻れるため操作が詰まらない。デモでは曲線の波の往復を、途中から引き返す模式として見せる。",
  loop: 8,
  uses: ["ui", "game"],
  impressions: ["bold", "explanatory"],
  compare: { off: "終わるまで操作を受け付けない", on: "途中から現在位置で反転" },
  values: ["loop 8s", "count 33 · freq 6", "cycles 4 / loop · amp 0.33", "#b45309 → #fcd34d → #38bdf8"],
};
export default meta;
