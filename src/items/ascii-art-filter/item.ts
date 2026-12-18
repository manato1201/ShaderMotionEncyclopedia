/* アスキーアート — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "ascii-art-filter",
  cat: "shader-post",
  kind: "shader",
  order: 1220,
  title: "アスキーアート",
  aka: ["ASCII Art", "文字絵", "テキスト化"],
  summary: "絵を等幅文字のセルに割り、セルの明るさで文字の濃さ(点・縦線・十字・井桁・丸囲み)を選んで描く。色はセルの元の色を残すので、山や湖の形が文字の濃淡として読み取れる。",
  loop: 8,
  uses: ["ui", "film", "diagram"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "元の風景の絵", on: "文字の濃淡で描く" },
  values: ["セル 76 × 48", "文字 6 段階", "色はセル中心の色(ミップ)", "amount 1.0"],
  related: ["pixelate-mosaic", "halftone-dots-pattern", "msdf-glyph-rendering"],
};
export default meta;
