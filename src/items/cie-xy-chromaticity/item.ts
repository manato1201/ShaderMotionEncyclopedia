/* CIE色度図と色域の三角形 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "cie-xy-chromaticity",
  cat: "colorscience",
  kind: "shader",
  order: 2070,
  title: "CIE色度図と色域の三角形",
  aka: ["CIE xy Chromaticity Diagram"],
  summary: "馬蹄形の内側が可視色で、三角形の外はその表示系では再現できない。デモでは勾配の板として、色度図の内外の区別をなぞらえる。",
  loop: 5,
  uses: ["diagram", "ui"],
  impressions: ["explanatory", "calm"],
  compare: { off: "全ての色が出せると思う", on: "三角形の外が切り取られる" },
  values: ["loop 5s", "count 54 · freq 7", "cycles 3 / loop · amp 0.45", "#6d597a → #b56576 → #eaac8b"],
};
export default meta;
