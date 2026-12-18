/* デュオトーン(2色の階調) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "duotone-map",
  cat: "shader-post",
  kind: "shader",
  order: 130,
  title: "デュオトーン(2色の階調)",
  aka: ["Duotone", "2色刷り", "二色調"],
  summary: "明るさだけを取り出し、暗い側の色と明るい側の色の間をその明るさで混ぜる。色は 2 色の線上にしかないのに階調は残るので、印刷物のような強い統一感が出る。",
  loop: 8,
  uses: ["ui", "film", "product"],
  impressions: ["bold", "calm"],
  compare: { off: "元の色", on: "影の紺と明部の淡黄の2色" },
  values: ["shadow #1d2a4a", "highlight #f2d492", "gamma 1.0", "絵 512 × 320"],
  related: ["sepia-tone", "color-grading-lut", "saturation-control", "ordered-dither"]
};
export default meta;
