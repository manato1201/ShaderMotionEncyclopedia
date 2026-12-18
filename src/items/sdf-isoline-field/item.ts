/* SDFで縁取り・膨張(距離一定の輪郭) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "sdf-isoline-field",
  cat: "shader-procedural",
  kind: "shader",
  order: 460,
  title: "SDFで縁取り・膨張(距離一定の輪郭)",
  aka: ["Signed Distance Field Isolines"],
  summary: "符号付き距離場では、形からの距離が一定の輪郭をそのまま取り出せる。ハートのネオンサインから輪郭が広がる様子と、粗いボクセル近似で縁がギザギザになる場合を比べる。デモの輪郭は曲線の拡縮による近似で、距離は厳密には一定でない。",
  loop: 4,
  uses: ["diagram", "ui"],
  impressions: ["explanatory", "calm"],
  compare: { off: "粗い近似で縁がギザギザ", on: "距離一定の輪郭が広がる" },
  values: ["loop 4s", "輪郭の距離 0.06〜0.61m", "線の太さ 拡縮で変わる近似", "拡大しても滑らか"],
};
export default meta;
