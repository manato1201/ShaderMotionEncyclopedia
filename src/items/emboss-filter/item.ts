/* エンボス(浮き彫り) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "emboss-filter",
  cat: "shader-post",
  kind: "shader",
  order: 150,
  title: "エンボス(浮き彫り)",
  aka: ["Emboss", "浮き彫り", "レリーフ"],
  summary: "斜め方向の明るさの差を取り出して灰色の上に乗せると、光が斜めから当たった浮き彫りのように見える。平らな所は中間の灰色になり、境目の片側が明るく反対側が暗くなる。",
  loop: 6,
  uses: ["ui", "diagram", "product"],
  impressions: ["explanatory", "bold"],
  compare: { off: "元の絵", on: "斜めの差を灰色に乗せる" },
  values: ["strength 1.2", "baseMix 0.20", "重み -2..2 の3×3", "絵 320 × 200"],
  related: ["sobel-edge-detect", "sharpen-unsharp", "edge-outline"]
};
export default meta;
