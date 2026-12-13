/* きめの勾配(遠いほど模様が細かく詰まる) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "texture-gradient",
  cat: "depth",
  kind: "motion",
  order: 120,
  title: "きめの勾配(遠いほど模様が細かく詰まる)",
  aka: ["Texture Gradient", "テクスチャの勾配", "きめ勾配"],
  summary:
    "同じ大きさの升目が並ぶ床でも、目の高さから奥を見ると、遠い升目ほど画面の上では細かく詰まって見える。この詰まり具合の変化が、面の傾きと奥行きの広がりを読む手がかりになる。",
  loop: 6,
  uses: ["film", "game", "diagram"],
  impressions: ["immersive", "explanatory"],
  compare: { off: "一様な模様(真上から)", on: "遠いほど細かく詰まる" },
  values: [
    "升目 1.0m",
    "板 24×40",
    "目の高さ 1.7",
    "真上 高さ 9",
    "カメラ Z 7 → 3",
    "往復 3s + 3s",
    "ease smoothstep",
    "画角 55°",
  ],
  related: ["dolly-zoom", "parallax-layers", "tracking-follow"],
};
export default meta;
