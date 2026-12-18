/* セピア調 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "sepia-tone",
  cat: "shader-post",
  kind: "shader",
  order: 410,
  title: "セピア調",
  aka: ["Sepia", "古写真", "茶色調"],
  summary: "色をいったん明るさに直し、茶色寄りの配合で組み直して古い写真のような色調にする。明暗の並びは概ね残るが、配合の合計が 1 を超える成分では明るい所が潰れやすい。",
  loop: 8,
  uses: ["film", "ui", "product"],
  impressions: ["calm", "dreamy"],
  compare: { off: "元の色", on: "茶色寄りの配合に組み直す" },
  values: ["amount 1.0", "exposure 1.0", "配合 R 0.393/0.769/0.189", "絵 512 × 320"],
  related: ["duotone-map", "saturation-control", "invert-negative"]
};
export default meta;
