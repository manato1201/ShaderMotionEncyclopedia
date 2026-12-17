/* ドロネー三角形分割(空円条件) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "delaunay-empty-circle-triangulation",
  cat: "procedural",
  kind: "shader",
  order: 2400,
  title: "ドロネー三角形分割(空円条件)",
  aka: ["Delaunay Triangulation"],
  summary: "点の配置に対して最小角を大きく保ち、細長い三角形の少ない三角形の網が得られる。デモでは均整の取れた三角形の網として見せ、細長い三角形の多い分割との対比で原理が読めるようにする。",
  loop: 8,
  uses: ["film", "diagram"],
  impressions: ["explanatory", "bold"],
  compare: { off: "細長い三角形の多い分割", on: "均整の取れた三角形の網" },
  values: ["loop 8s", "count 95 · freq 14", "cycles 2 / loop · amp 0.5", "#577590 → #f3ca40 → #f2f2f2"],
};
export default meta;
