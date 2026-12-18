/* 雲塊の体積影(ライトマーチング) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "light-marching-volumetric-shadow",
  cat: "shader-light",
  kind: "shader",
  order: 360,
  title: "雲塊の体積影(ライトマーチング)",
  aka: ["Light Marching"],
  summary: "視線の各標本点から光源方向へもう一度レイマーチし、途中の密度で光がどれだけ弱まるかを求める。太陽に照らされた雲の底と奥が暗く沈み、地面の丘にも濃く柔らかい雲影が落ちる様子と、内部まで一様に明るい雲を比べる。",
  loop: 5,
  uses: ["film", "diagram"],
  impressions: ["explanatory", "bold"],
  compare: { off: "雲の内部まで一様に明るい", on: "雲の底と奥が暗く沈む" },
  values: ["loop 5s", "雲の球 46", "最大光学的厚さ τ 2.7", "最奥の透過率 7%"],
};
export default meta;
