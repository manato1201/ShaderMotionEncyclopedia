/* PBFの密度拘束反復 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "pbf-density-constraint-solve",
  cat: "flow",
  kind: "shader",
  order: 2030,
  title: "PBFの密度拘束反復",
  aka: ["Position Based Fluids"],
  summary: "Position Based Fluidsは外力で予測した位置に対し、密度誤差を位置補正へ変換して数回反復し体積を保つ。デモでは潰れた粒群が形を戻す補正の進みとして見せる。",
  loop: 6,
  uses: ["game", "diagram"],
  impressions: ["immersive", "calm"],
  compare: { off: "補正なしで体積が潰れる", on: "反復ごとに密度が基準へ寄る" },
  values: ["loop 6s", "count 30 · freq 9", "cycles 3 / loop · amp 0.27", "#073b4c → #118ab2 → #ffd166"],
};
export default meta;
