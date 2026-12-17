/* ジャイロイド(周期曲面・極小曲面の近似) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "gyroid-triply-periodic-surface",
  cat: "procedural",
  kind: "shader",
  order: 2560,
  title: "ジャイロイド(周期曲面・極小曲面の近似)",
  aka: ["Gyroid / TPMS"],
  summary: "二つの領域が互いに絡み合いながら、どこまでも周期的に続く構造になる。デモでは絡み合う周期的な曲面として見せ、平坦な面との対比で原理が読めるようにする。",
  loop: 10,
  uses: ["diagram", "ui"],
  impressions: ["soft", "explanatory"],
  compare: { off: "平坦な面", on: "絡み合う周期的な曲面" },
  values: ["loop 10s", "count 47 · freq 10", "cycles 2 / loop · amp 0.44", "#577590 → #f3ca40 → #f2f2f2"],
};
export default meta;
