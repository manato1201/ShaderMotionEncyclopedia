/* スムーズボロノイ(滑らかな最小値) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "smooth-voronoi-blend",
  cat: "procedural",
  kind: "shader",
  order: 2210,
  title: "スムーズボロノイ(滑らかな最小値)",
  aka: ["Smooth Voronoi"],
  summary: "セルの境界が丸みを帯び、溶け合うような有機的な模様になる。デモでは溶け合う柔らかいセルとして見せ、鋭い境界のセルとの対比で原理が読めるようにする。",
  loop: 4,
  uses: ["ui", "diagram"],
  impressions: ["dreamy", "explanatory"],
  compare: { off: "鋭い境界のセル", on: "溶け合う柔らかいセル" },
  values: ["loop 4s", "count 76 · freq 5", "cycles 1 / loop · amp 0.19", "#e76f51 → #2a9d8f → #f4a261"],
};
export default meta;
