/* スプラインIK(曲線に沿う鎖) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "spline-ik-curve-chain",
  cat: "constraints",
  kind: "motion",
  order: 2120,
  title: "スプラインIK(曲線に沿う鎖)",
  aka: ["Spline IK"],
  summary: "背骨や尻尾のように長い連なりは、曲線の形を整えるだけで全体が滑らかに曲がる。デモでは連なりが曲線に沿ってうねる様子として見せる。",
  loop: 5,
  uses: ["game", "film"],
  impressions: ["tense", "explanatory"],
  compare: { off: "関節を一つずつ回す", on: "曲線の形で全体を操る" },
  values: ["loop 5s", "count 17 · freq 14", "cycles 4 / loop · amp 0.33", "#b45309 → #fcd34d → #38bdf8"],
};
export default meta;
