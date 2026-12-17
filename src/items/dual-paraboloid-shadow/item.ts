/* 双放物面シャドウマップ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "dual-paraboloid-shadow",
  cat: "lighting",
  kind: "shader",
  order: 2410,
  title: "双放物面シャドウマップ",
  aka: ["Dual Paraboloid Shadow Maps"],
  summary: "放物面投影は半球を一枚に写せるため、点光源の影を立方体の六面より少ない描画で持てる。デモでは球面の前後二枚へ広がる模様として見せる。",
  loop: 5,
  uses: ["ui", "diagram"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "方向ごとの影がない", on: "二枚で全方向の影" },
  values: ["loop 5s", "count 93 · freq 16", "cycles 4 / loop · amp 0.55", "#a7c957 → #386641 → #f2e8cf"],
};
export default meta;
