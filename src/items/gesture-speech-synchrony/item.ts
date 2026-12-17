/* ジェスチャーと発話の同期 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "gesture-speech-synchrony",
  cat: "body",
  kind: "motion",
  order: 2180,
  title: "ジェスチャーと発話の同期",
  aka: ["Gesture-Speech Synchrony"],
  summary: "手の動きと声の山がずれると、話し方全体が不自然に感じられる。デモでは棒の列の山の繰り返しを、ストロークと発話の強調がそろう模式として見せる。",
  loop: 6,
  uses: ["film", "game"],
  impressions: ["brisk", "bold"],
  compare: { off: "手と声の山がずれている", on: "手と声の山がそろう" },
  values: ["loop 6s", "count 28 · freq 11", "cycles 2 / loop · amp 0.36", "#ffd166 → #ef476f → #118ab2"],
};
export default meta;
