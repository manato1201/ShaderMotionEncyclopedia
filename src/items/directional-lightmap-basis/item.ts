/* 方向性ライトマップ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "directional-lightmap-basis",
  cat: "lighting",
  kind: "shader",
  order: 2750,
  title: "方向性ライトマップ",
  aka: ["Directional Lightmaps"],
  summary: "明るさだけのライトマップは法線マップに反応しないため、光の主方向を併せて保存して凹凸の陰影を復元する。デモでは焼き込みの明暗の上で細かい凹凸が浮かぶ様子として見せる。",
  loop: 10,
  uses: ["game", "diagram"],
  impressions: ["calm", "explanatory"],
  compare: { off: "凹凸に反応しない焼き込み", on: "方向性で浮かぶ凹凸" },
  values: ["loop 10s", "count 57 · freq 16", "cycles 1 / loop · amp 0.5", "#a7c957 → #386641 → #f2e8cf"],
};
export default meta;
