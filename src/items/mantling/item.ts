/* 乗り越え — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";
const meta: ItemMeta = {
  id: "mantling",
  cat: "motion-character",
  kind: "motion",
  order: 200,
  title: "乗り越え",
  aka: ["Mantling", "マントリング", "よじ登り"],
  summary: "腰ほどの障害物に手をつき、膝を上げて体を持ち上げ、向こう側へ降りる乗り越え動作。接近・手つき・引き上げ・膝上げ・着地の段階を分けると、跳躍とは違う重さのある越え方になる。",
  loop: 8,
  uses: ["game", "film"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "手を使わず高く跳んで越える", on: "手をついてよじ登って越える" },
  values: ["loop 8s · 往復2回", "障害物の高さ 1.05", "引き上げで体高 +0.62", "段階: 接近→手つき→膝上げ→着地"],
  related: ["jump-arc", "walk-cycle-bob"],
};
export default meta;
