/* 位相の連続性の引き継ぎ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "phase-continuity-handoff",
  cat: "reveal",
  kind: "shader",
  order: 2170,
  title: "位相の連続性の引き継ぎ",
  aka: ["Phase Continuity Handoff"],
  summary: "回転や波は位相が跳ぶと一瞬で別の状態に見え、連続性が壊れる。位相を引き継げば、姿や色が替わっても同じ周期運動として読める。デモでは位相が続く回転体と、位相が跳ぶ回転体として見せる。",
  loop: 5,
  uses: ["ui", "game"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "位相が跳んで乱れる回転", on: "位相が続く回転" },
  values: ["loop 5s", "count 36 · freq 9", "cycles 1 / loop · amp 0.42", "#4361ee → #f72585 → #ffd60a"],
};
export default meta;
