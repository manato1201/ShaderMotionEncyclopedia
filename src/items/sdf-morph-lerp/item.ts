/* 距離場モーフ(溶け合う形) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "sdf-morph-lerp",
  cat: "shader-procedural",
  kind: "shader",
  order: 480,
  title: "距離場モーフ(溶け合う形)",
  aka: ["SDFモーフ"],
  summary: "球・トーラス・立方体の距離場を補間すると、中間で膨らみやくびれが生まれ、溶け合うように形が移り変わる。中央に大きく置いた中間形が主役で、両脇の小さな球と立方体が始点と終点、背後の残像が途中経過を示す。レイマーチングで描く変身・生成演出の核になる。",
  loop: 10,
  uses: ["game", "film"],
  impressions: ["explanatory", "calm"],
  compare: { off: "形が重なって切り替わる", on: "溶け合うように形が移る" },
  values: ["loop 10s", "球→トーラス→立方体", "中央に中間形", "両脇に始点と終点"],
};
export default meta;
