/* 空気遠近(遠いほど淡く) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "aerial-perspective",
  cat: "shader-weather",
  kind: "shader",
  order: 10,
  title: "空気遠近(遠いほど淡く)",
  aka: ["Aerial Perspective", "大気遠近法", "距離の霧", "Depth Fog"],
  summary: "遠くの物ほど、色を空(霧)の色へ寄せる。混ぜる割合を距離の関数にすると、同じ物が並んでいても色の淡さと彩度の落ち方だけで距離が読める。カメラが動くと、近づいた物から色が戻ってくる。",
  loop: 8,
  uses: ["film", "game", "product"],
  impressions: ["calm", "immersive", "dreamy"],
  compare: { off: "霧なし", on: "距離で空の色へ寄せる" },
  values: [
    "f = 1 − exp(−(σd)²)",
    "σ 0.055",
    "霧と空 #8a96a5",
    "間隔 3.5 × 7 体",
    "カメラ Z 5.0 ↔ 1.5(8s)",
  ],
  related: ["parallax-layers", "contact-shadow-cue", "sun-arc-shadow"]
};
export default meta;
