/* セカンダリアクション — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "secondary-action",
  cat: "motion-basic",
  kind: "motion",
  order: 220,
  title: "セカンダリアクション",
  aka: ["Secondary Action", "付随動作", "遅れの揺れ"],
  summary:
    "ジャンプや腕上げといった主動作に付随して、髪やマフラー、服の裾などが遅れて揺れる。付随部分の位相を主動作より遅らせ、先へ行くほど遅れを大きくすると、動きに命が宿る。",
  loop: 4,
  uses: ["film", "game"],
  impressions: ["soft", "brisk"],
  compare: { off: "固く付いて一緒に動く", on: "髪とマフラーが遅れて揺れる" },
  values: [
    "loop 4s · ジャンプ 2 回",
    "節 髪5・マフラー5",
    "遅れ 0.55 rad/節",
    "ジャンプ高さ 0.42",
  ],
  related: ["follow-through", "overlapping-action", "spring-bone-angle-limits"],
};
export default meta;
