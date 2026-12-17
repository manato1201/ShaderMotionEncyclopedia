/* 色相環の回る向き(最短弧と最長弧) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "hsl-hue-arc-direction",
  cat: "interpolation",
  kind: "motion",
  order: 2220,
  title: "色相環の回る向き(最短弧と最長弧)",
  aka: ["Hue Arc Direction"],
  summary: "赤から青へ色相環をどちら回りで進むかで、途中に現れる色の並びがまったく変わる。デモでは短い弧を通って中間で紫寄りになる帯の板の模様として見せる。",
  loop: 5,
  uses: ["ui", "diagram"],
  impressions: ["calm", "soft"],
  compare: { off: "弧の向きが決まらない混合", on: "短い弧で紫寄りを通る" },
  values: ["loop 5s", "count 17 · freq 14", "cycles 2 / loop · amp 0.47", "#ff3b30 → #2456ff → #ff00c8"],
};
export default meta;
