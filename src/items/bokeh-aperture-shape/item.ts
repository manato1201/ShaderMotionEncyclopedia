/* ボケの絞り形状 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "bokeh-aperture-shape",
  cat: "shader-post",
  kind: "shader",
  order: 50,
  title: "ボケの絞り形状",
  aka: ["Bokeh Aperture Shape"],
  summary: "ぼけた光点の形はレンズの絞りの形そのものになる。羽根6枚なら六角形のボケが夜景に並び、画の個性になる。絞りを開くほどボケは大きく丸に近づく。",
  loop: 6,
  uses: ["film", "game"],
  impressions: ["explanatory", "bold"],
  compare: { off: "円形のボケ", on: "六角形のボケ(絞り羽根 6 枚)" },
  values: ["loop 6s", "光点 42 個", "絞り羽根 6 枚"],
};
export default meta;
