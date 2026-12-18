/* スラッシュエフェクト — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "slash-effect",
  cat: "motion-physics",
  kind: "motion",
  order: 330,
  title: "スラッシュエフェクト",
  aka: ["Slash Effect", "斬撃エフェクト", "剣の軌跡"],
  summary:
    "剣の振りに合わせて三日月形の光の軌跡を出し、少し遅れて消すと、斬撃の速さと範囲が目に見える。軌跡は振りの最速の瞬間に最も明るく、火花が当たった場所に散る。",
  loop: 3,
  uses: ["game", "film"],
  impressions: ["bold", "brisk"],
  compare: { off: "剣の振りだけ", on: "光の軌跡と火花" },
  values: [
    "loop 3s",
    "振り 0.35s",
    "軌跡 半径 1.6",
    "軌跡表示 0.8s",
    "火花 40 個",
  ],
  related: ["jump-arc", "dissolve"]
};
export default meta;
