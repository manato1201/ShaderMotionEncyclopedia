/* 放射照度キャッシュ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "irradiance-cache",
  cat: "lighting",
  kind: "shader",
  order: 2630,
  title: "放射照度キャッシュ",
  aka: ["Irradiance Caching"],
  summary: "拡散面の放射照度は場所でゆっくり変わるため、まばらな計算点を補間すれば高価な半球積分を減らせる。デモでは点の明るさが周囲へ広がって面を照らす様子として見せる。",
  loop: 6,
  uses: ["game", "diagram"],
  impressions: ["calm", "explanatory"],
  compare: { off: "全点で半球積分", on: "まばらな点を補間" },
  values: ["loop 6s", "count 53 · freq 12", "cycles 1 / loop · amp 0.46", "#f72585 → #4361ee → #4cc9f0"],
};
export default meta;
