/* ロイド緩和(重みなし重心への移動) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "lloyd-centroidal-relaxation",
  cat: "procedural",
  kind: "shader",
  order: 2410,
  title: "ロイド緩和(重みなし重心への移動)",
  aka: ["Lloyd Relaxation / Centroidal Voronoi"],
  summary: "乱雑な点が均等に広がり、セルの大きさと形がそろっていく。デモでは均等に整った点配置として見せ、偏りのある点配置との対比で原理が読めるようにする。",
  loop: 10,
  uses: ["ui", "diagram"],
  impressions: ["dreamy", "explanatory"],
  compare: { off: "偏りのある点配置", on: "均等に整った点配置" },
  values: ["loop 10s", "count 22 · freq 5", "cycles 3 / loop · amp 0.41", "#bc4749 → #6a994e → #f2e8cf"],
};
export default meta;
