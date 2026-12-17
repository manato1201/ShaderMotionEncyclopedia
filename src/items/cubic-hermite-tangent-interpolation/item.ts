/* 3次エルミート補間(位置と接線で決める) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "cubic-hermite-tangent-interpolation",
  cat: "interpolation",
  kind: "motion",
  order: 2020,
  title: "3次エルミート補間(位置と接線で決める)",
  aka: ["Cubic Hermite Interpolation"],
  summary: "端点の位置だけでなく接線の向きと大きさを与え、区間の膨らみを直接設計できる。デモでは接線方向へ引かれて曲がる軌跡として見せる。",
  loop: 5,
  uses: ["game", "diagram"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "接線なしで膨らみ不定", on: "接線に沿って出入りする" },
  values: ["loop 5s", "count 23 · freq 6", "cycles 2 / loop · amp 0.23", "#ef476f → #ffd166 → #06d6a0"],
};
export default meta;
