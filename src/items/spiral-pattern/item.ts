/* 渦巻き(角度と距離を混ぜる) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "spiral-pattern",
  cat: "shader-procedural",
  kind: "shader",
  order: 570,
  title: "渦巻き(角度と距離を混ぜる)",
  aka: ["Spiral", "スパイラル"],
  summary: "角度と距離を組み合わせて周期にすると、輪がねじれて渦巻きになる。腕の本数は角度の係数、巻きのきつさは距離の係数で決まる。",
  loop: 8,
  uses: ["ui", "product", "film"],
  impressions: ["dreamy", "bold"],
  compare: { off: "同心円のまま", on: "角度を足して渦にする" },
  values: ["腕 3 本", "位相 fract((3θ − 2.2r) / 2π)", "scale 1.7", "8s ループ"],
  related: ["radial-rings-pattern", "maze-pattern", "turbulence-marble"]
};
export default meta;
