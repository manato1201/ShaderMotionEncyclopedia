/* 付随する部分の動き(セカンダリ) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "secondary-motion",
  cat: "motion-basic",
  kind: "motion",
  order: 230,
  title: "付随する部分の動き(セカンダリ)",
  aka: ["Secondary Motion", "付随運動", "アンテナの揺れ"],
  summary: "主役の動きそのものではなく、それに付いて揺れる部分の動き。アンテナや飾りが遅れて揺れることで、本体の重さや速さが伝わりやすくなる。",
  loop: 6,
  uses: ["film", "game", "product"],
  impressions: ["soft", "brisk"],
  compare: { off: "アンテナも一体で動く", on: "アンテナが遅れて揺れる" },
  values: ["本体の往復 ±0.9 · 周期 6s", "アンテナの遅れ 約 0.35s", "揺れ幅 最大 約 25°", "先端の玉が遅れて揺れる"],
  related: ["overlapping-action", "follow-through", "idle-breathing", "walk-cycle-bob"]
};
export default meta;
