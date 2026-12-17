/* SPHの核密度推定 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "sph-kernel-density-estimation",
  cat: "flow",
  kind: "shader",
  order: 2010,
  title: "SPHの核密度推定",
  aka: ["SPH Kernel Density Estimation"],
  summary: "粒子法では格子なしに密度を測る必要があり、近い粒子ほど大きく効く核で質量をならして密度とする。デモでは点群の寄り具合として密度の高低を見せる。",
  loop: 4,
  uses: ["game", "film"],
  impressions: ["explanatory", "calm"],
  compare: { off: "密度を測らず一様とみなす", on: "近傍が密な所ほど密度が高く出る" },
  values: ["loop 4s", "count 16 · freq 3", "cycles 1 / loop · amp 0.18", "#123a5c → #2e86ab → #a8dadc"],
};
export default meta;
