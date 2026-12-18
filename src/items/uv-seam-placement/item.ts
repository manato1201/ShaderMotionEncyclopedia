/* UVの継ぎ目を目立たない場所へ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "uv-seam-placement",
  cat: "shader-procedural",
  kind: "shader",
  order: 680,
  title: "UVの継ぎ目を目立たない場所へ",
  aka: ["UV Seam Placement"],
  summary: "三次元表面を平面へ開くために切れ目を入れ、目立たない場所へ継ぎ目を寄せる。地球儀の継ぎ目が裏側の海に隠れる場合と、正面の大陸を真っ二つに切る場合を比べる。",
  loop: 8,
  uses: ["film", "game"],
  impressions: ["explanatory", "calm"],
  compare: { off: "継ぎ目が正面の大陸を切る", on: "継ぎ目は裏側の海に隠れる" },
  values: ["loop 8s", "継ぎ目の向き 180° / 0°", "地軸の傾き 23.4°", "経緯線で歪み確認"],
};
export default meta;
