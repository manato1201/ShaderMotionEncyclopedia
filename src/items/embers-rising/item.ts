/* 舞い上がる火の粉 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "embers-rising",
  cat: "shader-vfx",
  kind: "shader",
  order: 70,
  title: "舞い上がる火の粉",
  aka: ["Embers", "火の粉", "火花", "焚き火"],
  summary:
    "焚き火から橙色の火の粉がゆらゆらと舞い上がり、明滅しながら暗い夜空へ消えていく。格子ごとの点が上昇と横揺れを繰り返し、高さで明るさが落ちる形で作る。",
  loop: 8,
  uses: ["film", "game"],
  impressions: ["calm", "immersive"],
  compare: { off: "火の粉のない焚き火", on: "舞い上がる火の粉" },
  values: [
    "loop 8s",
    "火の粉の量 emberAmt 0.80",
    "上昇 riseCycles 2周/loop",
    "層 3枚 · 格子の尺度 21/27/33",
    "色 橙 #ff7a26 → 赤",
  ],
  related: ["fire-flicker", "particle-sparks"],
};
export default meta;
