/* 2ボーン解析IK(余弦定理) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "two-bone-analytic-ik",
  cat: "constraints",
  kind: "motion",
  order: 2010,
  title: "2ボーン解析IK(余弦定理)",
  aka: ["Two-Bone Analytic IK"],
  summary: "肘や膝のような二関節は、曲がる平面を指定すれば目標位置に対して二通りの解に絞られ、曲がる向きを指定すれば決まる。デモでは関節の連なりの動きを目標到達の模式として見せる。",
  loop: 4,
  uses: ["game", "diagram"],
  impressions: ["explanatory", "calm"],
  compare: { off: "角度を手で合わせる", on: "目標から角度を直接計算" },
  values: ["loop 4s", "count 12 · freq 3", "cycles 1 / loop · amp 0.18", "#2563eb → #93c5fd → #f59e0b"],
};
export default meta;
