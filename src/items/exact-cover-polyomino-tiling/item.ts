/* 完全被覆によるポリオミノ敷き詰め — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "exact-cover-polyomino-tiling",
  cat: "procedural",
  kind: "shader",
  order: 2550,
  title: "完全被覆によるポリオミノ敷き詰め",
  aka: ["Exact Cover / Polyomino Tiling"],
  summary: "異なる形のピースがぴたりとはまり、敷き詰めが完成する。デモでは隙間なくはまるピース群として見せ、ばらばらのピースとの対比で原理が読めるようにする。",
  loop: 8,
  uses: ["game", "film"],
  impressions: ["immersive", "explanatory"],
  compare: { off: "ばらばらのピース", on: "隙間なくはまるピース群" },
  values: ["loop 8s", "count 40 · freq 5", "cycles 1 / loop · amp 0.53", "#e76f51 → #2a9d8f → #f4a261"],
};
export default meta;
