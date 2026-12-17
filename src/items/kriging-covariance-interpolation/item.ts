/* クリギング(共分散による推定と不確実さ) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "kriging-covariance-interpolation",
  cat: "interpolation",
  kind: "motion",
  order: 2290,
  title: "クリギング(共分散による推定と不確実さ)",
  aka: ["Kriging Interpolation"],
  summary: "距離だけでなく標本の並び方まで考えて重みを決めるため、偏った標本でも推定が安定しやすい。デモでは標本から離れるほど不確かさが広がる面として見せる。",
  loop: 8,
  uses: ["product", "diagram"],
  impressions: ["explanatory", "immersive"],
  compare: { off: "距離だけで重みを決める", on: "並び方まで考えて重みを解く" },
  values: ["loop 8s", "count 66 · freq 9", "cycles 1 / loop · amp 0.44", "#3a86ff → #8338ec → #ffbe0b"],
};
export default meta;
