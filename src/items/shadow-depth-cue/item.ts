/* 影のずれで奥行きの面を読む — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "shadow-depth-cue",
  cat: "depth",
  kind: "motion",
  order: 1050,
  title: "影のずれで奥行きの面を読む",
  aka: ["Shadow Depth Cue", "影による前後"],
  summary: "浮いた物の影は、光の向きへずれて地面に落ちる。影と物のずれの向きと距離がそろうと、物がどの奥行きの面にいるかが影の位置から読める。",
  loop: 8,
  uses: ["game", "diagram", "product"],
  impressions: ["explanatory", "soft"],
  compare: { off: "影なし", on: "影をずらして落とす" },
  values: ["球 6 個 · 高さ 0.95", "影のずれ (+0.62, +0.38)", "間隔 1.8", "影の濃さ α 0.5"],
  related: ["contact-shadow-cue", "cast-shadow-anchor", "relative-height-cue"],
};
export default meta;
