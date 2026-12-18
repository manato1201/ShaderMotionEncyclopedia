/* 鋭い稜線の陰影（硬いエッジ） — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "split-vertex-hard-edges",
  cat: "shader-surface",
  kind: "shader",
  order: 330,
  title: "鋭い稜線の陰影（硬いエッジ）",
  aka: ["Split Normals / Hard Edges"],
  summary: "宝石や機械部品は、面の境目で陰影がぱっと切り替わるから硬く見える。稜線で法線を分ける（頂点を複製する）と、滑らかな面と鋭い折り目を両立できる。",
  loop: 5,
  uses: ["game", "product"],
  impressions: ["calm", "dreamy"],
  compare: { off: "全体が滑らかで柔らかく見える", on: "稜線で陰影が切り替わり硬く見える" },
  values: ["八面体の宝石 半径 1.05m", "面 8 枚 · 稜線 12 本", "ゆっくり回転"],
};
export default meta;
