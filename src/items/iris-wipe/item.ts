/* アイリス(円で閉じて開く) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "iris-wipe",
  cat: "transition",
  kind: "motion",
  order: 10,
  title: "アイリス(円で閉じて開く)",
  aka: ["Iris Wipe", "アイリスアウト", "アイリスイン", "丸ワイプ"],
  summary: "場面の切り替えで、主役の画面上の位置を中心に円を絞って閉じ、閉じきった間に場面を入れ替えて、次の主役を中心に円を開く。視線を主役に集めたまま運べるので、カットより場面のつながりが分かりやすい。",
  loop: 10,
  uses: ["film", "game", "ui"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "カットで切り替える", on: "主役を中心に円で閉じて開く" },
  values: [
    "半径 = open × 最も遠い角までの距離",
    "閉じる 1.4s · 閉じたまま 0.3s · 開く 1.4s",
    "入れ替え 3.55s / 8.55s",
    "ease inOutCubic",
  ],
  related: ["portal-push", "crane-reveal", "light-reveal"],
};
export default meta;
