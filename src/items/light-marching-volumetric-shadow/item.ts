/* 雲塊の体積影(ライトマーチング) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "light-marching-volumetric-shadow",
  cat: "shader-light",
  kind: "shader",
  order: 360,
  title: "雲塊の体積影(ライトマーチング)",
  aka: ["Light Marching"],
  summary: "視線の各標本点から太陽方向へもう一度レイマーチし、途中の密度で光がどれだけ弱まるかを求める。体積雲の中で光が遮られ、下側と奥が陰り、地面にも雲影が落ちる様子と、内部まで一様に明るい雲を比べる。",
  loop: 5,
  uses: ["film", "diagram"],
  impressions: ["explanatory", "bold"],
  compare: { off: "雲の内部まで一様に明るい", on: "雲の底と奥が暗く沈む" },
  values: ["loop 5s", "視線 56 歩 · 光 6 歩", "透過率 exp(-tau)"],
};
export default meta;
