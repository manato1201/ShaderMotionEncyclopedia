/* 総時間の個数不変設計 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "total-duration-count-invariance",
  cat: "array",
  kind: "motion",
  order: 2270,
  title: "総時間の個数不変設計",
  aka: ["Count-Invariant Total Duration"],
  summary: "個数が増えても全体の長さが変わらないため、内容量の変化が演出の尺を壊さない。デモでは要素数が変わっても最後の要素の発火時刻がそろう様子として見せる。",
  loop: 8,
  uses: ["game", "diagram"],
  impressions: ["immersive", "explanatory"],
  compare: { off: "個数で全体が長くなる", on: "個数が変わっても総時間一定" },
  values: ["loop 8s", "count 60 · freq 8", "cycles 3 / loop · amp 0.45", "#ef476f → #ffd166 → #06d6a0"],
};
export default meta;
