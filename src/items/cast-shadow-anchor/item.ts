/* 伸びる影が足元を留める — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "cast-shadow-anchor",
  cat: "depth",
  kind: "motion",
  order: 1140,
  title: "伸びる影が足元を留める",
  aka: ["Cast Shadow Anchor", "影による接地"],
  summary: "斜めの光で伸びる影は、物の真下の地面の一点から始まる。影の根元が接地の位置を留めるので、浮いた物でも地面のどこにいるかが読める。",
  loop: 8,
  uses: ["game", "film", "product"],
  impressions: ["explanatory", "soft"],
  compare: { off: "影なし", on: "伸びる影で留める" },
  values: ["球の高さ 0.75 → 1.45", "影のずれ (+0.95, −0.45)", "影の伸び ×1.46(根元は真下)", "周期 8s で移動"],
  related: ["contact-shadow-cue", "shadow-depth-cue", "relative-height-cue"],
};
export default meta;
