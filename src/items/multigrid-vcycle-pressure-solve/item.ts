/* マルチグリッドVサイクル — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "multigrid-vcycle-pressure-solve",
  cat: "flow",
  kind: "shader",
  order: 2130,
  title: "マルチグリッドVサイクル",
  aka: ["Multigrid V-Cycle"],
  summary: "マルチグリッド法は誤差の周波数ごとに得意な格子が違うことを使い、粗格子と細格子を往復して全帯域を速く消す。デモでは粗い段と細かい段を行き来して圧力が整う様子として見せる。",
  loop: 6,
  uses: ["game", "diagram"],
  impressions: ["immersive", "calm"],
  compare: { off: "細格子だけでは低周波誤差が残る", on: "階層往復で全帯域が消える" },
  values: ["loop 6s", "count 100 · freq 11", "cycles 1 / loop · amp 0.315", "#073b4c → #118ab2 → #ffd166"],
};
export default meta;
