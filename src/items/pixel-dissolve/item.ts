/* ピクセル化して消える — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "pixel-dissolve",
  cat: "shader-sf",
  kind: "shader",
  order: 240,
  title: "ピクセル化して消える",
  aka: ["Pixel Dissolve", "升目で消える", "ブロック消去"],
  summary: "物体の座標を粗い升目に区切り、升目ごとに決めた乱数としきい値を比べて画素を捨てる。ノイズの滑らかな境目ではなく、四角い塊の単位で欠けていくので、デジタルに崩れる消え方になる。",
  loop: 6,
  uses: ["game", "ui", "film"],
  impressions: ["brisk", "tense"],
  compare: { off: "透明度で消える", on: "粗い升目ごとに消える" },
  values: ["升目 0.09", "progress 0 → 1 → 0 / 6s", "縁の光 0.04", "球 r 0.58"],
  related: ["dissolve", "ordered-dither", "glitch-slice"]
};
export default meta;
