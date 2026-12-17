/* 雲密度のディテール侵食 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "cloud-density-detail-erosion",
  cat: "volumetrics",
  kind: "shader",
  order: 2130,
  title: "雲密度のディテール侵食",
  aka: ["Density Detail Erosion"],
  summary: "雲の生成では低周波の塊の密度から高周波ノイズを差し引くことで、縁がほぐれたカリフラワー状の形を作る。デモでは塊の縁が細かく削れていく様子として見せる。",
  loop: 4,
  uses: ["game", "film"],
  impressions: ["explanatory", "calm"],
  compare: { off: "塊の縁が滑らか過ぎる", on: "侵食で縁がほぐれる" },
  values: ["loop 4s", "count 32 · freq 6", "cycles 4 / loop · amp 0.45", "#2b2d42 → #8d99ae → #edf2f4"],
};
export default meta;
