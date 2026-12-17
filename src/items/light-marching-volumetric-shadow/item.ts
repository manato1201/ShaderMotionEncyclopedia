/* ライトマーチングによる体積影 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "light-marching-volumetric-shadow",
  cat: "volumetrics",
  kind: "shader",
  order: 2090,
  title: "ライトマーチングによる体積影",
  aka: ["Light Marching"],
  summary: "ライトマーチングは視線の各標本点から光源方向へもう一度レイマーチし、途中の密度で光がどれだけ弱まるかを求める。デモでは塊の内部に影の濃淡が入る様子として見せる。",
  loop: 5,
  uses: ["film", "diagram"],
  impressions: ["explanatory", "bold"],
  compare: { off: "内部まで一様に光が届く", on: "密度の奥ほど光が弱まる" },
  values: ["loop 5s", "count 93 · freq 8", "cycles 4 / loop · amp 0.27", "#0b3d5c → #1b9aaa → #f4f1de"],
};
export default meta;
