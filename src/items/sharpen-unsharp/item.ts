/* アンシャープマスク(輪郭の強調) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "sharpen-unsharp",
  cat: "shader-post",
  kind: "shader",
  order: 420,
  title: "アンシャープマスク(輪郭の強調)",
  aka: ["Unsharp Mask", "シャープネス", "輪郭強調"],
  summary: "元の絵からぼかした絵を引いて輪郭の成分だけを取り出し、それを元の絵へ足し戻す。細部そのものは増えないが、縁の明暗の差が広がってくっきり見える。",
  loop: 6,
  uses: ["film", "ui", "product"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "元のまま", on: "輪郭成分を1.6倍して足す" },
  values: ["amount 1.6", "radius 2 px", "ぼかし 3×3 重み 1-2-1", "絵 320 × 200"],
  related: ["gaussian-blur", "box-blur", "sobel-edge-detect", "edge-outline"]
};
export default meta;
