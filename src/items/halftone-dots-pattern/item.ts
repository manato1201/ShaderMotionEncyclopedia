/* ハーフトーン(点の大きさで濃淡) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "halftone-dots-pattern",
  cat: "procedural",
  kind: "shader",
  order: 1090,
  title: "ハーフトーン(点の大きさで濃淡)",
  aka: ["Halftone", "網点", "ドット"],
  summary: "格子の各マスに点を 1 つ置き、点の半径を濃淡で変えると、印刷の網点のように点の大きさだけで階調が表せる。濃い所ほど点が太る。",
  loop: 8,
  uses: ["ui", "product", "diagram"],
  impressions: ["bold", "explanatory"],
  compare: { off: "連続した濃淡", on: "点の大きさで表す" },
  values: ["点半径 0.08〜0.46", "濃淡は斜めグラデーション", "scale 4.2", "8s ループ"],
  related: ["grid-lines-pattern", "checker-pattern", "stripes-pattern"],
};
export default meta;
