/* ゆっくり始まりゆっくり止まる — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "slow-in-slow-out",
  cat: "motion-basic",
  kind: "motion",
  order: 240,
  title: "ゆっくり始まりゆっくり止まる",
  aka: ["スローイン・スローアウト", "イージング", "ease-in-out"],
  summary:
    "同じ距離を同じ時間で往復する 3 つの球を並べ、進み具合の付け方だけを変える。等速は一定の速さのまま、イーズインは出だしが遅く到着が速く、イーズイン・アウトは出入りどちらもゆっくりになる。",
  loop: 6,
  uses: ["ui", "film", "game"],
  impressions: ["soft", "calm", "explanatory"],
  compare: { off: "等速(3 つとも)", on: "出入りを遅く(3 種を並べる)" },
  values: [
    "移動距離 3.6(x -1.8 → 1.8)",
    "片道 2.0s · 端で静止 1.0s ずつ(ループ 6s)",
    "等速 u / イーズイン u² / 出入り u²(3-2u)",
    "往路 75% の x 0.90 / 0.225 / 1.2375",
    "最高速度 1.8 / 3.6 / 2.7 単位/s",
  ],
};
export default meta;
