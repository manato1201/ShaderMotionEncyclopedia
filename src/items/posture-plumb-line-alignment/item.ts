/* 姿勢の重力線と関節の並び — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "posture-plumb-line-alignment",
  cat: "body",
  kind: "motion",
  order: 2140,
  title: "姿勢の重力線と関節の並び",
  aka: ["Postural Alignment"],
  summary: "姿勢の負担は、関節が重力線からどれだけ外れるかという目安で説明できる。デモでは関節の連なりとして、関節の並びが基準線に近づく模式を見せる。",
  loop: 8,
  uses: ["diagram", "game"],
  impressions: ["explanatory", "calm"],
  compare: { off: "関節の並びが線から大きく外れる", on: "関節が重力線の近くに並ぶ" },
  values: ["loop 8s", "count 32 · freq 3", "cycles 2 / loop · amp 0.54", "#ff8a80 → #37474f → #ffe082"],
};
export default meta;
