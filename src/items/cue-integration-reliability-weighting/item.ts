/* 奥行き手がかりの統合と信頼度の重み付け — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "cue-integration-reliability-weighting",
  cat: "depth",
  kind: "motion",
  order: 2270,
  title: "奥行き手がかりの統合と信頼度の重み付け",
  aka: ["Cue Integration and Reliability Weighting"],
  summary: "手がかり同士が食い違うとき、人はより信頼できる方を重く採用して距離を決める。条件が悪くなった手がかりの重みは下がり、別の手がかりが主役になる。デモでは競合する手がかりの重みが条件で入れ替わる配置として見せる。",
  loop: 5,
  uses: ["diagram", "ui"],
  impressions: ["bold", "immersive"],
  compare: { off: "単一の手がかりだけの配置", on: "重み付けで統合される配置" },
  values: ["loop 5s", "count 24 · freq 11", "cycles 3 / loop · amp 0.42", "#ef476f → #ffd166 → #118ab2"],
};
export default meta;
