/* 前腕のねじれ分散（ツイストボーン） — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "twist-bone-distribution",
  cat: "motion-blend",
  kind: "motion",
  order: 380,
  title: "前腕のねじれ分散（ツイストボーン）",
  aka: ["Twist Bone Distribution"],
  summary: "手首を回すと前腕の皮膚がねじれる。一箇所でねじると潰れてキャンディの包み紙のようになるため、補助ボーンへ段階的に分散して滑らかにねじる。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["soft", "explanatory"],
  compare: { off: "手首の近く一箇所で潰れる", on: "前腕全体へなだらかに分散" },
  values: ["loop 6s", "手首の回転 最大 150°", "分散 pow(u, 1.25)"],
};
export default meta;
