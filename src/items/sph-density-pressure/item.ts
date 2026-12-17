/* SPH圧力勾配の対称形 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "sph-density-pressure",
  cat: "physics",
  kind: "motion",
  order: 2230,
  title: "SPH圧力勾配の対称形",
  aka: ["Symmetric SPH Pressure Gradient"],
  summary: "圧力の高い場所から粒子が押し出される力は、対の両側で大きさがそろうため全体の運動量が勝手に増えない。デモでは粒子の集まりが水面のように広がって落ち着く様子として見せる。",
  loop: 5,
  uses: ["diagram", "ui"],
  impressions: ["calm", "explanatory"],
  compare: { off: "非対称な力で運動量がずれる", on: "対称な力で運動量が保たれる" },
  values: ["loop 5s", "count 36 · freq 5", "cycles 2 / loop · amp 0.3", "#06d6a0 → #118ab2 → #ffd166"],
};
export default meta;
