/* フィルムの粒子 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "film-grain",
  cat: "shader-post",
  kind: "shader",
  order: 170,
  title: "フィルムの粒子",
  aka: ["Film Grain", "グレイン"],
  summary: "画素ごとの乱数を毎コマ変えて画面に足すと、フィルムの粒のようなざらつきが出る。暗い所ほど強くすると、明るい所は汚さずに質感だけを足せる。",
  loop: 6,
  uses: ["film", "game"],
  impressions: ["dreamy", "calm"],
  compare: { off: "なし", on: "時間で変わる粒状のノイズ" },
  values: ["amount 0.14", "24 コマ/秒で種を変える", "暗部で最大・明部で 0.35 倍"],
  related: ["posterize", "depth-fog"]
};
export default meta;
