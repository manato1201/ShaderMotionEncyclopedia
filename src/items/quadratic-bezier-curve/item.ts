/* 2次ベジェ曲線(制御点へ引かれる) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "quadratic-bezier-curve",
  cat: "interpolation",
  kind: "motion",
  order: 2080,
  title: "2次ベジェ曲線(制御点へ引かれる)",
  aka: ["Quadratic Bezier Curve"],
  summary: "始点と終点を通り中間の制御点には触れずに引かれるため、山の位置を直感的に置ける。デモでは制御点へ寄りながらも届かない軌跡として見せる。",
  loop: 6,
  uses: ["game", "diagram"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "制御点を通る折れ線", on: "制御点へ寄る放物線" },
  values: ["loop 6s", "count 65 · freq 11", "cycles 4 / loop · amp 0.53", "#9b5de5 → #00f5d4 → #fee440"],
};
export default meta;
