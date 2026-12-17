/* フレームレート変換とジャダー — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "frame-rate-pulldown-judder",
  cat: "interpolation",
  kind: "motion",
  order: 2430,
  title: "フレームレート変換とジャダー",
  aka: ["Frame Rate Pulldown Judder"],
  summary: "素材と表示の間隔が割り切れないと、絵の保持時間が不均等になって等速の動きが震えて見える。デモでは等間隔のはずの並びが不均等に進む要素として見せる。",
  loop: 8,
  uses: ["game", "diagram"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "均等な保持時間で進む", on: "保持時間が不均等に震える" },
  values: ["loop 8s", "count 34 · freq 3", "cycles 2 / loop · amp 0.45", "#06d6a0 → #118ab2 → #ffd166"],
};
export default meta;
