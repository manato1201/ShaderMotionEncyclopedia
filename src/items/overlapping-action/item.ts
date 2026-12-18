/* 節ごとに遅れて動く(オーバーラップ) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "overlapping-action",
  cat: "motion-basic",
  kind: "motion",
  order: 150,
  title: "節ごとに遅れて動く(オーバーラップ)",
  aka: ["Overlapping Action", "時間差の追従", "節の遅れ"],
  summary: "根元が動き始めてから、先の節ほど少しずつ遅れて同じ動きをなぞる重ね方。一体で動く硬さが消え、柔らかい物や長い物らしい流れになる。",
  loop: 6,
  uses: ["film", "game"],
  impressions: ["soft", "brisk"],
  compare: { off: "全部の節が一体で動く", on: "節ごとに 0.12s 遅れる" },
  values: ["5 節 · 遅れ 0.12s / 節", "先端の遅れ 合計 0.48s", "根元の振れ ±45°", "周期 6s で往復"],
  related: ["follow-through", "secondary-motion", "hold-pose-timing", "spring-settle"]
};
export default meta;
