/* カラーグレーディング(LUT) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "color-grading-lut",
  cat: "screen",
  kind: "shader",
  order: 1050,
  title: "カラーグレーディング(LUT)",
  aka: ["Color Grading", "LUT", "色調補正"],
  summary: "赤・緑・青の組み合わせごとに、仕上がりの色を表に焼き付けておき、画素の色で表を引く。影は青緑へ、明るい所は暖色へ寄せるような複雑な色調も、表を替えるだけで切り替えられる。",
  loop: 8,
  uses: ["film", "game", "product"],
  impressions: ["immersive", "calm"],
  compare: { off: "元の色", on: "LUT で影は青緑・明部は暖色" },
  values: ["LUT 16×16×16", "amount 1.0", "exposure 1.0", "絵 320 × 200"],
  related: ["hue-rotate-shift", "saturation-control", "contrast-scurve", "duotone-map"],
};
export default meta;
