/* 動きコヒーレンスの閾値 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "motion-coherence-threshold",
  cat: "array",
  kind: "motion",
  order: 2150,
  title: "動きコヒーレンスの閾値",
  aka: ["Motion Coherence Threshold"],
  summary: "ばらばらに動く要素の中に同じ向きの要素を増やしていくと、ある割合から全体の流れが見え始める。デモでは信号の割合が増えるにつれて流れが浮かび上がる様子として見せる。",
  loop: 8,
  uses: ["game", "diagram"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "ばらばらで流れが読めない", on: "割合を超えて流れが見える" },
  values: ["loop 8s", "count 56 · freq 7", "cycles 3 / loop · amp 0.3", "#3a0ca3 → #7209b7 → #4cc9f0"],
};
export default meta;
