/* ライトマップ焼き込み — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "baked-lightmap-uv",
  cat: "lighting",
  kind: "shader",
  order: 2740,
  title: "ライトマップ焼き込み",
  aka: ["Baked Lightmaps"],
  summary: "静止した室内の跳ね返りは事前に高品質に計算して焼き込めるため、実行時は安く安定する。デモでは面に張り付いた明暗の分布として見せる。",
  loop: 8,
  uses: ["game", "film"],
  impressions: ["explanatory", "bold"],
  compare: { off: "間接光なしの面", on: "焼き込まれた明暗" },
  values: ["loop 8s", "count 50 · freq 11", "cycles 4 / loop · amp 0.43", "#ef476f → #118ab2 → #ffd166"],
};
export default meta;
