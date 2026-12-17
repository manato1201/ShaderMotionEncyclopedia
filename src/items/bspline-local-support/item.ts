/* Bスプライン(影響が近傍に限られる) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "bspline-local-support",
  cat: "interpolation",
  kind: "motion",
  order: 2110,
  title: "Bスプライン(影響が近傍に限られる)",
  aka: ["B-Spline Local Support"],
  summary: "各制御点の影響が近くの区間だけに限られるため、大きな曲線でも局所修正が他へ響きにくい。デモでは一部の区間だけが膨らむ帯状の軌跡として見せる。",
  loop: 4,
  uses: ["product", "diagram"],
  impressions: ["explanatory", "immersive"],
  compare: { off: "一点の変更が全体へ響く", on: "近くの区間だけが変わる" },
  values: ["loop 4s", "count 86 · freq 7", "cycles 3 / loop · amp 0.3", "#7209b7 → #f72585 → #4cc9f0"],
};
export default meta;
