/* グレースケール — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "grayscale-filter",
  cat: "shader-post",
  kind: "shader",
  order: 200,
  title: "グレースケール",
  aka: ["Grayscale", "白黒", "モノクロ"],
  summary: "色の明るさだけを取り出して、色味を捨てる画像加工。赤・緑・青の寄与率で重み付けすると、人の目に自然な白黒写真の濃淡になる。",
  loop: 6,
  uses: ["film", "ui", "game"],
  impressions: ["calm", "explanatory"],
  compare: { off: "カラーのまま", on: "白黒になる" },
  values: ["loop 6s", "輝度 = 0.2126R + 0.7152G + 0.0722B", "amount 1.0", "contrast 1.05", "絵 384 × 240"],
  related: ["sepia-tone", "posterize", "vignette"]
};
export default meta;
