/* フローマップ(水面の流れ) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "flow-map",
  cat: "shader-procedural",
  kind: "shader",
  order: 140,
  title: "フローマップ(水面の流れ)",
  aka: ["Flow Map", "流れの図", "UV の流し込み"],
  summary: "流れの向きを色にした図を引き、水面の模様をその向きへずらす。位相を半周ずらした 2 つの層を交互にずらしては戻し、戻る瞬間の層を見えなくして混ぜると、模様が伸びて崩れないまま流れ続ける。",
  loop: 6,
  uses: ["game", "film", "product"],
  impressions: ["calm", "immersive"],
  compare: { off: "一方向にスクロール", on: "流れの向きの図で歪ませる" },
  values: ["位相の周期 1.5s · 2 層", "ずらす量 0.6 · 模様 3 枚", "流れの図 64 × 64 · 模様 128 × 128", "水盤 半径 2.2"],
  related: ["domain-warp", "curl-particles", "voronoi-cells"]
};
export default meta;
