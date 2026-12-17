/* 閾値による確定と取消 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "drag-threshold-commit",
  cat: "uimotion",
  kind: "motion",
  order: 2200,
  title: "閾値による確定と取消",
  aka: ["Drag Threshold Commit"],
  summary: "少し引いただけでは取り消され、大きく引くと確定するため、試し操作が安全にできる。デモでは棒の高さの変化をドラッグ量になぞらえた模式として見せ、閾値での確定と復帰は考え方として示す。",
  loop: 10,
  uses: ["ui", "film"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "少しの移動で即確定", on: "閾値を超えたら確定、未満は復帰" },
  values: ["loop 10s", "count 73 · freq 10", "cycles 4 / loop · amp 0.33", "#b45309 → #fcd34d → #38bdf8"],
};
export default meta;
