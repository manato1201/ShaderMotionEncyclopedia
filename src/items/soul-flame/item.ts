/* 魂の炎 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "soul-flame",
  cat: "shader-vfx",
  kind: "shader",
  order: 190,
  title: "魂の炎",
  aka: ["Soul Flame", "青い魂火", "人魂"],
  summary:
    "しずく形の炎を青く光らせ、輪郭をノイズで揺らして上へ伸ばす。中心は白く、外側は青く透けさせると、熱い炎ではなく霊的な魂の火に見える。",
  loop: 4,
  uses: ["game", "film"],
  impressions: ["dreamy", "calm"],
  compare: { off: "ろうそくの小さな炎", on: "青く揺れる魂の炎" },
  values: [
    "loop 4s",
    "炎の板 1.15×1.5",
    "中心 #dff6ff → 外 #2a7bff",
    "揺れ fbm 4 オクターブ",
    "火の粉 60 個",
  ],
  related: ["dissolve", "fresnel-rim"]
};
export default meta;
