/* 風の揺れ(草の束) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "wind-sway",
  cat: "shader-weather",
  kind: "shader",
  order: 450,
  title: "風の揺れ(草の束)",
  aka: ["Wind Sway", "Grass Wind", "草の揺れ", "葉の揺れ"],
  summary: "数千枚の細い板をインスタンス描画し、頂点シェーダーで高さの割合の 2 乗に比例して曲げる。揺れの位相を風の向きに沿った位置で遅らせ、位置のノイズで少しずらすと、突風が草の上を渡っていく。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["calm", "soft", "immersive"],
  compare: { off: "一斉に揺れる", on: "根元固定・位置で遅れる" },
  values: ["bend ∝ y²", "strength 0.7", "wave 2.4 rad/m · jitter 1.6 rad", "突風 2 回 / 6s", "60 × 60 インスタンス"],
  related: ["vertex-wave-flag", "twist-deform", "follow-through"]
};
export default meta;
