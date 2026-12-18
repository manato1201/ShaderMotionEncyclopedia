/* プラスチック — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "plastic-toy",
  cat: "shader-surface",
  kind: "shader",
  order: 260,
  title: "プラスチック",
  aka: ["Plastic", "プラスチック", "樹脂"],
  summary: "成形プラスチックは、鮮やかな色の拡散反射に、狭く強い鏡面ハイライトと薄いクリアコートの照りが重なる質感。金属と違ってハイライトは白く、縁では色が少し透ける。おもちゃや家電の筐体はこの組み合わせで表せる。",
  loop: 6,
  uses: ["product", "game", "ui"],
  impressions: ["brisk", "bold"],
  compare: { off: "つや消しで色あせた樹脂", on: "鮮やかな色と白いハイライト" },
  values: ["loop 6s", "ハイライト指数 90", "クリアコート 指数 18 · 強さ 0.35", "色 赤/青/黄/緑", "回転 6s で 1 回転"],
  related: ["clearcoat-layer", "checker-pattern", "squash-stretch"]
};
export default meta;
