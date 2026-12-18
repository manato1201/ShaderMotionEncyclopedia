/* 立ちのぼる煙 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "smoke-rise",
  cat: "shader-vfx",
  kind: "shader",
  order: 180,
  title: "立ちのぼる煙",
  aka: ["Smoke Rise", "煙", "湯気"],
  summary: "板の上で煙の塊 24 個を描き、各塊に年齢を持たせる。年齢とともに塊が上がって広がり、濃さが薄れていくので、粒子の仕組みなしで煙が立ちのぼって消える流れになる。",
  loop: 8,
  uses: ["film", "game", "ui"],
  impressions: ["calm", "soft", "dreamy"],
  compare: { off: "動かない", on: "上昇しながら広がり薄れる" },
  values: [
    "塊 24 個 · ループ 8s",
    "age = fract(t/8 + seed)",
    "半径の基準 0.09 → 0.34(塊ごとに ×0.8〜1.2)",
    "上昇 -0.95 → 1.00(板の座標)",
    "density 0.55 · sway 0.08",
  ],
  related: ["flow-map", "curl-particles"]
};
export default meta;
