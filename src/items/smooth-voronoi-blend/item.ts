/* 溶け合うセル模様(スムーズボロノイ) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "smooth-voronoi-blend",
  cat: "shader-procedural",
  kind: "shader",
  order: 540,
  title: "溶け合うセル模様(スムーズボロノイ)",
  aka: ["Smooth Voronoi"],
  summary: "セルの境界を滑らかな最小値で混ぜると、丸みを帯びて溶け合う有機的な模様になる。陶器の壺と床タイルで、柔らかいセル模様と鋭い境界のセル模様を比べる。",
  loop: 4,
  uses: ["ui", "diagram"],
  impressions: ["dreamy", "explanatory"],
  compare: { off: "鋭い境界のセル模様", on: "溶け合う柔らかいセル模様" },
  values: ["loop 4s", "セル 42 個", "混ぜ幅 k 0.16", "タイル状に繰り返し"],
};
export default meta;
