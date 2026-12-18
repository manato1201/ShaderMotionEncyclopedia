/* 線が描かれて形になる — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "line-draw-reveal",
  cat: "shader-sf",
  kind: "shader",
  order: 190,
  title: "線が描かれて形になる",
  aka: ["Line Draw Reveal", "一筆描き", "線の出現"],
  summary: "管の長さ方向の座標を出現の順番にし、先端を光らせながら線を描いていく。先端の光の幅を変えると、ペン先の熱の残り方が変わる。",
  loop: 6,
  uses: ["diagram", "ui", "film"],
  impressions: ["calm", "explanatory"],
  compare: { off: "透明度で一様に出す", on: "先端を光らせて描く" },
  values: ["描く 2.5s · 消える 1.6s / 6s", "らせん 3 巻き · 管の半径 0.045", "先端の光の幅 0.06", "glow 4"],
  related: ["spiral-wipe", "slice-reveal", "particle-assemble"]
};
export default meta;
