/* 彩度の調整 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "saturation-control",
  cat: "shader-post",
  kind: "shader",
  order: 400,
  title: "彩度の調整",
  aka: ["Saturation", "彩度", "鮮やかさ"],
  summary: "画素の色を、その明るさの灰色から遠ざけたり近づけたりして鮮やかさを決める。0 で白黒、1 で元の色、大きくすると色が濃くなり、場面の印象が一気に変わる。",
  loop: 8,
  uses: ["film", "ui", "product"],
  impressions: ["bold", "explanatory"],
  compare: { off: "元の彩度 1.0", on: "彩度 1.8 で鮮やかに" },
  values: ["saturation 1.8", "exposure 1.0", "回転台 8s / 1 周", "絵 320 × 200"],
  related: ["hue-rotate-shift", "color-grading-lut", "sepia-tone", "duotone-map"]
};
export default meta;
