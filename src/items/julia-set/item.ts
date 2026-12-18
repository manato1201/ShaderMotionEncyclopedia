/* ジュリア集合 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "julia-set",
  cat: "shader-procedural",
  kind: "shader",
  order: 240,
  title: "ジュリア集合",
  aka: ["Julia Set", "ジュリア集合", "フラクタル"],
  summary:
    "複素数の反復 z=z²+c を画素ごとに回し、逃げるまでの回数で色を付ける。定数 c を円の上をゆっくり動かすと、渦巻き状の模様が生き物のように形を変え続ける。",
  loop: 8,
  uses: ["ui", "film"],
  impressions: ["dreamy", "immersive"],
  compare: { off: "暗い円盤", on: "渦巻くジュリア集合" },
  values: [
    "loop 8s",
    "反復 64 回",
    "c 中心 (-0.4, 0.6) 半径 0.18 を周回",
    "逃避半径 2",
    "色 青→紫→金",
  ],
  related: ["dissolve", "fresnel-rim"]
};
export default meta;
